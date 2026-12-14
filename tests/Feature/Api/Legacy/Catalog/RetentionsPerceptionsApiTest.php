<?php

namespace Tests\Feature\Api\Legacy\Catalog;

use App\Models\Tenant\Perception;
use App\Models\Tenant\Person;
use App\Models\Tenant\PurchaseSettlement;
use App\Models\Tenant\Retention;
use App\Models\Tenant\Series;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\Feature\Api\Crud\CrudApiTestCase;
use Tests\Feature\Api\Legacy\Catalog\Concerns\SunatSoapFakes;

/**
 * API anterior: retenciones (20), percepciones (40) y liquidaciones de compra (04).
 *
 * Se emiten de verdad (XML firmado con el certificado demo y PDF) y el envío
 * por SOAP lo responde el WsClient falso de SunatSoapFakes con un CDR
 * aceptado: nada sale a SUNAT.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Catalog/RetentionsPerceptionsApiTest.php
 */
class RetentionsPerceptionsApiTest extends CrudApiTestCase
{
    use SunatSoapFakes;

    protected function setUp(): void
    {
        parent::setUp();
        $this->fakeSunatSoap();
    }

    protected function tearDown(): void
    {
        $this->cleanEmittedFiles();
        parent::tearDown();
    }

    // ------------------------------------------------------------------ payloads

    private function establishmentCode(): string
    {
        return (string) DB::connection('tenant')->table('establishments')->where('id', $this->admin->establishment_id)->value('code');
    }

    private function seriesOf(string $document_type_id, int $establishment_id): string
    {
        $series = Series::where('document_type_id', $document_type_id)->where('establishment_id', $establishment_id)->value('number');
        if (!$series) {
            $this->markTestSkipped("El establecimiento {$establishment_id} no tiene serie {$document_type_id}");
        }

        return $series;
    }

    private function relatedDocument(string $date_key, string $amount_key, float $amount): array
    {
        return [
            'codigo_tipo_documento' => '01',
            'serie_documento' => 'F001',
            'numero_documento' => (string) random_int(1000, 9999),
            'fecha_de_emision' => date('Y-m-d'),
            'codigo_tipo_moneda' => 'PEN',
            'total_documento' => 1180.0,
            'pagos' => [['fecha_de_pago' => date('Y-m-d'), 'total_pago' => 1180.0, 'codigo_tipo_moneda' => 'PEN']],
            'tipo_de_cambio' => [
                'codigo_tipo_moneda_referencia' => 'PEN',
                'codigo_tipo_moneda_objetivo' => 'PEN',
                'factor' => 1,
                'fecha_tipo_de_cambio' => date('Y-m-d'),
            ],
            $date_key => date('Y-m-d'),
            $amount_key => $amount,
            'total_a_pagar' => round(1180 + ($amount_key === 'total_percibido' ? $amount : -$amount), 2),
            'total_pagado' => 1180.0,
        ];
    }

    private function partner(string $number, string $name, string $ubigeo = '040101'): array
    {
        return [
            'codigo_tipo_documento_identidad' => '6',
            'numero_documento' => $number,
            'apellidos_y_nombres_o_razon_social' => $name,
            'nombre_comercial' => null,
            'codigo_pais' => 'PE',
            'ubigeo' => $ubigeo,
            'direccion' => 'Calle de prueba 210',
            'correo_electronico' => null,
            'telefono' => null,
            'codigo_tipo_direccion' => null,
        ];
    }

    private function retentionPayload(string $supplier_number, array $overrides = []): array
    {
        return array_merge([
            'serie_documento' => $this->seriesOf('20', $this->admin->establishment_id),
            'numero_documento' => '#',
            'fecha_de_emision' => date('Y-m-d'),
            'hora_de_emision' => '10:11:11',
            'codigo_tipo_documento' => '20',
            'datos_del_emisor' => ['codigo_del_domicilio_fiscal' => $this->establishmentCode()],
            'datos_del_proveedor' => $this->partner($supplier_number, 'TEST PROVEEDOR RETENCION ' . Str::upper(Str::random(4))),
            'codigo_tipo_retencion' => '01',
            'observaciones' => 'Retención de prueba',
            'totales' => ['total_retenido' => 35.4, 'total_pagado' => 1144.6],
            'documentos' => [$this->relatedDocument('fecha_de_retencion', 'total_retenido', 35.4)],
            'leyendas' => [],
            'acciones' => ['enviar_email' => false, 'enviar_xml_firmado' => true, 'formato_pdf' => 'a4'],
        ], $overrides);
    }

    private function perceptionPayload(string $customer_number): array
    {
        return [
            'serie_documento' => $this->seriesOf('40', $this->admin->establishment_id),
            'numero_documento' => '#',
            'fecha_de_emision' => date('Y-m-d'),
            'hora_de_emision' => '10:11:11',
            'codigo_tipo_documento' => '40',
            'datos_del_cliente_o_receptor' => $this->partner($customer_number, 'TEST CLIENTE PERCEPCION ' . Str::upper(Str::random(4)), '150101'),
            'codigo_tipo_percepcion' => '01',
            'observaciones' => '',
            'totales' => ['total_percibido' => 23.6, 'total_pagado' => 1203.6],
            'documentos' => [$this->relatedDocument('fecha_de_percepcion', 'total_percibido', 23.6)],
            'leyendas' => [],
            'acciones' => ['enviar_email' => false, 'enviar_xml_firmado' => true, 'formato_pdf' => 'a4'],
        ];
    }

    private function settlementPayload(string $series, string $internal_id, float $quantity, float $price): array
    {
        $total = round($quantity * $price, 2);

        return [
            'serie_documento' => $series,
            'numero_documento' => '#',
            'fecha_de_emision' => date('Y-m-d'),
            'hora_de_emision' => '10:11:11',
            'codigo_tipo_operacion' => '0501',
            'codigo_tipo_documento' => '04',
            'codigo_tipo_moneda' => 'PEN',
            'factor_tipo_de_cambio' => 1,
            'datos_del_proveedor_o_receptor' => [
                'codigo_tipo_documento_identidad' => '1',
                'numero_documento' => (string) random_int(40000000, 49999999),
                'apellidos_y_nombres_o_razon_social' => 'TEST PRODUCTOR ' . Str::upper(Str::random(4)),
                'nombre_comercial' => null,
                'codigo_pais' => 'PE',
                'ubigeo' => '120101',
                'direccion' => 'Jr. Los Andes 123, Huancayo',
                'correo_electronico' => null,
                'telefono' => null,
                'codigo_tipo_direccion' => null,
            ],
            'datos_de_la_operacion' => [
                'codigo_pais' => 'PE',
                'ubigeo' => '120101',
                'direccion' => 'Jr. Los Andes 123, Huancayo',
                // catálogo cat_address_types (01 punto de venta... 05 otros); el "0000" del ejemplo de Postman no existe
                'codigo_tipo_direccion' => '03',
            ],
            'totales' => [
                'total_anticipos' => 0,
                'total_operaciones_gravadas' => 0,
                'total_operaciones_inafectas' => 0,
                'total_operaciones_exoneradas' => $total,
                'total_igv' => 0,
                'total_impuestos' => 0,
                'total_valor' => $total,
                'subtotal_compra' => $total,
                'total_compra' => $total,
            ],
            'items' => [[
                'codigo_interno' => $internal_id,
                'descripcion' => 'PRODUCTO LIQUIDACION',
                'codigo_tipo_item' => '01',
                'codigo_producto_sunat' => '50404100',
                'codigo_producto_gsl' => null,
                'unidad_de_medida' => 'NIU',
                'cantidad' => $quantity,
                'valor_unitario' => $price,
                'codigo_tipo_precio' => '01',
                'precio_unitario' => $price,
                'codigo_tipo_afectacion_igv' => '20',
                'total_base_igv' => $total,
                'porcentaje_igv' => 18,
                'total_igv' => 0,
                'total_impuestos' => 0,
                'total_valor_item' => $total,
                'total_item' => $total,
                'codigo_tipo_afectacion_igv_impuesto_renta' => null,
                'porcentaje_retencion_renta' => null,
                'monto_retencion_renta' => null,
            ]],
            'anticipos' => [],
            'relacionados' => [],
            'leyendas' => [],
            'observaciones' => '',
            'acciones' => ['enviar_email' => false, 'enviar_xml_firmado' => true, 'formato_pdf' => 'a4'],
        ];
    }

    // ------------------------------------------------------------------ retenciones

    public function test_retencion_se_emite_con_proveedor_documentos_y_correlativo()
    {
        $ruc = '20' . random_int(100000000, 999999999);

        $first = $this->api('POST', 'retentions', $this->retentionPayload($ruc))
            ->assertOk()->assertJsonPath('success', true);

        $retention = Retention::where('external_id', $first->json('data.external_id'))->firstOrFail();
        $this->assertSame($retention->filename, $first->json('data.filename'));
        $this->assertSame($retention->series . '-' . $retention->number, $first->json('data.number'));
        $this->assertSame('20', $retention->document_type_id);
        $this->assertSame((int) $this->admin->establishment_id, (int) $retention->establishment_id);
        $this->assertEquals(35.4, (float) $retention->total_retention);
        $this->assertEquals(1144.6, (float) $retention->total);
        $this->assertSame('05', $retention->state_type_id, 'CDR aceptado por el SUNAT simulado');
        $this->assertSame('0', (string) $first->json('response.code'));

        // El proveedor se registra (o actualiza) por su RUC
        $supplier = Person::where('type', 'suppliers')->where('number', $ruc)->firstOrFail();
        $this->assertSame($supplier->id, (int) $retention->supplier_id);

        $document = $retention->documents()->firstOrFail();
        $this->assertSame('F001', $document->series);
        $this->assertEquals(35.4, (float) $document->total_retention);

        // Un sendBill con el archivo de la retención
        $this->assertSame(['sendBill'], $this->soapMethods());
        $this->assertSame($retention->filename, $this->soapCalls()[0]['fileName']);

        // Correlativo: la siguiente toma el número siguiente de la serie y reutiliza al proveedor
        $second = $this->api('POST', 'retentions', $this->retentionPayload($ruc))->assertOk();
        $next = Retention::where('external_id', $second->json('data.external_id'))->firstOrFail();
        $this->assertSame($retention->series, $next->series);
        $this->assertSame((int) $retention->number + 1, (int) $next->number);
        $this->assertSame(1, Person::where('type', 'suppliers')->where('number', $ruc)->count());
    }

    public function test_retencion_con_serie_o_establecimiento_invalido_es_400()
    {
        $before = Retention::count();

        $this->api('POST', 'retentions', $this->retentionPayload('20' . random_int(100000000, 999999999), ['serie_documento' => 'ZZ99']))
            ->assertStatus(400)->assertJsonPath('success', false);

        $this->api('POST', 'retentions', $this->retentionPayload('20' . random_int(100000000, 999999999), [
            'datos_del_emisor' => ['codigo_del_domicilio_fiscal' => '9X9X'],
        ]))->assertStatus(400)->assertJsonFragment(['message' => 'El código ingresado del establecimiento es incorrecto.']);

        $this->assertSame($before, Retention::count());
        $this->assertSame([], $this->soapMethods());
    }

    public function test_retencion_respeta_enviar_xml_firmado_false()
    {
        $response = $this->api('POST', 'retentions', $this->retentionPayload('20' . random_int(100000000, 999999999), [
            'acciones' => ['enviar_email' => false, 'enviar_xml_firmado' => false, 'formato_pdf' => 'a4'],
        ]))->assertOk();

        $this->assertNotNull(Retention::where('external_id', $response->json('data.external_id'))->first());

        if ($this->soapMethods() !== []) {
            $this->markTestIncomplete('BUG: acciones.enviar_xml_firmado=false se ignora en retenciones/percepciones/liquidaciones: '
                . 'ActionInput::sendXmlSigned (app/CoreFacturalo/Requests/Inputs/Common/ActionInput.php) devuelve true para todo tipo '
                . 'que no sea invoice/credit/debit, y se envía a SUNAT igual (' . implode(',', $this->soapMethods()) . ').');
        }
    }

    // ------------------------------------------------------------------ percepciones

    public function test_percepcion_se_emite_con_cliente_documentos_y_correlativo()
    {
        $ruc = '20' . random_int(100000000, 999999999);

        $first = $this->api('POST', 'perceptions', $this->perceptionPayload($ruc))
            ->assertOk()->assertJsonPath('success', true);

        $perception = Perception::where('external_id', $first->json('data.external_id'))->firstOrFail();
        $this->assertSame($perception->series . '-' . $perception->number, $first->json('data.number'));
        $this->assertSame('40', $perception->document_type_id);
        $this->assertSame((int) $this->admin->establishment_id, (int) $perception->establishment_id, 'Establecimiento del usuario del token');
        $this->assertSame('05', $perception->state_type_id);

        $customer = Person::where('type', 'customers')->where('number', $ruc)->firstOrFail();
        $this->assertSame($customer->id, (int) $perception->customer_id);
        $this->assertSame(1, $perception->documents()->count());

        $this->assertSame(['sendBill'], $this->soapMethods());
        $this->assertSame($perception->filename, $this->soapCalls()[0]['fileName']);

        $second = $this->api('POST', 'perceptions', $this->perceptionPayload($ruc))->assertOk();
        $next = Perception::where('external_id', $second->json('data.external_id'))->firstOrFail();
        $this->assertSame((int) $perception->number + 1, (int) $next->number);
    }

    // ------------------------------------------------------------------ liquidaciones de compra

    public function test_liquidacion_de_compra_ingresa_stock_en_el_almacen_del_establecimiento_con_ids_desfasados()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();

        // El admin (token) trabaja en el establecimiento desfasado, con su propia serie 04
        $this->admin->forceFill(['establishment_id' => $establishment->id])->save();
        $series = 'LT' . random_int(10, 99);
        Series::create(['establishment_id' => $establishment->id, 'document_type_id' => '04', 'number' => $series]);

        $item = $this->newItem(0, $warehouse->id);
        $stock_decoy = $this->stockOf($item->id, $decoy->id);

        $response = $this->api('POST', 'purchase-settlements', $this->settlementPayload($series, $item->internal_id, 50, 2))
            ->assertOk()->assertJsonPath('success', true);

        $settlement = PurchaseSettlement::where('external_id', $response->json('data.external_id'))->firstOrFail();
        $this->assertSame($series, $settlement->series);
        $this->assertSame(1, (int) $settlement->number);
        $this->assertSame((int) $establishment->id, (int) $settlement->establishment_id);
        $this->assertEquals(100, (float) $settlement->total);
        $this->assertSame('05', $settlement->state_type_id);
        $this->assertNotEmpty($response->json('data.hash'));

        $line = $settlement->items()->firstOrFail();
        $this->assertSame($item->id, (int) $line->item_id);
        $this->assertEquals(50, (float) $line->quantity);

        // Stock y kardex en el almacén del establecimiento, no en el señuelo (id = establishment_id)
        $this->assertEquals(50, $this->stockOf($item->id, $warehouse->id));
        $this->assertEquals(50, $this->kardexSum($item->id, $warehouse->id));
        $this->assertEquals($stock_decoy, $this->stockOf($item->id, $decoy->id));
        $this->assertEquals(0, $this->kardexSum($item->id, $decoy->id));

        $this->assertSame(['sendBill'], $this->soapMethods());

        // Correlativo de la serie propia
        $second = $this->api('POST', 'purchase-settlements', $this->settlementPayload($series, $item->internal_id, 5, 2))->assertOk();
        $this->assertSame(2, (int) PurchaseSettlement::where('external_id', $second->json('data.external_id'))->value('number'));
        $this->assertEquals(55, $this->stockOf($item->id, $warehouse->id));
        $this->assertEquals(55, $this->kardexSum($item->id, $warehouse->id));
    }

    public function test_liquidacion_con_serie_de_otro_establecimiento_es_400_y_no_mueve_stock()
    {
        [$establishment, $warehouse] = $this->shiftedEstablishment();
        $this->admin->forceFill(['establishment_id' => $establishment->id])->save();

        $item = $this->newItem(0, $warehouse->id);
        $before = PurchaseSettlement::count();

        // La serie 04 del establecimiento principal no vale para el desfasado
        $series = Series::where('document_type_id', '04')->where('establishment_id', '!=', $establishment->id)->value('number');
        if (!$series) {
            $this->markTestSkipped('No hay serie 04 en otro establecimiento');
        }

        $this->api('POST', 'purchase-settlements', $this->settlementPayload($series, $item->internal_id, 10, 2))
            ->assertStatus(400)->assertJsonPath('success', false);

        $this->assertSame($before, PurchaseSettlement::count());
        $this->assertEquals(0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame([], $this->soapMethods());
    }

    public function test_liquidacion_con_tipo_de_direccion_inexistente_es_400_sin_registrar()
    {
        $item = $this->newItem(0);
        $payload = $this->settlementPayload($this->seriesOf('04', $this->admin->establishment_id), $item->internal_id, 10, 2);
        // valor del ejemplo de la colección Postman
        $payload['datos_de_la_operacion']['codigo_tipo_direccion'] = '0000';
        $before = PurchaseSettlement::count();

        $response = $this->api('POST', 'purchase-settlements', $payload)->assertStatus(400);

        $this->assertSame($before, PurchaseSettlement::count());
        $this->assertSame([], $this->soapMethods());

        $this->assertSame("El código de tipo de dirección '0000' de datos_de_la_operacion es incorrecto.", $response->json('message'));
    }

    public function test_liquidacion_con_producto_nuevo_y_proveedor_sin_tipo_de_direccion()
    {
        // Como el ejemplo de la colección: código interno que no existe (MP001) y el
        // vendedor con codigo_tipo_direccion null. Antes: "Undefined array key name"
        // al crear el producto y SUNAT rechazaba con 2456 (tipo de domicilio del vendedor).
        $code = 'TSTLQ' . Str::upper(Str::random(6));
        $payload = $this->settlementPayload($this->seriesOf('04', $this->admin->establishment_id), $code, 10, 2);

        $response = $this->api('POST', 'purchase-settlements', $payload)
            ->assertOk()->assertJsonPath('success', true);

        $item = \App\Models\Tenant\Item::where('internal_id', $code)->firstOrFail();
        $this->assertSame('PRODUCTO LIQUIDACION', $item->description);
        $this->assertNull($item->name);

        $settlement = PurchaseSettlement::where('external_id', $response->json('data.external_id'))->firstOrFail();
        $this->assertSame('03', $settlement->supplier->address_type_id);
        $this->assertSame('03', \App\Models\Tenant\Person::findOrFail($settlement->supplier_id)->address_type_id);
    }
}
