<?php

namespace Tests\Feature\Inventory;

use App\Models\Tenant\Cash;
use App\Models\Tenant\Document;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\User;
use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Inventory\Models\InventoryConfiguration;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Models\Warehouse;
use Modules\Order\Models\OrderNote;
use Tests\TestCase;

/**
 * Base para pruebas de stock/kardex contra un tenant real.
 *
 * Todo corre dentro de una transacción de la conexión `tenant` que se revierte al final de
 * cada test, así la suite es idempotente: se puede ejecutar N veces sin dejar datos.
 *
 * Tenant: env TEST_TENANT_UUID (por defecto el primer website). Base del sistema (websites/hostnames):
 * env TEST_SYSTEM_DATABASE, porque phpunit.xml apunta DB_DATABASE a la base de Dusk. Ej:
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Inventory
 */
abstract class TenantTestCase extends TestCase
{
    /** @var Warehouse */
    protected $warehouse;

    /** @var User */
    protected $user;

    protected function setUp(): void
    {
        parent::setUp();

        // phpunit.xml fija DB_DATABASE=multifacturalo_dusk (Dusk); aquí se usa la base del sistema real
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

        DB::connection('tenant')->beginTransaction();

        $this->user = User::whereNotNull('establishment_id')->orderBy('id')->first();
        if (!$this->user) {
            $this->markTestSkipped('El tenant no tiene usuarios con establecimiento');
        }
        Auth::login($this->user);

        $this->warehouse = Warehouse::where('establishment_id', $this->user->establishment_id)->orderBy('id')->firstOrFail();

        InventoryConfiguration::firstOrFail();

        // SaleNote::created exige una caja abierta del usuario
        if (!Cash::where('user_id', $this->user->id)->where('state', true)->exists()) {
            Cash::create([
                'user_id' => $this->user->id,
                'date_opening' => date('Y-m-d'),
                'time_opening' => date('H:i:s'),
                'beginning_balance' => 0,
                'final_balance' => 0,
                'income' => 0,
                'state' => true,
                'reference_number' => 'TEST',
            ]);
        }
    }

    protected function tearDown(): void
    {
        DB::connection('tenant')->rollBack();
        Auth::logout();
        parent::tearDown();
    }

    // ---------------------------------------------------------------- helpers de lectura

    protected function stock(int $item_id, ?int $warehouse_id = null): float
    {
        return (float) ItemWarehouse::where('item_id', $item_id)
            ->where('warehouse_id', $warehouse_id ?: $this->warehouse->id)
            ->value('stock');
    }

    protected function kardexBalance(int $item_id, ?int $warehouse_id = null): float
    {
        return (float) DB::connection('tenant')->table('inventory_kardex')
            ->where('item_id', $item_id)
            ->where('warehouse_id', $warehouse_id ?: $this->warehouse->id)
            ->sum('quantity');
    }

    protected function kardexRows(int $item_id, ?int $warehouse_id = null): int
    {
        return DB::connection('tenant')->table('inventory_kardex')
            ->where('item_id', $item_id)
            ->where('warehouse_id', $warehouse_id ?: $this->warehouse->id)
            ->count();
    }

    /**
     * Invariante central: el stock del almacén es exactamente la suma del kardex.
     */
    protected function assertStockMatchesKardex(int $item_id, ?int $warehouse_id = null, string $message = ''): void
    {
        $this->assertEqualsWithDelta(
            $this->kardexBalance($item_id, $warehouse_id),
            $this->stock($item_id, $warehouse_id),
            0.0001,
            trim("stock != suma(kardex). $message")
        );
    }

    // ---------------------------------------------------------------- fixtures

    protected function makeItem(float $stock = 0, array $attributes = []): Item
    {
        return Item::create(array_merge([
            'description' => 'TEST ' . Str::random(6),
            'item_type_id' => '01',
            'internal_id' => 'T-' . Str::upper(Str::random(6)),
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'purchase_unit_price' => 5,
            'sale_affectation_igv_type_id' => '10',
            'purchase_affectation_igv_type_id' => '10',
            'has_igv' => true,
            'stock' => $stock,
            'stock_min' => 0,
            'warehouse_id' => $this->warehouse->id,
            'is_set' => false,
            'lots_enabled' => false,
            'series_enabled' => false,
        ], $attributes));
    }

    protected function itemJson(Item $item): array
    {
        return [
            'id' => $item->id,
            'description' => $item->description,
            'internal_id' => $item->internal_id,
            'unit_type_id' => $item->unit_type_id,
            'is_set' => false,
            'lots_enabled' => false,
            'series_enabled' => false,
            'presentation' => null,
        ];
    }

    protected function lineFields(Item $item, float $quantity, float $price = 10): array
    {
        return [
            'item_id' => $item->id,
            'item' => $this->itemJson($item),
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
            'warehouse_id' => $this->warehouse->id,
        ];
    }

    protected function person(string $type = 'customers'): Person
    {
        return Person::where('type', $type)->orderBy('id')->firstOrFail();
    }

    protected function headerFields(): array
    {
        return [
            'user_id' => $this->user->id,
            'external_id' => Str::uuid()->toString(),
            'establishment_id' => $this->user->establishment_id,
            'establishment' => ['id' => $this->user->establishment_id, 'description' => 'TEST'],
            'soap_type_id' => '01',
            'state_type_id' => '01',
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'total' => 0,
        ];
    }

    protected function makePurchase(Item $item, float $quantity): Purchase
    {
        $supplier = $this->person('suppliers');
        $purchase = new Purchase();
        // Purchase no tiene setEstablishmentAttribute (json); no es columna obligatoria
        $purchase->forceFill(array_merge(array_diff_key($this->headerFields(), ['establishment' => 1]), [
            'group_id' => '01',
            'document_type_id' => '01',
            'series' => 'T001',
            'number' => random_int(100000, 999999),
            'supplier_id' => $supplier->id,
            'supplier' => ['id' => $supplier->id, 'name' => $supplier->name],
        ]))->save();

        $purchase->items()->create($this->lineFields($item, $quantity, 5));

        return $purchase->fresh();
    }

    protected function makeSaleNote(Item $item, float $quantity, ?int $order_note_id = null): SaleNote
    {
        $customer = $this->person('customers');
        $sale_note = new SaleNote();
        $sale_note->forceFill(array_merge($this->headerFields(), [
            'prefix' => 'NV',
            'series' => 'NV01',
            'number' => random_int(100000, 999999),
            'customer_id' => $customer->id,
            'customer' => ['id' => $customer->id, 'name' => $customer->name],
            'order_note_id' => $order_note_id,
        ]))->save();

        $sale_note->items()->create($this->lineFields($item, $quantity));

        return $sale_note->fresh();
    }

    protected function makeOrderNote(Item $item, float $quantity): OrderNote
    {
        $customer = $this->person('customers');
        $order_note = new OrderNote();
        $order_note->forceFill(array_merge($this->headerFields(), [
            'prefix' => 'PED',
            'customer_id' => $customer->id,
            'customer' => ['id' => $customer->id, 'name' => $customer->name],
        ]))->save();

        $order_note->items()->create($this->lineFields($item, $quantity));

        return $order_note->fresh();
    }

    protected function makeBoleta(Item $item, float $quantity): Document
    {
        $customer = $this->person('customers');
        $document = new Document();
        $document->forceFill(array_merge($this->headerFields(), [
            'ubl_version' => '2.1',
            'group_id' => '02',
            'document_type_id' => '03',
            'series' => 'B999',
            'number' => random_int(100000, 999999),
            'customer_id' => $customer->id,
            'customer' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'number' => $customer->number,
                'identity_document_type_id' => $customer->identity_document_type_id,
            ],
        ]))->save();

        $document->items()->create($this->lineFields($item, $quantity));

        return $document->fresh();
    }
}
