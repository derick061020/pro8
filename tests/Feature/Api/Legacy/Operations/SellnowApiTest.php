<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\Tenant\Person;
use Illuminate\Support\Str;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Item\Models\Category;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * Vendeya (sellnow): categorías, favoritos, búsqueda de clientes y productos
 * del almacén del establecimiento del vendedor (ids desfasados).
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Operations/SellnowApiTest.php
 */
class SellnowApiTest extends CrudApiTestCase
{
    use LegacyOperationsFixtures;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpLegacyFixtures();
    }

    protected function tearDown(): void
    {
        $this->tearDownLegacyFixtures();
        parent::tearDown();
    }

    public function test_categorias_y_favoritos()
    {
        $category = Category::create(['name' => 'TEST CAT VENDEYA ' . Str::random(4)]);
        $this->assertContains($category->name, collect($this->api('GET', 'sellnow/categories', [], $this->user)->assertOk()->assertJsonPath('success', true)->json('data'))->pluck('name')->all());

        $item = $this->newItem(5);
        $item->forceFill(['favorite' => 0])->save();
        $this->api('POST', 'sellnow/favoriteitem', ['id' => $item->id], $this->user)->assertOk()->assertJsonPath('message', 'Producto agregado a favoritos');
        $this->assertSame(1, (int) $item->fresh()->favorite);
        $this->api('POST', 'sellnow/favoriteitem', ['id' => $item->id], $this->user)->assertOk()->assertJsonPath('message', 'Producto quitado de favoritos');
        $this->assertSame(0, (int) $item->fresh()->favorite);
        $this->assertApiRejected($this->api('POST', 'sellnow/favoriteitem', ['id' => 999999999], $this->user));
    }

    public function test_busqueda_de_clientes_habilitados()
    {
        $token = Str::upper(Str::random(8));
        $dni = Person::create(['type' => 'customers', 'identity_document_type_id' => '1', 'number' => (string) random_int(40000000, 49999999),
            'name' => "TEST VENDEYA {$token} DNI", 'country_id' => 'PE', 'enabled' => true, 'address' => 'JR. UNO']);
        $ruc = Person::create(['type' => 'customers', 'identity_document_type_id' => '6', 'number' => '20' . random_int(100000000, 999999999),
            'name' => "TEST VENDEYA {$token} RUC", 'country_id' => 'PE', 'enabled' => true]);
        $disabled = Person::create(['type' => 'customers', 'identity_document_type_id' => '1', 'number' => (string) random_int(40000000, 49999999),
            'name' => "TEST VENDEYA {$token} OFF", 'country_id' => 'PE', 'enabled' => false]);
        $supplier = Person::create(['type' => 'suppliers', 'identity_document_type_id' => '6', 'number' => '20' . random_int(100000000, 999999999),
            'name' => "TEST VENDEYA {$token} PROV", 'country_id' => 'PE', 'enabled' => true]);

        $ids = fn ($response) => collect($response->assertOk()->assertJsonPath('success', true)->json('customers'))->pluck('id')->all();

        $found = $ids($this->api('GET', "sellnow/customers?input={$token}", [], $this->user));
        $this->assertEqualsCanonicalizing([$dni->id, $ruc->id], $found, 'Solo clientes habilitados, no proveedores ni deshabilitados');
        $this->assertNotContains($disabled->id, $found);
        $this->assertNotContains($supplier->id, $found);

        $this->assertSame([$ruc->id], $ids($this->api('GET', "sellnow/customers?input={$token}&identity_document_type_id=6", [], $this->user)));
        $this->assertSame([$dni->id], $ids($this->api('GET', "sellnow/customers?input={$dni->number}", [], $this->user)));
        $this->assertCount(1, $ids($this->api('GET', "sellnow/customers?input={$token}&limit=1", [], $this->user)));

        $row = collect($this->api('GET', "sellnow/customers?input={$dni->number}", [], $this->user)->json('customers'))->first();
        $this->assertSame($dni->name, $row['apellidos_y_nombres_o_razon_social']);
        $this->assertSame($dni->number, $row['numero_documento']);
        $this->assertSame('JR. UNO', $row['direccion']);
    }

    public function test_productos_del_almacen_del_vendedor_con_ids_desfasados()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();
        $seller = $this->makeUser('seller');
        $seller->forceFill(['establishment_id' => $establishment->id])->save();

        $mine = $this->newItem(0, $warehouse->id);
        $foreign = $this->newItem(0, $decoy->id);
        ItemWarehouse::where('item_id', $mine->id)->where('warehouse_id', '!=', $warehouse->id)->delete();
        ItemWarehouse::where('item_id', $foreign->id)->where('warehouse_id', '!=', $decoy->id)->delete();
        ItemWarehouse::updateOrCreate(['item_id' => $mine->id, 'warehouse_id' => $warehouse->id], ['stock' => 7]);
        ItemWarehouse::updateOrCreate(['item_id' => $foreign->id, 'warehouse_id' => $decoy->id], ['stock' => 3]);

        $data = collect($this->api('GET', 'sellnow/items', [], $seller)->assertOk()->json('data'));
        $this->assertNotNull($data->firstWhere('id', $mine->id), 'Falta el producto del almacén del establecimiento del vendedor');
        $this->assertNull($data->firstWhere('id', $foreign->id), 'Lista el producto del almacén señuelo (id = establecimiento)');
        $this->assertEquals(7, $data->firstWhere('id', $mine->id)['stock']);
    }
}
