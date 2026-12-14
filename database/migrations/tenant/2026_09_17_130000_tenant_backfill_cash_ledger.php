<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

/**
 * Reconstruye el libro de caja de cada empresa al desplegar.
 *
 * Las cajas abiertas se concilian solas al listar, cerrar o imprimir; las
 * cerradas de antes del libro no. Aquí se completan una vez, en el mismo
 * despliegue, para que cualquier reporte histórico tenga sus movimientos.
 * También se retiran los préstamos bancarios, que dejan de pasar por caja.
 * Es idempotente: volver a correrlo no duplica nada.
 */
class TenantBackfillCashLedger extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('cash_movements') || ! Schema::hasTable('global_payments')) {
            return;
        }

        try {
            // Los préstamos se gestionan en finanzas, no en el arqueo.
            \App\Models\Tenant\CashMovement::whereIn('source_type', [
                \Modules\Expense\Models\BankLoanPayment::class,
                \Modules\Expense\Models\BankLoan::class,
            ])->delete();

            Artisan::call('cash-ledger:backfill', ['--no-summary' => true]);

            app(\App\Services\Tenant\CashLedger::class)->purgeOrphans();
        } catch (\Throwable $e) {
            // Un fallo aquí no debe detener el despliegue: el comando se puede
            // volver a correr a mano y las cajas abiertas se concilian solas.
            Log::error('Backfill del libro de caja en la migración', ['error' => $e->getMessage()]);
        }
    }

    public function down()
    {
        // Nada que revertir: el libro se puede reconstruir en cualquier momento.
    }
}
