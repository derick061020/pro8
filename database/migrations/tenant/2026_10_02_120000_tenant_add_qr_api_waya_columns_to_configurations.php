<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class TenantAddQrApiWayaColumnsToConfigurations extends Migration
{
    /**
     * Conexión de QrApi a través de una bandeja de Waya (qr_api_provider =
     * 'waya'): URL del canal y token de acceso que Waya muestra en la pestaña
     * "Documentación" de la bandeja. Van como TEXT para no sumar al tamaño de
     * fila de `configurations`; el token además se guarda cifrado.
     */
    public function up()
    {
        Schema::table('configurations', function (Blueprint $table) {
            if (! Schema::hasColumn('configurations', 'qr_api_waya_url')) {
                $table->text('qr_api_waya_url')->nullable()->after('qr_api_waha_server_key');
            }
            if (! Schema::hasColumn('configurations', 'qr_api_waya_token')) {
                $table->text('qr_api_waya_token')->nullable()->after('qr_api_waya_url');
            }
        });
    }

    public function down()
    {
        Schema::table('configurations', function (Blueprint $table) {
            $table->dropColumn(['qr_api_waya_url', 'qr_api_waya_token']);
        });
    }
}
