<?php

namespace Modules\Finance\Traits;

use App\Models\Tenant\Document;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\DocumentPayment;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNotePayment;
use App\Models\Tenant\Invoice;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

trait UnpaidTrait
{

    public function transformRecords($records) {

        // Lo que antes se consultaba por cada fila se trae una sola vez
        $preloaded = $this->preloadUnpaidData($records);

        return $records->transform(function($row, $key) use ($preloaded) {

            $total_to_pay = $this->getTotalToPay($row);
            // $total_to_pay = (float)$row->total - (float)$row->total_payment;
            $delay_payment = null;
            $date_of_due = null;
            $date_limit_payment = null;

            if($total_to_pay > 0) {
                if($row->document_type_id){

                    $invoice = $preloaded['invoices'][$row->id] ?? null;
                    if($invoice)
                    {
                        $date_of_due = $invoice->date_of_due->format('Y/m/d');
                        // atraso desde la proxima cuota pendiente (o el vencimiento si no hay cuotas)
                        $due = $this->getNextFeeDate($preloaded, $row->id, $total_to_pay) ?? Carbon::parse($invoice->date_of_due);
                        $date_limit_payment = $due->format('Y/m/d');
                        $now = Carbon::now();

                        if($now > $due){

                            $delay_payment = $now->diffInDays($due);
                        }


                    }
                }
            }

            $guides = null;
            $date_payment_last = '';

            if($row->document_type_id){
                $guides = $this->getUnpaidGuides($preloaded, $row->id);

                $date_payment_last = $preloaded['document_payments'][$row->id] ?? null;
            }
            else{
                $date_payment_last = $preloaded['sale_note_payments'][$row->id] ?? null;
            }
            $purchase_order = null;
            if ($row->type == 'document') {
                $web_platforms = $this->getUnpaidWebPlatforms($preloaded, 'document', $row->id);
                $purchase_order = $preloaded['documents'][$row->id]->purchase_order;
            } elseif ($row->type == 'sale_note') {
                $web_platforms = $this->getUnpaidWebPlatforms($preloaded, 'sale_note', $row->id);
                $purchase_order = $preloaded['sale_notes'][$row->id]->purchase_order;
            } else {
                $web_platforms = new \Illuminate\Database\Eloquent\Collection();
            }
            return [
                'id' => $row->id,
                'date_of_issue' => $row->date_of_issue,
                'customer_name' => $row->customer_name,
                'customer_id' => $row->customer_id,
                'number_full' => $row->number_full,
                'total' => number_format((float) $row->total,2, ".", ""),
                'total_to_pay' => number_format($total_to_pay,2, ".", ""),
                'type' => $row->type,
                'guides' => $guides,
                'date_payment_last' => ($date_payment_last) ? Carbon::parse($date_payment_last)->format('Y-m-d') : null,
                'delay_payment' => $delay_payment,
                'date_of_due' =>  $date_of_due,
                'date_limit_payment' => $date_limit_payment,
                'currency_type_id' => $row->currency_type_id,
                'exchange_rate_sale' => (float)$row->exchange_rate_sale,
                "user_id"=> $row->user_id,
                "username" => $row->username,
                "total_subtraction" => $row->total_subtraction,
                "total_payment" => $row->total_payment,
                "purchase_order" => $purchase_order,
                "web_platforms" => $web_platforms ,
                "total_credit_notes" => $this->getTotalCreditNote($row) ,
                "retention_amount" => $this->getRetentionAmount($row),
            ];

        });

    }
    

    /**
     * Datos relacionados a las filas de cuentas por cobrar, consultados una sola vez
     * (vencimientos, guias, ultimo pago, orden de compra y plataformas web).
     *
     * @param  \Illuminate\Support\Collection $records
     * @return array
     */
    public function preloadUnpaidData($records)
    {
        $rows = collect($records);

        // mismas condiciones que usa cada fila para decidir si es comprobante o nota de venta
        $invoice_document_ids = $rows->filter(function ($row) { return $row->document_type_id; })->pluck('id')->unique()->values()->all();
        $payment_sale_note_ids = $rows->filter(function ($row) { return !$row->document_type_id; })->pluck('id')->unique()->values()->all();
        $document_ids = $rows->where('type', 'document')->pluck('id')->unique()->values()->all();
        $sale_note_ids = $rows->where('type', 'sale_note')->pluck('id')->unique()->values()->all();

        $invoices = [];
        if ($invoice_document_ids) {
            foreach (Invoice::whereIn('document_id', $invoice_document_ids)->get() as $invoice) {
                // equivale al first() por comprobante
                if (!isset($invoices[$invoice->document_id])) $invoices[$invoice->document_id] = $invoice;
            }
        }

        $dispatches = collect();
        if ($invoice_document_ids) {
            $dispatches = Dispatch::whereFilterWithOutRelations()
                ->whereIn('reference_document_id', $invoice_document_ids)
                ->orderBy('series')
                ->orderBy('number', 'desc')
                ->get()
                ->groupBy('reference_document_id');
        }

        // fecha del ultimo pago: el mayor date_of_payment, igual que ordenar desc y tomar el primero
        $document_payments = $invoice_document_ids
            ? DB::connection('tenant')->table('document_payments')
                ->whereIn('document_id', $invoice_document_ids)
                ->whereNotNull('date_of_payment')
                ->groupBy('document_id')
                ->select('document_id', DB::raw('MAX(date_of_payment) as date_of_payment'))
                ->pluck('date_of_payment', 'document_id')->all()
            : [];

        $sale_note_payments = $payment_sale_note_ids
            ? DB::connection('tenant')->table('sale_note_payments')
                ->whereIn('sale_note_id', $payment_sale_note_ids)
                ->whereNotNull('date_of_payment')
                ->groupBy('sale_note_id')
                ->select('sale_note_id', DB::raw('MAX(date_of_payment) as date_of_payment'))
                ->pluck('date_of_payment', 'sale_note_id')->all()
            : [];

        $documents = $document_ids
            ? DB::connection('tenant')->table('documents')->whereIn('id', $document_ids)->get(['id', 'purchase_order'])->keyBy('id')->all()
            : [];

        $sale_note_due_ids = array_values(array_unique(array_merge($sale_note_ids, $payment_sale_note_ids)));
        $sale_notes = $sale_note_due_ids
            ? DB::connection('tenant')->table('sale_notes')->whereIn('id', $sale_note_due_ids)->get(['id', 'purchase_order', 'due_date'])->keyBy('id')->all()
            : [];

        $document_items = $document_ids
            ? DB::connection('tenant')->table('document_items')->whereIn('document_id', $document_ids)->get(['document_id', 'item_id'])->groupBy('document_id')
            : collect();

        $sale_note_items = $sale_note_ids
            ? DB::connection('tenant')->table('sale_note_items')->whereIn('sale_note_id', $sale_note_ids)->get(['sale_note_id', 'item_id'])->groupBy('sale_note_id')
            : collect();

        // plataformas web de todos los items involucrados (misma consulta de getPlatformThroughItems, para todo el listado)
        $item_ids = $document_items->flatten(1)->pluck('item_id')
            ->merge($sale_note_items->flatten(1)->pluck('item_id'))
            ->filter()->unique()->values()->all();

        $web_platforms = collect();
        if ($item_ids) {
            $web_platform_table_name = (new \Modules\Item\Models\WebPlatform())->getTable();
            $item_table_name = (new \App\Models\Tenant\Item())->getTable();
            $web_platforms = DB::connection('tenant')->table($web_platform_table_name)
                ->leftJoin($item_table_name, "$web_platform_table_name.id", '=', "$item_table_name.web_platform_id")
                ->whereIn("$item_table_name.id", $item_ids)
                ->select("$web_platform_table_name.id", "$web_platform_table_name.name", "$item_table_name.id as item_id")
                ->get();
        }

        // cuotas de los comprobantes a credito, en orden de fecha
        $document_fees = $invoice_document_ids
            ? DB::connection('tenant')->table('document_fee')
                ->whereIn('document_id', $invoice_document_ids)
                ->orderBy('date')->orderBy('id')
                ->get(['document_id', 'date', 'amount'])
                ->groupBy('document_id')
            : collect();

        return compact('invoices', 'dispatches', 'document_payments', 'sale_note_payments', 'documents', 'sale_notes', 'document_items', 'sale_note_items', 'web_platforms', 'document_fees');
    }

    /**
     * Fecha de la proxima cuota pendiente del comprobante.
     *
     * Los cobros no se asocian a una cuota, asi que lo pendiente (total_to_pay) se
     * asigna a las ultimas cuotas: recorriendo desde la ultima hacia atras, la cuota
     * en la que lo acumulado alcanza lo pendiente es la proxima por pagar. Asi un pago
     * inicial, notas de credito o retenciones no desplazan el calculo.
     * Sin cuotas devuelve null (se usa la fecha de vencimiento del comprobante).
     *
     * @param  array $preloaded
     * @param  int $document_id
     * @param  float $total_to_pay
     * @return \Carbon\Carbon|null
     */
    public function getNextFeeDate($preloaded, $document_id, $total_to_pay)
    {
        $fees = isset($preloaded['document_fees']) ? $preloaded['document_fees']->get($document_id) : null;

        if (!$fees || $fees->isEmpty() || $total_to_pay <= 0) return null;

        $accumulated = 0;
        foreach ($fees->reverse() as $fee) {
            $accumulated += (float) $fee->amount;
            if ($accumulated >= $total_to_pay - 0.01) {
                return Carbon::parse($fee->date);
            }
        }

        // lo pendiente supera la suma de cuotas: la primera cuota sigue pendiente
        return Carbon::parse($fees->first()->date);
    }


    /**
     * Guias del comprobante, mismo formato que se armaba por fila
     *
     * @param  array $preloaded
     * @param  int $document_id
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getUnpaidGuides($preloaded, $document_id)
    {
        $dispatches = $preloaded['dispatches']->get($document_id);

        if (!$dispatches) return new \Illuminate\Database\Eloquent\Collection();

        return (new \Illuminate\Database\Eloquent\Collection($dispatches->all()))->transform(function($item) {
            return [
                'id' => $item->id,
                'external_id' => $item->external_id,
                'number' => $item->number_full,
                'date_of_issue' => $item->date_of_issue->format('Y-m-d'),
                'date_of_shipping' => $item->date_of_shipping->format('Y-m-d'),
                'download_external_xml' => $item->download_external_xml,
                'download_external_pdf' => $item->download_external_pdf,
            ];
        });
    }


    /**
     * Equivale a getPlatformThroughItems() del comprobante / nota de venta usando lo ya consultado
     *
     * @param  array $preloaded
     * @param  string $type
     * @param  int $id
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getUnpaidWebPlatforms($preloaded, $type, $id)
    {
        $items = $type == 'document' ? $preloaded['document_items']->get($id) : $preloaded['sale_note_items']->get($id);
        $item_ids = $items ? $items->pluck('item_id')->all() : [];

        $web_platforms = $preloaded['web_platforms']->filter(function ($row) use ($item_ids) {
            return in_array($row->item_id, $item_ids);
        })->map(function ($row) {
            return (new \Modules\Item\Models\WebPlatform())->newFromBuilder(['id' => $row->id, 'name' => $row->name]);
        });

        return new \Illuminate\Database\Eloquent\Collection($web_platforms->values()->all());
    }


    /**
     * Obtener total por cobrar
     *
     * @param  object $row
     * @return float
     */
    public function getTotalToPay($row)
    {
        return (float)$row->total - (float)$row->total_payment - (float) $this->getTotalCreditNote($row) - (float) $this->getRetentionAmount($row);
    }


    /**
     * Validar y obtener total nota credito
     *
     * @param  object $row
     * @return float
     */
    public function getTotalCreditNote($row)
    {
        return ($row->total_credit_notes ?? 0);
    }

    
    /**
     * Validar y obtener total retencion
     *
     * @param  object $row
     * @return float
     */
    public function getRetentionAmount($row)
    {
        return $row->retention_amount ?? 0;
    }

}
