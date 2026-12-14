<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Los pagos de gasto pasan al catalogo comun.
 *
 * Se agrega la columna nueva sin borrar expense_method_type_id: el historico
 * queda trazable y, si el mapeo fallara en algun cliente, el dato original
 * sigue ahi.
 */
class TenantLinkExpensePaymentsToPaymentMethods extends Migration
{
    /** Mapeo del catalogo de fabrica, por si el nombre no casa. */
    private const FALLBACK = ['1' => '01', '2' => '02', '3' => '03'];

    public function up()
    {
        if (!Schema::connection('tenant')->hasTable('expense_payments')) {
            return;
        }

        if (!Schema::connection('tenant')->hasColumn('expense_payments', 'payment_method_type_id')) {
            Schema::connection('tenant')->table('expense_payments', function (Blueprint $table) {
                $table->char('payment_method_type_id', 2)->nullable()->after('expense_method_type_id');
            });
        }

        // La columna vieja deja de escribirse pero se conserva: pasa a admitir
        // nulos para que un gasto nuevo no tenga que inventarle un valor de un
        // catalogo que ya no se usa.
        DB::connection('tenant')->statement(
            'ALTER TABLE expense_payments MODIFY COLUMN expense_method_type_id INT UNSIGNED NULL'
        );

        $connection = DB::connection('tenant');

        if (!Schema::connection('tenant')->hasTable('expense_method_types')) {
            return;
        }

        $methods = $connection->table('payment_method_types')
            ->get()
            ->keyBy(fn ($row) => mb_strtolower(trim($row->description)));

        foreach ($connection->table('expense_method_types')->get() as $old) {
            $description = mb_strtolower(trim($old->description));
            $description = str_contains($description, 'caja') ? 'efectivo' : $description;

            $new_id = optional($methods->get($description))->id
                ?? (self::FALLBACK[(string) $old->id] ?? null);

            if (!$new_id) {
                continue; // sin equivalente: se deja el original y no se inventa nada
            }

            $connection->table('expense_payments')
                ->where('expense_method_type_id', $old->id)
                ->update(['payment_method_type_id' => $new_id]);
        }
    }

    public function down()
    {
        if (Schema::connection('tenant')->hasTable('expense_payments')) {
            Schema::connection('tenant')->table('expense_payments', function (Blueprint $table) {
                $table->dropColumn('payment_method_type_id');
            });
        }
    }
}
