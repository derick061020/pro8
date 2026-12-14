<?php

namespace Tests\Feature\Api\Legacy\Billing;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Cash;
use App\Models\Tenant\CashDocumentCredit;
use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentPayment;
use Illuminate\Support\Facades\DB;

/**
 * Pagos de comprobantes por la API anterior (carpeta 22, primera mitad):
 * document-payments/tables, saldo, listado, registrar y eliminar.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Billing/DocumentPaymentsApiTest.php
 */
class DocumentPaymentsApiTest extends LegacyBillingTestCase
{
    private function creditInvoice(float $total): Document
    {
        return $this->emitDocument($this->documentPayload($this->newItem(10), 1, $total, '01', null, null, [
            'codigo_condicion_de_pago' => '02',
            'cuotas' => [['fecha' => date('Y-m-d', strtotime('+30 days')), 'codigo_tipo_moneda' => 'PEN', 'monto' => $total, 'codigo_metodo_de_pago' => '09']],
        ]));
    }

    private function payload(Document $document, float $amount, string $method = '01', $destination = 'cash'): array
    {
        return [
            'document_id' => $document->id,
            'date_of_payment' => date('Y-m-d'),
            'payment_method_type_id' => $method,
            'payment_destination_id' => $destination,
            'payment' => $amount,
            'reference' => 'TEST API',
        ];
    }

    public function test_tablas_para_registrar_pagos()
    {
        $this->openCash(0);

        $tables = $this->api('GET', 'document-payments/tables', [], $this->user)
            ->assertOk()
            ->assertJsonStructure(['payment_method_types', 'payment_destinations', 'permissions']);

        $this->assertContains('01', collect($tables->json('payment_method_types'))->pluck('id')->all());
        $this->assertContains('cash', collect($tables->json('payment_destinations'))->pluck('id')->all(), 'Con caja abierta la caja es un destino');
    }

    public function test_pagar_despues_en_efectivo_y_yape_hasta_saldar_y_eliminar_revierte()
    {
        $cash = $this->openCash(0);
        $document = $this->creditInvoice(100);

        $this->api('GET', "document-payments/document/{$document->id}", [], $this->user)
            ->assertOk()
            ->assertJsonPath('total', 100)
            ->assertJsonPath('total_paid', 0)
            ->assertJsonPath('total_difference', 100)
            ->assertJsonPath('payment_condition_id', '02')
            ->assertJsonPath('is_voided', false);

        // Abono en efectivo a la caja
        $first = $this->api('POST', 'document-payments', $this->payload($document, 40), $this->user)
            ->assertOk()->assertJsonPath('success', true)->assertJsonPath('message', 'Pago registrado con éxito');
        $cash_payment = DocumentPayment::findOrFail($first->json('id'));
        $global = $this->globalPaymentOf($cash_payment);
        $this->assertSame(Cash::class, $global->destination_type);
        $this->assertSame($cash->id, (int) $global->destination_id);
        $this->assertEquals(40, $this->balance($cash)['expected_cash']);

        $this->api('GET', "document-payments/document/{$document->id}")->assertOk()
            ->assertJsonPath('total_paid', 40)->assertJsonPath('total_difference', 60);

        // Sobrepago: 422 y no se guarda
        $before = DB::connection('tenant')->table('document_payments')->count();
        $over = $this->api('POST', 'document-payments', $this->payload($document, 61), $this->user)
            ->assertStatus(422)->assertJsonPath('success', false);
        $this->assertStringContainsString('supera el saldo', (string) $over->json('message'));
        $this->assertSame($before, DB::connection('tenant')->table('document_payments')->count());

        // Resto por Yape a su billetera
        $second = $this->api('POST', 'document-payments', $this->payload($document, 60, '13', $this->wallet->id), $this->user)
            ->assertOk()->assertJsonPath('success', true);
        $yape = DocumentPayment::findOrFail($second->json('id'));
        $this->assertSame(BankAccount::class, $this->globalPaymentOf($yape)->destination_type);
        $this->assertEquals(60, $this->accountIncome($this->wallet));
        $this->assertEquals(40, $this->balance($cash)['expected_cash'], 'El Yape no entra al cajón');

        $this->api('GET', "document-payments/document/{$document->id}")->assertOk()->assertJsonPath('total_difference', 0);

        // Saldado: el crédito pendiente de la caja queda procesado
        $credit = CashDocumentCredit::where('document_id', $document->id)->first();
        if ($credit) {
            $this->assertSame('PROCESSED', $credit->fresh()->status);
        }

        $records = collect($this->api('GET', "document-payments/records/{$document->id}")->assertOk()->json('data'));
        $this->assertEqualsCanonicalizing([$cash_payment->id, $yape->id], $records->pluck('id')->all());

        // Eliminar el efectivo devuelve el saldo y saca el dinero de la caja
        $this->api('DELETE', "document-payments/{$cash_payment->id}", [], $this->user)
            ->assertOk()->assertJsonPath('success', true);
        $this->assertNull(DocumentPayment::find($cash_payment->id));
        $this->assertNull($this->globalPaymentOf($cash_payment));
        $this->assertEquals(0, $this->balance($cash)['expected_cash']);
        $this->api('GET', "document-payments/document/{$document->id}")->assertOk()->assertJsonPath('total_difference', 40);
    }

    public function test_editar_un_pago_por_id()
    {
        $cash = $this->openCash(0);
        $document = $this->creditInvoice(50);

        $id = $this->api('POST', 'document-payments', $this->payload($document, 20), $this->user)->assertOk()->json('id');

        $this->api('POST', 'document-payments', ['id' => $id] + $this->payload($document, 30), $this->user)
            ->assertOk()->assertJsonPath('message', 'Pago editado con éxito')->assertJsonPath('id', $id);

        $this->assertEquals(30, (float) DocumentPayment::findOrFail($id)->payment);
        $this->assertCount(1, $this->globalPaymentsOf(DocumentPayment::class, $id), 'Editar no duplica el global_payment');
        $this->assertEquals(30, $this->balance($cash)['expected_cash']);
    }

    public function test_efectivo_sin_caja_abierta_se_rechaza()
    {
        $document = $this->creditInvoice(50);
        $before = $this->counts(['document_payments', 'global_payments']);

        $response = $this->api('POST', 'document-payments', $this->payload($document, 20), $this->user);

        $this->assertContains($response->status(), [422, 500], $response->getContent());
        $this->assertStringContainsStringIgnoringCase('caja', (string) $response->json('message'));
        $this->assertSame($before, $this->counts(['document_payments', 'global_payments']));
    }

    public function test_validaciones()
    {
        $this->api('POST', 'document-payments', [], $this->user)->assertStatus(422);

        $invalid = $this->api('POST', 'document-payments', [
            'document_id' => 999999999,
            'date_of_payment' => date('Y-m-d'),
            'payment_method_type_id' => '01',
            'payment_destination_id' => 'cash',
            'payment' => 0,
        ], $this->user)->assertStatus(422);
        $this->assertStringContainsString('payment', $invalid->getContent());
    }

    public function test_no_se_elimina_un_pago_de_una_caja_cerrada()
    {
        $cash = $this->openCash(0);
        $document = $this->creditInvoice(50);
        $id = $this->api('POST', 'document-payments', $this->payload($document, 50), $this->user)->assertOk()->json('id');

        $this->api('GET', "cash/close/{$cash->id}?counted_amount=50", [], $this->user)->assertOk()->assertJsonPath('success', true);

        $response = $this->api('DELETE', "document-payments/{$id}", [], $this->user);
        $this->assertGreaterThanOrEqual(400, $response->status());
        $this->assertNotNull(DocumentPayment::find($id), 'El pago de una caja cerrada sigue');
    }

    public function test_consultar_pagos_de_comprobante_inexistente_devuelve_404()
    {
        $document = $this->creditInvoice(50);

        $this->api('GET', "document-payments/records/{$document->id}", [], $this->user)
            ->assertOk()
            ->assertExactJson(['data' => []]);

        $this->api('GET', 'document-payments/records/999999999', [], $this->user)
            ->assertStatus(404)
            ->assertJsonPath('success', false);

        $this->api('GET', 'document-payments/document/999999999', [], $this->user)
            ->assertStatus(404)
            ->assertJsonPath('success', false);
    }
}
