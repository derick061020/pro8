<?php

namespace App\Http\Resources\Tenant;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Illuminate\Support\Carbon;
use Modules\Finance\Models\Income;
use Modules\Pos\Http\Controllers\CashController;

class CashCollection extends ResourceCollection
{
    use LoadsCollectionRelations;

    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return mixed
     */
    public function toArray($request)
    {
        // Relaciones que cada fila lee al transformarse: se cargan una sola vez
        $this->loadCollectionRelations(['user']);

        // Vendedor sin permiso: no recibe los montos que solo debe conocer
        // quien hace el arqueo. Se quitan aqui y no solo en la pantalla.
        $hide_balances = \App\Models\Tenant\Configuration::sellerCashRestricted('seller_can_view_cash_balances');

        return $this->collection->transform(function($row, $key) use ($hide_balances) {

            // Con la caja abierta, final_balance e income valen 0 en base: solo
            // se escriben al cerrar. El listado los imprimia tal cual, asi que
            // la web mostraba S/ 0.00 mientras la app calculaba el saldo real.
            $totals = $row->state
                ? $row->getCurrentTotals()
                : [
                    'income' => (float) $row->income,
                    'final_balance' => (float) $row->final_balance,
                    'beyond_pen_cash' => $row->getBeyondPenCash(),
                ];

            return [
                'id' => $row->id,
                'user_id' => $row->user_id,
                'user' => $row->user->name,
                'date_opening' => $row->date_opening,
                'time_opening' => $row->time_opening,
                'opening' => "{$row->date_opening} {$row->time_opening}",
                'date_closed' => $row->date_closed,
                'time_closed' => $row->time_closed, 
                'closed' => "{$row->date_closed} {$row->time_closed}",
                'beginning_balance' => $hide_balances ? null : $row->beginning_balance,
                'final_balance' => $hide_balances ? null : $totals['final_balance'],
                'income' => $hide_balances ? null : $totals['income'],
                'total_theoretical' => $hide_balances ? null : round($totals['final_balance'] + $totals['beyond_pen_cash'], 2),
                'state' => (bool) $row->state, 
                'state_description' => ($row->state) ? 'Aperturada':'Cerrada',
                'reference_number' => $row->reference_number,
                'user_email' => optional($row->user)->email,
                'closed_by' => optional($row->closed_by)->name,
                // El resultado del arqueo tambien es un valor contable: con el
                // sobrante o faltante se deduce el efectivo teorico.
                'counted_amount' => $hide_balances ? null : $row->counted_amount,
                'difference' => $hide_balances ? null : $row->difference,
                'difference_label' => $hide_balances ? null : $row->difference_label,
                'has_arqueo' => $hide_balances ? null : $row->hasArqueo(),
                'closing_notes' => $hide_balances ? null : $row->closing_notes,
            ];
        });
    }
}