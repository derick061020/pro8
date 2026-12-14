<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\Catalogs\Cache\CatalogCache;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\User;
use Hyn\Tenancy\Contracts\CurrentHostname;
use Hyn\Tenancy\Environment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Expense\Models\Expense;
use Modules\Expense\Models\ExpenseType;
use Modules\Finance\Models\Income;
use Modules\Finance\Models\IncomeReason;
use Modules\Finance\Models\IncomeType;
use Modules\Inventory\Models\Warehouse;
use Tests\Feature\Cash\CashTenantTestCase;

/**
 * Base de los tests de la API CRUD (routes/api-crud.php) contra un tenant real.
 * Hereda de CashTenantTestCase la transacción que se revierte al final, el
 * vendedor ($this->user), las cuentas de prueba y openCash().
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Crud
 *
 * Si hay route:cache vigente (bootstrap/cache/routes-v7.php) sin estas rutas,
 * apuntar APP_ROUTES_CACHE a un archivo inexistente al correr los tests.
 */
abstract class CrudApiTestCase extends CashTenantTestCase
{
    /** @var User */
    protected $admin;

    protected function setUp(): void
    {
        parent::setUp();

        // Los modelos con CachesCatalogQueries cachean en Redis real (store
        // "catalog", no lo cambia CACHE_DRIVER=array): con la caché activa las
        // filas creadas dentro de la transacción quedarían como fantasmas tras
        // el rollback. Un test que necesite la caché la activa por su cuenta.
        config(['tenant.catalog_cache' => false]);

        // TenantRequired exige un hostname identificado
        $website = app(Environment::class)->tenant();
        $hostname = $website ? $website->hostnames()->first() : null;
        if (!$hostname) {
            $this->markTestSkipped('El tenant de pruebas no tiene hostname');
        }
        $this->app->instance(CurrentHostname::class, $hostname);

        $this->admin = $this->makeUser('admin');
    }

    protected function tearDown(): void
    {
        // auth:api deja "api" (TokenGuard, sin logout) como guard por defecto
        $this->app['auth']->shouldUse('web');

        // La caché de catálogos (Redis) no participa de la transacción: lo que
        // se cacheó durante el test (almacenes, series, cuentas...) quedaría
        // vivo tras el rollback. Se invalida el tenant antes de revertir.
        if ($database = CatalogCache::currentDatabase()) {
            CatalogCache::flushTenant($database);
        }

        parent::tearDown();
    }

    /**
     * Petición a la API con el token del usuario (admin por defecto).
     */
    protected function api(string $method, string $uri, array $data = [], ?User $user = null)
    {
        // El TokenGuard guarda el usuario de la petición anterior
        $this->app['auth']->forgetGuards();

        $user = $user ?: $this->admin;

        return $this->withHeaders([
            'Authorization' => 'Bearer ' . $user->api_token,
            'Accept' => 'application/json',
        ])->json($method, '/api/' . ltrim($uri, '/'), $data);
    }

    // ------------------------------------------------------------------ fixtures compartidos
    // (nombres new*/crud* para no chocar con los helpers propios de cada test)

    protected function crudSupplier(): Person
    {
        return Person::where('type', 'suppliers')->orderBy('id')->first() ?: Person::orderBy('id')->firstOrFail();
    }

    /**
     * Gasto con un ítem por el total (sin pagos).
     */
    protected function newExpense(array $attributes = [], ?User $owner = null): Expense
    {
        $supplier = $this->crudSupplier();
        $owner = $owner ?: $this->user;

        $expense = new Expense();
        $expense->forceFill(array_merge([
            'user_id' => $owner->id,
            'soap_type_id' => '01',
            'expense_type_id' => ExpenseType::value('id'),
            'establishment_id' => $owner->establishment_id,
            'supplier_id' => $supplier->id,
            'supplier' => ['name' => $supplier->name, 'number' => $supplier->number],
            'currency_type_id' => 'PEN',
            'external_id' => Str::uuid()->toString(),
            'state_type_id' => '05',
            'number' => 'TEST-' . random_int(1000, 9999),
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'exchange_rate_sale' => 1,
            'total' => 10,
        ], $attributes))->save();

        $expense->items()->create(['description' => 'TEST ITEM GASTO', 'total' => $expense->total]);

        return $expense->fresh();
    }

    /**
     * Ingreso con un ítem por el total (sin pagos).
     */
    protected function newIncome(array $attributes = [], ?User $owner = null): Income
    {
        $owner = $owner ?: $this->user;

        $income = new Income();
        $income->forceFill(array_merge([
            'user_id' => $owner->id,
            'soap_type_id' => '01',
            'income_type_id' => IncomeType::value('id'),
            'income_reason_id' => IncomeReason::value('id'),
            'establishment_id' => $owner->establishment_id,
            'customer' => 'TEST CLIENTE INGRESO',
            'currency_type_id' => 'PEN',
            'external_id' => Str::uuid()->toString(),
            'state_type_id' => '05',
            'number' => random_int(1000, 99999),
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'exchange_rate_sale' => 1,
            'total' => 25,
        ], $attributes))->save();

        $income->items()->create(['description' => 'TEST ITEM INGRESO', 'total' => $income->total]);

        return $income->fresh();
    }

    /**
     * Producto con stock inicial en el almacén indicado (por defecto el del usuario).
     */
    protected function newItem(float $stock = 0, ?int $warehouse_id = null): Item
    {
        return Item::create([
            'description' => 'TEST API ' . Str::random(6),
            'item_type_id' => '01',
            'internal_id' => 'TAPI-' . Str::upper(Str::random(6)),
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'purchase_unit_price' => 5,
            'sale_affectation_igv_type_id' => '10',
            'purchase_affectation_igv_type_id' => '10',
            'has_igv' => true,
            'stock' => $stock,
            'stock_min' => 0,
            'warehouse_id' => $warehouse_id ?: $this->userWarehouseId(),
            'is_set' => false,
            'lots_enabled' => false,
            'series_enabled' => false,
        ]);
    }

    protected function userWarehouseId(?User $user = null): int
    {
        return (int) Warehouse::forEstablishment(($user ?: $this->user)->establishment_id)->id;
    }

    /**
     * Línea de documento (compra, NV, pedido) en el formato de los modelos.
     */
    protected function itemLine(Item $item, float $quantity, float $price, int $warehouse_id): array
    {
        return [
            'item_id' => $item->id,
            'item' => [
                'id' => $item->id,
                'description' => $item->description,
                'internal_id' => $item->internal_id,
                'unit_type_id' => $item->unit_type_id,
                'is_set' => false,
                'lots_enabled' => false,
                'series_enabled' => false,
                'presentation' => null,
            ],
            'quantity' => $quantity,
            'unit_value' => $price,
            'affectation_igv_type_id' => '10',
            'total_base_igv' => $price * $quantity,
            'percentage_igv' => 18,
            'total_igv' => 0,
            'total_taxes' => 0,
            'price_type_id' => '01',
            'unit_price' => $price,
            'total_value' => $price * $quantity,
            'total' => $price * $quantity,
            'warehouse_id' => $warehouse_id,
        ];
    }

    /**
     * Compra del vendedor; con $item agrega una línea (ingresa stock y kardex).
     */
    protected function newPurchase(float $total, ?Item $item = null, float $quantity = 0, ?int $warehouse_id = null): Purchase
    {
        $supplier = $this->crudSupplier();

        $purchase = new Purchase();
        $purchase->forceFill([
            'user_id' => $this->user->id,
            'external_id' => Str::uuid()->toString(),
            'establishment_id' => $this->user->establishment_id,
            'soap_type_id' => '01',
            'state_type_id' => '01',
            'group_id' => '01',
            'document_type_id' => '01',
            'series' => 'FTST',
            'number' => random_int(1000, 99999),
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'supplier_id' => $supplier->id,
            'supplier' => ['name' => $supplier->name, 'number' => $supplier->number],
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'total' => $total,
        ])->save();

        if ($item) {
            $purchase->items()->create($this->itemLine($item, $quantity, $quantity ? $total / $quantity : 0, $warehouse_id ?: $this->userWarehouseId()));
        }

        return $purchase->fresh();
    }

    /**
     * Nota de venta del vendedor; con $item agrega una línea (descuenta stock).
     * SaleNote::created exige caja abierta: abrirla antes.
     */
    protected function newSaleNote(float $total, ?Item $item = null, float $quantity = 0): SaleNote
    {
        $sale_note = new SaleNote();
        $sale_note->forceFill(array_merge($this->headerFields($total), $this->customer(), [
            'prefix' => 'NV',
            'series' => 'NV01',
            'number' => random_int(100000, 999999),
        ]))->save();

        if ($item) {
            $sale_note->items()->create($this->itemLine($item, $quantity, $total / $quantity, $this->userWarehouseId()));
        }

        return $sale_note->fresh();
    }

    protected function stockOf(int $item_id, int $warehouse_id): float
    {
        return round((float) DB::connection('tenant')->table('item_warehouse')
            ->where('item_id', $item_id)->where('warehouse_id', $warehouse_id)->value('stock'), 4);
    }

    protected function kardexSum(int $item_id, int $warehouse_id): float
    {
        return round((float) DB::connection('tenant')->table('inventory_kardex')
            ->where('item_id', $item_id)->where('warehouse_id', $warehouse_id)
            ->where(fn ($q) => $q->where('affects_stock', true)->orWhereNull('affects_stock'))
            ->sum('quantity'), 4);
    }

    /**
     * Establecimiento nuevo cuyo almacén NO tiene su mismo id: el almacén con
     * id = establishment.id existe pero es de otro establecimiento (señuelo).
     * Reproduce un tenant donde se borró y recreó algún establecimiento.
     *
     * @return array [Establishment $establishment, Warehouse $warehouse, Warehouse $decoy]
     */
    protected function shiftedEstablishment(): array
    {
        $base = Establishment::query()->setEagerLoads([])->findOrFail($this->admin->establishment_id);

        $make = function (string $prefix) use ($base) {
            $establishment = $base->replicate();
            $establishment->description = $prefix . ' ' . Str::random(4);
            $establishment->code = (string) random_int(1000, 9999);
            $establishment->logo = null;
            $establishment->save();

            return $establishment;
        };

        $establishment = $make('TEST DESFASE');
        $other = $make('TEST SEÑUELO');

        $decoy = Warehouse::find($establishment->id);
        if (!$decoy) {
            $decoy = new Warehouse();
            $decoy->forceFill(['id' => $establishment->id, 'establishment_id' => $other->id, 'description' => 'Almacén - ' . $other->description])->save();
        }

        $warehouse = Warehouse::create(['establishment_id' => $establishment->id, 'description' => 'Almacén - ' . $establishment->description]);

        $this->assertNotEquals($establishment->id, $warehouse->id, 'No se logró desfasar los ids de establecimiento y almacén');
        $this->assertNotEquals($establishment->id, (int) $decoy->establishment_id);

        return [$establishment, $warehouse, $decoy];
    }
}
