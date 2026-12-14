<?php

namespace Modules\CashReport\Services;

use App\Models\Tenant\Company;
use App\Models\Tenant\Cash;

/**
 * Datos comunes de cabecera para todos los reportes de caja.
 */
class HeaderDataBuilder
{
    public static function build(Cash $cash): array
    {
        $company = Company::select('name', 'number')->first();
        // La sucursal de la caja, no la que tiene hoy el usuario: si lo
        // cambiaron de sucursal, el reporte de una caja antigua mentiria.
        $establishment = $cash->establishment ?: optional($cash->user)->establishment;

        return [
            'company_name' => $company->name,
            'company_number' => $company->number,
            'establishment_description' => optional($establishment)->description,
            'establishment_address' => optional($establishment)->address,
            'establishment_department_description' => optional(optional($establishment)->department)->description,
            'establishment_district_description' => optional(optional($establishment)->district)->description,
            'cash_user_name' => $cash->user->name,
            'cash_number' => $cash->reference_number ?: ('#'.$cash->id),
            'cash_state' => $cash->state,
            'closed_by' => optional($cash->closed_by)->name,
            'has_arqueo' => $cash->hasArqueo(),
            'cash_date_opening' => $cash->date_opening,
            'cash_time_opening' => $cash->time_opening,
            'cash_date_closed' => $cash->date_closed,
            'cash_time_closed' => $cash->time_closed,
            'cash_beginning_balance' => $cash->beginning_balance,
            'total_income' => 0,
            'total_egress' => 0,
            'printed_by' => optional(auth()->user())->name,
            'printed_at' => date('d/m/Y H:i'),
        ];
    }
}
