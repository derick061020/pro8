<?php

namespace Modules\Report\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;
use App\Models\Tenant\Catalogs\DocumentType;
use App\Models\Tenant\SalenotePayment;
use App\Models\Tenant\DocumentPayment;
use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\Series;
use App\Traits\LoadsCollectionRelations;

class StateAccountCollection extends ResourceCollection
{
    use LoadsCollectionRelations;


    public function toArray($request) {

        // Todo lo que antes se consultaba por cada fila se trae una sola vez para el listado.
        // El listado une comprobantes y notas de venta: el id de una fila puede ser de cualquiera de los dos.
        $rows = $this->loadCollectionRelations([
            'seller', 'person', 'invoice', 'note', 'quotation.sale_opportunity', 'affected_documents.document',
        ]);
        $ids = $rows->pluck('id')->all();

        $series = Series::whereIn('number', $rows->pluck('series')->unique()->values()->all())->get()->groupBy('number');
        $document_type_descriptions = DocumentType::pluck('description', 'id');
        $sale_note_document_type = DocumentType::find('80');
        $document_type_ids = Document::whereIn('id', $ids)->pluck('document_type_id', 'id');
        $document_payments = DocumentPayment::whereIn('document_id', $ids)
                                ->selectRaw('document_id, sum(payment) as total')
                                ->groupBy('document_id')
                                ->pluck('total', 'document_id');
        $sale_note_payments = SalenotePayment::whereIn('sale_note_id', $ids)
                                ->selectRaw('sale_note_id, sum(payment) as total')
                                ->groupBy('sale_note_id')
                                ->pluck('total', 'sale_note_id');
        $sale_note_due_dates = SaleNote::whereIn('id', $ids)->pluck('due_date', 'id');

        return $this->collection->transform(function($row, $key) use (
            $series,
            $document_type_descriptions,
            $sale_note_document_type,
            $document_type_ids,
            $document_payments,
            $sale_note_payments,
            $sale_note_due_dates
        ){

            //dd(get_class($row));
            $affected_document = null;
            $payment_state='';
            $description='';
            $type_description='';
            $date_of_due = null;
            $serie = optional($series->get($row->series))->first();
            $document_type_id = $serie ? $serie->document_type_id : null;
            // Comprobantes (factura, boleta, nota de crédito y de débito) frente a
            // notas de venta (80). Antes solo 01/03 iban aquí y una NC/ND caía en la
            // rama de notas de venta: "Undefined array key" y error 500.
            if($document_type_id !== '80'){

                $document_type_id = $document_type_ids[$row->id] ?? $document_type_id;

                if(in_array($document_type_id, ['07', '08']) && $row->note) {

                    $affected_series = ($row->note->affected_document) ? $row->note->affected_document->series : $row->note->data_affected_document->series;
                    $number = ($row->note->affected_document) ? $row->note->affected_document->number : $row->note->data_affected_document->number;
                    $affected_document = $affected_series . ' - ' . $number;
                }
                $total_paid = number_format($document_payments->get($row->id, 0), 2, '.', '');
                // La propina cobrada va dentro de los pagos.
                $payment_state = number_format(max(0, $row->total + (method_exists($row, 'collectedTipAmount') ? $row->collectedTipAmount() : 0) - $total_paid), 2, '.', '');

                $description=$row->state_type?$row->state_type->description:null;
                

                $type_description = $document_type_descriptions[$document_type_id] ?? '';
            }else{
                $document_type = $sale_note_document_type;

                $document_type_id = $document_type->id;

                $row->document_type = $document_type;
                /** @var SaleNote $row */

                $affected_document = null;
                
                if(in_array($document_type_id, ['07', '08']) && $row->note) {

                    $series = ($row->note->affected_document) ? $row->note->affected_document->series : $row->note->data_affected_document->series;
                    $number = ($row->note->affected_document) ? $row->note->affected_document->number : $row->note->data_affected_document->number;
                    $affected_document = $series . ' - ' . $number;
                }

                $total_paid = number_format($sale_note_payments->get($row->id, 0), 2, '.', '');
                // La propina cobrada va dentro de los pagos.
                $payment_state = number_format(max(0, $row->total + (method_exists($row, 'collectedTipAmount') ? $row->collectedTipAmount() : 0) - $total_paid), 2, '.', '');
                $description=$row->state_type?$row->state_type->description:null;
                $date_of_due = $sale_note_due_dates[$row->id];
                $type_description='NOTA DE VENTA';
                //dd($row);
            }

            $state = $row->state_type_id;

            $seller = $row->getSellerData();
            //dd($seller->name);
            return [
                'id' => $row->id,
                'group_id' => $row->group_id,
                'soap_type_id' => $row->soap_type_id,
                'soap_type_description' => isset($row->soap_type)?$row->soap_type->description:null,
                'date_of_issue' => $row->date_of_issue?$row->date_of_issue->format('Y-m-d'):null,
                'date_of_due' => (in_array($document_type_id, ['01', '03']) && $row->invoice && $row->invoice->date_of_due) ? $row->invoice->date_of_due->format('Y-m-d') : (($date_of_due) ? $date_of_due->format('Y-m-d') : null),
                'number' => $row->number_full,
                'customer_name' => isset($row->person) ? $row->person->name : null,
                'customer_number' => isset($row->person) ? $row->person->number : null,
                'currency_type_id' => $row->currency_type_id,
                'series' => $row->series,
                'establishment_id' => $row->establishment_id,
                'alone_number' => $row->number,
                'purchase_order' => $row->purchase_order,
                'guides' => !empty($row->guides)?(array)$row->guides:null,

                'total_exportation' => (in_array($document_type_id,['01','03', '07']) && in_array($row->state_type_id,['09','11'])) ? number_format(0,2, ".","") : number_format($row->total_exportation,2, ".",""),
                'total_exonerated' =>  (in_array($document_type_id,['01','03', '07']) && in_array($row->state_type_id,['09','11'])) ? number_format(0,2, ".","") : number_format($row->total_exonerated,2, ".",""),
                'total_unaffected' =>  (in_array($document_type_id,['01','03', '07']) && in_array($row->state_type_id,['09','11'])) ? number_format(0,2, ".","") : number_format($row->total_unaffected,2, ".",""),
                'total_free' =>  (in_array($document_type_id,['01','03', '07']) && in_array($row->state_type_id,['09','11'])) ? number_format(0,2, ".","") : number_format($row->total_free,2, ".",""),
                'total_taxed' => (in_array($document_type_id,['01','03', '07']) && in_array($row->state_type_id,['09','11'])) ? number_format(0,2, ".","") : number_format($row->total_taxed,2, ".",""),
                'total_igv' =>  (in_array($document_type_id,['01','03', '07']) && in_array($row->state_type_id,['09','11'])) ? number_format(0,2, ".","") : number_format($row->total_igv,2, ".",""),
                'total' =>  (in_array($document_type_id,['01','03', '07']) && in_array($row->state_type_id,['09','11'])) ? number_format(0,2, ".","") : number_format($row->total,2, ".",""),
                'total_isc' =>  (in_array($document_type_id,['01','03', '07']) && in_array($row->state_type_id,['09','11'])) ? number_format(0,2, ".","") : number_format($row->total_isc,2, ".",""),
                'total_charge' => $row->total_charge,
                'state_type_id' => $row->state_type_id,
                'state_type_description' => $description,
                'document_type_description' => $type_description,
                'document_type_id' => $document_type_id,
                'affected_document' => $affected_document,
                'user_name' => $seller->name ,
                'user_email' => $seller->email ,

                'notes' => (in_array($document_type_id, ['01', '03'])) ? $row->affected_documents->transform(function($row) {
                    return [
                        'id' => $row->id,
                        'document_id' => $row->document_id,
                        'note_type_description' => ($row->note_type == 'credit') ? 'NC':'ND',
                        'description' => $row->document->number_full,
                    ];
                }) : null,
                'quotation_number_full' => ($row->quotation) ? $row->quotation->number_full : '',
                'sale_opportunity_number_full' => isset($row->quotation->sale_opportunity) ? $row->quotation->sale_opportunity->number_full : '',
                'plate_number' => $row->plate_number,
                'payment_state' => $payment_state,
                'items' => $row->items->transform(function($row, $key) {
                    return [
                        'key' => $key + 1,
                        'id' => $row->id,
                        'description' => $row->item->description,
                        'quantity' => round($row->quantity,2)
                    ];
                }),

            ];
        });
    }
}
