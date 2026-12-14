<?php

namespace App\Support;

use Carbon\Carbon;

/**
 * Feriados nacionales del Perú y cálculo de días hábiles.
 * Fijos desde config('holidays.peru'), más Jueves y Viernes Santo
 * y las fechas extra (feriados por única vez) de config('holidays.extra').
 */
class PeruHolidays
{
    /** @var array<int, array<string, bool>> */
    private static $cache = [];

    public static function isHoliday(Carbon $date): bool
    {
        return isset(self::forYear((int) $date->year)[$date->format('Y-m-d')]);
    }

    public static function isBusinessDay(Carbon $date): bool
    {
        return ! $date->isWeekend() && ! self::isHoliday($date);
    }

    /**
     * Suma $days días a $start (sin modificarla).
     * Hábiles: se saltan sábados, domingos y feriados; calendario: se suman los días tal cual.
     * La hora de $start se conserva.
     */
    public static function addDays(Carbon $start, int $days, bool $businessDays = true): Carbon
    {
        $date = $start->copy();
        if (! $businessDays) {
            return $date->addDays($days);
        }

        $count = 0;
        while ($count < $days) {
            $date->addDay();
            if (self::isBusinessDay($date)) {
                $count++;
            }
        }

        return $date;
    }

    /**
     * @return array<string, bool> fechas Y-m-d del año
     */
    public static function forYear(int $year): array
    {
        if (isset(self::$cache[$year])) {
            return self::$cache[$year];
        }

        $dates = [];
        foreach ((array) config('holidays.peru', []) as $monthDay) {
            $dates["{$year}-{$monthDay}"] = true;
        }

        $easter = self::easterSunday($year);
        $dates[$easter->copy()->subDays(3)->format('Y-m-d')] = true; // Jueves Santo
        $dates[$easter->copy()->subDays(2)->format('Y-m-d')] = true; // Viernes Santo

        foreach ((array) config('holidays.extra', []) as $date) {
            if (strpos($date, (string) $year) === 0) {
                $dates[$date] = true;
            }
        }

        return self::$cache[$year] = $dates;
    }

    /**
     * Domingo de Pascua (algoritmo de Meeus/Butcher, calendario gregoriano).
     * No usa easter_date(): requiere la extensión calendar.
     */
    public static function easterSunday(int $year): Carbon
    {
        $a = $year % 19;
        $b = intdiv($year, 100);
        $c = $year % 100;
        $d = intdiv($b, 4);
        $e = $b % 4;
        $f = intdiv($b + 8, 25);
        $g = intdiv($b - $f + 1, 3);
        $h = (19 * $a + $b - $d - $g + 15) % 30;
        $i = intdiv($c, 4);
        $k = $c % 4;
        $l = (32 + 2 * $e + 2 * $i - $h - $k) % 7;
        $m = intdiv($a + 11 * $h + 22 * $l, 451);
        $month = intdiv($h + $l - 7 * $m + 114, 31);
        $day = (($h + $l - 7 * $m + 114) % 31) + 1;

        return Carbon::create($year, $month, $day)->startOfDay();
    }
}
