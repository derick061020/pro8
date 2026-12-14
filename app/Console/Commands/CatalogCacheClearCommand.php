<?php

namespace App\Console\Commands;

use App\Models\Tenant\Catalogs\Cache\CatalogCache;
use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Invalida la caché en Redis de las consultas a catálogos.
 *
 *   php artisan cache:catalogs-clear                 -> todos los tenants
 *   php artisan cache:catalogs-clear {uuid}          -> solo el tenant indicado
 */
class CatalogCacheClearCommand extends Command
{
    protected $signature = 'cache:catalogs-clear {uuid? : UUID del tenant (website). Sin argumento limpia todos}';

    protected $description = 'Limpia la caché de consultas a catálogos (tipos SUNAT, medios de pago, etc.)';

    public function handle(): int
    {
        $uuid = $this->argument('uuid');

        if (!$uuid) {
            CatalogCache::flushAll();
            $this->info('Caché de catálogos limpiada para todos los tenants.');

            return self::SUCCESS;
        }

        $website = Website::where('uuid', $uuid)->first();

        if (!$website) {
            $this->error("No existe un tenant con uuid {$uuid}.");

            return self::FAILURE;
        }

        app(Environment::class)->tenant($website);
        $database = DB::connection('tenant')->getDatabaseName();

        CatalogCache::flushTenant($database);
        $this->info("Caché de catálogos limpiada para el tenant {$uuid} ({$database}).");

        return self::SUCCESS;
    }
}
