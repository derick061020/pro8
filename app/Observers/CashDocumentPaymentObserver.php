<?php

namespace App\Observers;

use App\Models\Tenant\CashDocumentPayment;
use App\Services\Tenant\CashLedger;
use Illuminate\Support\Facades\Log;

/**
 * Reintenta el registro en el libro cuando aparece el vinculo con la caja.
 *
 * Un cobro cuyo destino no es la caja (una tarjeta que va a su pasarela, un
 * Yape que va a su billetera) pertenece igual al turno, y ese vinculo lo da
 * cash_document_payments. Pero los controladores crean primero el pago global y
 * despues ese vinculo: cuando el observador de GlobalPayment intenta registrar
 * el movimiento, el vinculo todavia no existe y el cobro se quedaba fuera del
 * reporte.
 *
 * Con el destino en caja no pasaba, porque ahi la caja se sabe sin consultar
 * nada; por eso solo faltaban los cobros que no entran al cajon.
 */
class CashDocumentPaymentObserver
{
    public function created(CashDocumentPayment $cash_document_payment)
    {
        $payment = $this->resolvePayment($cash_document_payment);

        if (!$payment) {
            return;
        }

        try {
            $global_payment = $payment->global_payment;

            if ($global_payment) {
                app(CashLedger::class)->record($global_payment);
            }
        } catch (\Throwable $e) {
            Log::error('CashLedger: no se pudo registrar el movimiento al vincular la caja', [
                'cash_document_payment_id' => $cash_document_payment->id,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * @return mixed|null
     */
    private function resolvePayment(CashDocumentPayment $cash_document_payment)
    {
        if ($cash_document_payment->document_payment_id) {
            return \App\Models\Tenant\DocumentPayment::find($cash_document_payment->document_payment_id);
        }

        if ($cash_document_payment->sale_note_payment_id) {
            return \App\Models\Tenant\SaleNotePayment::find($cash_document_payment->sale_note_payment_id);
        }

        return null;
    }
}
