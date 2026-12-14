<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Migrations\Migration;

/**
 * Reemplaza el email y teléfono de ejemplo (admin@mail.com / 01 505-5555) que insertó
 * 2019_11_18_154307_tenant_create_congiguration_ecommerce_table por los del
 * establecimiento principal. Si el establecimiento no tiene el dato, se deja vacío
 * para que la tienda no muestre el valor de ejemplo.
 */
class TenantReplaceSampleContactInConfigurationEcommerce extends Migration
{
    public function up()
    {
        if (!Schema::hasTable('configuration_ecommerce') || !Schema::hasTable('establishments')) {
            return;
        }

        $establishment = DB::table('establishments')->where('code', '0000')->first()
            ?: DB::table('establishments')->orderBy('id')->first();

        $clean = function ($value) {
            $value = trim((string) $value);
            return ($value === '' || $value === '-') ? '' : $value;
        };

        $email = $establishment ? $clean($establishment->email ?? '') : '';
        $phone = $establishment ? $clean($establishment->telephone ?? '') : '';

        DB::table('configuration_ecommerce')
            ->where('information_contact_email', 'admin@mail.com')
            ->update(['information_contact_email' => $email]);

        DB::table('configuration_ecommerce')
            ->where('information_contact_phone', '01 505-5555')
            ->update(['information_contact_phone' => $phone]);
    }

    public function down()
    {
        // No se restauran los valores de ejemplo
    }
}
