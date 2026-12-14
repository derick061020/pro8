<?php

namespace App\Observers;

use App\Services\Tenant\CashLedger;
use Illuminate\Support\Facades\Log;
use Modules\Finance\Models\GlobalPayment;

/**
 * Alimenta el libro de caja.
 *
 * Todo pago del sistema pasa por createGlobalPayment (20 puntos de llamada) y
 * ahi es donde se decide su destino, asi que enganchar aqui cubre comprobantes,
 * notas de venta, compras, gastos, cotizaciones, servicios tecnicos, ingresos,
 * prestamos y lo que se agregue mas adelante, sin tocar 20 controladores.
 */
class GlobalPaymentObserver
{
    public function created(GlobalPayment $global_payment)
    {
        $this->sync($global_payment);
    }

    public function updated(GlobalPayment $global_payment)
    {
        $this->sync($global_payment);
    }

    /**
     * El libro se escribe en paralelo mientras el saldo lo siguen calculando los
     * caminos antiguos. Un fallo aqui no puede tumbar el registro de un pago:
     * queda en el log y el backfill lo recupera.
     */
    private function sync(GlobalPayment $global_payment)
    {
        try {
            app(CashLedger::class)->record($global_payment);
        } catch (\Throwable $e) {
            Log::error('CashLedger: no se pudo registrar el movimiento', [
                'global_payment_id' => $global_payment->id,
                'payment_type' => $global_payment->payment_type,
                'payment_id' => $global_payment->payment_id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
