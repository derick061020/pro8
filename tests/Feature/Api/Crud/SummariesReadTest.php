<?php

namespace Tests\Feature\Api\Crud;

use App\Http\Controllers\Tenant\SummaryController as WebSummaryController;
use App\Http\Controllers\Tenant\VoidedController as WebVoidedController;
use App\Models\Tenant\Document;
use App\Models\Tenant\Summary;
use App\Models\Tenant\SummaryDocument;
use App\Models\Tenant\Voided;
use App\Models\Tenant\VoidedDocument;
use Illuminate\Support\Str;

/**
 * Resúmenes diarios y comunicaciones de baja: solo lectura por la API
 * (GET /api/summaries, /api/voided y su detalle; no hay PUT ni DELETE) y la
 * guarda del web al eliminar: un resumen solo se elimina en estado 03
 * (enviado, esperando ticket) y una baja no se elimina aceptada (05).
 *
 * Los registros se crean directo en la base dentro de la transacción del test.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=1024M vendor/bin/phpunit tests/Feature/Api/Crud/SummariesReadTest.php
 */
class SummariesReadTest extends CrudApiTestCase
{
    private function newDocument(string $state, string $type = '03'): Document
    {
        $document = new Document();
        $document->forceFill(array_merge($this->headerFields(20), $this->customer(), [
            'state_type_id' => $state,
            'ubl_version' => '2.1',
            'group_id' => $type === '01' ? '01' : '02',
            'document_type_id' => $type,
            'series' => $type === '01' ? 'F999' : 'B999',
            'number' => random_int(100000, 999999),
        ]))->save();

        return $document->fresh();
    }

    private function batchFields(string $state, string $prefix): array
    {
        $identifier = $prefix . '-' . date('Ymd') . '-' . random_int(10000, 99999);

        return [
            'user_id' => $this->admin->id,
            'external_id' => Str::uuid()->toString(),
            'soap_type_id' => '01',
            'state_type_id' => $state,
            'ubl_version' => '2.0',
            'date_of_issue' => date('Y-m-d'),
            'date_of_reference' => date('Y-m-d', strtotime('-1 day')),
            'identifier' => $identifier,
            'filename' => '20000000001-' . $identifier,
            'ticket' => (string) random_int(1000000000, 9999999999),
        ];
    }

    private function newSummary(string $state, array $documents, string $status_type = '1'): Summary
    {
        $summary = new Summary();
        $summary->forceFill(array_merge($this->batchFields($state, 'RC'), ['summary_status_type_id' => $status_type]))->save();

        foreach ($documents as $document) {
            SummaryDocument::create(['summary_id' => $summary->id, 'document_id' => $document->id]);
        }

        return $summary->fresh();
    }

    private function newVoided(string $state, array $documents): Voided
    {
        $voided = new Voided();
        $voided->forceFill($this->batchFields($state, 'RA'))->save();

        foreach ($documents as $document) {
            VoidedDocument::create(['voided_id' => $voided->id, 'document_id' => $document->id, 'description' => 'TEST ERROR EN RUC']);
        }

        return $voided->fresh();
    }

    public function test_resumenes_listado_filtros_y_detalle()
    {
        $boleta = $this->newDocument('03');
        $sent = $this->newSummary('03', [$boleta]);
        $accepted = $this->newSummary('05', [$this->newDocument('05')]);
        $cancel = $this->newSummary('05', [$this->newDocument('11')], '3');

        $ids = collect($this->api('GET', 'summaries?limit=100&date_start=' . date('Y-m-d'))->assertOk()
            ->assertJsonStructure(['data', 'pagination' => ['next_cursor', 'has_more']])->json('data'))->pluck('id');
        $this->assertContains($sent->id, $ids);
        $this->assertContains($accepted->id, $ids);

        $this->api('GET', 'summaries?state_type_id=03&search=' . $sent->identifier)->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $sent->id)
            ->assertJsonPath('data.0.pending_ticket', true)
            ->assertJsonPath('data.0.documents_count', 1)
            ->assertJsonPath('data.0.summary_status_type_id', '1')
            ->assertJsonPath('data.0.links.cdr', null);
        $this->api('GET', 'summaries?state_type_id=05&search=' . $sent->identifier)->assertOk()->assertJsonCount(0, 'data');
        $this->api('GET', 'summaries?summary_status_type_id=3&search=' . $cancel->identifier)->assertOk()
            ->assertJsonPath('data.0.summary_status_type_description', 'Anulado');
        $this->api('GET', 'summaries?date_end=' . date('Y-m-d', strtotime('-1 day')) . '&search=' . $sent->identifier)->assertOk()->assertJsonCount(0, 'data');
        $this->api('GET', 'summaries?date_of_reference=' . date('Y-m-d', strtotime('-1 day')) . '&search=' . $sent->identifier)->assertOk()->assertJsonCount(1, 'data');
        $this->api('GET', 'summaries?summary_status_type_id=9')->assertStatus(422);
        $this->api('GET', 'summaries?date_start=no-es-fecha')->assertStatus(422);

        // Cursor
        $page = $this->api('GET', 'summaries?limit=1')->assertOk()->assertJsonCount(1, 'data');
        $this->assertTrue($page->json('pagination.has_more'));

        // Detalle con sus comprobantes; cualquier usuario de la empresa lo ve (como el web)
        $this->api('GET', "summaries/{$sent->id}", [], $this->user)->assertOk()
            ->assertJsonPath('data.identifier', $sent->identifier)
            ->assertJsonPath('data.state_type_id', '03')
            ->assertJsonPath('data.state_type_description', 'Enviado')
            ->assertJsonPath('data.response', null)
            ->assertJsonPath('data.documents.0.id', $boleta->id)
            ->assertJsonPath('data.documents.0.number_full', $boleta->series . '-' . $boleta->number)
            ->assertJsonPath('data.documents.0.state_type_id', '03')
            ->assertJsonPath('data.documents.0.total', 20)
            ->assertJsonStructure(['data' => ['links' => ['xml', 'cdr'], 'documents' => [['customer_name', 'document_type_id']]]]);
        $this->api('GET', "summaries/{$accepted->id}")->assertOk()->assertJsonPath('data.pending_ticket', false);
        $this->api('GET', 'summaries/999999999')->assertStatus(404);
    }

    public function test_bajas_listado_y_detalle()
    {
        $factura = $this->newDocument('13', '01');
        $voided = $this->newVoided('03', [$factura]);
        $voided->forceFill(['soap_shipping_response' => ['code' => '0', 'description' => 'La Comunicacion de baja ha sido aceptada', 'notes' => []]])->save();

        $this->api('GET', 'voided?search=' . $voided->identifier, [], $this->user)->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $voided->id)
            ->assertJsonPath('data.0.documents_count', 1)
            ->assertJsonPath('data.0.pending_ticket', true);
        $this->api('GET', 'voided?state_type_id=05&search=' . $voided->identifier)->assertOk()->assertJsonCount(0, 'data');
        $this->api('GET', 'voided?date_start=no-es-fecha')->assertStatus(422);

        $this->api('GET', "voided/{$voided->id}")->assertOk()
            ->assertJsonPath('data.identifier', $voided->identifier)
            ->assertJsonPath('data.response.code', '0')
            ->assertJsonPath('data.documents.0.id', $factura->id)
            ->assertJsonPath('data.documents.0.description', 'TEST ERROR EN RUC')
            ->assertJsonPath('data.documents.0.state_type_id', '13');
        $this->api('GET', 'voided/999999999')->assertStatus(404);
    }

    public function test_la_api_no_edita_ni_elimina_resumenes_ni_bajas()
    {
        $summary = $this->newSummary('03', [$this->newDocument('03')]);
        $voided = $this->newVoided('03', [$this->newDocument('13', '01')]);

        foreach (['PUT', 'PATCH', 'DELETE'] as $method) {
            $this->assertContains($this->api($method, "summaries/{$summary->id}")->status(), [404, 405], "{$method} summaries/{id}");
            $this->assertContains($this->api($method, "voided/{$voided->id}")->status(), [404, 405], "{$method} voided/{id}");
        }

        $this->assertNotNull(Summary::find($summary->id));
        $this->assertNotNull(Voided::find($voided->id));
    }

    public function test_web_eliminar_resumen_solo_en_estado_enviado()
    {
        $web = app(WebSummaryController::class);

        // Aceptado: no borra y los comprobantes quedan igual
        $accepted_doc = $this->newDocument('05');
        $accepted = $this->newSummary('05', [$accepted_doc]);
        $result = $web->destroy($accepted->id);
        $this->assertFalse($result['success']);
        $this->assertNotNull(Summary::find($accepted->id));
        $this->assertSame('05', $accepted_doc->fresh()->state_type_id);

        // Rechazado: tampoco
        $rejected_doc = $this->newDocument('03');
        $rejected = $this->newSummary('09', [$rejected_doc]);
        $this->assertFalse($web->destroy($rejected->id)['success']);
        $this->assertNotNull(Summary::find($rejected->id));
        $this->assertSame('03', $rejected_doc->fresh()->state_type_id);

        // Enviado (03): borra y revierte como antes (adicionar → 01 registrado)
        $sent_doc = $this->newDocument('03');
        $sent = $this->newSummary('03', [$sent_doc]);
        $this->assertTrue($web->destroy($sent->id)['success']);
        $this->assertNull(Summary::find($sent->id));
        $this->assertSame('01', $sent_doc->fresh()->state_type_id);

        // Resumen de anulación enviado: el comprobante vuelve a aceptado
        $cancel_doc = $this->newDocument('13');
        $cancel = $this->newSummary('03', [$cancel_doc], '3');
        $this->assertTrue($web->destroy($cancel->id)['success']);
        $this->assertSame('05', $cancel_doc->fresh()->state_type_id);

        // Inexistente: sin error 500
        $this->assertFalse($web->destroy(999999999)['success']);
    }

    public function test_web_eliminar_baja_aceptada_no_borra()
    {
        $web = app(WebVoidedController::class);

        $accepted_doc = $this->newDocument('11', '01');
        $accepted = $this->newVoided('05', [$accepted_doc]);
        $this->assertFalse($web->destroy($accepted->id)['success']);
        $this->assertNotNull(Voided::find($accepted->id));
        $this->assertSame('11', $accepted_doc->fresh()->state_type_id);

        $sent_doc = $this->newDocument('13', '01');
        $sent = $this->newVoided('03', [$sent_doc]);
        $this->assertTrue($web->destroy($sent->id)['success']);
        $this->assertNull(Voided::find($sent->id));
        $this->assertSame('05', $sent_doc->fresh()->state_type_id);

        $this->assertFalse($web->destroy(999999999)['success']);
    }
}
