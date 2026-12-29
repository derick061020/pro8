<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Ficha de registro firmada con el dedo (Junior, 29/12): PNG en base64 + fecha de firma
    public function up()
    {
        Schema::table('hotel_rents', function (Blueprint $table) {
            if (!Schema::hasColumn('hotel_rents', 'registration_signature')) {
                $table->mediumText('registration_signature')->nullable();
            }
            if (!Schema::hasColumn('hotel_rents', 'registration_signed_at')) {
                $table->timestamp('registration_signed_at')->nullable();
            }
        });
    }

    public function down()
    {
        Schema::table('hotel_rents', function (Blueprint $table) {
            foreach (['registration_signature', 'registration_signed_at'] as $col) {
                if (Schema::hasColumn('hotel_rents', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
