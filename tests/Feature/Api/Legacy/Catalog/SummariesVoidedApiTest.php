<?php

namespace Tests\Feature\Api\Legacy\Catalog;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Document;
use App\Models\Tenant\Summary;
use App\Models\Tenant\Voided;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Tests\Feature\Api\Crud\CrudApiTestCase;
use Tests\Feature\Api\Legacy\Catalog\Concerns\SunatSoapFakes;

/**
 * API anterior: resúmenes diarios de boletas (POST summaries, summaries/status)
 * y comunicaciones de baja de facturas (POST voided, voided/status).
 *
 * El XML se arma y firma de verdad (certificado demo) y SUNAT responde con el
 * WsClient falso de SunatSoapFakes: ticket en el envío y CDR aceptado en la
 * consulta. Los comprobantes de prueba se emiten con una fecha de referencia
 * fija del pasado para que el resumen tome solo los del test.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Catalog/SummariesVoidedApiTest.php
 */
class SummariesVoidedApiTest extends CrudApiTestCase
{
    use SunatSoapFakes;

    /** Fecha de emisión de los comprobantes de prueba (sin otros documentos ese día) */
    private const REFERENCE_DATE = '2001-02-03';

    protected function setUp(): void
    {
        parent::setUp();
        $this->fakeSunatSoap();
        // Los comprobantes de prueba son de 2001: sin restricción de plazo de baja
        // salvo en los tests que la activan.
        $this->setVoidedWindow(false, 7);
    }

    private function setVoidedWindow(bool $restrict, int $days): void
    {
        Configuration::query()->update([
            'restrict_voided_send' => $restrict,
            'shipping_time_days_voided' => $days,
        ]);
    }

    protected function tearDown(): void
    {
        $this->cleanEmittedFiles();
        parent::tearDown();
    }

    // ------------------------------------------------------------------ helpers

    /**
     * Comprobante electrónico de prueba (boleta grupo 02 o factura grupo 01).
     */
    private function newCpe(string $document_type_id, string $state_type_id, float $total = 118): Document
    {
        $is_invoice = $document_type_id === '01';

        $document = new Document();
        $document->forceFill(array_merge($this->headerFields($total), $this->customer(), [
            'ubl_version' => '2.1',
            'group_id' => $is_invoice ? '01' : '02',
            'document_type_id' => $document_type_id,
            'series' => $is_invoice ? 'FT99' : 'BT99',
            'number' => random_int(100000, 999999),
            'state_type_id' => $state_type_id,
            'soap_type_id' => '01',
            'date_of_issue' => self::REFERENCE_DATE,
            'ticket_single_shipment' => false,
            'filename' => 'TEST-' . Str::upper(Str::random(8)),
        ]))->save();

        return $document->fresh();
    }

    // ------------------------------------------------------------------ resúmenes

    public function test_resumen_de_boletas_envia_ticket_y_al_consultar_quedan_aceptadas()
    {
        $first = $this->newCpe('03', '01');
        $second = $this->newCpe('03', '01');
        // ya aceptada: el resumen no la vuelve a incluir
        $accepted = $this->newCpe('03', '05');

        $response = $this->api('POST', 'summaries', [
            'fecha_de_emision_de_documentos' => self::REFERENCE_DATE,
            'codigo_tipo_proceso' => '1',
        ])->assertOk()->assertJsonPath('success', true);

        $summary = Summary::where('external_id', $response->json('data.external_id'))->firstOrFail();
        $this->assertNotEmpty($summary->ticket);
        $this->assertSame($summary->ticket, $response->json('data.ticket'));
        $this->assertSame('03', $summary->state_type_id, 'Resumen enviado');
        $this->assertSame('1', (string) $summary->summary_status_type_id);
        $this->assertSame(self::REFERENCE_DATE, $summary->date_of_reference->format('Y-m-d'));
        $this->assertStringStartsWith('RC-' . date('Ymd') . '-', $summary->identifier);

        $ids = $summary->documents()->pluck('document_id')->sort()->values()->all();
        $this->assertSame([$first->id, $second->id], $ids, 'El resumen toma solo las boletas registradas de la fecha');

        // Un solo envío SOAP: sendSummary con el archivo del resumen
        $this->assertSame(['sendSummary'], $this->soapMethods());
        $this->assertSame($summary->filename, $this->soapCalls()[0]['fileName']);

        $this->assertSame('03', $first->fresh()->state_type_id);
        $this->assertSame('03', $second->fresh()->state_type_id);
        $this->assertSame('05', $accepted->fresh()->state_type_id);

        // Consulta del ticket: CDR aceptado → resumen y boletas aceptados
        $status = $this->api('POST', 'summaries/status', ['external_id' => $summary->external_id])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.external_id', $summary->external_id)
            ->assertJsonPath('data.filename', $summary->filename)
            ->assertJsonPath('response.code', '0')
            ->assertJsonPath('response.status_code', 0);
        $this->assertNotEmpty($status->json('links.cdr'));

        $this->assertSame(['sendSummary', 'getStatus'], $this->soapMethods());
        $this->assertSame($summary->ticket, $this->soapCalls()[1]['ticket']);
        $this->assertSame('05', $summary->fresh()->state_type_id);
        $this->assertSame('05', $first->fresh()->state_type_id);
        $this->assertSame('05', $second->fresh()->state_type_id);
    }

    public function test_resumen_tambien_se_consulta_por_ticket()
    {
        $boleta = $this->newCpe('03', '01');
        $ticket = $this->api('POST', 'summaries', [
            'fecha_de_emision_de_documentos' => self::REFERENCE_DATE,
            'codigo_tipo_proceso' => '1',
        ])->assertOk()->json('data.ticket');

        $this->api('POST', 'summaries/status', ['ticket' => $ticket])
            ->assertOk()->assertJsonPath('response.code', '0');
        $this->assertSame('05', $boleta->fresh()->state_type_id);
    }

    public function test_resumen_de_anulacion_tipo_3_deja_la_boleta_anulada()
    {
        $boleta = $this->newCpe('03', '05');

        $response = $this->api('POST', 'summaries', [
            'fecha_de_emision_de_documentos' => self::REFERENCE_DATE,
            'codigo_tipo_proceso' => '3',
            'documentos' => [['external_id' => $boleta->external_id, 'motivo_anulacion' => 'Error en el monto']],
        ])->assertOk();

        $summary = Summary::where('external_id', $response->json('data.external_id'))->firstOrFail();
        $this->assertSame('3', (string) $summary->summary_status_type_id);
        $this->assertSame([$boleta->id], $summary->documents()->pluck('document_id')->all());
        $this->assertSame('13', $boleta->fresh()->state_type_id, 'Boleta por anular');

        $this->api('POST', 'summaries/status', ['external_id' => $summary->external_id])->assertOk();
        $this->assertSame('05', $summary->fresh()->state_type_id);
        $this->assertSame('11', $boleta->fresh()->state_type_id, 'Boleta anulada');
    }

    public function test_resumen_sin_boletas_en_la_fecha_es_400_y_no_envia()
    {
        $before = Summary::count();

        $this->api('POST', 'summaries', [
            'fecha_de_emision_de_documentos' => '2001-02-04',
            'codigo_tipo_proceso' => '1',
        ])->assertStatus(400)->assertJsonPath('success', false);

        $this->assertSame($before, Summary::count());
        $this->assertSame([], $this->soapMethods());
    }

    public function test_estado_de_resumen_con_external_id_inexistente_no_consulta_a_sunat()
    {
        $response = $this->api('POST', 'summaries/status', ['external_id' => (string) Str::uuid()]);

        $this->assertGreaterThanOrEqual(400, $response->status());
        $this->assertStringContainsString('no se encontró resumen', (string) $response->json('message'));
        $this->assertSame([], $this->soapMethods());
    }

    // ------------------------------------------------------------------ anulaciones

    public function test_comunicacion_de_baja_de_factura_y_consulta_la_deja_anulada()
    {
        $invoice = $this->newCpe('01', '05');
        $other = $this->newCpe('01', '05');

        $response = $this->api('POST', 'voided', [
            'fecha_de_emision_de_documentos' => date('d-m-Y', strtotime(self::REFERENCE_DATE)),
            'documentos' => [['external_id' => $invoice->external_id, 'motivo_anulacion' => 'Error en el RUC del cliente']],
        ])->assertOk()->assertJsonPath('success', true);

        $voided = Voided::where('external_id', $response->json('data.external_id'))->firstOrFail();
        $this->assertSame($voided->ticket, $response->json('data.ticket'));
        $this->assertNotEmpty($voided->ticket);
        $this->assertSame('03', $voided->state_type_id);
        $this->assertStringStartsWith('RA-' . date('Ymd') . '-', $voided->identifier);

        $line = $voided->documents()->firstOrFail();
        $this->assertSame($invoice->id, (int) $line->document_id);
        $this->assertSame('Error en el RUC del cliente', $line->description);

        $this->assertSame(['sendSummary'], $this->soapMethods());
        $this->assertSame('13', $invoice->fresh()->state_type_id, 'Factura por anular');
        $this->assertSame('05', $other->fresh()->state_type_id, 'La otra factura no se toca');

        $this->api('POST', 'voided/status', ['external_id' => $voided->external_id])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.external_id', $voided->external_id)
            ->assertJsonPath('response.code', '0');

        $this->assertSame(['sendSummary', 'getStatus'], $this->soapMethods());
        $this->assertSame('05', $voided->fresh()->state_type_id);
        $this->assertSame('11', $invoice->fresh()->state_type_id, 'Factura anulada');
        $this->assertSame('05', $other->fresh()->state_type_id);
    }

    public function test_baja_con_fecha_que_no_corresponde_al_documento_es_400()
    {
        $invoice = $this->newCpe('01', '05');
        $before = Voided::count();

        $response = $this->api('POST', 'voided', [
            'fecha_de_emision_de_documentos' => '04-02-2001',
            'documentos' => [['external_id' => $invoice->external_id, 'motivo_anulacion' => 'Prueba']],
        ])->assertStatus(400);

        $this->assertStringContainsString('no fue encontrado', (string) $response->json('message'));
        $this->assertSame($before, Voided::count());
        $this->assertSame('05', $invoice->fresh()->state_type_id);
        $this->assertSame([], $this->soapMethods());
    }

    public function test_baja_de_boleta_por_voided_es_400_porque_va_por_resumen()
    {
        $boleta = $this->newCpe('03', '05');

        $this->api('POST', 'voided', [
            'fecha_de_emision_de_documentos' => date('d-m-Y', strtotime(self::REFERENCE_DATE)),
            'documentos' => [['external_id' => $boleta->external_id, 'motivo_anulacion' => 'Prueba']],
        ])->assertStatus(400);

        $this->assertSame('05', $boleta->fresh()->state_type_id);
        $this->assertSame([], $this->soapMethods());
    }

    public function test_estado_de_baja_con_external_id_inexistente_no_consulta_a_sunat()
    {
        $response = $this->api('POST', 'voided/status', ['external_id' => (string) Str::uuid()]);

        $this->assertGreaterThanOrEqual(400, $response->status());
        $this->assertStringContainsString('no se encontró anulación', (string) $response->json('message'));

        $response = $this->api('POST', 'voided/status', []);
        $this->assertGreaterThanOrEqual(400, $response->status());
        $this->assertStringContainsString('Es requerido', (string) $response->json('message'));

        $this->assertSame([], $this->soapMethods());
    }

    // ------------------------------------------------------------------ plazo de baja

    public function test_baja_fuera_del_plazo_configurado_es_400_y_no_envia_a_sunat()
    {
        $this->setVoidedWindow(true, 7);
        $invoice = $this->newCpe('01', '05');
        $before = Voided::count();

        $response = $this->api('POST', 'voided', [
            'fecha_de_emision_de_documentos' => date('d-m-Y', strtotime(self::REFERENCE_DATE)),
            'documentos' => [['external_id' => $invoice->external_id, 'motivo_anulacion' => 'Fuera de plazo']],
        ])->assertStatus(400)->assertJsonPath('success', false);

        $this->assertStringContainsString('excede los 7 días', (string) $response->json('message'));
        $this->assertSame($before, Voided::count());
        $this->assertSame('05', $invoice->fresh()->state_type_id);
        $this->assertSame([], $this->soapMethods());
    }

    public function test_baja_dentro_del_plazo_configurado_se_envia()
    {
        $this->setVoidedWindow(true, 7);
        $invoice = $this->newCpe('01', '05');
        $date = now()->subDays(7)->format('Y-m-d');
        $invoice->forceFill(['date_of_issue' => $date])->save();

        $this->api('POST', 'voided', [
            'fecha_de_emision_de_documentos' => date('d-m-Y', strtotime($date)),
            'documentos' => [['external_id' => $invoice->external_id, 'motivo_anulacion' => 'En plazo']],
        ])->assertOk()->assertJsonPath('success', true);

        $this->assertSame(['sendSummary'], $this->soapMethods());
        $this->assertSame('13', $invoice->fresh()->state_type_id);
    }

    public function test_resumen_de_anulacion_de_boleta_fuera_del_plazo_es_400_y_no_envia()
    {
        $this->setVoidedWindow(true, 7);
        $boleta = $this->newCpe('03', '05');
        $before = Summary::count();

        $response = $this->api('POST', 'summaries', [
            'fecha_de_emision_de_documentos' => self::REFERENCE_DATE,
            'codigo_tipo_proceso' => '3',
            'documentos' => [['external_id' => $boleta->external_id, 'motivo_anulacion' => 'Fuera de plazo']],
        ])->assertStatus(400)->assertJsonPath('success', false);

        $this->assertStringContainsString('excede los 7 días', (string) $response->json('message'));
        $this->assertSame($before, Summary::count());
        $this->assertSame('05', $boleta->fresh()->state_type_id);
        $this->assertSame([], $this->soapMethods());
    }

    public function test_resumen_diario_no_usa_el_plazo_de_baja()
    {
        $this->setVoidedWindow(true, 7);
        $boleta = $this->newCpe('03', '01');

        $this->api('POST', 'summaries', [
            'fecha_de_emision_de_documentos' => self::REFERENCE_DATE,
            'codigo_tipo_proceso' => '1',
        ])->assertOk()->assertJsonPath('success', true);

        $this->assertSame('03', $boleta->fresh()->state_type_id);
    }

    public function test_validaciones_web_de_baja_y_resumen_de_anulacion_usan_el_plazo()
    {
        $this->setVoidedWindow(true, 7);
        $invoice = $this->newCpe('01', '05');
        $boleta = $this->newCpe('03', '05');
        $today = date('Y-m-d');

        $voided = (new \App\Http\Controllers\Tenant\VoidedController())->validateVoided(new Request([
            'date_of_issue' => $today,
            'documents' => [['document_id' => $invoice->id]],
        ]));
        $this->assertFalse($voided['success']);
        $this->assertStringContainsString('excede los 7 días', $voided['message']);

        $summary = (new \App\Http\Controllers\Tenant\SummaryController())->validateSummary(new Request([
            'date_of_issue' => $today,
            'summary_status_type_id' => '3',
            'documents' => [['document_id' => $boleta->id]],
        ]));
        $this->assertFalse($summary['success']);
        $this->assertStringContainsString('excede los 7 días', $summary['message']);

        // Dentro del plazo: pasan
        $this->setVoidedWindow(false, 7);
        $this->assertTrue((new \App\Http\Controllers\Tenant\SummaryController())->validateSummary(new Request([
            'date_of_issue' => $today,
            'summary_status_type_id' => '3',
            'documents' => [['document_id' => $boleta->id]],
        ]))['success']);
    }
}
