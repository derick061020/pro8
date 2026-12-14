<?php

namespace App\Console\Commands;

use App\Models\Tenant\Cash;
use App\Models\Tenant\CashMovement;
use App\Services\Tenant\CashLedger;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Modules\Finance\Models\GlobalPayment;
use Modules\Pos\Models\CashTransaction;

/**
 * Reconstruye el libro de caja a partir de los pagos ya registrados.
 *
 * Se ejecuta por tenant:
 *   php artisan tenancy:run cash-ledger:backfill --tenant=1
 *
 * Es idempotente: el indice unico sobre el pago de origen hace que volver a
 * ejecutarlo actualice las filas existentes en lugar de duplicarlas.
 */
class CashLedgerBackfillCommand extends Command
{
    protected $signature = 'cash-ledger:backfill
                            {--cash= : Reconstruir solo esta caja}
                            {--compare : Mostrar la diferencia contra el saldo que hoy calcula cada camino}
                            {--no-summary : No imprimir el resumen por caja (la migracion no lo muestra)}';

    protected $description = 'Reconstruye cash_movements desde los pagos con destino caja';

    public function handle(CashLedger $ledger)
    {
        // Todos los pagos, no solo los de destino caja: un cobro con tarjeta va
        // a su pasarela pero sigue siendo venta del turno. CashLedger decide a
        // que caja pertenece cada uno y descarta los que no son de ninguna.
        $query = GlobalPayment::query();

        if ($cash_id = $this->option('cash')) {
            $query->where(function ($q) use ($cash_id) {
                $q->where(function ($cash) use ($cash_id) {
                    $cash->where('destination_type', Cash::class)->where('destination_id', $cash_id);
                })->orWhere('destination_type', '!=', Cash::class);
            });
        }

        $total = $query->count();

        if ($total === 0) {
            $this->warn('No hay pagos registrados.');

            return self::SUCCESS;
        }

        $this->info("Procesando {$total} pagos...");
        $bar = $this->output->createProgressBar($total);

        $written = 0;
        $skipped = 0;

        // Cada lote se carga de una vez y se escribe en una sola transaccion:
        // con años de ventas, consultar y confirmar pago por pago es lo que
        // hacia que el reproceso tardara horas.
        $query->orderBy('id')->chunkById(500, function ($global_payments) use ($ledger, $bar, &$written, &$skipped) {
            $ledger->preload($global_payments);

            DB::connection('tenant')->transaction(function () use ($global_payments, $ledger, $bar, &$written, &$skipped) {
                foreach ($global_payments as $global_payment) {
                    try {
                        $ledger->record($global_payment) ? $written++ : $skipped++;
                    } catch (\Throwable $e) {
                        $skipped++;
                        $this->newLine();
                        $this->error("  pago {$global_payment->payment_type}#{$global_payment->payment_id}: {$e->getMessage()}");
                    }

                    $bar->advance();
                }

                // Los movimientos nuevos del lote, en un solo INSERT.
                foreach ($ledger->flush() as $source => $error) {
                    $written--;
                    $skipped++;
                    $this->newLine();
                    $this->error("  pago {$source}: {$error}");
                }
            });

            $ledger->forgetPreload();
        });

        $bar->finish();
        $this->newLine(2);
        $this->info("Movimientos registrados: {$written}");

        // El saldo inicial sale de cash.beginning_balance, no de CashTransaction.
        $opening = 0;

        Cash::when($cash_id, fn ($q) => $q->where('id', $cash_id))
            ->chunkById(500, function ($cashes) use ($ledger, &$opening) {
                DB::connection('tenant')->transaction(function () use ($cashes, $ledger, &$opening) {
                    foreach ($cashes as $cash) {
                        $ledger->syncOpeningBalance($cash) and $opening++;
                    }
                });
            });

        $this->info("Saldos iniciales registrados: {$opening}");

        // Restos de ejecuciones anteriores, cuando el saldo inicial se tomaba
        // del pago de CashTransaction.
        $stale = CashMovement::where('source_type', CashTransaction::class)->delete();

        if ($stale) {
            $this->warn("Movimientos obsoletos eliminados: {$stale}");
        }

        if ($skipped) {
            // Incluye el pago de CashTransaction, que a proposito no genera
            // movimiento. Cualquier familia realmente sin mapear queda en el log.
            $this->line("  Pagos sin movimiento propio: {$skipped}");
        }

        if (!$this->option('no-summary')) {
            $this->summary($ledger, $cash_id);
        }

        return self::SUCCESS;
    }


    /**
     * @return void
     */
    private function summary(CashLedger $ledger, $cash_id)
    {
        $cashes = Cash::when($cash_id, fn ($q) => $q->where('id', $cash_id))
                    ->whereIn('id', CashMovement::select('cash_id')->distinct())
                    ->orderBy('id')
                    ->get();

        $compare = $this->option('compare');
        $headers = ['Caja', 'Vendedor', 'Movs.', 'Ingreso efvo.', 'Egreso efvo.', 'Efectivo teórico', 'Otros medios'];

        if ($compare) {
            $headers[] = 'Saldo actual';
            $headers[] = 'Dif.';
        }

        $rows = [];

        foreach ($cashes as $cash) {
            $balance = $ledger->balance($cash);

            $row = [
                $cash->id,
                mb_strimwidth((string) optional($cash->user)->name, 0, 18, '…'),
                CashMovement::where('cash_id', $cash->id)->count(),
                number_format($balance['cash_income'], 2),
                number_format($balance['cash_egress'], 2),
                number_format($balance['expected_cash'], 2),
                number_format($balance['other_income'] - $balance['other_egress'], 2),
            ];

            if ($compare) {
                // Lo que hoy devuelve el camino que alimenta el listado y el cierre.
                $current = $cash->state
                    ? $cash->getCurrentTotals()['final_balance']
                    : (float) $cash->final_balance;

                $row[] = number_format($current, 2);
                $row[] = number_format($balance['expected_cash'] - $current, 2);
            }

            $rows[] = $row;
        }

        $this->newLine();
        $this->table($headers, $rows);
    }
}
