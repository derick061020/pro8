<?php

namespace App\Observers;

use App\Services\Tenant\CashLedger;

/**
 * Anular una nota de venta, compra, gasto, ingreso o cotizacion saca su dinero
 * de la caja.
 *
 * Solo los comprobantes lo hacian: el resto marcaba el estado como anulado y
 * sus pagos seguian sumando en el arqueo.
 */
class VoidableRecordObserver
{
    // Antes se bloqueaba anular si el cobro estaba en una caja cerrada y quien
    // anulaba no tenia caja abierta. Ahora el libro deja la anulacion pendiente
    // y la refleja en la siguiente caja del cajero: la caja cerrada no cambia y
    // un supervisor sin caja puede anular.

    public function updated($record)
    {
        if ($record->wasChanged('state_type_id')) {
            app(CashLedger::class)->syncRecordStatus($record);
        }
    }
}
