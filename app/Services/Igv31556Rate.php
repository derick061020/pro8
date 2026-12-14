<?php

namespace App\Services;

use Carbon\Carbon;

/**
 * Tasa total (IGV + IPM) para MYPE de restaurantes, hoteles y alojamientos
 * turísticos (Ley 31556, modificada por la Ley 32219; IPM según Ley 32387).
 *
 * La tasa sale de la fecha de emisión del comprobante: no hay tarea programada.
 * Un comprobante con fecha desde el 1-1-2027 toma 15% y uno de 2026 sigue con
 * 10.5% aunque se emita o edite después. Fuera de los tramos rige el 18%.
 */
class Igv31556Rate
{
    const GENERAL_RATE = 0.18;

    /**
     * Tasa aplicable en una fecha (Y-m-d) para un establecimiento acogido.
     */
    public static function forDate($date = null): float
    {
        $date = $date ? Carbon::parse($date)->format('Y-m-d') : now()->format('Y-m-d');

        foreach (config('tenant.igv_31556_rates', []) as $tranche) {
            if ($date >= $tranche['start'] && $date <= $tranche['end']) {
                return (float) $tranche['rate'];
            }
        }

        return self::GENERAL_RATE;
    }
}
