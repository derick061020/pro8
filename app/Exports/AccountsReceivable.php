<?php

namespace App\Exports;

use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Concerns\FromCollection;
use Illuminate\Contracts\View\View;
use Maatwebsite\Excel\Concerns\FromView;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\DocumentPayment;
use App\Models\Tenant\SaleNotePayment;
use App\Models\Tenant\Invoice;
use Carbon\Carbon;
use Modules\Finance\Traits\UnpaidTrait;


class AccountsReceivable implements FromView
{

    use UnpaidTrait;

    /**
     * @return \Illuminate\Support\Collection
     */
    public function view(): View
    {
        /**/

        // Las subconsultas van a la base de la empresa: sin la conexión tenant se iban a la
        // base central y Exportar Todo respondía error 500.
        $document_payments = DB::connection('tenant')->table('document_payments')
            ->select('document_id', DB::raw('SUM(payment) as total_payment'))
            ->groupBy('document_id');

        $documents = DB::connection('tenant')
            ->table('documents')
            ->join('persons', 'persons.id', '=', 'documents.customer_id')
            ->leftJoinSub($document_payments, 'payments', function ($join) {
                $join->on('documents.id', '=', 'payments.document_id');
            })
            ->leftJoinSub(Document::getQueryCreditNotes(), 'credit_notes', function ($join) {
                $join->on('documents.id', '=', 'credit_notes.affected_document_id');
            })
            ->whereIn('state_type_id', ['01', '03', '05', '07', '13'])
            ->whereIn('document_type_id', ['01', '03', '08'])
            ->select(DB::raw("documents.id as id, " .
                "DATE_FORMAT(documents.date_of_issue, '%Y/%m/%d') as date_of_issue, " .
                "persons.name as customer_name, persons.id as customer_id, documents.document_type_id," .
                "CONCAT(documents.series,'-',documents.number) AS number_full, " .
                "documents.total as total, " .
                "IFNULL(credit_notes.total_credit_notes, 0) as total_credit_notes, " .
                "IFNULL(payments.total_payment, 0) as total_payment, " .
                "'document' AS 'type', " . "documents.currency_type_id, " . "documents.exchange_rate_sale", "companies.trade_name"))
            ->where('total_canceled', 0);

        $sale_note_payments = DB::connection('tenant')->table('sale_note_payments')
            ->select('sale_note_id', DB::raw('SUM(payment) as total_payment'))
            ->groupBy('sale_note_id');

        $company = DB::connection('tenant')->table('companies')
            ->select('name', 'number')->get();

        $sale_notes = DB::connection('tenant')
            ->table('sale_notes')
            ->join('persons', 'persons.id', '=', 'sale_notes.customer_id')
            ->leftJoinSub($sale_note_payments, 'payments', function ($join) {
                $join->on('sale_notes.id', '=', 'payments.sale_note_id');
            })
            ->whereIn('state_type_id', ['01', '03', '05', '07', '13'])
            ->select(DB::raw("sale_notes.id as id, " .
                "DATE_FORMAT(sale_notes.date_of_issue, '%Y/%m/%d') as date_of_issue, " .
                "persons.name as customer_name, persons.id as customer_id, null as document_type_id," .
                "sale_notes.filename as number_full, " .
                "sale_notes.total as total, " .
                "null as total_credit_notes," .
                "IFNULL(payments.total_payment, 0) as total_payment, " .
                "'sale_note' AS 'type', " . "sale_notes.currency_type_id, " . "sale_notes.exchange_rate_sale"))
            ->where('sale_notes.changed', false)
            ->where('sale_notes.total_canceled', false);

        // Igual que la lista: quien no es administrador solo exporta sus propias deudas
        $user = auth()->user();
        if ($user && $user->type !== 'admin') {
            $documents->where('documents.user_id', $user->id);
            $sale_notes->where('sale_notes.user_id', $user->id);
        }

        $records = $documents->union($sale_notes)->get();




        // Lo que antes se consultaba por cada fila se trae una sola vez (UnpaidTrait)
        $preloaded = $this->preloadUnpaidData($records);

        $collection = collect($records)->transform(function ($row) use ($preloaded) {
            
            $total_to_pay = $this->getTotalToPay($row);
            // $total_to_pay = (float)$row->total - (float)$row->total_payment;
            $delay_payment = null;
            $date_of_due = null;

            if ($total_to_pay > 0) {
                if ($row->document_type_id) {

                    $invoice = $preloaded['invoices'][$row->id] ?? null;
                    if ($invoice) {
                        $due = Carbon::parse($invoice->date_of_due); // $invoice->date_of_due;
                        $date_of_due = $invoice->date_of_due->format('Y-m-d');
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
                'date_of_issue' => $row->date_of_issue,
                'customer_name' => $row->customer_name,
                'customer_id' => $row->customer_id,
                'number_full' => $row->number_full,
                'total' => number_format((float)$row->total, 2, ".", ""),
                'total_to_pay' => number_format($total_to_pay, 2, ".", ""),
                'type' => $row->type,
                'guides' => $guides,
                'date_payment_last' => ($date_payment_last) ? Carbon::parse($date_payment_last)->format('Y-m-d') : null,
                'delay_payment' => $delay_payment,
                'date_of_due' => $date_of_due,
                'currency_type_id' => $row->currency_type_id,
                'exchange_rate_sale' => (float)$row->exchange_rate_sale,
                "purchase_order" => $purchase_order,
                "web_platforms" => $web_platforms ,
            ];
//            }
        });

        return view('tenant.reports.no_paid.reportall_excel', ['records' => $collection->all(),
            'companies' => $company]);

        /*$clients = DB::connection('tenant')
                            ->table('documents')
                            ->join('persons', 'documents.customer_id', '=', 'persons.id')
                            ->join('companies', 'documents.user_id', '=', 'companies.id')
                            ->select('companies.trade_name','companies.number','date_of_issue', 'time_of_issue','filename','persons.name', 'total_value','total', DB::raw('CONCAT(documents.series, "-", documents.number) AS full_number'))
                            ->where('total_canceled', 0)->get();
        return view('tenant.reports.no_paid.reportall_excel', ['records' => $clients]);*/
    }

}
