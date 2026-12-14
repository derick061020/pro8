<?php

namespace App\Listeners;

use App\Models\Tenant\Catalogs\Cache\CatalogCache;
use Illuminate\Database\Events\QueryExecuted;

/**
 * Invalida la caché de catálogos cuando una tabla cacheada se escribe sin pasar por Eloquent:
 * DB::table()->update(), Modelo::where()->update(), inserts crudos, migraciones (alter table).
 * Sin esto, por ejemplo, el bloqueo de emisión que el sistema escribe en `configurations`
 * con DB::table() no se vería hasta vencer la caché.
 *
 * Cubre también los modificadores de MySQL (insertOrIgnore genera `insert ignore into`),
 * `drop/rename table` y la tabla calificada con su base (`tenancy_x`.`companies`): en ese
 * caso se invalida la base indicada en el SQL, no la de la conexión.
 */
class FlushCatalogCacheOnWrite
{
    const WRITE_PATTERN = '/^\s*(?:'
        . 'update(?:\s+low_priority)?(?:\s+ignore)?'
        . '|(?:insert|replace)(?:\s+(?:low_priority|delayed|high_priority))?(?:\s+ignore)?\s+into'
        . '|delete(?:\s+low_priority)?(?:\s+quick)?(?:\s+ignore)?\s+from'
        . '|truncate(?:\s+table)?'
        . '|alter(?:\s+ignore)?\s+table'
        . '|drop\s+(?:temporary\s+)?table(?:\s+if\s+exists)?'
        . '|rename\s+table'
        . ')\s+(?:`?([a-z0-9_]+)`?\s*\.\s*)?`?([a-z0-9_]+)`?/i';

    public function handle(QueryExecuted $event): void
    {
        if (!preg_match(self::WRITE_PATTERN, $event->sql, $matches)) {
            return;
        }

        $table = strtolower($matches[2]);

        if (!CatalogCache::isCachedTable($table)) {
            return;
        }

        $connection = $event->connection;
        $database = $matches[1] !== '' ? $matches[1] : $connection->getDatabaseName();

        CatalogCache::flushTable($database, $table);

        if ($connection->transactionLevel() > 0) {
            $connection->afterCommit(function () use ($database, $table) {
                CatalogCache::flushTable($database, $table);
            });
        }
    }
}
