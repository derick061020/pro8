<?php

namespace App\Listeners;

use App\Models\Tenant\Catalogs\Cache\CatalogCache;
use Illuminate\Database\Events\MigrationsEnded;

/**
 * Las migraciones de tenant insertan o actualizan catálogos con DB::table(), sin eventos
 * de Eloquent. Al terminar una corrida de migraciones se invalida la caché del tenant
 * migrado (tenancy:migrate deja la conexión `tenant` apuntando a él) o, si no hay tenant
 * identificado, la de todos.
 */
class FlushCatalogCacheAfterMigrations
{
    public function handle(MigrationsEnded $event): void
    {
        $database = CatalogCache::currentDatabase();

        if ($database) {
            CatalogCache::flushTenant($database);
        } else {
            CatalogCache::flushAll();
        }
    }
}
