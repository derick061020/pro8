<?php

namespace Modules\CashReport\Services\Builders;

use App\Models\Tenant\Cash;
use App\Models\Tenant\Company;
use App\Models\Tenant\PaymentMethodType;
use App\Services\Tenant\CashLedger;

/**
 * Consolidado de cajas de un día: una fila por caja, todas del mismo libro.
 *
 * Sustituye al "Reporte general" que recorría los comprobantes vinculados a
 * cada caja y contradecía al cierre. Cada fila coincide con el Cierre de caja
 * de esa caja, y los totales son la suma de las filas.
 */
class DailyConsolidatedBuilder
{
    /**
     * @param  string $date  Y-m-d, fecha de apertura de las cajas
     * @param  int|null $establishment_id
     * @return array
     */
    public function build(string $date, $establishment_id = null): array
    {
        $ledger = app(CashLedger::class);
        $company = Company::select('name', 'number')->first();

        $cashes = Cash::with(['user', 'establishment'])
            ->whereDate('date_opening', $date)
            ->when($establishment_id, fn ($q) => $q->where('establishment_id', $establishment_id))
            ->orderBy('establishment_id')
            ->orderBy('id')
            ->get();

        $rows = [];
        $methods = [];

        foreach ($cashes as $cash) {
            $ledger->reconcile($cash);
            $balance = $ledger->balance($cash);
            $credit = $ledger->creditSummary($cash);
            $usd = $balance['cash_by_currency']['USD'] ?? null;
            $other_net = round($balance['other_income'] - $balance['other_egress'], 2);

            $rows[] = [
                'cash_id' => $cash->id,
                'cash_number' => $cash->reference_number ?: ('#'.$cash->id),
                'user_name' => optional($cash->user)->name,
                'establishment' => optional($cash->establishment)->description
                    ?: optional(optional($cash->user)->establishment)->description,
                'opened_at' => trim($cash->date_opening.' '.substr((string) $cash->time_opening, 0, 5)),
                'closed_at' => $cash->state ? null : trim($cash->date_closed.' '.substr((string) $cash->time_closed, 0, 5)),
                'is_open' => (bool) $cash->state,
                'beginning_balance' => $balance['opening_balance'],
                'cash_income' => round($balance['cash_income'] - $balance['opening_balance'], 2),
                'cash_egress' => $balance['cash_egress'],
                'expected_cash' => $balance['expected_cash'],
                'has_usd' => $usd !== null || (float) $cash->beginning_balance_usd != 0.0,
                'expected_cash_usd' => $balance['expected_cash_usd'],
                'has_arqueo' => $cash->hasArqueo(),
                'counted_amount' => $cash->hasArqueo() ? round((float) $cash->counted_amount, 2) : null,
                'difference' => $cash->hasArqueo() ? round((float) $cash->difference, 2) : null,
                'difference_label' => $cash->difference_label,
                'other_net' => $other_net,
                'turn_net' => round(($balance['cash_income_equiv'] - $balance['cash_egress_equiv']) + $other_net, 2),
                'credit_count' => $credit['count'],
                'credit_issued' => $credit['issued'],
                'credit_pending' => $credit['pending'],
                'movements' => $balance['movements_count'],
                'voided' => $balance['voided_count'],
            ];

            foreach ($balance['by_method'] as $method_id => $totals) {
                $key = (string) $method_id;
                $methods[$key] = [
                    'income' => round(($methods[$key]['income'] ?? 0) + $totals['income'], 2),
                    'egress' => round(($methods[$key]['egress'] ?? 0) + $totals['egress'], 2),
                ];
            }
        }

        $names = PaymentMethodType::ordered()->get()->keyBy(fn ($m) => (string) $m->id);
        $method_rows = [];

        foreach ($names as $id => $method) {
            if (!isset($methods[$id]) || ($methods[$id]['income'] == 0 && $methods[$id]['egress'] == 0)) {
                continue;
            }

            $method_rows[] = [
                'name' => $method->description,
                'goes_to_drawer' => $method->goesToCashDrawer(),
                'income' => $methods[$id]['income'],
                'egress' => $methods[$id]['egress'],
                'net' => round($methods[$id]['income'] - $methods[$id]['egress'], 2),
            ];

            unset($methods[$id]);
        }

        foreach ($methods as $id => $totals) {
            if ($totals['income'] == 0 && $totals['egress'] == 0) {
                continue;
            }

            $method_rows[] = [
                'name' => $id === '' ? 'Sin medio de pago' : "Medio {$id}",
                'goes_to_drawer' => false,
                'income' => $totals['income'],
                'egress' => $totals['egress'],
                'net' => round($totals['income'] - $totals['egress'], 2),
            ];
        }

        $sum = fn ($key) => round((float) collect($rows)->sum($key), 2);

        return [
            'header' => [
                'daily' => true,
                'company_name' => $company->name,
                'company_number' => $company->number,
                'date' => $date,
                'establishment' => $establishment_id
                    ? optional(\App\Models\Tenant\Establishment::find($establishment_id))->description
                    : 'Todas las sucursales',
                'cash_count' => count($rows),
                'open_count' => collect($rows)->where('is_open', true)->count(),
                'printed_by' => optional(auth()->user())->name,
                'printed_at' => date('d/m/Y H:i'),
            ],
            'report' => ['type' => 'cash_daily', 'title' => 'Consolidado de cajas del día'],
            'rows' => $rows,
            'methods' => $method_rows,
            'has_usd' => collect($rows)->contains('has_usd', true),
            'totals' => [
                'beginning_balance' => $sum('beginning_balance'),
                'cash_income' => $sum('cash_income'),
                'cash_egress' => $sum('cash_egress'),
                'expected_cash' => $sum('expected_cash'),
                'expected_cash_usd' => $sum('expected_cash_usd'),
                'counted_amount' => round((float) collect($rows)->where('has_arqueo', true)->sum('counted_amount'), 2),
                'difference' => round((float) collect($rows)->where('has_arqueo', true)->sum('difference'), 2),
                'other_net' => $sum('other_net'),
                'turn_net' => $sum('turn_net'),
                'credit_count' => (int) collect($rows)->sum('credit_count'),
                'credit_issued' => $sum('credit_issued'),
                'credit_pending' => $sum('credit_pending'),
                'movements' => (int) collect($rows)->sum('movements'),
            ],
        ];
    }
}
