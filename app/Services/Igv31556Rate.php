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

        // Tasa manual del hotel (Configuración → Hotel): manda desde su fecha (Junior, 27/12)
        $manual = self::manual();
        if ($manual && $date >= $manual['from']) {
            return $manual['rate'];
        }
        // Sin cambio automático por fecha: desde 2026 rige la tasa base que puso el hotel
        // (el 1-1-2027 NO pasa sola a 15%); lo anterior a 2026 sigue la tabla.
        $base = self::baseWhenManual();
        if ($base !== null && $date >= '2026-01-01') {
            return $base;
        }

        foreach (config('tenant.igv_31556_rates', []) as $tranche) {
            if ($date >= $tranche['start'] && $date <= $tranche['end']) {
                return (float) $tranche['rate'];
            }
        }

        return self::GENERAL_RATE;
    }

    /** Tasa base cuando el hotel desactivó el cambio automático; null = usar la tabla. */
    public static function baseWhenManual(): ?float
    {
        if (!class_exists(\Modules\Hotel\Http\Controllers\HotelSettingsController::class)) {
            return null;
        }
        try {
            $s = \Modules\Hotel\Http\Controllers\HotelSettingsController::current();
            if (!empty($s['igv_31556_auto'])) {
                return null;
            }
            $rate = (float) ($s['igv_31556_base_rate'] ?? 10.5);

            return $rate > 0 ? round($rate / 100, 4) : null;
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** ['rate' => 0.15, 'from' => 'Y-m-d'] o null. */
    public static function manual(): ?array
    {
        if (!class_exists(\Modules\Hotel\Http\Controllers\HotelSettingsController::class)) {
            return null;
        }
        try {
            $s = \Modules\Hotel\Http\Controllers\HotelSettingsController::current();
            $rate = $s['igv_31556_manual_rate'] ?? null;
            $from = $s['igv_31556_manual_from'] ?? null;
            if ($rate === null || $rate === '' || !$from || (float) $rate <= 0) {
                return null;
            }

            return ['rate' => round((float) $rate / 100, 4), 'from' => Carbon::parse($from)->format('Y-m-d')];
        } catch (\Throwable $e) {
            return null;
        }
    }
}
