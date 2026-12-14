<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Libro de caja: una fila por cada movimiento de dinero imputado a una caja.
 *
 * Sustituye a los cuatro calculos paralelos que hoy responden distinto a
 * "cuanto hay en caja" (Cash::getCurrentTotals, CashController@close,
 * CashSummaryBuilder y los scopes de GlobalPayment).
 *
 * La clave del diseno es el indice unico sobre el pago de origen: el mismo
 * pago no puede generar dos filas, asi que el doble conteo deja de ser
 * posible por estructura y no por cuidado al programar.
 */
class TenantCreateCashMovementsTable extends Migration
{
    public function up()
    {
        Schema::create('cash_movements', function (Blueprint $table) {

            $table->increments('id');

            // Caja a la que pertenece el dinero: la que estaba abierta cuando se
            // cobro, no aquella donde se emitio la venta.
            $table->unsignedInteger('cash_id');

            // Un unico instante. Fecha y hora en columnas separadas es lo que hoy
            // hace que un ingreso entre o salga del saldo segun la hora en que se
            // consulte, y lo que rompe las cajas que cruzan la medianoche.
            $table->dateTime('occurred_at');

            $table->enum('direction', ['income', 'egress']);

            // Que entra al cajon y que no. Es independiente del metodo de pago
            // declarado porque cada tipo de pago usa su propio catalogo
            // (los gastos, por ejemplo, usan expense_method_types).
            $table->enum('nature', ['cash', 'other']);

            // venta_contado, cobranza_credito, adelanto, servicio_tecnico,
            // ingreso_finanzas, saldo_inicial, gasto, compra, prestamo,
            // pago_prestamo, retiro, deposito, ajuste
            $table->string('concept', 32);

            // Metodo declarado, solo para el desglose del reporte. Ya no decide
            // si el movimiento es de caja.
            $table->string('payment_method_type_id', 4)->nullable();

            // Pago de origen. El UNIQUE de mas abajo es la garantia central.
            $table->string('source_type', 120)->nullable();
            $table->unsignedInteger('source_id')->nullable();

            $table->char('currency_type_id', 3)->default('PEN');
            $table->decimal('exchange_rate', 12, 6)->default(1);
            $table->decimal('amount', 14, 4);

            // Convertido en el momento del registro. Nadie vuelve a convertir al leer.
            $table->decimal('amount_pen', 14, 4);

            // Un movimiento nunca se borra ni se edita: se marca anulado cuando el
            // comprobante que lo origino se anula o se rechaza. El rastro se conserva.
            $table->enum('status', ['active', 'voided'])->default('active');
            $table->timestamp('voided_at')->nullable();
            $table->string('voided_reason', 120)->nullable();

            $table->unsignedInteger('user_id')->nullable();
            $table->string('reference', 60)->nullable();
            $table->string('description', 160)->nullable();

            $table->timestamps();

            $table->unique(['source_type', 'source_id'], 'cash_movements_source_unique');
            $table->index(['cash_id', 'status', 'nature', 'direction'], 'cash_movements_balance_index');
            $table->index('occurred_at');

            $table->foreign('cash_id')->references('id')->on('cash')->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('cash_movements');
    }
}
