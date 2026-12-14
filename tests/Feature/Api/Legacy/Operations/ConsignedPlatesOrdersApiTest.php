<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\Tenant\Consigned;
use App\Models\Tenant\Order;
use App\Models\Tenant\Person;
use App\Models\Tenant\PersonAddress;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * Consignatarios (direcciones de entrega por cliente), placas por cliente
 * (giro grifo, Buho app) y pedidos del e-commerce en la API anterior.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Operations/ConsignedPlatesOrdersApiTest.php
 */
class ConsignedPlatesOrdersApiTest extends CrudApiTestCase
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

    private function newCustomer(array $attributes = []): Person
    {
        return Person::create(array_merge([
            'type' => 'customers', 'identity_document_type_id' => '1',
            'number' => (string) random_int(40000000, 49999999),
            'name' => 'TEST CLIENTE ' . Str::upper(Str::random(6)), 'country_id' => 'PE', 'enabled' => true,
        ], $attributes));
    }

    // ------------------------------------------------------------------ consignatarios

    public function test_consignatarios_crear_editar_listar_y_ver()
    {
        $this->api('GET', 'consigneds/tables')->assertOk()->assertJsonStructure(['identity_document_types', 'countries', 'locations']);

        $number = (string) random_int(40000000, 49999999);
        $id = (int) $this->api('POST', 'consigneds', ['identity_document_type_id' => '1', 'number' => $number, 'name' => 'TEST CONSIGNADO', 'telephone' => '999111222'])
            ->assertOk()->assertJsonPath('success', true)->assertJsonPath('message', 'Consignado registrado con éxito')->json('id');
        $this->assertDatabaseHas('consigneds', ['id' => $id, 'number' => $number, 'name' => 'TEST CONSIGNADO'], 'tenant');

        $this->api('POST', 'consigneds', ['id' => $id, 'identity_document_type_id' => '1', 'number' => $number, 'name' => 'TEST CONSIGNADO EDITADO'])
            ->assertOk()->assertJsonPath('id', $id)->assertJsonPath('message', 'Consignado editado con éxito');
        $this->assertSame('TEST CONSIGNADO EDITADO', Consigned::find($id)->name);
        $this->assertSame(1, Consigned::where('number', $number)->count());

        $this->api('GET', "consigneds/record/{$id}")->assertOk()->assertJsonPath('id', $id)->assertJsonPath('number', $number);
        $this->assertContains($id, collect($this->api('GET', 'consigneds/data')->assertOk()->assertJsonPath('success', true)->json('data'))->pluck('id')->all());

        // Paginado (antes 500: paginate() sobre la colección de all())
        $records = $this->api('GET', 'consigneds/records')->assertOk();
        $this->assertSame($id, (int) $records->json('data.0.id'), 'El listado va del más reciente al más antiguo');
        $this->assertSame('TEST CONSIGNADO EDITADO', $records->json('data.0.name'));
        $this->assertNotNull($records->json('meta.total'));
    }

    public function test_consignatario_con_direccion_de_entrega_del_cliente()
    {
        $customer = $this->newCustomer();
        $number = (string) random_int(40000000, 49999999);
        $payload = [
            'identity_document_type_id' => '1', 'number' => $number, 'name' => 'TEST RECEPTOR', 'telephone' => '988777666',
            'person_id' => $customer->id, 'country_id' => 'PE', 'location_id' => ['15', '1501', '150101'],
            'address' => 'JR. ENTREGA 456', 'establishment_code' => '0000',
        ];

        $consigned_id = (int) $this->api('POST', 'consigneds/store-document', $payload)->assertOk()->assertJsonPath('success', true)->json('id');
        $this->assertDatabaseHas('consigneds', ['id' => $consigned_id, 'number' => $number], 'tenant');
        $this->assertDatabaseHas('person_addresses', [
            'person_id' => $customer->id, 'consigned_id' => $consigned_id, 'has_consigned' => 1,
            'district_id' => '150101', 'address' => 'JR. ENTREGA 456', 'phone' => '988777666',
        ], 'tenant');

        // Misma dirección: no se duplica
        $this->api('POST', 'consigneds/store-document', $payload)->assertOk()->assertJsonPath('success', false)->assertJsonPath('message', 'Dirección ya existe');

        // Mismo consignatario, otra dirección: reusa el consignatario
        $this->api('POST', 'consigneds/store-document', array_merge($payload, ['address' => 'AV. OTRA 789']))
            ->assertOk()->assertJsonPath('id', $consigned_id);
        $this->assertSame(1, Consigned::where('number', $number)->count());
        $this->assertSame(2, PersonAddress::where('person_id', $customer->id)->where('consigned_id', $consigned_id)->count());

        $this->api('POST', 'consigneds/store-document', array_merge($payload, ['location_id' => null, 'address' => 'X']))
            ->assertOk()->assertJsonPath('success', false)->assertJsonPath('message', 'Debe ingresar ubigeo');

        $consigneds = $this->api('GET', "consigneds/search_by_customer/{$customer->id}")->assertOk()->json('consigneds');
        $this->assertSame([$consigned_id], collect($consigneds)->pluck('id')->all());
        $this->assertSame("{$number} - TEST RECEPTOR", $consigneds[0]['description']);

        $addresses = $this->api('GET', "consigneds/addresses?consigned_id={$consigned_id}&person_id={$customer->id}")->assertOk()->json('consigned_addresses');
        $this->assertEqualsCanonicalizing(['JR. ENTREGA 456', 'AV. OTRA 789'], collect($addresses)->pluck('address')->all());

        // Otro cliente no ve esas direcciones
        $other = $this->newCustomer();
        $this->api('GET', "consigneds/addresses?consigned_id={$consigned_id}&person_id={$other->id}")->assertOk()->assertJsonPath('consigned_addresses', []);
        $this->api('GET', "consigneds/search_by_customer/{$other->id}")->assertOk()->assertJsonPath('consigneds', []);
    }

    // ------------------------------------------------------------------ placas

    public function test_placas_del_cliente_registrar_listar_y_eliminar()
    {
        $customer = $this->newCustomer();

        $first = $this->api('POST', 'plates', ['person_id' => $customer->id, 'value' => ' abc-123 '])
            ->assertOk()->assertJsonPath('success', true)->assertJsonPath('message', 'Placa guardada con éxito');
        $plate_id = (int) $first->json('id');
        $this->assertSame([['id' => $plate_id, 'value' => 'ABC-123']], $first->json('data'));

        // Repetida (otro formato): no se duplica
        $this->api('POST', 'plates', ['person_id' => $customer->id, 'value' => 'ABC-123'])
            ->assertOk()->assertJsonPath('id', $plate_id)->assertJsonPath('message', 'La placa ya estaba registrada para el cliente');
        // Clave "plates" del endpoint web
        $this->api('POST', 'plates', ['person_id' => $customer->id, 'plates' => 'xyz-999'])->assertOk()->assertJsonPath('success', true);

        $this->assertSame(['ABC-123', 'XYZ-999'], collect($this->api('GET', "plates/{$customer->id}")->assertOk()->json('data'))->pluck('value')->all());
        $this->assertSame(2, DB::connection('tenant')->table('plates')->where('person_id', $customer->id)->count());

        $this->api('POST', "plates/{$plate_id}/destroy")->assertOk()->assertJsonPath('success', true);
        $this->assertFalse(DB::connection('tenant')->table('plates')->where('id', $plate_id)->exists());
        $this->api('POST', "plates/{$plate_id}/destroy")->assertOk()->assertJsonPath('success', false);

        $this->api('POST', 'plates', ['person_id' => $customer->id])->assertStatus(422);

        // Solo clientes habilitados
        $disabled = $this->newCustomer(['enabled' => false]);
        $this->api('GET', "plates/{$disabled->id}")->assertOk()->assertJsonPath('success', false)->assertJsonPath('data', []);
        $this->api('POST', 'plates', ['person_id' => $disabled->id, 'value' => 'DIS-111'])->assertOk()->assertJsonPath('success', false);
        $supplier = $this->newCustomer(['type' => 'suppliers']);
        $this->api('GET', "plates/{$supplier->id}")->assertOk()->assertJsonPath('success', false);
    }

    // ------------------------------------------------------------------ pedidos e-commerce

    public function test_pedidos_ecommerce_listar_y_cambiar_estado()
    {
        $order = Order::create([
            'external_id' => Str::uuid()->toString(),
            // Formato con el que la tienda guarda el cliente
            'customer' => [
                'apellidos_y_nombres_o_razon_social' => 'TEST COMPRADOR', 'correo_electronico' => 'comprador@example.test',
                'telefono' => '999000111', 'direccion' => 'JR. PEDIDO 1', 'codigo_tipo_documento_identidad' => '1', 'numero_documento' => '40000001',
            ],
            'shipping_address' => 'JR. PEDIDO 1',
            'items' => [['id' => 1, 'description' => 'TEST', 'cantidad' => 1, 'sale_unit_price' => 30]],
            'total' => 30,
            'reference_payment' => 'efectivo',
            'status_order_id' => 10,
        ]);

        $listed = collect($this->api('GET', 'orders')->assertOk()->json('data'))->firstWhere('id', $order->id);
        $this->assertNotNull($listed, 'orders no lista el pedido más reciente');
        $this->assertSame($order->external_id, $listed['external_id']);
        $this->assertSame('TEST COMPRADOR', $listed['customer']);
        $this->assertSame('EFECTIVO', $listed['reference_payment']);

        $this->api('POST', 'orders', ['id' => $order->id, 'status_order_id' => 11])->assertOk()->assertJsonPath('success', true);
        $this->assertSame(11, (int) $order->fresh()->status_order_id);

        $this->assertApiRejected($this->api('POST', 'orders', ['id' => 999999999, 'status_order_id' => 11]));
    }
}
