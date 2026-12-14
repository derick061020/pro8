<?php

namespace App\Observers;

use App\Models\Tenant\Cash;
use App\Services\Tenant\CashLedger;
use Illuminate\Support\Facades\Log;

/**
 * Mantiene el saldo inicial dentro del libro de caja.
 *
 * Hay tres pantallas que aperturan caja (web, app y restaurante). Enganchar en
 * el modelo evita que una de ellas se olvide del saldo inicial, que es
 * exactamente lo que pasa hoy con el resto de calculos.
 */
class CashObserver
{
    /**
     * La sucursal se fija al abrir, desde las tres pantallas que abren caja.
     *
     * Deducirla despues del usuario no sirve: si al cajero lo cambian de
     * sucursal, sus cajas pasadas se mudarian con el.
     */
    public function creating(Cash $cash)
    {
        if ($cash->establishment_id) {
            return;
        }

        $user = $cash->user_id ? \App\Models\Tenant\User::find($cash->user_id) : auth()->user();

        $cash->establishment_id = optional($user)->establishment_id;
    }

    public function saved(Cash $cash)
    {
        try {
            app(CashLedger::class)->syncOpeningBalance($cash);
        } catch (\Throwable $e) {
            Log::error('CashLedger: no se pudo registrar el saldo inicial', [
                'cash_id' => $cash->id,
                'error' => $e->getMessage(),
            ]);
        }

        // Anulaciones que llegaron con el cajero sin caja abierta (bajas que
        // SUNAT confirma de noche): se reflejan en su siguiente caja.
        if ($cash->wasRecentlyCreated && $cash->state) {
            try {
                app(CashLedger::class)->applyPendingAdjustments($cash);
            } catch (\Throwable $e) {
                Log::error('CashLedger: no se pudieron aplicar los ajustes pendientes', [
                    'cash_id' => $cash->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }
    }
}
