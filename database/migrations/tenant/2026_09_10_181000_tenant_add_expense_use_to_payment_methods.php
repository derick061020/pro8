<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Un solo catalogo de medios de pago para cobros y para pagos.
 *
 * Los gastos tenian el suyo aparte (expense_method_types, 3 filas) y escribia
 * en la misma columna del libro con ids de otra serie: un gasto de S/50 contaba
 * en el efectivo teorico pero salia en cero en el desglose por metodo, asi que
 * dos tablas del mismo reporte no cuadraban.
 *
 * Ademas ese catalogo mezclaba conceptos: "CAJA GENERAL" no es una forma de
 * pagar, es de donde sale el dinero, y el formulario lo trataba con un id
 * incrustado para desactivar el campo de origen.
 *
 * El origen va aparte del destino a proposito. Una tarjeta cobrando entra por
 * la pasarela -es la tarjeta del cliente-; una tarjeta pagando sale de la
 * tarjeta de la empresa, que es otra cosa.
 */
class TenantAddExpenseUseToPaymentMethods extends Migration
{
    /** Lo que un negocio usa para pagar, salvo que diga lo contrario. */
    private const EXPENSE_DEFAULTS = ['01', '02', '03', '04'];

    public function up()
    {
        Schema::connection('tenant')->table('payment_method_types', function (Blueprint $table) {
            $table->boolean('use_for_income')->default(true)->after('is_payment_medium');
            $table->boolean('use_for_expense')->default(false)->after('use_for_income');
            $table->unsignedInteger('default_origin_id')->nullable()->after('use_for_expense');
            $table->enum('allowed_origin_type', ['bank', 'wallet', 'gateway', 'card'])
                  ->nullable()->after('default_origin_id');
            $table->foreign('default_origin_id')->references('id')->on('bank_accounts')->onDelete('set null');
        });

        $connection = DB::connection('tenant');

        // Una condicion de pago no cobra ni paga: dice cuando, no por donde.
        $connection->table('payment_method_types')
            ->where('is_payment_medium', false)
            ->update(['use_for_income' => false]);

        $this->markExpenseMethods($connection);
    }

    /**
     * Se marcan para pagos los que el cliente ya usaba en gastos, mapeados por
     * nombre; asi no pierde ni gana opciones respecto de lo que tenia.
     *
     * @return void
     */
    private function markExpenseMethods($connection)
    {
        if (!Schema::connection('tenant')->hasTable('expense_method_types')) {
            $connection->table('payment_method_types')
                ->whereIn('id', self::EXPENSE_DEFAULTS)
                ->update(['use_for_expense' => true]);

            return;
        }

        $marked = 0;

        foreach ($connection->table('expense_method_types')->get() as $old) {
            // "CAJA GENERAL" era el origen disfrazado de metodo: su equivalente
            // como forma de pago es el efectivo.
            $description = mb_strtolower(trim($old->description));
            $description = str_contains($description, 'caja') ? 'efectivo' : $description;

            $marked += $connection->table('payment_method_types')
                ->whereRaw('LOWER(description) = ?', [$description])
                ->update(['use_for_expense' => true]);
        }

        // Un catalogo de gastos que no mapea con nada dejaria al cliente sin
        // ninguna forma de pagar: se cae a los de siempre.
        if ($marked === 0) {
            $connection->table('payment_method_types')
                ->whereIn('id', self::EXPENSE_DEFAULTS)
                ->update(['use_for_expense' => true]);
        }
    }

    public function down()
    {
        Schema::connection('tenant')->table('payment_method_types', function (Blueprint $table) {
            $table->dropForeign(['default_origin_id']);
            $table->dropColumn(['use_for_income', 'use_for_expense', 'default_origin_id', 'allowed_origin_type']);
        });
    }
}
