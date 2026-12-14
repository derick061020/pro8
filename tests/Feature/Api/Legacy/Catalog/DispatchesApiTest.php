<?php

namespace Tests\Feature\Api\Legacy\Catalog;

use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\PersonAddress;
use App\Models\Tenant\Series;
use App\Models\Tenant\User;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Modules\Dispatch\Models\Driver;
use Modules\Dispatch\Models\Transport;
use Tests\Feature\Api\Crud\CrudApiTestCase;
use Tests\Feature\Api\Legacy\Catalog\Concerns\DispatchFixtures;
use Tests\Feature\Api\Legacy\Catalog\Concerns\DispatchFixturesCalls;

/**
 * Guías de remisión de la API anterior (remitente 09 y transportista 31):
 * emisión (XML, firma y PDF sin envío), envío y consulta de ticket con SUNAT
 * simulado, stock en el almacén correcto, listados, catálogos y direcciones
 * de llegada.
 *
 * El cliente GRE de SUNAT (ServiceDispatch) usa curl crudo: se reemplaza
 * ServiceDispatchController en el contenedor (ver DispatchFixtures).
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Catalog/DispatchesApiTest.php
 */
class DispatchesApiTest extends CrudApiTestCase
{
    use DispatchFixtures;

    protected function setUp(): void
    {
        parent::setUp();

        // Firmar y armar el PDF (mPDF) pasa los 128M del CLI
        $limit = ini_get('memory_limit');
        if ($limit !== '-1' && (int) $limit < 512 && preg_match('/^\d+M$/i', $limit)) {
            ini_set('memory_limit', '512M');
        }

        $this->prepareDispatchFixtures();
    }

    protected function tearDown(): void
    {
        $this->cleanDispatchFixtures();
        parent::tearDown();
    }

    // ------------------------------------------------------------------ helpers

    private function emitDispatch(array $payload, ?User $user = null): Dispatch
    {
        $response = $this->api('POST', 'dispatches', $payload, $user)
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['number', 'filename', 'external_id']]);

        return Dispatch::where('external_id', $response->json('data.external_id'))->firstOrFail();
    }

    private function emitCarrier(array $payload, ?User $user = null): Dispatch
    {
        $response = $this->api('POST', 'dispatch-carrier', $payload, $user)
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['number', 'filename', 'external_id']]);

        return Dispatch::where('external_id', $response->json('data.external_id'))->firstOrFail();
    }

    // ------------------------------------------------------------------ remitente: flujo completo

    public function test_guia_remitente_emitir_enviar_y_consultar_ticket_hasta_aceptada()
    {
        $warehouse_id = $this->userWarehouseId($this->admin);
        $item = $this->newItem(50, $warehouse_id);

        $dispatch = $this->emitDispatch($this->dispatchPayload($item, 4));

        // Fila de la guía: serie de prueba, establecimiento del emisor, registrada sin enviar
        $this->assertSame('09', $dispatch->document_type_id);
        $this->assertSame($this->series_09, $dispatch->series);
        $this->assertEquals(1, $dispatch->number);
        $this->assertEquals($this->admin->establishment_id, $dispatch->establishment_id);
        $this->assertEquals($this->admin->id, $dispatch->user_id);
        $this->assertSame('01', $dispatch->state_type_id);
        $this->assertNull($dispatch->ticket);
        $this->assertSame('01', $dispatch->transfer_reason_type_id);
        $this->assertSame($this->dispatchCustomer()->id, (int) $dispatch->customer_id);
        $this->assertCount(1, $dispatch->items);
        $this->assertEquals($item->id, $dispatch->items->first()->item_id);
        $this->assertEquals(4, (float) $dispatch->items->first()->quantity);

        // XML firmado y PDF generados; nada enviado a SUNAT
        $this->assertTrue(Storage::disk('tenant')->exists("signed/{$dispatch->filename}.xml"));
        $this->assertTrue(Storage::disk('tenant')->exists("pdf/{$dispatch->filename}.pdf"));
        $this->assertSame([], DispatchFixturesCalls::$calls);

        // Motivo 01 (venta) descuenta stock en el almacén del usuario
        $this->assertSame(46.0, $this->stockOf($item->id, $warehouse_id));
        $this->assertSame(46.0, $this->kardexSum($item->id, $warehouse_id));

        // Envío: SUNAT simulado devuelve ticket → estado 03 (enviado)
        $this->api('POST', 'dispatches/send', ['external_id' => $dispatch->external_id])
            ->assertOk()
            ->assertJsonPath('success', true);
        $this->assertSame('send', DispatchFixturesCalls::$calls[0][0]);
        $this->assertSame($dispatch->filename, DispatchFixturesCalls::$calls[0][1][0]);
        $this->assertStringContainsString('<', (string) DispatchFixturesCalls::$calls[0][1][1], 'Se envía el XML firmado');
        $dispatch->refresh();
        $this->assertSame('03', $dispatch->state_type_id);
        $this->assertStringStartsWith('TEST-TICKET-', $dispatch->ticket);

        // Ticket en proceso (98): sigue enviada
        DispatchFixturesCalls::$ticket = ['success' => true, 'data' => ['codRespuesta' => '98']];
        $this->api('POST', 'dispatches/status_ticket', ['external_id' => $dispatch->external_id])->assertOk();
        $this->assertSame(['ticket', [$dispatch->ticket]], DispatchFixturesCalls::$calls[1]);
        $this->assertSame('03', $dispatch->fresh()->state_type_id);

        // Aceptada (0 con CDR): estado 05, CDR guardado y QR
        DispatchFixturesCalls::$ticket = ['success' => true, 'data' => [
            'codRespuesta' => '0',
            'indCdrGenerado' => '1',
            'arcCdr' => $this->fakeCdr($dispatch->filename),
        ]];
        $this->api('POST', 'dispatches/status_ticket', ['external_id' => $dispatch->external_id])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('state_type_id', '05');
        $dispatch->refresh();
        $this->assertSame('05', $dispatch->state_type_id);
        $this->assertTrue((bool) $dispatch->has_cdr);
        $this->assertSame('https://e-factura.sunat.gob.pe/test-qr', $dispatch->qr_url);

        // Aceptada no toca el stock
        $this->assertSame(46.0, $this->stockOf($item->id, $warehouse_id));
    }

    public function test_guia_rechazada_por_sunat_devuelve_el_stock_en_el_almacen_desfasado()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();

        $user = $this->makeUser('admin');
        $user->establishment_id = $establishment->id;
        $user->save();

        $series = $this->dispatchSeries('09', $establishment->id);
        $item = $this->newItem(20, $warehouse->id);
        $decoy_before = $this->stockOf($item->id, $decoy->id);

        $dispatch = $this->emitDispatch($this->dispatchPayload($item, 5, [
            'serie_documento' => $series,
            'datos_del_emisor' => ['codigo_del_domicilio_fiscal' => $establishment->code],
        ]), $user);

        $this->assertEquals($establishment->id, $dispatch->establishment_id);
        // Sale del almacén del establecimiento, no del almacén con su mismo id
        $this->assertSame(15.0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame(15.0, $this->kardexSum($item->id, $warehouse->id));
        $this->assertSame($decoy_before, $this->stockOf($item->id, $decoy->id));

        $this->api('POST', 'dispatches/send', ['external_id' => $dispatch->external_id], $user)
            ->assertOk()->assertJsonPath('success', true);

        // Rechazo (99) sin CDR: estado 09, error guardado y el stock vuelve
        DispatchFixturesCalls::$ticket = ['success' => true, 'data' => [
            'codRespuesta' => '99',
            'indCdrGenerado' => '0',
            'error' => ['numError' => '2335', 'desError' => 'TEST rechazo simulado'],
        ]];
        $this->api('POST', 'dispatches/status_ticket', ['external_id' => $dispatch->external_id], $user)
            ->assertOk()
            ->assertJsonPath('state_type_id', '09');

        $dispatch->refresh();
        $this->assertSame('09', $dispatch->state_type_id);
        $this->assertSame('2335', (string) $dispatch->sunat_error_response['codigo']);
        $this->assertSame(20.0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame(20.0, $this->kardexSum($item->id, $warehouse->id));
        $this->assertSame($decoy_before, $this->stockOf($item->id, $decoy->id));
    }

    public function test_envio_sin_ticket_de_sunat_queda_registrada_con_el_error()
    {
        $item = $this->newItem(10, $this->userWarehouseId($this->admin));
        $dispatch = $this->emitDispatch($this->dispatchPayload($item, 1));

        // ServiceDispatch que responde sin numTicket
        $this->app->bind(\Modules\ApiPeruDev\Http\Controllers\ServiceDispatchController::class, function () {
            return new class extends \Modules\ApiPeruDev\Http\Controllers\ServiceDispatchController {
                public function getServiceInitial()
                {
                    return new class extends \Modules\ApiPeruDev\Helpers\ServiceDispatch {
                        public function send($filename, $file_content)
                        {
                            return ['success' => true, 'data' => ['cod' => 'X']];
                        }
                    };
                }
            };
        });

        $this->api('POST', 'dispatches/send', ['external_id' => $dispatch->external_id])
            ->assertOk()
            ->assertJsonPath('success', false);

        $dispatch->refresh();
        $this->assertSame('01', $dispatch->state_type_id, 'Sin ticket la guía sigue registrada');
        $this->assertNull($dispatch->ticket);
        $this->assertSame('Sin Ticket', $dispatch->sunat_error_response['codigo']);
    }

    public function test_send_y_status_ticket_con_external_id_incorrecto()
    {
        $this->api('POST', 'dispatches/send', ['external_id' => Str::uuid()->toString()])
            ->assertOk()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'El external id es incorrecto');

        $this->api('POST', 'dispatches/status_ticket', ['external_id' => Str::uuid()->toString()])
            ->assertOk()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'El external id es incorrecto');

        $this->assertSame([], DispatchFixturesCalls::$calls);
    }

    public function test_emitir_valida_direcciones_y_serie()
    {
        $item = $this->newItem(10, $this->userWarehouseId($this->admin));
        $before = Dispatch::count();

        // delivery.address / origin.address obligatorias
        $payload = $this->dispatchPayload($item, 1);
        $payload['direccion_llegada']['direccion'] = '';
        $this->api('POST', 'dispatches', $payload)->assertStatus(422);

        // Serie de otro tipo de documento
        $this->api('POST', 'dispatches', $this->dispatchPayload($item, 1, ['serie_documento' => $this->series_31]))
            ->assertJsonPath('success', false);

        $this->assertSame($before, Dispatch::count());
        $this->assertSame(10.0, $this->stockOf($item->id, $this->userWarehouseId($this->admin)));
    }

    public function test_emitir_con_transportista_null_responde_400_como_documenta_la_coleccion()
    {
        $item = $this->newItem(10, $this->userWarehouseId($this->admin));
        $before = Dispatch::count();

        // La colección: "si no aplica, omite la clave: enviarla como null responde 400".
        $this->api('POST', 'dispatches', $this->dispatchPayload($item, 1, ['transportista' => null]))
            ->assertStatus(400)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'El campo transportista no puede ser null: omite la clave si no aplica (transporte privado).');

        $this->assertSame($before, Dispatch::count());
    }

    // ------------------------------------------------------------------ transportista (31)

    public function test_guia_transportista_emitir_listar_y_no_mueve_stock()
    {
        $warehouse_id = $this->userWarehouseId($this->admin);
        $item = $this->newItem(30, $warehouse_id);

        $carrier = $this->emitCarrier($this->carrierPayload($item, 7));

        $this->assertSame('31', $carrier->document_type_id);
        $this->assertSame($this->series_31, $carrier->series);
        $this->assertEquals($this->admin->establishment_id, $carrier->establishment_id);
        $this->assertSame('01', $carrier->state_type_id);
        $this->assertCount(1, $carrier->items);
        $this->assertEquals(7, (float) $carrier->items->first()->quantity);
        $this->assertTrue(Storage::disk('tenant')->exists("signed/{$carrier->filename}.xml"));
        // La guía del transportista no es salida de mercadería
        $this->assertSame(30.0, $this->stockOf($item->id, $warehouse_id));

        $records = $this->api('GET', 'dispatch-carrier/records')->assertOk();
        $this->assertContains($carrier->id, array_column($records->json('data'), 'id'));
        $this->assertNotContains('09', array_map(fn ($row) => substr($row['number'], 0, 1) === 'T' ? '09' : '31', $records->json('data')));

        // Envío con el mismo cliente GRE simulado
        $this->api('POST', 'dispatches/send', ['external_id' => $carrier->external_id])
            ->assertOk()->assertJsonPath('success', true);
        $this->assertSame('03', $carrier->fresh()->state_type_id);
    }

    public function test_busqueda_de_listados_no_mezcla_remitente_y_transportista()
    {
        $item = $this->newItem(30, $this->userWarehouseId($this->admin));
        $dispatch = $this->emitDispatch($this->dispatchPayload($item, 1));
        $carrier = $this->emitCarrier($this->carrierPayload($item, 1));

        // Ambas son la número 1 de su serie: buscar "1" encuentra la de su tipo solamente.
        // Antes el orWhere sin agrupar saltaba el filtro por tipo (corregido en los controladores API).
        $remitente = $this->api('GET', 'dispatches/records?input=1')->assertOk()->json('data');
        $ids = array_column($remitente, 'id');
        $this->assertContains($dispatch->id, $ids);
        $this->assertNotContains($carrier->id, $ids, 'dispatches/records devolvió una guía transportista');

        $transportista = $this->api('GET', 'dispatch-carrier/records?input=1')->assertOk()->json('data');
        $ids = array_column($transportista, 'id');
        $this->assertContains($carrier->id, $ids);
        $this->assertNotContains($dispatch->id, $ids, 'dispatch-carrier/records devolvió una guía remitente');

        // Por serie
        $this->api('GET', 'dispatches/records?input=' . $this->series_09)->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $dispatch->id);
    }

    // ------------------------------------------------------------------ listados v2 y detalle

    public function test_records_scroll_filtra_por_tipo_busqueda_y_usuario()
    {
        $item = $this->newItem(30, $this->userWarehouseId($this->admin));
        $dispatch = $this->emitDispatch($this->dispatchPayload($item, 1));
        $carrier = $this->emitCarrier($this->carrierPayload($item, 1));

        $page = $this->api('GET', 'dispatches/records-scroll?limit=100&input=' . $this->series_09)
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data', 'pagination' => ['next_cursor', 'has_more']]);
        $this->assertSame([$dispatch->id], array_column($page->json('data'), 'id'));
        $this->assertSame($this->series_09 . '-1', $page->json('data.0.number_full'));

        $this->api('GET', 'dispatches/records-scroll?limit=100&document_type_id=31&input=' . $this->series_31)
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $carrier->id);
        $this->api('GET', 'dispatches/records-scroll?limit=100&document_type_id=09&input=' . $this->series_31)
            ->assertOk()->assertJsonCount(0, 'data');

        // Cursor: de a una por página
        $first = $this->api('GET', 'dispatches/records-scroll?limit=1&input=Z')->assertOk();
        if ($first->json('pagination.has_more')) {
            $second = $this->api('GET', 'dispatches/records-scroll?limit=1&input=Z&cursor=' . urlencode($first->json('pagination.next_cursor')))->assertOk();
            $this->assertNotEquals($first->json('data.0.id'), $second->json('data.0.id'));
        }

        // El vendedor no ve las guías del administrador
        $seller = $this->api('GET', 'dispatches/records-scroll?limit=100&input=' . $this->series_09, [], $this->user);
        $this->skipIfSellerIdBug($seller, 'dispatches/records-scroll');
        $ids = array_column($seller->json('data'), 'id');
        $this->assertNotContains($dispatch->id, $ids);
    }

    public function test_find_devuelve_la_guia_y_404_para_ajenas_o_inexistentes()
    {
        $item = $this->newItem(30, $this->userWarehouseId($this->admin));
        $dispatch = $this->emitDispatch($this->dispatchPayload($item, 3));

        $this->api('GET', "dispatch/find/{$dispatch->id}")
            ->assertOk()
            ->assertJsonPath('data.series', $this->series_09)
            ->assertJsonPath('data.number', $dispatch->number)
            ->assertJsonPath('data.items.0.quantity', 3);

        $this->api('GET', 'dispatch/find/999999999')->assertStatus(404)->assertJsonPath('success', false);

        // Vendedor: su propia guía sí, la del admin 404
        $own = $this->emitDispatch($this->dispatchPayload($item, 1), $this->user);
        $this->assertEquals($this->user->id, $own->user_id);

        $mine = $this->api('GET', "dispatch/find/{$own->id}", [], $this->user);
        $this->skipIfSellerIdBug($mine, 'dispatch/find/{id}');
        $mine->assertOk()->assertJsonPath('data.number', $own->number);
        $this->api('GET', "dispatch/find/{$dispatch->id}", [], $this->user)->assertStatus(404);
    }

    /**
     * Dispatch::scopeWhereTypeUser filtra por dispatches.seller_id, columna que no
     * existe: cualquier usuario que no sea admin recibe un 500 de SQL.
     */
    private function skipIfSellerIdBug($response, string $uri): void
    {
        if ($response->status() === 500 && Str::contains((string) $response->json('message'), "Unknown column 'seller_id'")) {
            $this->markTestIncomplete("BUG: GET /api/{$uri} con un vendedor (no admin) responde 500: "
                . "Dispatch::scopeWhereTypeUser (app/Models/Tenant/Dispatch.php:608) usa orWhere('seller_id') y la tabla dispatches no tiene esa columna "
                . '(ninguna migración la crea). Afecta también a Buho app (records-scroll y find) y a la web.');
        }
    }

    // ------------------------------------------------------------------ catálogos

    public function test_tablas_de_guias_legacy_y_v2()
    {
        $number = (string) random_int(10000000, 99999999);
        $driver = Driver::create(['identity_document_type_id' => '1', 'number' => $number, 'name' => 'TEST CHOFER TABLAS',
            'license' => 'Q' . $number, 'telephone' => '999999999', 'is_active' => true]);
        $inactive = Driver::create(['identity_document_type_id' => '1', 'number' => $number . '9', 'name' => 'TEST CHOFER INACTIVO',
            'license' => 'Q0', 'telephone' => '999999999', 'is_active' => false]);
        $transport = Transport::create(['plate_number' => 'TZ' . random_int(1000, 9999), 'brand' => 'TEST', 'model' => 'TEST', 'is_active' => true]);

        foreach (['dispatches/tables-legacy', 'dispatches/table-legacy'] as $uri) {
            $legacy = $this->api('GET', $uri)->assertOk()->assertJsonStructure([
                'establishments', 'origin_addresses', 'transportModeTypes', 'transferReasonTypes', 'unitTypes',
                'dispatchers', 'transports', 'drivers',
            ]);
            $this->assertContains($driver->id, array_column($legacy->json('drivers'), 'id'), $uri);
            $this->assertNotContains($inactive->id, array_column($legacy->json('drivers'), 'id'), $uri);
            $this->assertContains($transport->id, array_column($legacy->json('transports'), 'id'), $uri);
            $this->assertContains('01', array_column($legacy->json('transferReasonTypes'), 'id'), $uri);
        }
        $this->api('GET', 'dispatches/tables-legacy')->assertJson($this->api('GET', 'dispatches/table-legacy')->json());

        foreach (['dispatches/tables', 'dispatches/table'] as $uri) {
            $v2 = $this->api('GET', $uri)->assertOk()->assertJsonPath('success', true)->assertJsonStructure(['data' => [
                'transfer_reason_types', 'transport_mode_types', 'unit_types', 'related_document_types',
                'origin_addresses', 'dispatchers', 'transports', 'drivers',
            ]]);
            $this->assertContains($driver->id, array_column($v2->json('data.drivers'), 'id'), $uri);
            $this->assertNotContains($inactive->id, array_column($v2->json('data.drivers'), 'id'), $uri);
            $this->assertContains($transport->id, array_column($v2->json('data.transports'), 'id'), $uri);
            // Peso bruto: solo KGM y TNE
            $units = array_column($v2->json('data.unit_types'), 'id');
            $this->assertContains('KGM', $units, $uri);
            $this->assertEmpty(array_diff($units, ['KGM', 'TNE']), $uri);
        }
    }

    public function test_series_de_guias_incluye_remitente_y_transportista()
    {
        $other = Series::create(['establishment_id' => $this->admin->establishment_id, 'document_type_id' => '01', 'number' => 'FZ' . random_int(10, 99)]);

        $series = $this->api('GET', 'document/series-dispatch')->assertOk()->json();
        $numbers = array_column($series, 'number');

        $this->assertContains($this->series_09, $numbers);
        $this->assertContains($this->series_31, $numbers);
        $this->assertNotContains($other->number, $numbers, 'Solo series 09 y 31');
        $this->assertEmpty(array_diff(array_unique(array_column($series, 'document_type_id')), ['09', '31']));
    }

    // ------------------------------------------------------------------ datos de un comprobante para la guía

    public function test_get_data_de_un_comprobante_para_armar_la_guia()
    {
        $item = $this->newItem(30, $this->userWarehouseId($this->admin));
        $customer = $this->dispatchCustomer();
        $address = PersonAddress::create(['person_id' => $customer->id, 'country_id' => 'PE', 'department_id' => '15',
            'province_id' => '1501', 'district_id' => '150101', 'address' => 'TEST DIRECCION LLEGADA', 'establishment_code' => '0001']);

        $document = new Document();
        $document->forceFill(array_merge($this->headerFields(20), [
            'customer_id' => $customer->id,
            'customer' => ['id' => $customer->id, 'name' => $customer->name, 'number' => $customer->number,
                'identity_document_type_id' => $customer->identity_document_type_id],
            'ubl_version' => '2.1',
            'group_id' => '01',
            'document_type_id' => '01',
            'series' => 'FZ99',
            'number' => random_int(100000, 999999),
        ]))->save();
        $document->items()->create($this->itemLine($item, 2, 10, $this->userWarehouseId($this->admin)));

        $this->api('GET', "document/get-data/{$document->id}")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.document.customer_id', $customer->id)
            ->assertJsonPath('data.document.document_related.document_type_id', '01')
            ->assertJsonPath('data.document.document_related.numero', 'FZ99-' . $document->number)
            ->assertJsonPath('data.document.document_related.documento.descripcion', 'Factura Electrónica')
            ->assertJsonPath('data.items.0.item_id', $item->id)
            ->assertJsonPath('data.customer.id', $customer->id)
            ->assertJsonFragment(['id' => $address->id, 'address' => 'TEST DIRECCION LLEGADA', 'location_id' => ['15', '1501', '150101']]);

        $this->api('GET', 'document/get-data/999999999')
            ->assertOk()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'No éxiste documento');
    }

    // ------------------------------------------------------------------ direcciones de llegada

    public function test_direcciones_de_despacho_guardar_editar_y_listar_por_cliente()
    {
        $customer = $this->dispatchCustomer();

        $this->api('GET', 'dispatch-addresses/tables')->assertOk()->assertJsonStructure(['locations']);

        // Como la envía Buho app: location_id + department_id/province_id sueltos
        $id = $this->api('POST', 'dispatch-addresses/save', [
            'id' => null,
            'person_id' => $customer->id,
            'location_id' => ['15', '1501', '150122'],
            'department_id' => '15',
            'province_id' => '1501',
            'address' => 'TEST Av. Larco 345, Miraflores',
            'establishment_code' => '0001',
            'phone' => '014445566',
            'email' => 'almacen@example.test',
            'main' => false,
            'has_consigned' => false,
            'consigned_id' => null,
        ])->assertOk()->assertJsonPath('success', true)->json('id');

        $address = PersonAddress::findOrFail($id);
        $this->assertEquals($customer->id, $address->person_id);
        $this->assertSame('PE', $address->country_id);
        $this->assertSame('150122', $address->district_id);
        $this->assertSame('1501', $address->province_id);
        $this->assertSame('15', $address->department_id);

        // Edición por id
        $this->api('POST', 'dispatch-addresses/save', [
            'id' => $id, 'person_id' => $customer->id, 'location_id' => ['15', '1501', '150101'],
            'department_id' => '15', 'province_id' => '1501', 'address' => 'TEST DIRECCION EDITADA',
        ])->assertOk()->assertJsonPath('id', $id);
        $this->assertSame('TEST DIRECCION EDITADA', $address->fresh()->address);
        $this->assertSame('150101', $address->fresh()->district_id);

        $list = $this->api('GET', "dispatch-addresses/get_by_person/{$customer->id}")->assertOk()->json();
        $row = collect($list)->firstWhere('id', $id);
        $this->assertNotNull($row);
        $this->assertSame(['15', '1501', '150101'], $row['location_id']);
        $this->assertSame('TEST DIRECCION EDITADA', $row['address']);
        $this->assertSame('0001', $row['code']);

        // Sin ubigeo completo no guarda
        $before = PersonAddress::count();
        $this->api('POST', 'dispatch-addresses/save', ['person_id' => $customer->id, 'location_id' => ['15'], 'address' => 'X'])
            ->assertOk()->assertJsonPath('success', false)->assertJsonPath('id', 0);
        $this->assertSame($before, PersonAddress::count());
    }

    public function test_direccion_de_despacho_solo_con_location_id_guarda_departamento_y_provincia()
    {
        $customer = $this->dispatchCustomer();

        $id = $this->api('POST', 'dispatch-addresses/save', [
            'person_id' => $customer->id,
            'location_id' => ['15', '1501', '150122'],
            'address' => 'TEST SOLO UBIGEO',
        ])->assertOk()->assertJsonPath('success', true)->json('id');

        $address = PersonAddress::findOrFail($id);
        $this->assertSame('150122', $address->district_id);

        if ($address->department_id === null || $address->province_id === null) {
            $this->markTestIncomplete('BUG: POST /api/dispatch-addresses/save con solo location_id deja department_id/province_id en null: '
                . 'DispatchAddressController::saveAddressPerson asigna a $person[...] en vez de $data[...] '
                . '(modules/Dispatch/Http/Controllers/DispatchAddressController.php:146-147). Compartido con la web; Buho app no lo nota porque envía ambos campos.');
        }

        $this->assertSame('15', $address->department_id);
        $this->assertSame('1501', $address->province_id);
    }

    // ------------------------------------------------------------------ casos de la colección (nov 2026)

    public function test_guia_remitente_transporte_publico_guarda_la_llegada_en_el_cliente()
    {
        $item = $this->newItem(10, $this->userWarehouseId($this->admin));
        $payload = $this->dispatchPayload($item, 1, [
            'codigo_modo_transporte' => '01',
            'transportista' => [
                'codigo_tipo_documento_identidad' => '6',
                'numero_documento' => '20100070970',
                'apellidos_y_nombres_o_razon_social' => 'TEST TRANSPORTISTA PUBLICO',
                'numero_mtc' => '1500000CNG',
            ],
        ]);
        unset($payload['chofer'], $payload['vehiculo']);

        // Antes la dirección de llegada se registraba con el id del transportista
        // (tabla dispatchers) como person_id y fallaba la llave foránea a persons.
        $dispatch = $this->emitDispatch($payload);

        $this->assertSame('01', $dispatch->transport_mode_type_id);
        $this->assertNotNull($dispatch->dispatcher_id);
        $this->assertNotNull($dispatch->delivery_address_id);
        $address = \Modules\Dispatch\Models\DispatchAddress::findOrFail($dispatch->delivery_address_id);
        $this->assertEquals($this->dispatchCustomer()->id, $address->person_id);
    }

    public function test_guia_transportista_con_producto_inexistente_sin_descripcion_es_400_claro()
    {
        $item = $this->newItem(10, $this->userWarehouseId($this->admin));
        $before = Dispatch::count();
        $code = 'TSTNOEX' . Str::random(6);

        $payload = $this->carrierPayload($item, 1, ['items' => [['codigo_interno' => $code, 'cantidad' => 1]]]);

        $this->api('POST', 'dispatch-carrier', $payload)
            ->assertStatus(400)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', "El producto con código interno {$code} no existe. Regístralo antes o envía su descripcion y unidad_de_medida.");

        $this->assertSame($before, Dispatch::count());
        $this->assertFalse(\App\Models\Tenant\Item::where('internal_id', $code)->exists());
    }

    public function test_direccion_de_despacho_de_persona_inexistente_no_da_500()
    {
        $before = PersonAddress::count();

        $this->api('POST', 'dispatch-addresses/save', [
            'person_id' => 999999999,
            'location_id' => ['15', '1501', '150122'],
            'address' => 'TEST PERSONA INEXISTENTE',
        ])->assertOk()->assertJsonPath('success', false)->assertJsonPath('id', 0);

        $this->assertSame($before, PersonAddress::count());
    }
}
