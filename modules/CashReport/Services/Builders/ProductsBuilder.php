<?php

namespace Modules\CashReport\Services\Builders;

use App\CoreFacturalo\Helpers\Template\ReportHelper;
use App\Models\Tenant\Cash;
use App\Models\Tenant\CashDocument;
use App\Models\Tenant\Company;
use App\Models\Tenant\DocumentItem;
use App\Models\Tenant\PurchaseItem;
use App\Models\Tenant\SaleNoteItem;
use Modules\CashReport\Services\Contracts\CashReportBuilderInterface;
use Modules\CashReport\Services\HeaderDataBuilder;

/**
 * Productos vendidos en la caja (punto de venta y venta rápida).
 * Lógica trasladada desde App\Http\Controllers\Tenant\CashController.
 */
class ProductsBuilder implements CashReportBuilderInterface
{
    public function build(Cash $cash, array $options): array
    {
        $report = $this->getDataReport($cash->id, (bool) ($options['is_garage'] ?? false));

        return array_merge($report, [
            'header' => HeaderDataBuilder::build($cash),
            'data' => $report,
        ]);
    }


    /**
     * Líneas vendidas en el turno, una por ítem de comprobante.
     *
     * Solo ventas: comprobantes (sin notas de crédito ni débito) y notas de
     * venta vinculadas a la caja. Las notas de venta ya convertidas en
     * comprobante no entran, porque la mercadería la cuenta el comprobante.
     * Los anulados y rechazados quedan fuera salvo que se pidan, y entonces
     * van marcados. Importes en la moneda del comprobante, sin convertir: no
     * son dinero de caja.
     *
     * @param  Cash $cash
     * @param  array $options  garage (bool), include_voided (bool)
     * @return \Illuminate\Support\Collection
     */
    public function lines(Cash $cash, array $options = [])
    {
        $is_garage = (bool) ($options['garage'] ?? false);
        ReportHelper::setBoolIsGarage($is_garage);
        $include_voided = !empty($options['include_voided']);

        $cash_documents = CashDocument::where('cash_id', $cash->id)
            ->where(function ($q) {
                $q->whereNotNull('document_id')->orWhereNotNull('sale_note_id');
            })
            ->with(['document.items.relation_item.category', 'document.document_type', 'document.note', 'sale_note.items.relation_item.category'])
            ->get();

        $lines = collect();

        foreach ($cash_documents as $cash_document) {
            $record = $cash_document->document ?: $cash_document->sale_note;

            if (!$record) {
                continue;
            }

            $is_document = $cash_document->document !== null;

            // Los productos siguen al dinero, como el libro de caja: una NV
            // convertida en comprobante se queda en el turno donde se cobro, y el
            // comprobante que salio de ella no los repite. Antes se excluia la
            // NV y los productos saltaban al turno en que se genero el CPE.
            if ($is_document && $this->comesFromSaleNote($record)) {
                continue;
            }

            // Nota de credito: resta. La cantidad solo si devuelve mercaderia
            // (un descuento baja el importe, no las unidades vendidas).
            // Nota de debito: suma su importe.
            $sign = ($is_document && $record->document_type_id === '07') ? -1 : 1;
            $moves_quantity = !($is_document && in_array($record->document_type_id, ['07', '08'], true))
                || ($record->document_type_id === '07' && !$record->isCreditNoteWithoutStock());

            $voided = method_exists($record, 'isVoidedOrRejected') && $record->isVoidedOrRejected();

            if ($voided && !$include_voided) {
                continue;
            }

            $type = $is_document ? (optional($record->document_type)->description ?: 'Comprobante') : 'NOTA DE VENTA';
            $condition = $is_document
                ? ($record->payment_condition_id === '02' ? 'Crédito' : 'Contado')
                : ($record->payment_condition_id === '02' || (string) $record->payment_method_type_id === '09' ? 'Crédito' : 'Contado');

            foreach ($record->items as $row) {
                $item = $row->relation_item;
                $description = $row->item->description ?? ($item->description ?? '-');
                $quantity = $moves_quantity ? $sign * (float) $row->quantity : 0.0;
                $unit_value = (float) ($row->unit_value ?? 0);
                $amount_quantity = $sign * (float) $row->quantity;

                $lines->push([
                    'record_type' => $is_document ? 'document' : 'sale_note',
                    'record_id' => $record->id,
                    'number_full' => $record->number_full ?? '-',
                    'date_of_issue' => optional($record->date_of_issue)->format('Y-m-d'),
                    'document_type_description' => $type,
                    'condition' => $condition,
                    'item_id' => $row->item_id,
                    'internal_id' => $item->internal_id ?? null,
                    'description' => $description,
                    'category' => optional(optional($item)->category)->name ?: 'Sin categoría',
                    'unit_type_id' => $item->unit_type_id ?? ($row->item->unit_type_id ?? ''),
                    'quantity' => round($quantity, 4),
                    'unit_value' => round($unit_value, 4),
                    'subtotal' => round($unit_value * $amount_quantity, 2),
                    'currency_type_id' => $record->currency_type_id ?: 'PEN',
                    'total' => round($sign * (float) $row->total, 2),
                    'is_voided' => $voided,
                ]);
            }
        }

        return $lines;
    }

    /**
     * Comprobante generado desde una o varias notas de venta.
     *
     * @return bool
     */
    private function comesFromSaleNote($document)
    {
        return !empty($document->sale_note_id)
            || \App\Models\Tenant\SaleNote::where('document_id', $document->id)->exists();
    }

    public function getDataReport($id, $is_garage = false)
    {

        $cash = Cash::findOrFail($id);
        $company = Company::first();
        $cash_documents =  CashDocument::getDocumentIdsReport($cash);
        ReportHelper::setBoolIsGarage($is_garage);

        $source = DocumentItem::with('document')->whereIn('document_id', $cash_documents)->get();

        $documents = collect($source)->transform(function(DocumentItem $row){

            $item = $row->item;
            $data = $row->toArray();
            $data['item'] =$item;
            $data['unit_value']=$data['unit_value']??0;
            $data['sub_total'] =$data['unit_value'] * $data['quantity'];
            $data['number_full'] = $row->document->number_full;
            $data['description'] = $row->item->description;
            $data['unit_type_id'] = $this->getUnitTypeId($row);
            $data['record_type'] = 'document_item';

            $data['total'] = $row->total;
            $data['item_id'] = $row->item_id;

            /*
            $data['total'] = $row->document->total;
            $data['item_id'] =$row->relation_item->id;
            */

            return $data;
        });

        $documents = $documents->merge($this->getSaleNotesReportProducts($cash));

        $documents = $documents->merge($this->getPurchasesReportProducts($cash));

        return compact("cash", "company", "documents", 'is_garage');

    }



    public function getSaleNotesReportProducts($cash)
    {

        $cd_sale_notes =  CashDocument::getSaleNoteIdsReport($cash);

        $sale_note_items = SaleNoteItem::with('sale_note')->whereIn('sale_note_id', $cd_sale_notes)->get();

        return collect($sale_note_items)->transform(function(SaleNoteItem $row){
            $item = $row->item;
            $data = $row->toArray();
            $data['item'] =$item;
            $data['unit_value']=$data['unit_value']??0;
            $data['sub_total'] =$data['unit_value'] * $data['quantity'];
            $data['number_full'] = $row->sale_note->number_full;
            $data['description'] = $row->item->description;
            $data['unit_type_id'] = $this->getUnitTypeId($row);
            $data['record_type'] = 'sale_note_item';
            
            $data['total'] = $row->total;
            $data['item_id'] = $row->item_id;

            /*
            $data['total'] = $row->sale_note->total;
            $data['item_id'] =$row->relation_item->id;
            */

            return $data;
        });

    }


    public function getPurchasesReportProducts($cash)
    {

        $cd_purchases =  CashDocument::getPurchaseIdsReport($cash);

        $purchase_items = PurchaseItem::with('purchase')->whereIn('purchase_id', $cd_purchases)->get();

        return collect($purchase_items)->transform(function(PurchaseItem $row){

            $item = $row->item;
            $data = $row->toArray();
            $data['item'] =$item;
            $data['unit_value']=$data['unit_value']??0;
            $data['sub_total'] =$data['unit_value'] * $data['quantity'];
            $data['number_full'] = $row->purchase->number_full;
            $data['description'] = $row->item->description;
            $data['unit_type_id'] = $this->getUnitTypeId($row);
            $data['record_type'] = 'purchase_item';

            $data['total'] = $row->total;
            $data['item_id'] = $row->item_id;

            /*
            $data['total'] = $row->purchase->total;
            $data['item_id'] =$row->purchase->id;
            */

            return $data;
        });

    }
    
    
    /**
     * @param  array $row
     * @return string
     */
    private function getUnitTypeId($row)
    {
        return $row->item->unit_type_id ?? null;
    }
}
