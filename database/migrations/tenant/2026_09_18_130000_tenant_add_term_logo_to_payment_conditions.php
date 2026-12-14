<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class TenantAddTermLogoToPaymentConditions extends Migration
{
    private const LOGO = 'logo/payment-methods/plazo.svg';

    public function up()
    {
        DB::connection('tenant')->table('payment_method_types')
            ->where('is_payment_medium', false)
            ->where('is_credit', true)
            ->where(function ($query) {
                $query->whereNull('logo')->orWhere('logo', '');
            })
            ->update(['logo' => self::LOGO]);
    }

    public function down()
    {
        DB::connection('tenant')->table('payment_method_types')
            ->where('logo', self::LOGO)
            ->update(['logo' => null]);
    }
}
