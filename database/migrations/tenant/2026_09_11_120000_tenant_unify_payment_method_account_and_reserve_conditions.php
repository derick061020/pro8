<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Una sola cuenta por metodo, y "Credito" y "Contado" como condiciones reservadas.
 *
 * 1. Un metodo usa la misma cuenta para cobrar y para pagar: el dinero entra y
 *    sale del mismo lugar. El origen separado obligaba a elegir dos veces lo
 *    mismo.
 * 2. "Credito" (09) y "Contado" (10) no son formas de pago, pero el sistema los
 *    usa como condicion: la nota de venta a credito se guarda con 09, y la
 *    importacion de pedidos y las cotizaciones comparan contra 10. Se ocultan
 *    del catalogo en lugar de borrarse. El catalogo por defecto anterior los
 *    habia borrado en las instalaciones nuevas: se restauran.
 * 3. Agora ahora se llama Sip. Solo en instalaciones nuevas: un cliente que ya
 *    factura conserva su catalogo tal cual.
 */
class TenantUnifyPaymentMethodAccountAndReserveConditions extends Migration
{
    private const RESERVED = [
        '09' => ['description' => 'Crédito', 'is_credit' => true],
        '10' => ['description' => 'Contado', 'is_credit' => false],
    ];

    public function up()
    {
        $schema = Schema::connection('tenant');
        $db = DB::connection('tenant');

        if (!$schema->hasColumn('payment_method_types', 'is_visible')) {
            $schema->table('payment_method_types', function (Blueprint $table) {
                $table->boolean('is_visible')->default(true)->after('is_active');
            });
        }

        // La tarjeta de la empresa tambien puede ser la cuenta de un metodo.
        $db->statement("ALTER TABLE payment_method_types MODIFY COLUMN allowed_destination_type ENUM('bank','wallet','gateway','card') NULL");

        foreach (self::RESERVED as $id => $attributes) {
            // PHP convierte la clave '10' en el entero 10, y comparar la columna
            // de texto con un numero obliga a MySQL a convertir cada id: uno como
            // 'C1' (metodo creado por el tenant) hace fallar la consulta.
            $id = (string) $id;

            if (!$db->table('payment_method_types')->where('id', $id)->exists()) {
                $db->table('payment_method_types')->insert([
                    'id' => $id,
                    'description' => $attributes['description'],
                    'sort_order' => 0,
                    'has_card' => false,
                    'number_days' => 0,
                    'is_credit' => $attributes['is_credit'],
                    'is_cash' => false,
                    'goes_to_cash_drawer' => false,
                    'is_payment_medium' => false,
                    'use_for_income' => false,
                    'use_for_expense' => false,
                    'is_active' => true,
                    'is_visible' => false,
                ]);
            }
        }

        $db->table('payment_method_types')
            ->whereIn('id', array_map('strval', array_keys(self::RESERVED)))
            ->update(['is_visible' => false]);

        if ($schema->hasColumn('payment_method_types', 'default_origin_id')) {
            // Un metodo solo para pagar conserva lo que tenia como origen.
            $db->table('payment_method_types')
                ->where('use_for_income', false)
                ->where('use_for_expense', true)
                ->whereNull('default_destination_id')
                ->whereNull('allowed_destination_type')
                ->update([
                    'default_destination_id' => DB::raw('default_origin_id'),
                    'allowed_destination_type' => DB::raw('allowed_origin_type'),
                ]);

            // Con una sola cuenta, tiene que servir para todo lo marcado: desde
            // una pasarela no se paga, y a la tarjeta de la empresa no se cobra.
            $no_payments = $db->table('bank_accounts')->where('allows_payments', false)->pluck('id')->all();
            $db->table('payment_method_types')
                ->where('use_for_expense', true)
                ->where(function ($query) use ($no_payments) {
                    $query->whereIn('default_destination_id', $no_payments)->orWhere('allowed_destination_type', 'gateway');
                })
                ->update(['use_for_expense' => false]);

            $no_income = $db->table('bank_accounts')->where('receives_income', false)->pluck('id')->all();
            $db->table('payment_method_types')
                ->where('use_for_income', true)
                ->where(function ($query) use ($no_income) {
                    $query->whereIn('default_destination_id', $no_income)->orWhere('allowed_destination_type', 'card');
                })
                ->update(['use_for_income' => false]);

            $schema->table('payment_method_types', function (Blueprint $table) {
                $table->dropForeign(['default_origin_id']);
                $table->dropColumn(['default_origin_id', 'allowed_origin_type']);
            });
        }

        if ($this->isNewInstall()) {
            $db->table('payment_method_types')->where('description', 'Agora')->update(['description' => 'Sip']);
        }
    }

    /**
     * @return bool
     */
    private function isNewInstall()
    {
        foreach (['documents', 'sale_notes'] as $table) {
            if (Schema::connection('tenant')->hasTable($table) && DB::connection('tenant')->table($table)->exists()) {
                return false;
            }
        }

        return true;
    }

    public function down()
    {
        $schema = Schema::connection('tenant');

        if (!$schema->hasColumn('payment_method_types', 'default_origin_id')) {
            $schema->table('payment_method_types', function (Blueprint $table) {
                $table->unsignedInteger('default_origin_id')->nullable()->after('use_for_expense');
                $table->enum('allowed_origin_type', ['bank', 'wallet', 'gateway', 'card'])->nullable()->after('default_origin_id');
                $table->foreign('default_origin_id')->references('id')->on('bank_accounts')->onDelete('set null');
            });
        }

        if ($schema->hasColumn('payment_method_types', 'is_visible')) {
            $schema->table('payment_method_types', function (Blueprint $table) {
                $table->dropColumn('is_visible');
            });
        }
    }
}
