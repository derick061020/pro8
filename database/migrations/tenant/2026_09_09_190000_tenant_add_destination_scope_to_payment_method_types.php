<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * A donde puede ir el dinero de cada metodo de pago.
 *
 * Hasta ahora cualquier metodo podia apuntar a cualquier destino: se podia
 * registrar una transferencia con destino CAJA GENERAL, o un Yape a la caja.
 * Ese dinero nunca estuvo en el cajon, pero el sistema lo sumaba ahi, y por eso
 * el arqueo no cuadraba nunca.
 *
 *   cash   efectivo: solo puede ir a caja
 *   bank   tarjeta, transferencia, billeteras: solo a una cuenta bancaria
 *   credit no hay cobro todavia; no se ofrece al registrar un pago
 *   any    ambiguo o creado por el tenant: decide el destino elegido
 */
class TenantAddDestinationScopeToPaymentMethodTypes extends Migration
{
    /** Catalogo estandar. Lo que no este aqui queda en 'any'. */
    private const SCOPES = [
        '01' => 'cash',   // Efectivo
        '02' => 'bank',   // Tarjeta de credito
        '03' => 'bank',   // Tarjeta de debito
        '04' => 'bank',   // Transferencia
        '05' => 'credit', // Factura a 30 dias
        '06' => 'bank',   // Tarjeta credito visa
        '08' => 'credit', // A 30 dias
        '09' => 'credit', // Credito
        '11' => 'bank',   // Yape
        // 07 "Contado contraentrega" y 10 "Contado" son condiciones de pago, no
        // medios: se quedan en 'any' y decide el destino que elija el usuario.
    ];

    public function up()
    {
        // Si una corrida anterior fallo en los UPDATE, la columna ya quedo creada
        // (el ALTER no se revierte) y la migracion no se registro.
        if (!Schema::hasColumn('payment_method_types', 'destination_scope')) {
            Schema::table('payment_method_types', function (Blueprint $table) {
                $table->enum('destination_scope', ['cash', 'bank', 'credit', 'any'])
                      ->default('any')
                      ->after('is_cash');
            });
        }

        foreach (self::SCOPES as $id => $scope) {
            // PHP convierte la clave '11' en el entero 11, y comparar la columna
            // de texto con un numero obliga a MySQL a convertir cada id: uno como
            // 'C1' (metodo creado por el tenant) hace fallar el UPDATE.
            DB::connection('tenant')->table('payment_method_types')
                ->where('id', (string) $id)
                ->update(['destination_scope' => $scope]);
        }

        // Cualquier metodo marcado como credito que no este en el catalogo
        // estandar tampoco debe ofrecerse al cobrar.
        DB::connection('tenant')->table('payment_method_types')
            ->where('is_credit', 1)
            ->where('destination_scope', 'any')
            ->update(['destination_scope' => 'credit']);
    }

    public function down()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->dropColumn('destination_scope');
        });
    }
}
