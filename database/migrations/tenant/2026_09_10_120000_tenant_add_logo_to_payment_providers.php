<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Logotipo de cada pasarela o billetera.
 *
 * Se aprovechan los que ya vienen en el proyecto (los del checkout de la
 * tienda). Los que no estan quedan con su monograma hasta que se suba el
 * archivo oficial desde la pantalla del catalogo: dibujar una aproximacion de
 * una marca ajena seria peor que no poner nada.
 */
class TenantAddLogoToPaymentProviders extends Migration
{
    /** descripcion => ruta publica del logotipo ya incluido en el proyecto */
    private const LOGOS = [
        'Yape' => 'porto-ecommerce/assets/images/payment-gateways/yape-icon.svg',
        'Izipay' => 'porto-ecommerce/assets/images/payment-gateways/izipay-icon.svg',
        'Mercado Pago' => 'porto-ecommerce/assets/images/payment-gateways/mercado-pago-icon.svg',
        'Culqi' => 'porto-ecommerce/assets/images/payment-gateways/culqi.svg',
    ];

    public function up()
    {
        Schema::table('payment_providers', function (Blueprint $table) {
            $table->string('logo', 191)->nullable()->after('description');
        });

        foreach (self::LOGOS as $description => $logo) {
            DB::connection('tenant')->table('payment_providers')
                ->where('description', $description)
                ->update(['logo' => $logo]);
        }
    }

    public function down()
    {
        Schema::table('payment_providers', function (Blueprint $table) {
            $table->dropColumn('logo');
        });
    }
}
