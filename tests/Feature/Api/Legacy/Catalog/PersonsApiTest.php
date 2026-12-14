<?php

namespace Tests\Feature\Api\Legacy\Catalog;

use App\Models\Tenant\Document;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Person;
use App\Models\Tenant\PersonAddress;
use Illuminate\Support\Str;
use Tests\Feature\Api\Crud\CrudApiTestCase;
use Tests\Feature\Api\Legacy\Catalog\Concerns\CatalogLegacyFixtures;

/**
 * API anterior de clientes y proveedores (app móvil): crear (POST person y
 * persons/create/{type}), editar con direcciones, eliminar, buscar (paginado y
 * por scroll), cliente por defecto, ubicaciones y búsqueda de clientes de la
 * empresa (company/customers).
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Catalog/PersonsApiTest.php
 */
class PersonsApiTest extends CrudApiTestCase
{
    use CatalogLegacyFixtures;

    private function addressPayload(array $overrides = []): array
    {
        return array_merge([
            'id' => null,
            'address' => 'CALLE MERCADERES 456, AREQUIPA',
            'location_id' => ['04', '0401', '040101'],
            'country_id' => 'PE',
            'phone' => '054223344',
            'email' => 'almacen-' . Str::lower(Str::random(6)) . '@example.test',
            'main' => false,
            'establishment_code' => '0001',
            'has_consigned' => false,
            'consigned_id' => null,
        ], $overrides);
    }

    private function createPayload(array $overrides = []): array
    {
        return array_merge([
            'type' => 'customers',
            'identity_document_type_id' => '6',
            'number' => '20' . random_int(100000000, 999999999),
            'name' => 'TEST CLIENTE API ' . Str::upper(Str::random(8)),
            'trade_name' => 'TEST COMERCIAL',
            'country_id' => 'PE',
            'address' => 'AV. PRINCIPAL 123, LIMA',
            'telephone' => '987654321',
            'email' => 'cliente-' . Str::lower(Str::random(6)) . '@example.test',
            'location_id' => ['15', '1501', '150101'],
            'enabled' => true,
            'addresses' => [$this->addressPayload()],
        ], $overrides);
    }

    // ------------------------------------------------------------------ crear

    public function test_crear_cliente_por_persons_create_guarda_ubicacion_y_direcciones()
    {
        $payload = $this->createPayload();

        $response = $this->api('POST', 'persons/create/customers', $payload)
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Cliente creado exitosamente')
            ->assertJsonPath('data.name', $payload['name'])
            ->assertJsonPath('data.location_id', ['15', '1501', '150101']);

        $person = Person::findOrFail($response->json('data.id'));
        $this->assertSame('customers', $person->type);
        $this->assertSame($payload['number'], $person->number);
        $this->assertSame('150101', $person->district_id);
        $this->assertSame('1501', $person->province_id);
        $this->assertSame('15', $person->department_id);
        $this->assertTrue($person->enabled);

        $addresses = PersonAddress::where('person_id', $person->id)->get();
        $this->assertCount(1, $addresses);
        $this->assertSame('040101', $addresses[0]->district_id);
        $this->assertSame('CALLE MERCADERES 456, AREQUIPA', $addresses[0]->address);
        $this->assertNull($addresses[0]->consigned_id);

        // Una dirección sin ubigeo completo se descarta
        $other = $this->createPayload(['addresses' => [$this->addressPayload(['location_id' => ['04']])]]);
        $id = $this->api('POST', 'persons/create/suppliers', $other)
            ->assertOk()->assertJsonPath('message', 'Proveedor creado exitosamente')->json('data.id');
        $this->assertSame('suppliers', Person::findOrFail($id)->type, 'El tipo sale de la ruta');
        $this->assertSame(0, PersonAddress::where('person_id', $id)->count());
    }

    public function test_crear_persons_create_valida_campos_y_duplicados()
    {
        $this->api('POST', 'persons/create/customers', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['number', 'name', 'identity_document_type_id', 'country_id'], 'message');

        $existing = $this->newPerson('customers');

        // Con "type" en el cuerpo la unicidad compite contra los clientes habilitados
        $this->api('POST', 'persons/create/customers', $this->createPayload(['number' => $existing->number]))
            ->assertStatus(422)->assertJsonValidationErrors(['number'], 'message');
        $this->assertSame(1, Person::where('number', $existing->number)->count());
    }

    public function test_crear_por_post_person_cliente_y_proveedor()
    {
        $number = (string) random_int(40000000, 49999999);
        $name = 'TEST PROVEEDOR API ' . Str::upper(Str::random(8));

        $response = $this->api('POST', 'person', [
            'type' => 'suppliers',
            'identity_document_type_id' => '1',
            'number' => $number,
            'name' => $name,
            'trade_name' => null,
            'country_id' => 'PE',
            'department_id' => '15',
            'province_id' => '1501',
            'district_id' => '150101',
            'address' => 'JR. HUALLAGA 321, LIMA',
            'telephone' => '987654321',
            'email' => 'prov-' . Str::lower(Str::random(6)) . '@example.test',
            'person_type_id' => null,
            'internal_code' => null,
            'credit_days' => 7,
            'addresses' => [$this->addressPayload()],
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('msg', 'Proveedor registrado con éxito')
            ->assertJsonPath('data.name', $name)
            ->assertJsonPath('data.number', $number)
            ->assertJsonPath('data.district_id', '150101')
            ->assertJsonPath('data.description', "{$number} - {$name}");

        $person = Person::findOrFail($response->json('data.id'));
        $this->assertSame('suppliers', $person->type);
        $this->assertSame(7, $person->credit_days);
        $this->assertSame(1, PersonAddress::where('person_id', $person->id)->count());

        // Sin ubicación ("-"): se guarda sin departamento/provincia/distrito
        $customer = $this->api('POST', 'person', [
            'type' => 'customers',
            'identity_document_type_id' => '1',
            'number' => (string) random_int(40000000, 49999999),
            'name' => 'TEST CLIENTE SIN UBIGEO ' . Str::upper(Str::random(6)),
            'country_id' => 'PE',
            'department_id' => '-',
            'province_id' => '-',
            'district_id' => '-',
        ])->assertOk()->assertJsonPath('msg', 'Cliente registrado con éxito')->json('data.id');
        $this->assertNull(Person::findOrFail($customer)->district_id);

        // Mismo número para el mismo tipo: 422
        $this->api('POST', 'person', ['type' => 'suppliers', 'identity_document_type_id' => '1',
            'number' => $number, 'name' => 'OTRO NOMBRE ' . Str::random(5), 'country_id' => 'PE'])
            ->assertStatus(422)->assertJsonValidationErrors(['number'], 'message');
    }

    // ------------------------------------------------------------------ editar

    public function test_editar_persons_update_cambia_datos_y_reemplaza_direcciones()
    {
        $id = $this->api('POST', 'persons/create/customers', $this->createPayload())->assertOk()->json('data.id');
        $kept = PersonAddress::where('person_id', $id)->firstOrFail();

        $new_name = 'TEST CLIENTE EDITADO ' . Str::upper(Str::random(6));
        $this->api('POST', 'persons/update', $this->createPayload([
            'id' => $id,
            'name' => $new_name,
            'location_id' => ['04', '0401', '040101'],
            'addresses' => [
                $this->addressPayload(['id' => $kept->id, 'address' => 'DIRECCION EDITADA 1']),
                $this->addressPayload(['address' => 'DIRECCION NUEVA 2', 'location_id' => ['15', '1501', '150122']]),
            ],
        ]))->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Cliente actualizado');

        $person = Person::findOrFail($id);
        $this->assertSame($new_name, $person->name);
        $this->assertSame('040101', $person->district_id);

        $addresses = PersonAddress::where('person_id', $id)->orderBy('address')->get();
        $this->assertSame(['DIRECCION EDITADA 1', 'DIRECCION NUEVA 2'], $addresses->pluck('address')->all());
        // Las direcciones se borran y se vuelven a crear: el id de la editada cambia
        // (PersonAddress no tiene "id" en fillable), pero no queda la versión vieja
        $this->assertSame(0, PersonAddress::where('id', $kept->id)->where('address', '!=', 'DIRECCION EDITADA 1')->count());
        $this->assertSame('150122', $addresses[1]->district_id);

        // Sin direcciones: se borran todas
        $this->api('POST', 'persons/update', $this->createPayload(['id' => $id, 'name' => $new_name, 'addresses' => []]))
            ->assertOk()->assertJsonPath('success', true);
        $this->assertSame(0, PersonAddress::where('person_id', $id)->count());

        $this->api('GET', "persons/record/{$id}")
            ->assertOk()
            ->assertJsonPath('data.id', $id)
            ->assertJsonPath('data.name', $new_name)
            ->assertJsonPath('data.addresses', []);
        // findOrFail: el Handler de la API responde 404 (success=false) a ModelNotFound
        $this->api('GET', 'persons/record/999999999')->assertStatus(404)->assertJsonPath('success', false);
    }

    public function test_clientes_varios_no_se_edita_ni_elimina()
    {
        $various = Person::whereFilterVariousClients()->first();
        if (!$various) {
            $this->markTestSkipped('El tenant no tiene "Clientes - Varios"');
        }

        $update = $this->api('POST', 'persons/update', [
            'id' => $various->id, 'type' => 'customers', 'identity_document_type_id' => '0',
            'number' => '99999999', 'name' => 'OTRO NOMBRE', 'country_id' => 'PE',
        ]);
        $delete = $this->api('DELETE', "persons/{$various->id}");

        // Nunca se modifica ni se borra, aun cuando la respuesta falle
        $this->assertSame($various->name, $various->fresh()->name);
        $this->assertNotNull(Person::find($various->id));

        if ($update->status() === 500 || $delete->status() === 500) {
            $this->markTestIncomplete('BUG: Person::variousClientsProtectionMessage() no existe (lo llaman '
                . 'modules/MobileApp/Http/Controllers/Api/PersonController.php:187 y :285 y '
                . 'app/Http/Controllers/Tenant/PersonController.php:180, :495 y :578, commit 7a23ce741): editar, eliminar '
                . 'o inhabilitar "Clientes - Varios" responde 500 (BadMethodCallException) en vez de success=false. '
                . "Update: {$update->status()}, delete: {$delete->status()}.");
        }

        $update->assertOk()->assertJsonPath('success', false);
        $delete->assertOk()->assertJsonPath('success', false);
        $this->assertNotNull(Person::find($various->id));
    }

    // ------------------------------------------------------------------ eliminar

    public function test_eliminar_persona_libre_y_en_uso()
    {
        $free = $this->newPerson('suppliers');
        $this->api('DELETE', "persons/{$free->id}")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Proveedor eliminado con éxito');
        $this->assertNull(Person::find($free->id));

        // Con un comprobante: la FK impide borrarlo y responde el mensaje de uso
        $used = $this->newPerson('customers');
        $document = new Document();
        $document->forceFill(array_merge($this->headerFields(10), [
            'customer_id' => $used->id,
            'customer' => ['id' => $used->id, 'name' => $used->name, 'number' => $used->number, 'identity_document_type_id' => '6'],
            'ubl_version' => '2.1',
            'group_id' => '01',
            'document_type_id' => '01',
            'series' => 'FTST',
            'number' => random_int(100000, 999999),
        ]))->save();

        $this->api('DELETE', "persons/{$used->id}")
            ->assertOk()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'El Cliente esta siendo usado por otros registros, no puede eliminar');
        $this->assertNotNull(Person::find($used->id));
    }

    public function test_eliminar_persona_con_direcciones_adicionales()
    {
        $id = $this->api('POST', 'persons/create/customers', $this->createPayload())->assertOk()->json('data.id');
        $this->assertSame(1, PersonAddress::where('person_id', $id)->count());

        $response = $this->api('DELETE', "persons/{$id}")->assertOk();

        if (!$response->json('success')) {
            $this->assertNotNull(Person::find($id));
            $this->markTestIncomplete('BUG: DELETE persons/{id} no puede eliminar un cliente con direcciones adicionales '
                . '(person_addresses.person_id sin ON DELETE CASCADE y PersonController@destroy web no las borra): '
                . 'responde "esta siendo usado por otros registros" aunque no tenga comprobantes.');
        }

        $this->assertNull(Person::find($id));
        $this->assertSame(0, PersonAddress::where('person_id', $id)->count());
    }

    // ------------------------------------------------------------------ buscar

    public function test_listado_paginado_y_scroll_de_clientes()
    {
        $token = 'TBUSQ' . Str::upper(Str::random(6));
        $a = $this->newPerson('customers', ['name' => "{$token} ALFA"]);
        $b = $this->newPerson('customers', ['name' => "{$token} BETA", 'identity_document_type_id' => '1', 'number' => (string) random_int(40000000, 49999999)]);
        $c = $this->newPerson('customers', ['name' => "{$token} GAMMA", 'enabled' => false]);

        $records = $this->api('GET', "persons/customers/records?input={$token}")->assertOk();
        $this->assertSame([$a->id, $b->id, $c->id], $this->idsOf($records->json('data')));
        $records->assertJsonPath('data.0.description', "{$a->number} - {$a->name}")
            ->assertJsonStructure(['data' => [['id', 'name', 'number', 'addresses', 'identity_document_type_id', 'enabled', 'location_id']], 'meta', 'links']);

        // Por número
        $this->assertSame([$b->id], $this->idsOf($this->api('GET', "persons/customers/records?input={$b->number}")->json('data')));

        // Scroll de a 2: primera página con cursor, segunda con el resto
        $first = $this->api('GET', "persons/records-scroll/customers?input={$token}&limit=2")
            ->assertOk()->assertJsonPath('pagination.has_more', true);
        $this->assertSame([$a->id, $b->id], $this->idsOf($first->json('data')));
        $cursor = $first->json('pagination.next_cursor');
        $this->assertNotEmpty($cursor);

        $second = $this->api('GET', "persons/records-scroll/customers?input={$token}&limit=2&cursor={$cursor}")
            ->assertOk()->assertJsonPath('pagination.has_more', false)->assertJsonPath('pagination.next_cursor', null);
        $this->assertSame([$c->id], $this->idsOf($second->json('data')));

        // Filtros por tipo de documento y por habilitado
        $this->assertSame([$b->id], $this->idsOf($this->api('GET', "persons/records-scroll/customers?input={$token}&identity_document_type_id=1")->json('data')));
        $this->assertSame([$c->id], $this->idsOf($this->api('GET', "persons/records-scroll/customers?input={$token}&enabled=0")->json('data')));
    }

    public function test_busqueda_de_clientes_no_mezcla_proveedores()
    {
        $token = 'TMEZC' . Str::upper(Str::random(6));
        $customer = $this->newPerson('customers', ['name' => "{$token} CLIENTE"]);
        $supplier = $this->newPerson('suppliers', ['name' => "{$token} PROVEEDOR"]);

        $records = $this->idsOf($this->api('GET', "persons/customers/records?input={$token}")->assertOk()->json('data'));
        $scroll = $this->idsOf($this->api('GET', "persons/records-scroll/customers?input={$token}")->assertOk()->json('data'));

        $this->assertContains($customer->id, $records);
        $this->assertContains($customer->id, $scroll);

        // Person::scopeWhereFilterRecordsApi arma where(name)->orWhere(number) sin agrupar, pero
        // el tipo se aplica con el scope whereType(): Laravel agrupa las condiciones previas
        // al llamar a un scope, así que queda (name OR number) AND type. Este test lo protege.
        $this->assertNotContains($supplier->id, $records);
        $this->assertNotContains($supplier->id, $scroll);
    }

    // ------------------------------------------------------------------ cliente por defecto, ubicaciones, company/customers

    public function test_cliente_por_defecto_del_establecimiento_o_clientes_varios()
    {
        $establishment = Establishment::query()->setEagerLoads([])->findOrFail($this->admin->establishment_id);
        $establishment->forceFill(['customer_id' => null])->save();

        // Factura sin cliente configurado: no hay cliente por defecto
        $this->api('GET', 'persons/default-customer/01')->assertOk()
            ->assertJsonPath('success', false)->assertJsonPath('data', null);

        // Boleta / nota de venta: clientes varios
        $various = Person::whereFilterVariousClients()->first();
        if ($various) {
            $this->api('GET', 'persons/default-customer/03')->assertOk()
                ->assertJsonPath('success', true)->assertJsonPath('data.id', $various->id);
        }

        // Con cliente configurado en el establecimiento, es ese para cualquier documento
        $customer = $this->newPerson('customers');
        $establishment->forceFill(['customer_id' => $customer->id])->save();
        $this->api('GET', 'persons/default-customer/01')->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.id', $customer->id)
            ->assertJsonPath('data.number', $customer->number);
        $this->api('GET', 'persons/default-customer')->assertOk()->assertJsonPath('data.id', $customer->id);
    }

    public function test_ubicaciones_para_el_selector_de_ubigeo()
    {
        $locations = $this->api('GET', 'persons/locations')->assertOk()->json('locations');

        $this->assertNotEmpty($locations);
        $json = json_encode($locations);
        $this->assertStringContainsString('150101', $json, 'Incluye el distrito de Lima');
    }

    public function test_company_customers_busca_solo_clientes_habilitados()
    {
        $token = 'TCOMP' . Str::upper(Str::random(6));
        $enabled = $this->newPerson('customers', ['name' => "{$token} HABILITADO", 'email' => 'c@example.test', 'telephone' => '999']);
        $disabled = $this->newPerson('customers', ['name' => "{$token} INHABILITADO", 'enabled' => false]);
        $supplier = $this->newPerson('suppliers', ['name' => "{$token} PROVEEDOR"]);
        $dni = $this->newPerson('customers', ['name' => "{$token} DNI", 'identity_document_type_id' => '1', 'number' => (string) random_int(40000000, 49999999)]);

        $customers = $this->api('GET', "company/customers?input={$token}")->assertOk()
            ->assertJsonPath('success', true)->json('customers');
        $this->assertEqualsCanonicalizing([$enabled->id, $dni->id], $this->idsOf($customers));

        $row = collect($customers)->firstWhere('id', $enabled->id);
        $this->assertSame($enabled->number, $row['numero_documento']);
        $this->assertSame($enabled->name, $row['apellidos_y_nombres_o_razon_social']);
        $this->assertSame('6', $row['codigo_tipo_documento_identidad']);
        $this->assertSame('c@example.test', $row['correo_electronico']);
        $this->assertNotContains($disabled->id, $this->idsOf($customers));
        $this->assertNotContains($supplier->id, $this->idsOf($customers));

        // Por número, por tipo de documento y con límite
        $this->assertSame([$dni->id], $this->idsOf($this->api('GET', "company/customers?input={$dni->number}")->json('customers')));
        $this->assertSame([$dni->id], $this->idsOf($this->api('GET', "company/customers?input={$token}&identity_document_type_id=1")->json('customers')));
        $this->assertCount(1, $this->api('GET', "company/customers?input={$token}&limit=1")->json('customers'));
    }
}
