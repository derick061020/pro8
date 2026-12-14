<?php

namespace App\Console\Commands;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Cash;
use App\Models\Tenant\Company;
use App\Models\Tenant\Person;
use App\Models\Tenant\User;
use App\Services\Tenant\CashLedger;
use App\Traits\DemoCatalogTrait;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Expense\Models\Expense;
use Modules\Expense\Models\ExpensePayment;
use Modules\Finance\Models\GlobalPayment;
use Modules\Finance\Models\Income;
use Modules\Finance\Models\IncomePayment;

/**
 * Datos para probar el saldo y los totales de Movimientos y Transacciones.
 *
 * Crea ingresos y gastos diversos de un mes, registrados en un orden distinto
 * al de sus fechas, con un cobro en dolares, uno a banco y uno con fecha
 * anterior al dia en que se registro. Todo queda marcado con la referencia
 * DEMO-SALDO y se borra con --limpiar.
 */
class DemoTransaccionesCommand extends Command
{
    use DemoCatalogTrait;

    public const REFERENCE = 'DEMO-SALDO';

    /** RUC del proveedor de demo: los gastos necesitan uno registrado. */
    public const SUPPLIER_NUMBER = '20999999991';

    protected $signature = 'demo:transacciones
                            {--tenant= : Tenant destino: id, uuid o dominio (ej. demo.pro9.test)}
                            {--mes= : Mes de los pagos en formato YYYY-MM (por defecto el anterior, para no dejar pagos en el futuro)}
                            {--limpiar : Borra los datos de demo en lugar de crearlos}';

    protected $description = 'Crea (o borra) ingresos y gastos de demo para probar el saldo de Movimientos y Transacciones';

    /**
     * Pagos de la demo, en el orden en que se registran (no es el de sus fechas).
     *
     * dia y hora: fecha del pago. registrado: dia en que se grabo, si fue otro.
     */
    private const ROWS = [
        ['tipo' => 'gasto', 'dia' => 9, 'hora' => '16:20', 'monto' => 1850.00, 'destino' => 'banco', 'persona' => 'Distribuidora Comercial Andina S.A.C.', 'detalle' => 'Pago de mercadería por transferencia'],
        ['tipo' => 'ingreso', 'dia' => 1, 'hora' => '09:15', 'monto' => 42.10, 'destino' => 'caja', 'persona' => 'Cliente varios', 'detalle' => 'Venta de bolsas'],
        ['tipo' => 'gasto', 'dia' => 3, 'hora' => '18:30', 'monto' => 21.40, 'destino' => 'caja', 'persona' => 'Bodega San Martín', 'detalle' => 'Útiles de limpieza'],
        ['tipo' => 'ingreso', 'dia' => 12, 'hora' => '11:05', 'monto' => 100.00, 'moneda' => 'USD', 'cambio' => 3.75, 'destino' => 'caja', 'persona' => 'Importaciones del Pacífico E.I.R.L.', 'detalle' => 'Adelanto en dólares'],
        ['tipo' => 'ingreso', 'dia' => 2, 'hora' => '10:40', 'monto' => 350.00, 'destino' => 'caja', 'persona' => 'Alquiler de local', 'detalle' => 'Alquiler del mes'],
        ['tipo' => 'gasto', 'dia' => 5, 'hora' => '08:00', 'monto' => 120.00, 'destino' => 'caja', 'registrado' => 7, 'persona' => 'Transportes Rápidos del Norte', 'detalle' => 'Flete registrado dos días después'],
        ['tipo' => 'ingreso', 'dia' => 15, 'hora' => '12:00', 'monto' => 2500.00, 'destino' => 'banco', 'persona' => 'Corporación Gastronómica Miraflores', 'detalle' => 'Depósito por servicio de catering'],
        ['tipo' => 'gasto', 'dia' => 4, 'hora' => '13:10', 'monto' => 65.50, 'destino' => 'caja', 'persona' => 'Luz del Sur', 'detalle' => 'Recibo de luz'],
        ['tipo' => 'ingreso', 'dia' => 6, 'hora' => '17:45', 'monto' => 180.00, 'destino' => 'caja', 'persona' => 'Cliente varios', 'detalle' => 'Venta de cajas'],
        ['tipo' => 'gasto', 'dia' => 10, 'hora' => '09:30', 'monto' => 300.00, 'destino' => 'caja', 'persona' => 'Personal de apoyo', 'detalle' => 'Pago de planilla semanal'],
        ['tipo' => 'ingreso', 'dia' => 8, 'hora' => '15:00', 'monto' => 95.90, 'destino' => 'caja', 'persona' => 'Cliente varios', 'detalle' => 'Venta de accesorios'],
        ['tipo' => 'gasto', 'dia' => 11, 'hora' => '19:10', 'monto' => 48.00, 'destino' => 'caja', 'persona' => 'Movistar', 'detalle' => 'Recarga de internet'],
        ['tipo' => 'ingreso', 'dia' => 13, 'hora' => '10:00', 'monto' => 410.00, 'destino' => 'caja', 'persona' => 'Cliente varios', 'detalle' => 'Venta por mayor'],
        ['tipo' => 'gasto', 'dia' => 14, 'hora' => '16:00', 'monto' => 75.00, 'destino' => 'caja', 'persona' => 'Ferretería El Constructor', 'detalle' => 'Repuestos'],
    ];

    public function handle(): int
    {
        $websites = $this->resolveTenants($this->option('tenant'));

        if ($websites->isEmpty()) {
            $this->error('Indica el tenant destino con --tenant=demo.pro9.test (o su id/uuid).');

            return self::FAILURE;
        }

        foreach ($websites as $website) {
            $this->useTenant($website);
            $this->line('== Tenant ' . $this->tenantLabel($website) . ' ==');

            $deleted = $this->clean();
            if ($deleted) {
                $this->line("  Borrados {$deleted} pagos de demo anteriores.");
            }

            if (!$this->option('limpiar')) {
                $this->seed();
            }
        }

        return self::SUCCESS;
    }

    private function seed(): void
    {
        $month = $this->option('mes') ?: now()->subMonthNoOverflow()->format('Y-m');
        $start = Carbon::parse($month . '-01');

        $cash = Cash::where('state', true)->orderByDesc('id')->first();
        $bank = BankAccount::where('currency_type_id', 'PEN')->first();
        $user = $cash ? User::find($cash->user_id) : User::where('type', 'admin')->first();

        if (!$cash) {
            $this->error('  No hay una caja abierta: abre una para que los pagos en efectivo entren al libro.');

            return;
        }
        if (!$bank) {
            $this->warn('  No hay cuenta bancaria en soles: los pagos "a banco" irán a caja.');
        }

        $soap_type_id = Company::active()->soap_type_id;
        $establishment_id = $cash->establishment_id ?: $user->establishment_id;

        $supplier = Person::firstOrCreate(
            ['type' => 'suppliers', 'number' => self::SUPPLIER_NUMBER],
            ['identity_document_type_id' => '6', 'name' => 'PROVEEDOR DEMO SALDO', 'country_id' => 'PE']
        );

        DB::connection('tenant')->transaction(function () use ($start, $cash, $bank, $user, $soap_type_id, $establishment_id, $supplier) {
            // Un segundo entre registros: el orden de grabacion queda claro
            $registered_at = now()->setTime(8, 0);

            foreach (self::ROWS as $row) {
                $paid_at = $start->copy()->day($row['dia'])->setTimeFromTimeString($row['hora']);
                $created_at = isset($row['registrado'])
                    ? $start->copy()->day($row['registrado'])->setTimeFromTimeString($row['hora'])
                    : $paid_at->copy();
                $currency = $row['moneda'] ?? 'PEN';
                $to_bank = $row['destino'] === 'banco' && $bank;

                $common = [
                    'user_id' => $user->id,
                    'soap_type_id' => $soap_type_id,
                    'establishment_id' => $establishment_id,
                    'currency_type_id' => $currency,
                    'external_id' => Str::uuid()->toString(),
                    'state_type_id' => '05',
                    'date_of_issue' => $paid_at->format('Y-m-d'),
                    'time_of_issue' => $paid_at->format('H:i:s'),
                    'exchange_rate_sale' => $row['cambio'] ?? 1,
                    'total' => $row['monto'],
                ];
                $pay = [
                    'date_of_payment' => $paid_at->format('Y-m-d'),
                    'payment_method_type_id' => $to_bank ? '04' : '01',
                    'reference' => self::REFERENCE,
                    'payment' => $row['monto'],
                ];

                if ($row['tipo'] === 'ingreso') {
                    $record = Income::create($common + [
                        'income_type_id' => 3,
                        'income_reason_id' => 1,
                        'customer' => $row['persona'],
                        'number' => (int) Income::max('number') + 1,
                    ]);
                    $payment = IncomePayment::create($pay + ['income_id' => $record->id, 'change' => 0]);
                } else {
                    $record = Expense::create($common + [
                        'expense_type_id' => 3,
                        'expense_reason_id' => 1,
                        'supplier_id' => $supplier->id,
                        'supplier' => ['name' => $row['persona'], 'number' => self::SUPPLIER_NUMBER],
                        'number' => 'DEMO-' . str_pad((string) ((int) Expense::count() + 1), 4, '0', STR_PAD_LEFT),
                    ]);
                    $payment = ExpensePayment::create($pay + ['expense_id' => $record->id]);
                }
                $record->items()->create(['description' => $row['detalle'], 'total' => $row['monto']]);

                // El observador del pago global escribe el libro con este created_at
                $global = new GlobalPayment([
                    'soap_type_id' => $soap_type_id,
                    'user_id' => $user->id,
                    'destination_type' => $to_bank ? BankAccount::class : Cash::class,
                    'destination_id' => $to_bank ? $bank->id : $cash->id,
                    'payment_type' => get_class($payment),
                    'payment_id' => $payment->id,
                ]);
                $global->created_at = $created_at;
                $global->updated_at = $registered_at;
                $global->save();

                $registered_at->addSecond();
            }
        });

        $this->info('  Creados ' . count(self::ROWS) . ' pagos de ' . $start->translatedFormat('F Y') . " (caja #{$cash->id}" . ($bank ? ", cuenta #{$bank->id}" : '') . ').');
        $this->line('  Abre Finanzas > Transacciones o Movimientos con el periodo de ese mes.');
        $this->line('  Saldo esperado al final: S/ ' . number_format($this->expectedBalance(), 2));
    }

    /**
     * Ingresos menos gastos, con el dolar al cambio de la demo.
     */
    private function expectedBalance(): float
    {
        return collect(self::ROWS)->sum(function ($row) {
            $amount = $row['monto'] * ($row['cambio'] ?? 1);

            return $row['tipo'] === 'ingreso' ? $amount : -$amount;
        });
    }

    /**
     * @return int pagos borrados
     */
    private function clean(): int
    {
        $ledger = app(CashLedger::class);
        $deleted = 0;

        DB::connection('tenant')->transaction(function () use ($ledger, &$deleted) {
            foreach ([IncomePayment::class => Income::class, ExpensePayment::class => Expense::class] as $payment_class => $record_class) {
                $payments = $payment_class::where('reference', self::REFERENCE)->get();
                $foreign = $payment_class === IncomePayment::class ? 'income_id' : 'expense_id';

                foreach ($payments as $payment) {
                    $ledger->forget($payment_class, $payment->id);
                    GlobalPayment::where('payment_type', $payment_class)->where('payment_id', $payment->id)->delete();
                    $record = $record_class::find($payment->{$foreign});
                    $payment->delete();
                    if ($record) {
                        $record->items()->delete();
                        $record->delete();
                    }
                    $deleted++;
                }
            }
        });

        Person::where('type', 'suppliers')->where('number', self::SUPPLIER_NUMBER)
            ->whereNotIn('id', Expense::whereNotNull('supplier_id')->select('supplier_id'))
            ->delete();

        return $deleted;
    }
}
