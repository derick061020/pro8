<?php

namespace App\Services\Crud;

use App\Models\Tenant\Cash;
use App\Models\Tenant\CashDocumentCredit;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\PurchasePayment;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNotePayment;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Modules\Expense\Models\Expense;
use Modules\Expense\Models\ExpensePayment;
use Modules\Finance\Traits\FinanceTrait;

/**
 * Pagos de gastos, compras y notas de venta para la API, por el mismo camino
 * que los controladores web (ExpensePaymentController, PurchasePaymentController,
 * SaleNotePaymentController):
 *
 *  - el pago se guarda y createGlobalPayment() decide su destino y aplica las
 *    reglas de caja (fecha futura, moneda de la cuenta, caja abierta, saldo de
 *    la caja para egresos, sobrepago); GlobalPaymentObserver escribe el libro;
 *  - eliminar pasa por el evento deleting de GlobalPaymentServiceProvider, que
 *    borra el movimiento del libro y se niega si la caja ya está cerrada.
 *
 * No se gestionan archivos adjuntos (payment_file) ni se regenera el PDF de la
 * nota de venta: se vuelve a generar al imprimirla (SaleNoteController@toPrint).
 */
class PaymentCrudService
{
    use FinanceTrait;

    /** [modelo padre, modelo del pago, columna del padre, es egreso] */
    public const TYPES = [
        'expense' => [Expense::class, ExpensePayment::class, 'expense_id', true],
        'purchase' => [Purchase::class, PurchasePayment::class, 'purchase_id', true],
        'sale_note' => [SaleNote::class, SaleNotePayment::class, 'sale_note_id', false],
    ];

    public function paymentsOf(string $type, Model $parent)
    {
        [, $payment_class, $column] = self::TYPES[$type];

        return $payment_class::with(['payment_method_type', 'global_payment.destination'])
            ->where($column, $parent->id)
            ->orderBy('id')
            ->get();
    }

    public function store(string $type, Model $parent, array $data): Model
    {
        [, $payment_class, $column, $is_expense] = self::TYPES[$type];

        return DB::connection('tenant')->transaction(function () use ($type, $parent, $data, $payment_class, $column, $is_expense) {
            $data[$column] = $parent->id;

            // Clientes con el catálogo viejo de gastos: "1" era CAJA GENERAL
            if ($type === 'expense' && empty($data['payment_method_type_id']) && (string) ($data['expense_method_type_id'] ?? '') === '1') {
                $data['payment_destination_id'] = 'cash';
            }

            $payment = new $payment_class();
            $payment->fill($data);
            $this->assertNotDuplicatePayment($payment, $column);
            $payment->save();

            $this->createGlobalPayment($payment, $is_expense ? $data + ['is_expense' => true] : $data);

            if ($type === 'sale_note') {
                $this->createCashDocumentPayment($payment, false);
                $this->refreshSaleNotePaid($parent->fresh());
            }

            return $payment->fresh(['payment_method_type', 'global_payment.destination']);
        });
    }

    public function delete(string $type, Model $payment): void
    {
        DB::connection('tenant')->transaction(function () use ($type, $payment) {
            if ($type === 'sale_note') {
                $payment->cashDocumentPayments()->delete();
            }

            $payment->delete();

            if ($type === 'sale_note') {
                $sale_note = SaleNote::find($payment->sale_note_id);
                if ($sale_note) {
                    $sale_note->total_canceled = false;
                    $sale_note->save();
                    $this->refreshSaleNotePaid($sale_note);
                }
            }
        });
    }

    /**
     * Total, pagado y pendiente del registro (la propina cobrada de una NV va
     * dentro de los pagos, igual que SaleNotePaymentController@document).
     */
    public function summary(string $type, Model $parent): array
    {
        $total = (float) $parent->total;
        if ($type === 'sale_note') {
            $total += (float) $parent->collectedTipAmount();
        }

        $paid = round((float) $this->paymentsOf($type, $parent)->sum('payment'), 2);

        return [
            'total' => round($total, 2),
            'total_paid' => $paid,
            'total_difference' => round($total - $paid, 2),
        ];
    }

    /**
     * Marca la NV pagada o pendiente y, si quedó pagada, procesa su crédito
     * pendiente en la caja abierta del usuario.
     */
    private function refreshSaleNotePaid(SaleNote $sale_note): void
    {
        $summary = $this->summary('sale_note', $sale_note);
        $sale_note->total_canceled = $summary['total_difference'] <= 0;
        $sale_note->save();

        if (!$sale_note->total_canceled) {
            return;
        }

        $credit = CashDocumentCredit::where([['status', 'PENDING'], ['sale_note_id', $sale_note->id]])->first();
        $cash = $credit ? Cash::where([['user_id', auth()->id()], ['state', true]])->first() : null;

        if ($credit && $cash) {
            $credit->status = 'PROCESSED';
            $credit->cash_id_processed = $cash->id;
            $credit->save();
        }
    }
}
