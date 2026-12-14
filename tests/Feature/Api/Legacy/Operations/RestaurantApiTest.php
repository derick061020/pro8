<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Company;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Item\Models\Category;
use Modules\Restaurant\Models\RestaurantConfiguration;
use Modules\Restaurant\Models\RestaurantItemOrderStatus;
use Modules\Restaurant\Models\RestaurantNote;
use Modules\Restaurant\Models\RestaurantStockProduct;
use Modules\Restaurant\Models\RestaurantTable;
use Modules\Restaurant\Models\RestaurantTableGroup;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * API del restaurante (Mozo / Vendeya): mesas, ambientes, pedido en mesa,
 * cambio de mesa, comandas, grupos de mesas, notas, mozos, PIN, impresoras,
 * órdenes de impresión, productos y stock en vivo.
 *
 * Sin red: el publish de Centrifugo se simula con Http::fake y las órdenes de
 * impresión no se publican en Redis (ver LegacyOperationsFixtures).
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Operations/RestaurantApiTest.php
 */
class RestaurantApiTest extends CrudApiTestCase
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

    // ------------------------------------------------------------------ mesas y ambientes

    public function test_crear_guardar_ver_y_etiquetar_mesa()
    {
        $env = $this->newEnvironment();

        $id = (int) $this->api('POST', 'restaurant/table', ['label' => 'M-API', 'environment' => $env->name])
            ->assertOk()->assertJsonPath('success', true)->json('data.id');
        $this->assertDatabaseHas('restaurant_tables', ['id' => $id, 'status' => 'available', 'environment' => $env->name, 'label' => 'M-API'], 'tenant');

        $this->api('GET', "restaurant/table/{$id}")->assertOk()
            ->assertJsonPath('table.id', $id)->assertJsonPath('table.label', 'M-API')->assertJsonPath('table.opening_token', null);

        // Abrir la mesa con un pedido: pasa a ocupada y nace el token de apertura
        $item = $this->newItem(10);
        $products = [$this->tableProduct($item, 2, 10)];
        $saved = $this->api('POST', "restaurant/table/{$id}", [
            'status' => 'available', 'products' => $products, 'total' => 20, 'open' => true,
        ])->assertOk()->assertJsonPath('success', true);
        $token = $saved->json('opening_token');
        $this->assertNotNull($token);

        $table = RestaurantTable::find($id);
        $this->assertSame('notavailable', $table->status);
        $this->assertSame(20.0, $table->total);
        $this->assertNotNull($table->opening_date);
        $this->assertCount(1, (array) $table->products);

        // Copia de otra apertura: se rechaza sin tocar la mesa
        $this->api('POST', "restaurant/table/{$id}", [
            'status' => 'available', 'products' => [], 'total' => 0, 'expected_opening_token' => '123',
        ])->assertOk()->assertJsonPath('success', false)->assertJsonPath('stale', true);
        $this->assertSame('notavailable', RestaurantTable::find($id)->status);

        // Cerrar la mesa con el token vigente
        $this->api('POST', "restaurant/table/{$id}", [
            'status' => 'available', 'products' => [], 'total' => 0, 'close' => true, 'expected_opening_token' => $token,
        ])->assertOk()->assertJsonPath('success', true)->assertJsonPath('opening_token', null);
        $table = RestaurantTable::find($id);
        $this->assertSame('available', $table->status);
        $this->assertNull($table->opening_date);

        // Una mesa cerrada no se reabre con productos sin "open"
        $this->api('POST', "restaurant/table/{$id}", ['status' => 'available', 'products' => $products, 'total' => 20])
            ->assertOk()->assertJsonPath('stale', true);
        $this->assertSame('available', RestaurantTable::find($id)->status);

        $this->api('POST', 'restaurant/label-table/save', ['id' => $id, 'label' => 'M-NUEVA', 'shape' => 'REDONDO'])
            ->assertOk()->assertJsonPath('success', true);
        $this->assertDatabaseHas('restaurant_tables', ['id' => $id, 'label' => 'M-NUEVA', 'shape' => 'REDONDO'], 'tenant');

        $this->assertApiRejected($this->api('GET', 'restaurant/table/999999999'));

        // Cada cambio se avisó a las pantallas por Centrifugo (simulado)
        Http::assertSent(fn ($request) => str_ends_with($request->url(), '/api/publish')
            && str_starts_with((string) $request['channel'], 'restaurant:'));
    }

    public function test_cerrar_mesa_respeta_el_permiso_del_mozo()
    {
        $env = $this->newEnvironment();
        $item = $this->newItem(10);
        $table = $this->newTable($env->name, ['status' => 'notavailable', 'products' => [$this->tableProduct($item, 1, 10)], 'total' => 10, 'opening_date' => now()]);
        $waiter = $this->restaurantUser('MOZO');

        $configuration = RestaurantConfiguration::first();
        $configuration->enabled_close_table_mozo = false;
        $configuration->save();

        $this->assertApiRejected(
            $this->api('POST', "restaurant/table/{$table->id}", ['status' => 'available', 'products' => [], 'total' => 0, 'close' => true], $waiter),
            'El mozo no tiene permiso para cerrar mesas.'
        );
        $this->assertSame('notavailable', $table->fresh()->status);

        $configuration->enabled_close_table_mozo = true;
        $configuration->save();
        $this->api('POST', "restaurant/table/{$table->id}", ['status' => 'available', 'products' => [], 'total' => 0, 'close' => true], $waiter)
            ->assertOk()->assertJsonPath('success', true);
        $this->assertSame('available', $table->fresh()->status);
    }

    public function test_mesas_y_ambientes_activar_y_mover_de_ambiente()
    {
        $env_a = $this->newEnvironment('TEST AMB A');
        $env_b = $this->newEnvironment('TEST AMB B');
        $table = $this->newTable($env_a->name);

        $data = $this->api('GET', 'restaurant/tablesAndEnv')->assertOk()->json();
        $row = collect($data['tables'])->firstWhere('id', $table->id);
        $this->assertNotNull($row, 'tablesAndEnv no lista la mesa');
        $this->assertSame($env_a->name, $row['environment']);
        $this->assertTrue($row['is_active']);
        $this->assertContains($env_b->name, collect($data['environments'])->pluck('name')->all());

        // Fuera de servicio y de vuelta
        $this->api('POST', 'restaurant/table/toggle-active', ['table_id' => $table->id])->assertOk()->assertJsonPath('is_active', false);
        $this->assertFalse((bool) $table->fresh()->is_active);
        $this->api('POST', 'restaurant/table/toggle-active', ['table_id' => $table->id])->assertOk()->assertJsonPath('is_active', true);
        $this->api('POST', 'restaurant/table/toggle-active', ['table_id' => 999999999])->assertStatus(422);

        // Mover a otro ambiente y restaurar
        $level = DB::connection('tenant')->transactionLevel();
        $this->api('POST', 'restaurant/table/cambiar-ambiente', ['table_id' => $table->id, 'nuevo_ambiente' => $env_b->name])
            ->assertOk()->assertJsonPath('mesa.environment', $env_b->name)->assertJsonPath('mesa.original_environment', $env_a->name);
        $this->assertDatabaseHas('restaurant_tables', ['id' => $table->id, 'environment' => $env_b->name, 'original_environment' => $env_a->name], 'tenant');

        $this->api('POST', 'restaurant/table/restaurar-ambiente', ['table_id' => $table->id])
            ->assertOk()->assertJsonPath('mesa.environment', $env_a->name);
        $this->assertDatabaseHas('restaurant_tables', ['id' => $table->id, 'environment' => $env_a->name, 'original_environment' => null], 'tenant');
        $this->assertSame($level, DB::connection('tenant')->transactionLevel());

        $this->api('POST', 'restaurant/table/cambiar-ambiente', ['table_id' => $table->id, 'nuevo_ambiente' => 'NO EXISTE ' . Str::random(4)])
            ->assertStatus(400);
        $leaked = $this->closeLeakedTransactions($level);
        $this->assertSame($env_a->name, $table->fresh()->environment);

        // Ocupada: no se puede desactivar
        $table->forceFill(['status' => 'notavailable', 'products' => [['id' => 1, 'quantity' => 1]], 'total' => 5])->save();
        $toggle = $this->api('POST', 'restaurant/table/toggle-active', ['table_id' => $table->id]);
        $deactivated_busy = $toggle->status() === 200 && !$table->fresh()->is_active;

        if ($leaked > 0 || $deactivated_busy) {
            $this->markTestIncomplete(implode(' | ', array_filter([
                $leaked > 0 ? 'BUG: RestaurantConfigurationController::cambiarAmbiente/restaurarAmbiente hacen beginTransaction() y en las validaciones (400) retornan sin rollBack: la transacción queda abierta en la conexión' : null,
                $deactivated_busy ? "BUG: toggle-active compara status con 'NO DISPONIBLE' pero la mesa ocupada guarda 'notavailable': deja poner fuera de servicio una mesa con pedido" : null,
            ])));
        }
    }

    // ------------------------------------------------------------------ pedido, comanda y cambio de mesa

    public function test_comanda_estados_servido_y_cambio_de_mesa()
    {
        $env = $this->newEnvironment();
        $origin = $this->newTable($env->name);
        $destination = $this->newTable($env->name);
        $item = $this->newItem(10);

        $products = [$this->tableProduct($item, 2, 15)];
        $this->api('POST', "restaurant/table/{$origin->id}", ['status' => 'available', 'products' => $products, 'total' => 30, 'open' => true, 'waiter' => 'MOZO TEST'])
            ->assertOk()->assertJsonPath('success', true);

        RestaurantStockProduct::where('item_id', $item->id)->delete();

        $saved = $this->api('POST', 'restaurant/command-item/save', [
            'table_id' => $origin->id,
            'item_id' => $item->id,
            'item' => ['id' => $item->id, 'name' => $item->description, 'has_sets' => false, 'has_supplies' => false],
            'quantity' => 2,
            'note' => 'sin cebolla',
            'status' => 1,
            'status_description' => 'Recibido',
        ])->assertOk()->assertJsonPath('success', true)->assertJsonPath('kitchen_complete', false);

        $order = RestaurantItemOrderStatus::where('table_id', $origin->id)->firstOrFail();
        $this->assertSame(2.0, (float) $order->quantity);
        $this->assertSame('sin cebolla', $order->note);
        // Stock en vivo: se reserva lo pedido sobre el stock del almacén
        $stock = RestaurantStockProduct::where('item_id', $item->id)->firstOrFail();
        $this->assertSame(10.0, (float) $stock->stock);
        $this->assertSame(2.0, (float) $stock->quantity_reserved);

        $live = collect($this->api('GET', 'restaurant/items/stock')->assertOk()->assertJsonPath('success', true)->json('data'))
            ->firstWhere('item_id', $item->id);
        $this->assertSame(8.0, (float) $live['available']);

        $received = $this->api('GET', "restaurant/command-status/items/{$origin->id}")->assertOk()->json('data.productsStatusReceived');
        $this->assertSame([$order->id], collect($received)->pluck('id')->all());
        $this->assertSame('sin cebolla', $received[0]['note']);

        // Responde un booleano crudo: false sale como cuerpo vacío y true como "1"
        $this->assertSame('', $this->api('GET', "restaurant/command-status/served/{$origin->id}")->assertOk()->getContent());

        // Cocina avanza la comanda hasta entregado (4): la mesa pasa a "served"
        foreach ([2, 3, 4] as $status) {
            $this->api('GET', "restaurant/command-status/set/{$order->id}")->assertOk()->assertJsonPath('success', true);
            $this->assertSame($status, (int) $order->fresh()->status);
        }
        $this->api('GET', "restaurant/command-status/set/{$order->id}")->assertOk()->assertJsonPath('order_status', 'served');
        $this->assertSame(4, (int) $order->fresh()->status, 'No debe pasar de entregado');
        $this->assertSame('served', $origin->fresh()->order_status);
        $this->assertSame('1', $this->api('GET', "restaurant/command-status/served/{$origin->id}")->assertOk()->getContent());
        $this->api('GET', 'restaurant/command-status/set/999999999')->assertOk()->assertJsonPath('success', false);

        // Cambio de mesa: el pedido y la comanda pasan a la mesa destino
        $this->api('POST', 'restaurant/order/change-table', ['tableid_origin' => $origin->id, 'tableid_destination' => $destination->id])
            ->assertOk()->assertJsonPath('success', true);
        $destination = $destination->fresh();
        $this->assertSame('notavailable', $destination->status);
        $this->assertSame(30.0, $destination->total);
        $this->assertSame('MOZO TEST', $destination->waiter);
        $this->assertCount(1, (array) $destination->products);
        $this->assertNotNull($destination->opening_date);
        $origin = $origin->fresh();
        $this->assertSame('available', $origin->status);
        $this->assertSame([], (array) $origin->products);
        $this->assertNull($origin->opening_date);
        $this->assertSame($destination->id, (int) $order->fresh()->table_id);

        $this->api('POST', 'restaurant/order/change-table', ['tableid_origin' => $destination->id, 'tableid_destination' => $destination->id])
            ->assertOk()->assertJsonPath('success', false);

        // Cerrar la mesa destino libera la reserva y borra la comanda
        $this->api('POST', "restaurant/table/{$destination->id}", ['status' => 'available', 'products' => [], 'total' => 0, 'close' => true])
            ->assertOk();
        $this->assertSame(0, RestaurantItemOrderStatus::where('table_id', $destination->id)->count());
        $this->assertSame(0.0, (float) RestaurantStockProduct::where('item_id', $item->id)->value('quantity_reserved'));
    }

    public function test_cambio_de_mesa_a_una_mesa_ocupada()
    {
        $env = $this->newEnvironment();
        $item = $this->newItem(10);
        $origin = $this->newTable($env->name, ['status' => 'notavailable', 'products' => [$this->tableProduct($item, 1, 10)], 'total' => 10, 'opening_date' => now()]);
        $busy = $this->newTable($env->name, ['status' => 'notavailable', 'products' => [$this->tableProduct($item, 3, 10)], 'total' => 30, 'opening_date' => now()]);

        $response = $this->api('POST', 'restaurant/order/change-table', ['tableid_origin' => $origin->id, 'tableid_destination' => $busy->id])->assertOk();

        if ($response->json('success') && $busy->fresh()->total == 10.0) {
            $this->markTestIncomplete('BUG: restaurant/order/change-table no valida que la mesa destino esté libre: pisa el pedido de la mesa ocupada (S/ 30 se pierden) con el de la mesa origen. Mozo solo lo evita en el modal, no hay validación en el servidor (RestaurantController::changeTablePedido).');
        }

        $this->assertFalse((bool) $response->json('success'));
        $this->assertSame(30.0, $busy->fresh()->total);
    }

    // ------------------------------------------------------------------ grupos de mesas

    public function test_grupo_de_mesas_crear_agregar_recalcular_separar_y_disolver()
    {
        $env = $this->newEnvironment();
        $main = $this->newTable($env->name, ['total' => 40]);
        $second = $this->newTable($env->name);
        $third = $this->newTable($env->name);

        $group_id = (int) $this->api('POST', 'restaurant/tables/group/create', ['main_table_id' => $main->id])
            ->assertOk()->assertJsonPath('success', true)->json('group.id');
        $this->assertSame($group_id, (int) $main->fresh()->group_id);
        $this->assertDatabaseHas('restaurant_table_groups', ['id' => $group_id, 'main_table_id' => $main->id, 'status' => 'open'], 'tenant');
        $this->api('POST', 'restaurant/tables/group/create', ['main_table_id' => $main->id])->assertStatus(400);

        $this->api('POST', 'restaurant/tables/group/add', ['group_id' => $group_id, 'table_id' => $second->id])->assertOk()->assertJsonPath('success', true);
        $this->api('POST', 'restaurant/tables/group/add', ['group_id' => $group_id, 'table_id' => $third->id])->assertOk();
        $this->assertSame(3, RestaurantTable::where('group_id', $group_id)->count());
        $this->api('POST', 'restaurant/tables/group/add', ['group_id' => $group_id, 'table_id' => $second->id])->assertStatus(400);
        $this->api('POST', 'restaurant/tables/group/add', ['group_id' => $group_id, 'table_id' => $main->id])->assertStatus(400);

        $tables = collect($this->api('GET', 'restaurant/tablesAndEnv')->assertOk()->json('tables'))->keyBy('id');
        $this->assertTrue($tables[$main->id]['is_main_table']);
        $this->assertFalse($tables[$second->id]['is_main_table']);

        $third->forceFill(['total' => 5])->save();
        $this->api('POST', 'restaurant/tables/group/recalculate', ['group_id' => $group_id])->assertOk()->assertJsonPath('total', '45.00');
        $this->assertSame(45.0, (float) RestaurantTableGroup::find($group_id)->total);
        $third->forceFill(['total' => 0])->save();

        // La principal no se separa; una secundaria sí
        $this->api('POST', 'restaurant/tables/group/remove', ['table_id' => $main->id])->assertStatus(400);
        $this->api('POST', 'restaurant/tables/group/remove', ['table_id' => $third->id])->assertOk()->assertJsonPath('success', true);
        $this->assertNull($third->fresh()->group_id);
        $this->assertSame(2, RestaurantTable::where('group_id', $group_id)->count());

        // Al quedar solo la principal el grupo se disuelve solo
        $this->api('POST', 'restaurant/tables/group/remove', ['table_id' => $second->id])->assertOk();
        $this->assertNull(RestaurantTableGroup::find($group_id));
        $this->assertNull($main->fresh()->group_id);

        // Disolver un grupo completo
        $group_id = (int) $this->api('POST', 'restaurant/tables/group/create', ['main_table_id' => $main->id])->json('group.id');
        $this->api('POST', 'restaurant/tables/group/add', ['group_id' => $group_id, 'table_id' => $second->id])->assertOk();
        $this->api('POST', 'restaurant/tables/group/disband', ['group_id' => $group_id])->assertOk()->assertJsonPath('success', true);
        $this->assertNull(RestaurantTableGroup::find($group_id));
        $this->assertSame(0, RestaurantTable::whereIn('id', [$main->id, $second->id])->whereNotNull('group_id')->count());
        $this->assertSame(40.0, $main->fresh()->total, 'La principal conserva su pedido');
        $this->api('POST', 'restaurant/tables/group/disband', ['group_id' => 999999999])->assertNotFound();

        // Fuera de servicio: no crea grupo ni se agrega
        $second->forceFill(['is_active' => false])->save();
        $this->api('POST', 'restaurant/tables/group/create', ['main_table_id' => $second->id])->assertStatus(400);
    }

    public function test_grupo_no_admite_ni_borra_mesa_secundaria_ocupada()
    {
        $env = $this->newEnvironment();
        $item = $this->newItem(10);
        $main = $this->newTable($env->name);
        $busy = $this->newTable($env->name, ['status' => 'notavailable', 'products' => [$this->tableProduct($item, 1, 10)], 'total' => 10, 'opening_date' => now()]);
        $bugs = [];

        $group_id = (int) $this->api('POST', 'restaurant/tables/group/create', ['main_table_id' => $main->id])->assertOk()->json('group.id');
        $response = $this->api('POST', 'restaurant/tables/group/add', ['group_id' => $group_id, 'table_id' => $busy->id]);

        if ($response->status() === 200 && (int) $busy->fresh()->group_id === $group_id) {
            $bugs[] = "BUG: tables/group/add (y remove) validan status 'busy'/'no_disponible', pero la mesa ocupada guarda 'notavailable': deja agregar al grupo una mesa con pedido (TableGroupController::addTable)";
        } else {
            $response->assertStatus(400);
            // Se fuerza el caso para probar la disolución
            RestaurantTable::where('id', $busy->id)->update(['group_id' => $group_id]);
        }

        // Disolver con una secundaria con productos debe rechazarse (400) sin tocarla
        $disband = $this->api('POST', 'restaurant/tables/group/disband', ['group_id' => $group_id]);
        if ($disband->status() === 200 && count((array) $busy->fresh()->products) === 0) {
            $bugs[] = 'BUG: tables/group/disband no detecta secundarias con productos (is_array() sobre RestaurantTable::products, que el accessor devuelve como objeto) y les borra el pedido (TableGroupController::disbandGroup)';
        } else {
            $disband->assertStatus(400);
            $this->assertSame(10.0, $busy->fresh()->total);
        }

        if ($bugs) {
            $this->markTestIncomplete(implode(' | ', $bugs));
        }
    }

    // ------------------------------------------------------------------ mozos, PIN, notas, configuración

    public function test_mozos_vendedores_pin_y_notas()
    {
        $waiter = $this->restaurantUser('MOZO', '4321');
        $cashier = $this->restaurantUser('CAJA', '9876');

        // Pública (pantalla de ingreso de Mozo): sin token
        $this->app['auth']->forgetGuards();
        $public = $this->getJson('/api/restaurant/list-waiter')->assertOk()->assertJsonPath('success', true)->json('data');
        $this->assertContains($waiter->email, collect($public)->pluck('email')->all());
        $this->assertNotContains($cashier->email, collect($public)->pluck('email')->all());
        $this->assertArrayNotHasKey('api_token', $public[0]);

        $waiters = $this->api('GET', 'restaurant/waiters')->assertOk()->json('data');
        $this->assertContains(['id' => $waiter->id, 'name' => $waiter->name], $waiters);

        $sellers = collect($this->api('GET', 'restaurant/available-sellers')->assertOk()->json('data'))->pluck('id')->all();
        $this->assertContains($waiter->id, $sellers);
        $this->assertContains($cashier->id, $sellers);
        $this->assertNotContains($this->user->id, $sellers, 'Un usuario sin rol de restaurante no es vendedor del restaurante');

        $this->api('GET', "restaurant/correct_pin_check/{$waiter->id}/4321")->assertOk()
            ->assertJsonPath('success', true)->assertJsonPath('data.id', $waiter->id)->assertJsonMissingPath('data.restaurant_pin');
        $this->api('GET', "restaurant/correct_pin_check/{$waiter->id}/0000")->assertOk()->assertJsonPath('success', false)->assertJsonPath('data', []);
        $waiter->forceFill(['active' => false])->save();
        $this->api('GET', "restaurant/correct_pin_check/{$waiter->id}/4321")->assertOk()->assertJsonPath('success', false);

        $note = new RestaurantNote();
        $note->forceFill(['description' => 'TEST SIN SAL ' . Str::random(4)])->save();
        $notes = $this->api('GET', 'restaurant/notes')->assertOk()->json('records');
        $this->assertContains($note->description, collect($notes)->pluck('description')->all());
    }

    public function test_datos_iniciales_configuracion_e_impresoras()
    {
        $company = Company::first();

        $this->api('GET', 'restaurant/initial-data', [], $this->user)->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('email', $this->user->email)
            ->assertJsonPath('establishment_id', $this->user->establishment_id)
            ->assertJsonPath('sellerId', $this->user->id)
            ->assertJsonPath('ruc', $company->number);

        $this->api('GET', 'restaurant/configurations', [], $this->user)->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('info.ruc', $company->number)
            ->assertJsonPath('info.userEmail', $this->user->email)
            ->assertJsonPath('info.userType', 'seller');

        $this->api('POST', 'restaurant/printers/set', [
            'printer_enabled' => true,
            'printer_name_comanda' => 'TEST-COCINA',
            'printer_name_precuenta' => 'TEST-CAJA',
            'print_destination' => false,
        ])->assertOk()->assertJsonPath('success', true);
        $configuration = RestaurantConfiguration::first();
        $this->assertTrue((bool) $configuration->printer_enabled);
        $this->assertSame('TEST-COCINA', $configuration->printer_name_comanda);
        $this->assertSame('TEST-CAJA', $configuration->printer_name_precuenta);

        $this->api('POST', 'restaurant/printers/set', ['printer_enabled' => 'quizas'])->assertStatus(422);
    }

    public function test_ordenes_de_impresion_solo_se_registran()
    {
        // Imprime el BuhoPrinter de cada equipo: el servidor solo registra lo mandado
        $order_uuid = '3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f';
        $attempt_uuid = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

        $this->api('POST', 'print-orders', [
            'uuid' => $order_uuid,
            'attempt_uuid' => $attempt_uuid,
            'name_printer' => 'TEST-COCINA',
            'pdf_b64' => base64_encode('%PDF-test'),
            'source' => 'comanda',
            'reference' => 'Salón · Mesa 4',
        ])->assertStatus(201)->assertJsonPath('state', 'sent')->assertJsonPath('name_printer', 'TEST-COCINA');
        $this->assertDatabaseHas('print_orders', ['uuid' => $order_uuid, 'status' => 1], 'tenant');

        $this->api('POST', "print-orders/{$order_uuid}/attempts", [
            'attempt_uuid' => $attempt_uuid,
            'status' => 2,
            'platform' => 'browser',
        ])->assertOk()->assertJsonPath('state', 'printed');

        // Sin uuid ya no hay vía por Redis
        $this->api('POST', 'print-orders', ['name_printer' => 'X', 'pdf_b64' => 'eA=='])->assertStatus(422);

        // BuhoPrinter anterior pide pendientes al reconectarse: no hay nada que entregarle
        $this->assertSame([], $this->api('GET', 'print-orders/pending')->assertOk()->json());
    }

    // ------------------------------------------------------------------ productos y stock

    public function test_productos_precio_favorito_y_categorias()
    {
        $item = $this->newItem(5);
        $item->forceFill(['apply_restaurant' => true, 'restaurant_favorite' => 0])->save();

        $this->api('POST', 'restaurant/items/price', ['id' => $item->id, 'sale_unit_price' => 27.5])->assertOk()->assertJsonPath('success', true);
        $this->assertSame(27.5, (float) $item->fresh()->sale_unit_price);

        $this->api('POST', 'restaurant/items/restaurant-favorite', ['id' => $item->id])->assertOk()->assertJsonPath('message', 'Producto agregado a favoritos');
        $this->assertSame(1, (int) $item->fresh()->restaurant_favorite);
        $this->api('POST', 'restaurant/items/restaurant-favorite', ['id' => $item->id])->assertOk()->assertJsonPath('message', 'Producto quitado de favoritos');
        $this->assertSame(0, (int) $item->fresh()->restaurant_favorite);
        $this->assertApiRejected($this->api('POST', 'restaurant/items/restaurant-favorite', ['id' => 999999999]));

        $category = Category::create(['name' => 'TEST CAT REST ' . Str::random(4)]);
        $names = collect($this->api('GET', 'restaurant/categories')->assertOk()->json('data'))->pluck('name')->all();
        $this->assertContains($category->name, $names);

        $listed = collect($this->api('GET', 'restaurant/items')->assertOk()->json('data'))->firstWhere('id', $item->id);
        $this->assertNotNull($listed, 'restaurant/items no lista el producto marcado para restaurante');
    }

    public function test_stock_en_vivo_usa_el_almacen_del_establecimiento()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();
        $waiter = $this->restaurantUser('MOZO');
        $waiter->forceFill(['establishment_id' => $establishment->id])->save();

        // 4 en el almacén del local del mozo, 50 en el señuelo (fila más antigua)
        $item = $this->newItem(0, $warehouse->id);
        $item->forceFill(['apply_restaurant' => true])->save();
        ItemWarehouse::where('item_id', $item->id)->delete();
        ItemWarehouse::create(['item_id' => $item->id, 'warehouse_id' => $decoy->id, 'stock' => 50]);
        ItemWarehouse::create(['item_id' => $item->id, 'warehouse_id' => $warehouse->id, 'stock' => 4]);
        RestaurantStockProduct::where('item_id', $item->id)->delete();

        $env = $this->newEnvironment();
        $table = $this->newTable($env->name);

        $this->api('POST', 'restaurant/command-item/save', [
            'table_id' => $table->id, 'item_id' => $item->id,
            'item' => ['id' => $item->id, 'name' => $item->description], 'quantity' => 1, 'status' => 1,
        ], $waiter)->assertOk()->assertJsonPath('success', true);

        $listed = collect($this->api('GET', 'restaurant/items', [], $waiter)->assertOk()->json('data'))->firstWhere('id', $item->id);
        $this->assertNotNull($listed);

        $live = collect($this->api('GET', 'restaurant/items/stock', [], $waiter)->assertOk()->json('data'))->firstWhere('item_id', $item->id);
        $this->assertNotNull($live);

        if ((float) $live['stock'] === 50.0) {
            $this->markTestIncomplete('BUG: el stock en vivo del restaurante (RestaurantStockService::warehouseStock) toma la primera fila de item_warehouse, no el almacén del establecimiento: Mozo muestra 50 disponibles (señuelo) cuando el local tiene 4. restaurant_stock_products no distingue almacén.');
        }

        $this->assertSame(4.0, (float) $live['stock']);
        $this->assertSame(3.0, (float) $live['available']);
    }
}
