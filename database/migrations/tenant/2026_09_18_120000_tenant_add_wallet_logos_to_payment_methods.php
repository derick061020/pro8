<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class TenantAddWalletLogosToPaymentMethods extends Migration
{
    private const LOGOS = [
        'sip' => 'logo/payment-methods/sip.svg',
        'bim' => 'logo/payment-methods/bim.svg',
        'ligo' => 'logo/payment-methods/ligo.svg',
    ];

    private const LOGOS_BY_BRAND = [
        'plin' => 'logo/payment-methods/plin.svg',
        'tunki' => 'logo/payment-methods/tunki.svg',
    ];

    public function up()
    {
        foreach (self::LOGOS as $description => $logo) {
            $this->withoutLogo()
                ->whereRaw('LOWER(TRIM(description)) = ?', [$description])
                ->update(['logo' => $logo]);
        }

        foreach (self::LOGOS_BY_BRAND as $brand => $logo) {
            $this->withoutLogo()
                ->whereRaw('LOWER(description) LIKE ?', ['%'.$brand.'%'])
                ->update(['logo' => $logo]);
        }
    }

    /**
     * @return \Illuminate\Database\Query\Builder
     */
    private function withoutLogo()
    {
        return DB::connection('tenant')->table('payment_method_types')
            ->where(function ($query) {
                $query->whereNull('logo')->orWhere('logo', '');
            });
    }

    public function down()
    {
        DB::connection('tenant')->table('payment_method_types')
            ->whereIn('logo', array_merge(array_values(self::LOGOS), array_values(self::LOGOS_BY_BRAND)))
            ->update(['logo' => null]);
    }
}
