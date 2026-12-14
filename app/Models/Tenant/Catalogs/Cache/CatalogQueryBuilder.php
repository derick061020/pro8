<?php

namespace App\Models\Tenant\Catalogs\Cache;

use Illuminate\Database\Eloquent\Builder;

/**
 * Builder de Eloquent para modelos de catálogo y maestros: intercepta get() y sirve el
 * resultado desde caché cuando la misma consulta (SQL + bindings + columnas) ya se ejecutó
 * para el tenant actual. first() y find() pasan por get(), así que también quedan cubiertos.
 * count(), exists(), pluck() y las consultas con bloqueo van directo a la base de datos.
 * Las consultas con eager loading solo se cachean si el modelo lo permite
 * ($catalogCacheEagerLoads), pensado para $with que apuntan a otros catálogos.
 */
class CatalogQueryBuilder extends Builder
{
    /** @var bool */
    protected $useCatalogCache = true;

    /**
     * Ejecuta esta consulta directamente en la base de datos, sin caché.
     *
     * @return $this
     */
    public function withoutCache()
    {
        $this->useCatalogCache = false;

        return $this;
    }

    /**
     * {@inheritdoc}
     */
    public function get($columns = ['*'])
    {
        $model = $this->getModel();
        $scope = $model->getCatalogCacheScope();

        if (!$this->shouldUseCatalogCache($scope)) {
            return parent::get($columns);
        }

        $database = $model->getConnection()->getDatabaseName();
        $query = $this->applyScopes()->getQuery();

        // la clase entra en la clave: hay modelos distintos sobre la misma tabla
        // (App\Models\Tenant\Warehouse y Modules\Inventory\Models\Warehouse) y uno
        // no debe recibir instancias cacheadas del otro
        $key = 'q:' . sha1(implode('|', [
            get_class($model),
            $database,
            $query->toSql(),
            serialize($query->getBindings()),
            serialize((array) $columns),
            serialize(array_keys($this->eagerLoad)),
        ]));

        $callback = function () use ($columns) {
            return parent::get($columns);
        };

        if ($scope === CatalogCache::SCOPE_REQUEST) {
            return CatalogCache::rememberInRequest($database, $model->getTable(), $key, $callback);
        }

        return CatalogCache::remember($database, $model->getTable(), $key, $callback, $model->getCatalogCacheTtl());
    }

    protected function shouldUseCatalogCache(string $scope): bool
    {
        if (!$this->useCatalogCache) {
            return false;
        }

        if (!empty($this->eagerLoad) && !$this->getModel()->catalogCacheAllowsEagerLoads()) {
            return false;
        }

        // Una consulta con bloqueo (lockForUpdate/sharedLock) no tiene sentido servida desde caché
        if (!empty($this->getQuery()->lock)) {
            return false;
        }

        return $scope === CatalogCache::SCOPE_REQUEST
            ? CatalogCache::requestScopeEnabled()
            : CatalogCache::enabled();
    }
}
