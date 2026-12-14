<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const LOGOS = [
        'efectivo' => 'logo/payment-methods/efectivo.svg',
        'tarjeta de crédito' => 'logo/payment-methods/tarjeta-credito.svg',
        'tarjeta de débito' => 'logo/payment-methods/tarjeta-debito.svg',
        'transferencia' => 'logo/payment-methods/transferencia.svg',
        'a 7 días' => 'logo/payment-methods/plazo.svg',
        'a 15 días' => 'logo/payment-methods/plazo.svg',
        'a 30 días' => 'logo/payment-methods/plazo.svg',
        'yape' => 'logo/yape-icon.svg',
        'plin' => 'logo/payment-methods/plin.svg',
        'tunki' => 'logo/payment-methods/tunki.svg',
        'sip' => 'logo/payment-methods/sip.svg',
        'bim' => 'logo/payment-methods/bim.svg',
        'ligo' => 'logo/payment-methods/ligo.svg',
        'mercado pago' => 'logo/mercado-pago-icon.svg',
        'depósito en cuenta' => 'logo/payment-methods/deposito.svg',
        'cheque' => 'logo/payment-methods/cheque.svg',
    ];

    public function up()
    {
        foreach (self::LOGOS as $description => $logo) {
            DB::connection('tenant')->table('payment_method_types')
                ->where(function ($query) {
                    $query->whereNull('logo')->orWhere('logo', '');
                })
                ->whereRaw('LOWER(TRIM(description)) = ?', [$description])
                ->update(['logo' => $logo]);
        }
    }

    public function down()
    {
        //
    }
};
