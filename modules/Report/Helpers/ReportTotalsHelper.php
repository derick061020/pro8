<?php

namespace Modules\Report\Helpers;

use Illuminate\Database\Eloquent\Builder;

/**
 * Totales del pie de los reportes calculados sobre todo el filtro (no solo la página).
 *
 * Replica la regla que usaba la vista (getTotals): NC (07) en negativo, anulados (11) en 0,
 * separado por moneda PEN/USD.
 */
class ReportTotalsHelper
{
    /**
     * @param Builder $query Consulta ya filtrada (la misma que se pagina)
     * @param array $options
     *  - has_document_type: la tabla tiene document_type_id (las NC 07 restan)
     *  - zero_rejected: los rechazados (09) de 01/03/07 suman 0, como en DocumentCollection
     *  - total_expression: expresión SQL del total (p. ej. total + percepción en compras)
     * @return array
     */
    public static function documentTotals(Builder $query, array $options = [])
    {
        $has_document_type = $options['has_document_type'] ?? true;
        $zero_rejected = $options['zero_rejected'] ?? false;
        $total_expression = $options['total_expression'] ?? 'total';

        $zero = "state_type_id = '11'";
        if ($zero_rejected && $has_document_type) {
            $zero .= " OR (state_type_id = '09' AND document_type_id IN ('01','03','07'))";
        }
        $sign = $has_document_type ? "WHEN document_type_id = '07' THEN -1" : '';
        $factor = "(CASE WHEN {$zero} THEN 0 {$sign} ELSE 1 END)";

        $sum = function ($currency, $column) use ($factor) {
            return "COALESCE(SUM(CASE WHEN currency_type_id = '{$currency}' THEN {$factor} * COALESCE({$column}, 0) ELSE 0 END), 0)";
        };

        $base = (clone $query)->toBase()->reorder();
        // Solo las sumas: se descartan las columnas que tuviera la consulta
        $base->columns = null;

        $row = $base
            ->selectRaw(implode(', ', [
                $sum('PEN', $total_expression) . ' as acum_total',
                $sum('PEN', 'total_taxed') . ' as acum_total_taxed',
                $sum('PEN', 'total_igv') . ' as acum_total_igv',
                $sum('PEN', 'total_exonerated') . ' as acum_total_exonerated',
                $sum('PEN', 'total_unaffected') . ' as acum_total_unaffected',
                $sum('PEN', 'total_free') . ' as acum_total_free',
                $sum('USD', $total_expression) . ' as acum_total_usd',
                $sum('USD', 'total_taxed') . ' as acum_total_taxed_usd',
                $sum('USD', 'total_igv') . ' as acum_total_igv_usd',
            ]))
            ->first();

        $totals = [];
        foreach ((array) $row as $key => $value) {
            $totals[$key] = round((float) $value, 2);
        }

        return $totals;
    }
}
