<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // "Factura a empresa" anotada al registrar el ingreso (reemplaza el cuaderno de Junior):
    // {person_id, ruc, name, amount, phone, note}
    public function up()
    {
        Schema::table('hotel_rents', function (Blueprint $table) {
            if (!Schema::hasColumn('hotel_rents', 'company_invoice')) {
                $table->text('company_invoice')->nullable()->after('reservation_origin');
            }
        });
    }

    public function down()
    {
        Schema::table('hotel_rents', function (Blueprint $table) {
            if (Schema::hasColumn('hotel_rents', 'company_invoice')) {
                $table->dropColumn('company_invoice');
            }
        });
    }
};
