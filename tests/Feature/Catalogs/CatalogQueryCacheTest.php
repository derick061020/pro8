<?php

namespace Tests\Feature\Catalogs;

use App\Http\Controllers\Tenant\DocumentController;
use App\Listeners\FlushCatalogCacheOnWrite;
use App\Models\Tenant\Bank;
use App\Models\Tenant\Company;
use App\Models\Tenant\Catalogs\Cache\CatalogCache;
use App\Models\Tenant\Catalogs\CurrencyType;
use App\Models\Tenant\Catalogs\DocumentType;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Series;
use App\Models\Tenant\PaymentMethodType;
use App\Models\Tenant\User;
use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * Caché en Redis de consultas a catálogos contra un tenant real. Requiere Redis local.
 *
 * Todo corre dentro de una transacción de la conexión `tenant` que se revierte al final,
 * y las claves se escriben bajo un prefijo propio que se limpia en tearDown.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Catalogs
 */
class CatalogQueryCacheTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        if ($system_db = env('TEST_SYSTEM_DATABASE')) {
            config(['database.connections.system.database' => $system_db]);
            DB::purge('system');
        }

        $uuid = env('TEST_TENANT_UUID');
        $website = $uuid ? Website::where('uuid', $uuid)->first() : Website::orderBy('id')->first();
        if (!$website) {
            $this->markTestSkipped('No hay tenants disponibles para pruebas');
        }
        app(Environment::class)->tenant($website);

        // Prefijo aislado para no pisar la caché real del equipo
        config([
            'tenant.catalog_cache' => true,
            'cache.stores.catalog.prefix' => 'test_catalog_cache_' . getmypid(),
        ]);
        Cache::forgetDriver('catalog');
        CatalogCache::resetAvailability();
        CatalogCache::forceRequestScopeInConsole(true);

        try {
            Cache::store('catalog')->getStore()->connection()->ping();
        } catch (\Throwable $e) {
            $this->markTestSkipped('Redis no disponible: ' . $e->getMessage());
        }

        CatalogCache::flushAll();

        DB::connection('tenant')->beginTransaction();
    }

    protected function tearDown(): void
    {
        if (DB::connection('tenant')->transactionLevel() > 0) {
            DB::connection('tenant')->rollBack();
        }
        $this->deleteTestKeys();
        CatalogCache::forceRequestScopeInConsole(false);
        CatalogCache::flushRequestCache();

        parent::tearDown();
    }

    /**
     * Borra todas las claves del prefijo de prueba, incluidos los conjuntos de referencia de tags
     * que tags()->flush() deja atrás en Laravel 9.
     */
    protected function deleteTestKeys(): void
    {
        $store = Cache::store('catalog')->getStore();
        $connection = $store->connection();
        $keys = $connection->keys($store->getPrefix() . '*');

        if (empty($keys)) {
            return;
        }

        // El cliente devuelve las claves con el prefijo de la conexión; se quita para que del() no lo duplique
        $connection_prefix = (string) config('database.redis.options.prefix', '');
        $keys = array_map(function ($key) use ($connection_prefix) {
            return $connection_prefix !== '' && Str::startsWith($key, $connection_prefix)
                ? substr($key, strlen($connection_prefix))
                : $key;
        }, $keys);

        $connection->del(...$keys);
    }

    /**
     * Cuenta las consultas ejecutadas en la conexión tenant por el callback.
     */
    protected function countQueries(callable $callback): int
    {
        $connection = DB::connection('tenant');
        $connection->flushQueryLog();
        $connection->enableQueryLog();

        $callback();

        $count = count($connection->getQueryLog());
        $connection->disableQueryLog();

        return $count;
    }

    public function test_la_segunda_lectura_identica_no_consulta_la_base()
    {
        $first = null;
        $second = null;

        $cold = $this->countQueries(function () use (&$first) {
            $first = CurrencyType::whereActive()->get();
        });
        $warm = $this->countQueries(function () use (&$second) {
            $second = CurrencyType::whereActive()->get();
        });

        $this->assertSame(1, $cold);
        $this->assertSame(0, $warm, 'La segunda lectura debió resolverse desde Redis');
        $this->assertEquals($first->pluck('id')->all(), $second->pluck('id')->all());
        $this->assertInstanceOf(CurrencyType::class, $second->first());
    }

    public function test_consultas_distintas_no_comparten_entrada()
    {
        DocumentType::whereIn('id', ['01', '03'])->get();

        $other = DocumentType::whereIn('id', ['01', '03', '80'])->get();
        $queries = $this->countQueries(function () {
            DocumentType::whereIn('id', ['01', '03', '80'])->get();
        });

        $this->assertSame(0, $queries);
        $this->assertContains('80', $other->pluck('id')->all());
    }

    public function test_guardar_un_registro_invalida_la_tabla()
    {
        CurrencyType::whereActive()->get();
        PaymentMethodType::all();

        /** @var CurrencyType $currency */
        $currency = CurrencyType::whereActive()->withoutCache()->first();
        $currency->description = $currency->description . ' (test)';
        $currency->save();

        $after_save = $this->countQueries(function () {
            CurrencyType::whereActive()->get();
        });
        $other_table = $this->countQueries(function () {
            PaymentMethodType::all();
        });

        $this->assertSame(1, $after_save, 'Guardar debe invalidar la caché de currency_types');
        $this->assertSame(0, $other_table, 'Guardar en currency_types no debe tocar payment_method_types');

        $fresh = CurrencyType::whereActive()->get()->firstWhere('id', $currency->id);
        $this->assertStringEndsWith('(test)', $fresh->description);
    }

    public function test_without_cache_siempre_consulta()
    {
        CurrencyType::whereActive()->get();

        $queries = $this->countQueries(function () {
            CurrencyType::whereActive()->withoutCache()->get();
        });

        $this->assertSame(1, $queries);
    }

    public function test_desactivar_por_config_consulta_siempre()
    {
        CurrencyType::whereActive()->get();
        config(['tenant.catalog_cache' => false]);

        $queries = $this->countQueries(function () {
            CurrencyType::whereActive()->get();
        });

        $this->assertSame(1, $queries);
    }

    public function test_configuration_se_memoriza_solo_durante_la_peticion()
    {
        $cold = $this->countQueries(function () {
            Configuration::first();
        });
        $warm = $this->countQueries(function () {
            Configuration::first();
            Configuration::first()->enable_consigned;
        });

        $this->assertSame(1, $cold);
        $this->assertSame(0, $warm, 'Configuration::first() debe memorizarse en la petición');

        // No debe existir en Redis: el sistema escribe configurations con DB::table() desde otros procesos
        $store = Cache::store('catalog')->getStore();
        $keys = $store->connection()->keys($store->getPrefix() . 'tag:catalog:*:configurations:*');
        $this->assertEmpty($keys);

        // Quien modifica atributos sin guardar no afecta a las demás lecturas
        $first = Configuration::first();
        $first->enable_consigned = !$first->enable_consigned;
        $this->assertNotSame($first->enable_consigned, Configuration::first()->enable_consigned);
    }

    public function test_una_escritura_cruda_invalida_la_tabla()
    {
        Configuration::first();
        Series::where('dedicated', false)->get();

        DB::connection('tenant')->table('configurations')->where('id', 1)->update(['locked_emission' => 1]);
        Series::where('dedicated', false)->update(['dedicated' => false]);

        $config_queries = $this->countQueries(function () {
            Configuration::first();
        });
        $series_queries = $this->countQueries(function () {
            Series::where('dedicated', false)->get();
        });

        $this->assertSame(1, $config_queries, 'DB::table()->update() debe invalidar la caché de configurations');
        $this->assertSame(1, $series_queries, 'Modelo::where()->update() debe invalidar la caché de series');
        $this->assertEquals(1, Configuration::first()->locked_emission);
    }

    public function test_actualizar_la_empresa_desde_el_panel_admin_invalida_la_caché()
    {
        $original = Company::first();

        // Igual que System\ClientController::update al pasar un cliente de demo a producción
        DB::connection('tenant')->table('companies')->where('id', $original->id)
            ->update(['soap_username' => 'NUEVO_SOL']);

        $this->assertSame('NUEVO_SOL', Company::first()->soap_username);
    }

    public function test_insert_ignore_invalida_la_tabla()
    {
        Bank::where('id', '>', 0)->get();

        $bank = Bank::query()->toBase()->first();
        if (!$bank) {
            $this->markTestSkipped('El tenant no tiene bancos');
        }
        DB::connection('tenant')->table('banks')->insertOrIgnore((array) $bank);

        $queries = $this->countQueries(function () {
            Bank::where('id', '>', 0)->get();
        });

        $this->assertSame(1, $queries, 'insertOrIgnore() genera "insert ignore into" y también debe invalidar');
    }

    public function test_escritura_con_base_calificada_invalida_esa_base()
    {
        $database = DB::connection('tenant')->getDatabaseName();
        Series::where('dedicated', false)->get();

        // Desde la conexión del sistema, sin cambiar filas (no participa de la transacción del test)
        DB::connection('system')->update("update `{$database}`.`series` set `dedicated` = `dedicated` where 1 = 0");

        $queries = $this->countQueries(function () {
            Series::where('dedicated', false)->get();
        });

        $this->assertSame(1, $queries, 'Se debe invalidar la base del SQL, no la de la conexión');
    }

    public function test_cambiar_el_ubigeo_invalida_los_establecimientos_que_lo_cachean()
    {
        $establishment = Establishment::where('id', 1)->get()->first();
        if (!$establishment || !$establishment->department_id) {
            $this->markTestSkipped('El establecimiento principal no tiene departamento');
        }

        DB::connection('tenant')->table('departments')
            ->where('id', $establishment->department_id)
            ->update(['description' => 'DEPTO PRUEBA CACHE']);

        $this->assertSame(
            'DEPTO PRUEBA CACHE',
            Establishment::where('id', 1)->get()->first()->department->description
        );
    }

    /**
     * @dataProvider escriturasQueDebenInvalidar
     */
    public function test_el_patron_reconoce_la_escritura(string $sql, ?string $database, string $table)
    {
        $this->assertSame(1, preg_match(FlushCatalogCacheOnWrite::WRITE_PATTERN, $sql, $m), $sql);
        $this->assertSame($database ?? '', $m[1]);
        $this->assertSame($table, strtolower($m[2]));
    }

    public function escriturasQueDebenInvalidar(): array
    {
        return [
            ['update `companies` set `soap_type_id` = ?', null, 'companies'],
            ['update ignore `series` set `number` = ?', null, 'series'],
            ['insert ignore into `banks` (`id`) values (?)', null, 'banks'],
            ['insert into `cat_unit_types` (`id`) values (?) on duplicate key update `active` = values(`active`)', null, 'cat_unit_types'],
            ['replace into `card_brands` (`id`) values (?)', null, 'card_brands'],
            ['delete from `establishments` where `id` = ?', null, 'establishments'],
            ['truncate table `tags`', null, 'tags'],
            ['alter table `companies` add `x` int', null, 'companies'],
            ['drop table if exists `warehouses`', null, 'warehouses'],
            ['rename table `series` to `series_old`', null, 'series'],
            ['update `tenancy_x`.`companies` set `soap_type_id` = ?', 'tenancy_x', 'companies'],
            ['  UPDATE tenancy_x.configurations SET locked_emission = 1', 'tenancy_x', 'configurations'],
        ];
    }

    public function test_establishment_se_cachea_con_sus_relaciones_de_ubigeo()
    {
        $cold = $this->countQueries(function () {
            Establishment::where('id', 1)->get();
        });
        $warm = $this->countQueries(function () {
            $establishment = Establishment::where('id', 1)->get()->first();
            $establishment->district;
        });

        $this->assertGreaterThan(1, $cold, 'En frío también carga las relaciones de $with');
        $this->assertSame(0, $warm);
    }

    public function test_tables_de_documentos_hace_menos_consultas_en_caliente()
    {
        $user = User::whereNotNull('establishment_id')->orderBy('id')->first();
        if (!$user) {
            $this->markTestSkipped('El tenant no tiene usuarios con establecimiento');
        }
        Auth::login($user);

        $controller = app(DocumentController::class);

        $cold = $this->countQueries(function () use ($controller) {
            $controller->tables();
        });
        $warm = $this->countQueries(function () use ($controller) {
            $controller->tables();
        });

        fwrite(STDERR, "\n[documents/tables] consultas en frío: {$cold}, en caliente: {$warm}\n");

        $this->assertLessThan($cold, $warm);
        $this->assertLessThanOrEqual($cold - 20, $warm, 'La caché debería ahorrar al menos 20 consultas de catálogos y maestros');
    }
}
