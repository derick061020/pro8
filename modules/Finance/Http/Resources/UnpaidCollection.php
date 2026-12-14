<?php

namespace Modules\Finance\Http\Resources;

use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use Illuminate\Http\Resources\Json\ResourceCollection;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\DocumentPayment;
use App\Models\Tenant\SaleNotePayment;
use App\Models\Tenant\Invoice;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Modules\Finance\Traits\UnpaidTrait;
use App\CoreFacturalo\Helpers\Functions\GeneralPdfHelper;

class UnpaidCollection extends ResourceCollection
{

    use UnpaidTrait;

    /**
     * Transform the resource collection into an array.
     *
     * @param \Illuminate\Http\Request $request
     * @return array
     */
    public function toArray($request)
    {
        // Lo que antes se consultaba por cada fila se trae una sola vez para el listado
        $preloaded = $this->preloadUnpaidData($this->collection);

        return $this->collection->transform(function ($row, $key) use ($preloaded) {

            $total_to_pay = $this->getTotalToPay($row);
            // $total_to_pay = (float)$row->total - (float)$row->total_payment;

            $delay_payment = null;
            $date_of_due = null;
            $date_limit_payment = null;
            if ($total_to_pay > 0) {
                if ($row->document_type_id) {
                    $invoice = $preloaded['invoices'][$row->id] ?? null;
                    if ($invoice) {
                        // F.Vencimiento: plazo total del comprobante (no cambia al pagar cuotas)
                        $date_of_due = $invoice->date_of_due->format('d/m/Y');
                        // F.Limite de pago: proxima cuota pendiente; el atraso se cuenta desde aqui
                        $due = $this->getNextFeeDate($preloaded, $row->id, $total_to_pay) ?? Carbon::parse($invoice->date_of_due);
                        $date_limit_payment = $due->format('d/m/Y');
                        $now = Carbon::now();
                        if ($now > $due) {
                            $delay_payment = $now->diffInDays($due);
                        }
                    }
                } else {
                    $sale_note = $preloaded['sale_notes'][$row->id] ?? null;
                    if ($sale_note && $sale_note->due_date) {
                        $due = Carbon::parse($sale_note->due_date);
                        $date_of_due = $due->format('d/m/Y');
                        $date_limit_payment = $date_of_due;
                        $now = Carbon::now();
                        if ($now > $due) {
                            $delay_payment = $now->diffInDays($due);
                        }
                    }
                }
            }
            $guides = null;
            $date_payment_last = '';
            if ($row->document_type_id) {
                $guides = $this->getUnpaidGuides($preloaded, $row->id);
                $date_payment_last = $preloaded['document_payments'][$row->id] ?? null;
            } else {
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
                'date_of_issue' => Carbon::parse($row->date_of_issue)->format('d-m-Y'),
                'customer_name' => $row->customer_name,
                'customer_id' => $row->customer_id,
                'number_full' => $row->number_full,
                'total' => number_format((float) $row->total, 2, ".", ""),
                'total_to_pay' => number_format($total_to_pay, 2, ".", ""),
                'type' => $row->type,
                'guides' => $guides,
                'date_payment_last' => ($date_payment_last) ? Carbon::parse($date_payment_last)->format('Y-m-d') : null,
                'delay_payment' => $delay_payment,
                'date_of_due' => $date_of_due,
                'date_limit_payment' => $date_limit_payment,
                'currency_type_id' => $row->currency_type_id,
                'exchange_rate_sale' => (float) $row->exchange_rate_sale,
                "user_id" => $row->user_id,
                "username" => $row->username,
                "total_subtraction" => $row->total_subtraction,
                "total_credit_notes" => $this->getTotalCreditNote($row),
                "total_payment" => $row->total_payment,
                "web_platforms" => $web_platforms,
                "purchase_order" => $purchase_order,
                "retention_amount" => GeneralPdfHelper::setNumberFormat($this->getRetentionAmount($row)),
            ];
        });
    }
}
