<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Separa las condiciones de pago de los medios de pago.
 *
 * payment_method_types mezcla dos catalogos distintos:
 *
 *   medios      Efectivo, tarjetas, transferencia, Yape  -> como se cobro
 *   condiciones Contado, Credito, A 30 dias, Factura a 30 dias -> cuando se cobra
 *
 * Las condiciones se ofrecian igual que un medio, asi que se podia registrar un
 * "pago" con metodo "Credito" o "Contado". "Contado" no dice nada sobre donde
 * fue el dinero, y por eso el arqueo no podia saber si estaba en el cajon.
 *
 * No se borran: las condiciones de credito siguen usandose donde corresponde
 * (cuotas de un comprobante, condicion de una nota de venta). Solo dejan de
 * ofrecerse como forma de cobro.
 */
class TenantSeparatePaymentConditionsFromMethods extends Migration
{
    /** Entradas del catalogo que son condicion de pago, no medio. */
    private const CONDITIONS = [
        '05', // Factura a 30 dias
        '07', // Contado contraentrega
        '08', // A 30 dias
        '09', // Credito
        '10', // Contado
    ];

    /** Metodo al que se reasignan los cobros mal etiquetados. */
    private const CASH_METHOD = '01';

    public function up()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->boolean('is_payment_medium')->default(true)->after('destination_scope');
        });

        $connection = DB::connection('tenant');

        $connection->table('payment_method_types')
            ->whereIn('id', self::CONDITIONS)
            ->update(['is_payment_medium' => false]);

        // Cualquier condicion de credito creada por el tenant tampoco es un medio.
        $connection->table('payment_method_types')
            ->where('is_credit', 1)
            ->update(['is_payment_medium' => false]);

        // Reetiquetar cobros historicos solo en instalaciones nuevas: en un
        // tenant en uso no se reescriben pagos que ya estan conciliados.
        foreach (['documents', 'sale_notes'] as $table) {
            if (Schema::connection('tenant')->hasTable($table)
                && $connection->table($table)->exists()) {
                return;
            }
        }

        $this->normalizeCashPaymentsRecordedAsConditions($connection);
    }

    /**
     * Cobros registrados con una condicion como metodo.
     *
     * Si el dinero fue a caja, se recibio en efectivo: se reetiquetan para que
     * el reporte diga como se cobro y no cuando. Los que fueron a una cuenta
     * bancaria se dejan como estan: no hay forma de deducir el medio y
     * cambiarlos seria inventar el dato.
     */
    private function normalizeCashPaymentsRecordedAsConditions($connection)
    {
        // Solo las condiciones "al contado": una condicion de credito no
        // aparece como metodo de un cobro salvo por un error de captura, y en
        // ese caso el importe si se cobro pero no se sabe con que medio.
        $non_credit_conditions = $connection->table('payment_method_types')
            ->whereIn('id', ['07', '10'])
            ->pluck('id')
            ->all();

        if (!$non_credit_conditions) {
            return;
        }

        $tables = [
            'document_payments' => \App\Models\Tenant\DocumentPayment::class,
            'sale_note_payments' => \App\Models\Tenant\SaleNotePayment::class,
            'quotation_payments' => \Modules\Sale\Models\QuotationPayment::class,
            'purchase_payments' => \App\Models\Tenant\PurchasePayment::class,
            'income_payments' => \Modules\Finance\Models\IncomePayment::class,
        ];

        foreach ($tables as $table => $payment_type) {
            if (!Schema::connection('tenant')->hasTable($table)) {
                continue;
            }

            $connection->table($table)
                ->whereIn('payment_method_type_id', $non_credit_conditions)
                ->whereExists(function ($query) use ($table, $payment_type) {
                    $query->selectRaw('1')
                        ->from('global_payments')
                        ->whereColumn('global_payments.payment_id', "{$table}.id")
                        ->where('global_payments.payment_type', $payment_type)
                        ->where('global_payments.destination_type', \App\Models\Tenant\Cash::class);
                })
                ->update(['payment_method_type_id' => self::CASH_METHOD]);
        }
    }

    public function down()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->dropColumn('is_payment_medium');
        });
    }
}
