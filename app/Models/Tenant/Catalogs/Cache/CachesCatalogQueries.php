<?php

namespace App\Models\Tenant\Catalogs\Cache;

/**
 * Activa la caché de consultas en un modelo de catálogo o maestro: las lecturas con get()
 * pasan por CatalogQueryBuilder y cualquier guardado o eliminación vía Eloquent invalida las
 * entradas de la tabla para el tenant actual. Las escrituras crudas (DB::table(), update()
 * masivo, migraciones) las detecta FlushCatalogCacheOnWrite a partir del SQL ejecutado.
 *
 * Propiedades opcionales en el modelo:
 *   protected $catalogCacheScope = 'redis' | 'request'   (por defecto redis)
 *   protected $catalogCacheTtl = 3600                    (segundos; por defecto tenant.catalog_cache_ttl)
 *   protected $catalogCacheEagerLoads = true             (cachear también con $with / with())
 */
trait CachesCatalogQueries
{
    public static function bootCachesCatalogQueries()
    {
        CatalogCache::registerTable((new static)->getTable());

        $flush = function ($model) {
            $model->flushCatalogCacheAfterWrite();
        };

        static::saved($flush);
        static::deleted($flush);

        if (method_exists(static::class, 'restored')) {
            static::restored($flush);
        }
    }

    /**
     * @param  \Illuminate\Database\Query\Builder  $query
     * @return CatalogQueryBuilder
     */
    public function newEloquentBuilder($query)
    {
        return new CatalogQueryBuilder($query);
    }

    public function getCatalogCacheScope(): string
    {
        return property_exists($this, 'catalogCacheScope') && $this->catalogCacheScope
            ? $this->catalogCacheScope
            : CatalogCache::SCOPE_REDIS;
    }

    public function getCatalogCacheTtl(): int
    {
        return property_exists($this, 'catalogCacheTtl') && $this->catalogCacheTtl
            ? (int) $this->catalogCacheTtl
            : CatalogCache::ttl();
    }

    public function catalogCacheAllowsEagerLoads(): bool
    {
        return property_exists($this, 'catalogCacheEagerLoads') && (bool) $this->catalogCacheEagerLoads;
    }

    /**
     * Invalida la caché de la tabla de este modelo para su tenant. Si hay una transacción
     * abierta, vuelve a invalidar al confirmarla: otra petición pudo re-cachear el estado
     * previo entre el guardado y el commit.
     */
    public function flushCatalogCacheAfterWrite(): void
    {
        $connection = $this->getConnection();
        $database = $connection->getDatabaseName();
        $table = $this->getTable();

        CatalogCache::flushTable($database, $table);

        if ($connection->transactionLevel() > 0) {
            $connection->afterCommit(function () use ($database, $table) {
                CatalogCache::flushTable($database, $table);
            });
        }
    }

    /**
     * Invalida la caché de la tabla de este modelo para el tenant actual.
     */
    public static function flushCatalogCache(): void
    {
        $model = new static;

        CatalogCache::flushTable($model->getConnection()->getDatabaseName(), $model->getTable());
    }
}
