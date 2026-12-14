<?php

namespace App\Support;

use Closure;
use Hyn\Tenancy\Environment;

/**
 * Memoriza un valor solo durante el request HTTP actual.
 *
 * Los view composers del layout (header, sidebar, app, sidebar_styles...) se
 * ejecutan una vez por cada vista a la que están asignados, y cada uno repetía
 * Company::first(), Configuration::first(), etc. en el mismo request.
 *
 * En php-fpm el estado estático se descarta al terminar el request. En consola
 * (colas, comandos, tests) el proceso atiende muchos trabajos y tenants, así que
 * ahí no se memoriza nada y siempre se ejecuta el callback.
 */
class RequestMemo
{
    private static array $values = [];

    public static function remember(string $key, Closure $callback)
    {
        if (app()->runningInConsole()) {
            return $callback();
        }

        $website = app(Environment::class)->tenant();
        $fullKey = ($website ? $website->uuid : 'system') . '|' . $key;

        if (!array_key_exists($fullKey, self::$values)) {
            self::$values[$fullKey] = $callback();
        }

        return self::$values[$fullKey];
    }
}
