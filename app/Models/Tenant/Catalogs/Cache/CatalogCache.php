<?php

namespace App\Models\Tenant\Catalogs\Cache;

use Illuminate\Cache\TaggableStore;
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Caché de las consultas a tablas de catálogo y maestros del tenant (tipos SUNAT, medios de
 * pago, establecimientos, series, configuración, etc.). Lo usan CatalogQueryBuilder (lectura),
 * el trait CachesCatalogQueries (invalidación al guardar/eliminar por Eloquent) y los listeners
 * FlushCatalogCacheOnWrite (escrituras crudas) y FlushCatalogCacheAfterMigrations.
 *
 * Dos alcances, elegidos por modelo con la propiedad $catalogCacheScope:
 *   - redis   (por defecto): compartido entre peticiones, con TTL. Para tablas que casi no cambian.
 *   - request: solo en memoria durante la petición actual. Para singletons que se leen muchas
 *              veces por petición pero que otros procesos escriben a menudo (configurations).
 *
 * Las entradas en Redis se agrupan con tags para invalidar por nivel:
 *   - catalogs                 -> todas las entradas de todos los tenants
 *   - catalogs:{db}            -> todas las entradas de un tenant
 *   - catalog:{db}:{table}     -> una tabla de un tenant
 *
 * Se usa el store `catalog` (config/cache.php) porque tiene prefijo fijo: el store por
 * defecto cambia de prefijo según el hostname (CacheServiceProvider), así que una clave
 * escrita desde una petición web no sería visible ni invalidable desde colas o comandos.
 * Como {db} forma parte de las claves y los tags, no hay cruce de datos entre tenants.
 */
class CatalogCache
{
    const TAG_ALL = 'catalogs';

    const SCOPE_REDIS = 'redis';
    const SCOPE_REQUEST = 'request';

    /**
     * Tablas maestras cacheadas cuyos modelos no heredan de ModelCatalog. Junto con el
     * prefijo `cat_` y las tablas registradas al bootear los modelos, permite que el
     * listener de escrituras crudas sepa qué tablas invalidar aunque el modelo no se
     * haya cargado en el proceso actual.
     */
    const MASTER_TABLES = [
        'payment_method_types', 'tags',
        'configurations', 'inventory_configurations', 'companies', 'establishments', 'series',
        'warehouses', 'business_turns', 'payment_conditions', 'bank_accounts', 'banks',
        'card_brands', 'brands', 'categories',
        // ubigeo: modelos de catálogo sin prefijo cat_
        'countries', 'departments', 'provinces', 'districts',
    ];

    /**
     * Tablas cuyas entradas guardan relaciones cargadas con $with ($catalogCacheEagerLoads):
     * al escribir la tabla de la relación hay que invalidar también la del modelo padre,
     * o seguiría devolviendo la relación vieja.
     */
    const DEPENDENT_TABLES = [
        'countries' => ['establishments'],
        'departments' => ['establishments'],
        'provinces' => ['establishments'],
        'districts' => ['establishments'],
        'cat_identity_document_types' => ['companies'],
    ];

    /** @var bool|null Resultado memorizado de available() */
    protected static $available;

    /** @var array<string, true> Tablas registradas por los modelos al bootear */
    protected static $registeredTables = [];

    /** @var array<string, array<string, array<string, mixed>>> [db][table][key] => valor (alcance request) */
    protected static $requestCache = [];

    /** @var bool Permite el alcance request en consola (tests). Por defecto solo en peticiones web. */
    protected static $requestScopeInConsole = false;

    /**
     * Indica si la caché en Redis está activa (config) y el store la soporta (tags).
     */
    public static function enabled(): bool
    {
        if (!config('tenant.catalog_cache', true)) {
            return false;
        }

        return static::available();
    }

    /**
     * Indica si el alcance request está activo. En consola se desactiva salvo que se fuerce,
     * porque un comando o worker puede vivir mucho tiempo y escribir con DB::table() lo mismo
     * que luego lee.
     */
    public static function requestScopeEnabled(): bool
    {
        if (!config('tenant.catalog_cache', true)) {
            return false;
        }

        return static::$requestScopeInConsole || !app()->runningInConsole();
    }

    public static function forceRequestScopeInConsole(bool $force = true): void
    {
        static::$requestScopeInConsole = $force;
    }

    protected static function available(): bool
    {
        if (static::$available !== null) {
            return static::$available;
        }

        try {
            static::$available = static::repository()->getStore() instanceof TaggableStore;
        } catch (\Throwable $e) {
            static::$available = false;
        }

        return static::$available;
    }

    /**
     * Olvida el estado memorizado (útil en tests o tras cambiar la config en caliente).
     */
    public static function resetAvailability(): void
    {
        static::$available = null;
    }

    public static function repository(): Repository
    {
        return Cache::store(config('tenant.catalog_cache_store', 'catalog'));
    }

    public static function ttl(): int
    {
        return (int) config('tenant.catalog_cache_ttl', 86400);
    }

    /**
     * Nombre de la base de datos del tenant activo, o null si no hay tenant (CLI del sistema).
     */
    public static function currentDatabase(): ?string
    {
        try {
            return DB::connection('tenant')->getDatabaseName() ?: null;
        } catch (\Throwable $e) {
            return null;
        }
    }

    public static function registerTable(string $table): void
    {
        static::$registeredTables[$table] = true;
    }

    /**
     * Indica si una tabla tiene consultas cacheadas (en Redis o en la petición) y, por tanto,
     * una escritura sobre ella debe invalidarlas.
     */
    public static function isCachedTable(string $table): bool
    {
        return isset(static::$registeredTables[$table])
            || in_array($table, static::MASTER_TABLES, true)
            || strncmp($table, 'cat_', 4) === 0;
    }

    public static function tenantTag(string $database): string
    {
        return static::TAG_ALL . ':' . $database;
    }

    public static function tableTag(string $database, string $table): string
    {
        return 'catalog:' . $database . ':' . $table;
    }

    public static function tagsFor(string $database, string $table): array
    {
        return [static::TAG_ALL, static::tenantTag($database), static::tableTag($database, $table)];
    }

    /**
     * Devuelve el valor cacheado en Redis o ejecuta el callback y guarda el resultado.
     * Cualquier fallo de Redis se registra y se responde desde la base de datos.
     */
    public static function remember(string $database, string $table, string $key, callable $callback, ?int $ttl = null)
    {
        $tagged = null;

        try {
            $tagged = static::repository()->tags(static::tagsFor($database, $table));
            $value = $tagged->get($key);

            if ($value !== null) {
                return $value;
            }
        } catch (\Throwable $e) {
            static::warn('lectura', $key, $e);
            $tagged = null;
        }

        $value = $callback();

        if ($tagged !== null) {
            try {
                $tagged->put($key, $value, $ttl ?? static::ttl());
            } catch (\Throwable $e) {
                static::warn('escritura', $key, $e);
            }
        }

        return $value;
    }

    /**
     * Devuelve el valor memorizado en esta petición o ejecuta el callback y lo memoriza.
     * Se entrega una copia superficial de los modelos para que quien modifique atributos
     * sin guardar no afecte a las demás lecturas de la misma petición.
     */
    public static function rememberInRequest(string $database, string $table, string $key, callable $callback)
    {
        if (!isset(static::$requestCache[$database][$table][$key])) {
            static::$requestCache[$database][$table][$key] = $callback();
        }

        return static::copyForRequest(static::$requestCache[$database][$table][$key]);
    }

    protected static function copyForRequest($value)
    {
        if ($value instanceof \Illuminate\Support\Collection) {
            return $value->map(function ($item) {
                return is_object($item) ? clone $item : $item;
            });
        }

        return is_object($value) ? clone $value : $value;
    }

    public static function flushRequestCache(?string $database = null, ?string $table = null): void
    {
        if ($database === null) {
            static::$requestCache = [];
        } elseif ($table === null) {
            unset(static::$requestCache[$database]);
        } else {
            unset(static::$requestCache[$database][$table]);
        }
    }

    /**
     * Invalida las consultas cacheadas de una tabla de un tenant (Redis y petición).
     */
    public static function flushTable(string $database, string $table): void
    {
        $tables = array_merge([$table], static::DEPENDENT_TABLES[$table] ?? []);

        foreach ($tables as $flushed) {
            static::flushRequestCache($database, $flushed);
        }

        static::flushTags(array_map(function ($flushed) use ($database) {
            return static::tableTag($database, $flushed);
        }, $tables));
    }

    /**
     * Invalida todas las consultas cacheadas de un tenant.
     */
    public static function flushTenant(string $database): void
    {
        static::flushRequestCache($database);
        static::flushTags([static::tenantTag($database)]);
    }

    /**
     * Invalida las consultas cacheadas de catálogos de todos los tenants.
     */
    public static function flushAll(): void
    {
        static::flushRequestCache();
        static::flushTags([static::TAG_ALL]);
    }

    protected static function flushTags(array $tags): void
    {
        if (!static::available()) {
            return;
        }

        try {
            static::repository()->tags($tags)->flush();
        } catch (\Throwable $e) {
            static::warn('invalidación', implode(',', $tags), $e);
        }
    }

    protected static function warn(string $operation, string $key, \Throwable $e): void
    {
        Log::warning("CatalogCache: falló la {$operation} en caché, se usa la base de datos", [
            'key' => $key,
            'error' => $e->getMessage(),
        ]);
    }
}
