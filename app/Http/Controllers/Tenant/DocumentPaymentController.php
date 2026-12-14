<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\DocumentPaymentRequest;
use App\Http\Requests\Tenant\DocumentRequest;
use App\Http\Resources\Tenant\DocumentPaymentCollection;
use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentPayment;
use App\Models\Tenant\PaymentMethodType;
use App\Exports\DocumentPaymentExport;
use Exception, Illuminate\Support\Facades\DB;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Modules\Finance\Traits\FinanceTrait;
use Modules\Finance\Traits\FilePaymentTrait;
use Carbon\Carbon;
use App\Models\Tenant\CashDocumentCredit;
use App\Models\Tenant\Cash;
use Illuminate\Http\Request;

class DocumentPaymentController extends Controller
{
    use FinanceTrait, FilePaymentTrait;

    public function records($document_id)
    {
        if (!Document::where('id', $document_id)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'No se encontró el comprobante solicitado.',
            ], 404);
        }

        $records = DocumentPayment::where('document_id', $document_id)->get();

        return new DocumentPaymentCollection($records);
    }

    public function tables()
    {
        return [
            'payment_method_types' => PaymentMethodType::getPaymentMethodTypes(),
            'payment_destinations' => $this->getPaymentDestinations(),
            'permissions' => auth()->user()->getPermissionsPayment()
        ];
    }

    public function document($document_id)
    {
        $document = Document::find($document_id);

        if (!$document) {
            return response()->json([
                'success' => false,
                'message' => 'No se encontró el comprobante solicitado.',
            ], 404);
        }

        if ($document->retention) {
            $total = $document->total - $document->retention->amount;
        } else {
            $total = $document->total;
        }

        $total_paid = collect($document->payments)->sum('payment');

        // $credit_notes_total = $document->getCreditNotesTotal();

        // La propina cobrada va dentro de los pagos: no es sobrepago. Lo que
        // rebajo una nota de credito ya no se debe.
        $credit_notes_total = $document->document_type_id === '07' ? 0 : (float) $document->getCreditNotesTotal();
        $total_difference = round($total + $document->collectedTipAmount() - $credit_notes_total - $total_paid, 2);

        return [
            'number_full' => $document->number_full,
            'document_type_id' => $document->document_type_id,
            'total_paid' => $total_paid,
            'total' => $total,
            'total_difference' => $total_difference,
            'currency_type_id' => $document->currency_type_id,
            'exchange_rate_sale' => (float) $document->exchange_rate_sale,
            'credit_notes_total' => $credit_notes_total,
            'external_id' => $document->external_id,
            'payment_condition_id' => $document->payment_condition_id,
            'is_voided' => $document->isVoidedOrRejected(),
            // Cuotas del credito, para mostrar cuanto cubren los pagos y cuanto falta de cada una
            'fees' => $document->fee()->orderBy('date')->orderBy('id')->get(['date', 'amount'])
                ->values()
                ->map(function ($fee, $index) {
                    return [
                        'number' => $index + 1,
                        'date' => $fee->date ? \Carbon\Carbon::parse($fee->date)->format('Y-m-d') : null,
                        'amount' => round((float) $fee->amount, 2),
                    ];
                }),
        ];

    }

    public function store(DocumentPaymentRequest $request)
    {
        // dd($request->all());

        $id = $request->input('id');

        $data = DB::connection('tenant')->transaction(function () use ($id, $request) {

            $record = DocumentPayment::firstOrNew(['id' => $id]);
            $record->fill($request->all());
            $this->assertNotDuplicatePayment($record, 'document_id');
            $record->save();
            // Sobre una nota de credito, el pago es una devolucion: sale dinero.
            $is_refund = Document::where('id', $request->document_id)->value('document_type_id') === '07';
            $this->createGlobalPayment($record, $request->all() + ['is_expense' => $is_refund, 'is_refund' => $is_refund]);
            $this->saveFiles($record, $request, 'documents');
            $this->createCashDocumentPayment($record,true);
            return $record;
        });

        $document_balance = (object)$this->document($request->document_id);

        // Antes era "< 1": un comprobante con S/ 0.99 pendientes se daba por cobrado.
        // Se usa el mismo criterio que las notas de venta (SaleNotePaymentController).
        if ($document_balance->total_difference <= 0) {

            $credit = CashDocumentCredit::where([
                ['status', 'PENDING'],
                ['document_id', $request->document_id]
            ])->first();

            if ($credit) {

                $cash = Cash::where([
                    ['user_id', auth()->id()],
                    ['state', true],
                ])->first();

                // Sin caja abierta el credito igual queda saldado; lo que no se
                // puede registrar es en que caja se termino de cobrar.
                $credit->status = 'PROCESSED';
                $credit->cash_id_processed = optional($cash)->id;
                $credit->save();

                // $req = [
                //     'document_id' => $request->document_id,
                //     'sale_note_id' => null
                // ];

                // $cash->cash_documents()->updateOrCreate($req);

            }

        }

        return [
            'success' => true,
            'message' => ($id) ? 'Pago editado con éxito' : 'Pago registrado con éxito',
            'id' => $data->id,
        ];
    }


    public function destroy($id)
    {
        $item = DocumentPayment::findOrFail($id);
        // Antes de soltar su enlace con la caja: si la caja esta cerrada no se borra.
        app(\App\Services\Tenant\CashLedger::class)->assertNotInClosedCash(DocumentPayment::class, $item->id, 'eliminar');
        $item->cashDocumentPayments()->delete();
        $item->delete();

        return [
            'success' => true,
            'message' => 'Pago eliminado con éxito'
        ];
    }

    /**
     * Lo que pasaria al eliminar un pago, para mostrarlo antes de confirmar.
     *
     * Si con este pago el comprobante al contado se queda sin pagos, se informa
     * tambien lo que cambiaria al pasarlo a credito: condicion, cuota, saldo,
     * vencimiento por metodo y en que caja se registraria el credito.
     */
    public function deletePreview($id)
    {
        $payment = DocumentPayment::with('payment_method_type')->findOrFail($id);
        $document = Document::findOrFail($payment->document_id);

        $movement_cash_id = \App\Models\Tenant\CashMovement::where('source_type', DocumentPayment::class)
            ->where('source_id', $payment->id)
            ->value('cash_id');
        $payment_cash = $movement_cash_id ? Cash::find($movement_cash_id) : null;

        $preview = [
            'payment' => [
                'id' => $payment->id,
                'amount' => (float) $payment->payment,
                'date_of_payment' => optional($payment->date_of_payment)->format('Y-m-d'),
                'method' => optional($payment->payment_method_type)->description,
                'cash' => $this->cashInfo($payment_cash),
            ],
            'blocked' => null,
            'leaves_empty' => !DocumentPayment::where('document_id', $document->id)->where('id', '!=', $payment->id)->exists(),
            'credit' => null,
        ];

        if ($payment_cash && !$payment_cash->state) {
            $preview['blocked'] = "El pago pertenece a la caja #{$payment_cash->id}, que ya está cerrada: no se puede eliminar.";

            return $preview;
        }

        if (!$preview['leaves_empty'] || $this->creditConversionBlock($document)) {
            return $preview;
        }

        $balance = round((float) $this->document($document->id)['total_difference'] + (float) $payment->payment, 2);

        if ($balance <= 0) {
            return $preview;
        }

        $issue = Carbon::parse($document->date_of_issue);
        $sale_cash = optional($document->cash_document)->cash;

        $preview['credit'] = [
            'number_full' => $document->number_full,
            'currency_type_id' => $document->currency_type_id,
            'total' => (float) $document->total,
            'balance' => $balance,
            'date_of_issue' => $issue->format('Y-m-d'),
            'has_fees' => $document->fee()->exists(),
            'sale_cash' => $this->cashInfo($sale_cash),
            'target_cash' => $this->cashInfo($this->creditCash($document)),
            'methods' => PaymentMethodType::where('is_credit', true)->orderBy('id')->get()
                ->map(fn ($m) => [
                    'id' => $m->id,
                    'description' => $m->description,
                    'number_days' => (int) $m->number_days,
                    'date_of_due' => $issue->copy()->addDays((int) $m->number_days)->format('Y-m-d'),
                ])->values(),
        ];

        return $preview;
    }

    /**
     * Por que un comprobante no puede pasar a credito (null si puede), sin
     * mirar sus pagos.
     */
    private function creditConversionBlock(Document $document)
    {
        if ($document->document_type_id === '07') {
            return 'Una nota de crédito no puede pasar a crédito.';
        }

        if ($document->isVoidedOrRejected()) {
            return 'El comprobante está anulado o rechazado.';
        }

        if (!in_array((string) $document->payment_condition_id, ['', '01'], true)) {
            return 'El comprobante ya está a crédito.';
        }

        return null;
    }

    /**
     * La caja donde se registra el credito: la de la venta si sigue abierta;
     * si ya cerro o no hay, la abierta del usuario.
     */
    private function creditCash(Document $document)
    {
        $cash = optional($document->cash_document)->cash;

        if (!$cash || !$cash->state) {
            $cash = Cash::where([['user_id', auth()->id()], ['state', true]])->first();
        }

        return $cash;
    }

    private function cashInfo($cash)
    {
        return $cash ? ['id' => $cash->id, 'closed' => !$cash->state] : null;
    }

    /**
     * Un comprobante al contado que se quedo sin pagos pasa a credito: condicion
     * 02, una cuota con un metodo de credito por el saldo y su registro en
     * creditos de caja, igual que si se hubiera emitido a credito.
     */
    public function convertToCredit(Request $request, $document_id)
    {
        $document = Document::with('invoice')->findOrFail($document_id);

        if ($blocked = $this->creditConversionBlock($document)) {
            return ['success' => false, 'message' => $blocked];
        }

        if ($document->payments()->exists()) {
            return ['success' => false, 'message' => 'El comprobante todavía tiene pagos registrados.'];
        }

        $method = PaymentMethodType::where('id', $request->input('payment_method_type_id'))
            ->where('is_credit', true)
            ->first();

        if (!$method) {
            return ['success' => false, 'message' => 'Seleccione un método de pago de crédito.'];
        }

        $amount = (float) $this->document($document->id)['total_difference'];

        if ($amount <= 0) {
            return ['success' => false, 'message' => 'El comprobante no tiene saldo pendiente.'];
        }

        DB::connection('tenant')->transaction(function () use ($document, $method, $amount) {
            $date_of_due = Carbon::parse($document->date_of_issue)
                ->addDays((int) $method->number_days)
                ->format('Y-m-d');

            $document->payment_condition_id = '02';
            $document->payment_method_type_id = $method->id;
            $document->total_canceled = false;
            $document->save();

            if ($document->invoice) {
                $document->invoice->date_of_due = $date_of_due;
                $document->invoice->save();
            }

            $document->fee()->delete();
            $document->fee()->create([
                'date' => $date_of_due,
                'currency_type_id' => $document->currency_type_id,
                'payment_method_type_id' => $method->id,
                'amount' => $amount,
            ]);

            $cash = $this->creditCash($document);

            if ($cash) {
                CashDocumentCredit::updateOrCreate(
                    ['cash_id' => $cash->id, 'document_id' => $document->id],
                    ['status' => 'PENDING', 'cash_id_processed' => null]
                );
            }
        });

        return [
            'success' => true,
            'message' => 'El comprobante pasó a crédito.',
        ];
    }

    public function initialize_balance()
    {

        DB::connection('tenant')->transaction(function () {

            $documents = Document::get();

            foreach ($documents as $document) {

                $total_payments = $document->payments->sum('payment');

                $balance = $document->total - $total_payments;

                if ($balance <= 0) {

                    $document->total_canceled = true;
                    $document->update();

                } else {

                    $document->total_canceled = false;
                    $document->update();
                }

            }

        });

        return [
            'success' => true,
            'message' => 'Acción realizada con éxito'
        ];
    }

    public function report($start, $end, $type = 'pdf')
    {
        $documents = DocumentPayment::whereBetween('date_of_payment', [$start, $end])->get();

        $records = collect($documents)->transform(function ($row) {
            return [
                'id' => $row->id,
                'date_of_payment' => $row->date_of_payment->format('d/m/Y'),
                'payment_method_type_description' => $row->payment_method_type->description,
                'destination_description' => ($row->global_payment) ? $row->global_payment->destination_description : null,
                'change' => $row->change,
                'payment' => $row->payment,
                'reference' => $row->reference,
                'customer' => $row->document->customer->name,
                'number' => $row->document->number_full,
                'voided_label' => \App\Exports\VoidedDocumentMark::label($row->document->state_type_id, $row->document->document_type_id),
                'total' => $row->document->total,
            ];
        });

        if ($type == 'pdf') {
            $pdf = PDF::loadView('tenant.document_payments.report', compact("records"));

            $filename = "Reporte_Pagos";

            return $pdf->stream($filename . '.pdf');
        } elseif ($type == 'excel') {
            $filename = "Reporte_Pagos";

            // $pdf = PDF::loadView('tenant.document_payments.report', compact("records"))->download($filename.'.xlsx');

            // return $pdf->stream($filename.'.xlsx');

            return (new DocumentPaymentExport)
                ->records($records)
                ->download($filename . Carbon::now() . '.xlsx');
        }

    }

}
