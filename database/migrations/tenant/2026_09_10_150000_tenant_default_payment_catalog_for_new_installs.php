<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Catalogo de medios de pago que recibe una instalacion nueva.
 *
 * SOLO se aplica a instalaciones nuevas. Un tenant que ya emitio comprobantes
 * conserva su catalogo tal cual: quitarle un metodo que esta usando le romperia
 * el flujo, y sus documentos historicos lo referencian.
 *
 * El catalogo que venia por defecto mezclaba cosas que no son medios de pago:
 *
 *   05 "Factura a 30 dias"    duplicado de 08 "A 30 dias"
 *   07 "Contado contraentrega" condicion de pago, no medio
 *   09 "Credito"               condicion de pago, no medio
 *   10 "Contado"               condicion de pago, no medio
 *   06 "Tarjeta credito visa"  una marca, no un medio
 *
 * Queda: efectivo, tarjeta de credito, tarjeta de debito, transferencia y la
 * condicion de credito a 30 dias. Las billeteras vienen desactivadas.
 */
class TenantDefaultPaymentCatalogForNewInstalls extends Migration
{
    /** Se retiran del catalogo por defecto. */
    /**
     * 09 "Credito" y 10 "Contado" no se retiran: no son formas de pago, pero el
     * sistema los usa como condicion (la nota de venta a credito se guarda con
     * 09). Se ocultan del catalogo en otra migracion.
     */
    private const REMOVE = ['05', '06', '07'];

    public function up()
    {
        if (!$this->isNewInstall()) {
            return;
        }

        $connection = DB::connection('tenant');

        foreach (self::REMOVE as $id) {
            if ($this->isInUse($connection, $id)) {
                continue; // por si acaso: nunca se borra algo referenciado
            }

            $connection->table('payment_method_types')->where('id', $id)->delete();
        }

        // Las marcas de tarjeta no son medios de pago.
        $connection->table('payment_method_types')
            ->whereIn('description', ['Tarjeta Mastercard', 'Tarjeta American Express'])
            ->delete();

        // Una transferencia siempre llega a una cuenta bancaria.
        $connection->table('payment_method_types')
            ->where('id', '04')
            ->update(['allowed_destination_type' => 'bank']);
    }

    /**
     * Un tenant que ya emitio comprobantes esta en uso: no se le toca nada.
     *
     * @return bool
     */
    private function isNewInstall()
    {
        foreach (['documents', 'sale_notes'] as $table) {
            if (Schema::connection('tenant')->hasTable($table)
                && DB::connection('tenant')->table($table)->exists()) {
                return false;
            }
        }

        return true;
    }

    /**
     * @return bool
     */
    private function isInUse($connection, $id)
    {
        foreach (['document_payments', 'sale_note_payments', 'quotation_payments',
                  'purchase_payments', 'income_payments', 'document_fee'] as $table) {
            if (!Schema::connection('tenant')->hasTable($table)) {
                continue;
            }

            if ($connection->table($table)->where('payment_method_type_id', $id)->exists()) {
                return true;
            }
        }

        return $connection->table('sale_notes')->where('payment_method_type_id', $id)->exists();
    }

    public function down()
    {
        // No se restauran: son catalogos de instalaciones nuevas.
    }
}
