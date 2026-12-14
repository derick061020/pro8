<?php

namespace Tests\Feature\Api\Legacy\Billing;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentPayment;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Modules\MobileApp\Models\ReceivedPayment;

/**
 * Bandeja de pagos recibidos Yape/Plin (carpeta 22, segunda mitad):
 * registrar (idempotente), listar, reclamar contra un comprobante, actualizar y
 * descartar. El aviso por Centrifugo queda atrapado por Http::fake().
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Billing/ReceivedPaymentsApiTest.php
 */
class ReceivedPaymentsApiTest extends LegacyBillingTestCase
{
    private function push(array $overrides = [])
    {
        return $this->api('POST', 'received-payments', array_merge([
            'provider' => 'YAPE',
            'amount' => 25,
            'sender_name' => 'TEST PAGADOR ' . Str::upper(Str::random(4)),
            'raw_text' => 'Yape! TEST PAGADOR te envió un pago por S/ 25',
            'package_name' => 'com.bcp.innovacxion.yapeapp',
            'posted_at' => now()->format('Y-m-d H:i:s'),
            'device_id' => 'TEST-DEVICE-' . Str::random(4),
            'dedup_hash' => 'test-' . Str::random(20),
        ], $overrides), $this->user);
    }

    private function creditInvoice(float $total): Document
    {
        return $this->emitDocument($this->documentPayload($this->newItem(10), 1, $total, '01', null, null, [
            'codigo_condicion_de_pago' => '02',
            'cuotas' => [['fecha' => date('Y-m-d', strtotime('+30 days')), 'codigo_tipo_moneda' => 'PEN', 'monto' => $total, 'codigo_metodo_de_pago' => '09']],
        ]));
    }

    public function test_registrar_es_idempotente_por_dedup_hash_y_se_lista()
    {
        $first = $this->push(['dedup_hash' => 'test-hash-unico', 'device_id' => 'TEST-OIDO-1'])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('duplicated', false)
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.amount', 25);
        $id = $first->json('data.id');

        // Aviso a la web por Centrifugo (fake): solo en el registro nuevo
        Http::assertSentCount(1);

        $this->push(['dedup_hash' => 'test-hash-unico'])
            ->assertOk()->assertJsonPath('duplicated', true)->assertJsonPath('data.id', $id);
        $this->assertSame(1, ReceivedPayment::where('dedup_hash', 'test-hash-unico')->count());
        Http::assertSentCount(1);

        $listed = $this->api('GET', 'received-payments/records-scroll?status=pending&device_id=TEST-OIDO-1')
            ->assertOk()->assertJsonPath('success', true)->assertJsonStructure(['data', 'pagination' => ['next_cursor', 'has_more']]);
        $this->assertSame([$id], collect($listed->json('data'))->pluck('id')->all());

        $this->api('GET', 'received-payments/records-scroll?status=matched&device_id=TEST-OIDO-1')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_validaciones_del_registro()
    {
        $this->api('POST', 'received-payments', [], $this->user)->assertStatus(422);
        $this->push(['amount' => 0])->assertStatus(422);
    }

    public function test_reclamar_paga_el_comprobante_y_no_se_reclama_dos_veces()
    {
        $this->openCash(0);
        $document = $this->creditInvoice(25);
        $id = $this->push()->assertOk()->json('data.id');

        $claim = $this->api('POST', "received-payments/{$id}/claim", [
            'document_id' => $document->id,
            'payment_method_type_id' => '13',
            'payment_destination_id' => $this->wallet->id,
        ], $this->user)->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'matched')
            ->assertJsonPath('data.matched_document_id', $document->id)
            ->assertJsonPath('data.claimed_by_user_id', $this->user->id);

        $payment = DocumentPayment::findOrFail($claim->json('data.matched_document_payment_id'));
        $this->assertSame($document->id, (int) $payment->document_id);
        $this->assertEquals(25, (float) $payment->payment);
        $global = $this->globalPaymentOf($payment);
        $this->assertSame(BankAccount::class, $global->destination_type);
        $this->assertSame($this->wallet->id, (int) $global->destination_id);
        $this->api('GET', "document-payments/document/{$document->id}")->assertOk()->assertJsonPath('total_difference', 0);

        // Segundo reclamo: 409 y sin otro pago
        $this->api('POST', "received-payments/{$id}/claim", [
            'document_id' => $document->id,
            'payment_method_type_id' => '13',
            'payment_destination_id' => $this->wallet->id,
        ], $this->user)->assertStatus(409)->assertJsonPath('success', false);
        $this->assertSame(1, DocumentPayment::where('document_id', $document->id)->count());

        // Uno reclamado no se descarta
        $this->api('POST', "received-payments/{$id}/discard", [], $this->user)->assertStatus(409);
        $this->assertSame('matched', ReceivedPayment::find($id)->status);
    }

    public function test_reclamo_que_supera_el_saldo_no_deja_el_pago_reclamado()
    {
        $this->openCash(0);
        $document = $this->creditInvoice(10);
        $id = $this->push(['amount' => 25])->assertOk()->json('data.id');

        $this->api('POST', "received-payments/{$id}/claim", [
            'document_id' => $document->id,
            'payment_method_type_id' => '13',
            'payment_destination_id' => $this->wallet->id,
        ], $this->user)->assertStatus(422);

        $this->assertSame('pending', ReceivedPayment::find($id)->status);
        $this->assertSame(0, DocumentPayment::where('document_id', $document->id)->count());
    }

    public function test_actualizar_mueve_el_pago_a_otro_comprobante_sin_duplicar()
    {
        $this->openCash(0);
        $first = $this->creditInvoice(25);
        $second = $this->creditInvoice(25);
        $id = $this->push()->assertOk()->json('data.id');

        // Solo un pago reclamado se actualiza
        $this->api('PUT', "received-payments/{$id}", [
            'document_id' => $second->id, 'payment_method_type_id' => '13', 'payment_destination_id' => $this->wallet->id,
        ], $this->user)->assertStatus(422);

        $old_payment_id = $this->api('POST', "received-payments/{$id}/claim", [
            'document_id' => $first->id, 'payment_method_type_id' => '13', 'payment_destination_id' => $this->wallet->id,
        ], $this->user)->assertOk()->json('data.matched_document_payment_id');

        $updated = $this->api('PUT', "received-payments/{$id}", [
            'document_id' => $second->id, 'payment_method_type_id' => '13', 'payment_destination_id' => $this->wallet->id,
        ], $this->user)->assertOk()
            ->assertJsonPath('data.matched_document_id', $second->id)
            ->assertJsonPath('data.status', 'matched');

        $this->assertNull(DocumentPayment::find($old_payment_id), 'El pago anterior se elimina');
        $this->assertCount(0, $this->globalPaymentsOf(DocumentPayment::class, (int) $old_payment_id));
        $this->assertSame(0, DocumentPayment::where('document_id', $first->id)->count());
        $this->assertSame(1, DocumentPayment::where('document_id', $second->id)->count());
        $this->assertNotEquals($old_payment_id, $updated->json('data.matched_document_payment_id'));
        $this->assertEquals(25, $this->accountIncome($this->wallet), 'La billetera recibe una sola vez');
    }

    public function test_descartar_un_pendiente()
    {
        $id = $this->push()->assertOk()->json('data.id');

        $this->api('POST', "received-payments/{$id}/discard", [], $this->user)
            ->assertOk()->assertJsonPath('data.status', 'discarded');

        $this->assertSame('discarded', ReceivedPayment::find($id)->status);
        // firstOrFail: el Handler de la API lo devuelve como error (500), no 404
        $this->assertGreaterThanOrEqual(400, $this->api('POST', 'received-payments/999999999/discard', [], $this->user)->status());
    }
}
