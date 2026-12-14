<?php

namespace Tests\Feature\Api\Legacy\Billing;

use App\Models\Tenant\Cash;
use App\Models\Tenant\CashDocument;
use App\Models\Tenant\CashDocumentPayment;
use Modules\Pos\Models\CashTransaction;
use Modules\Finance\Models\GlobalPayment;

/**
 * Caja por la API anterior (carpeta 21): apertura, consultas, cierre con
 * arqueo, eliminación, vínculo de comprobantes, caja de restaurante, correo y
 * reportes PDF.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Billing/CashApiTest.php
 */
class CashApiTest extends LegacyBillingTestCase
{
    private function assertPdf($response): void
    {
        $this->forgetTempFile($response);
        $response->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $response->headers->get('Content-Type'));
    }

    public function test_abrir_vender_y_cerrar_con_arqueo()
    {
        // Sin caja
        $this->api('GET', 'cash/opening_cash', [], $this->user)->assertOk()
            ->assertJsonPath('success', false)->assertJsonPath('data.cash_id', null);
        $this->api('GET', 'cash/check-open-cash', [], $this->user)->assertOk()->assertJsonPath('success', false);

        // Apertura con saldo inicial (POST cash/open es el store web)
        $open = $this->api('POST', 'cash/open', ['beginning_balance' => 50, 'reference_number' => 'TEST API', 'user_id' => 0], $this->user)
            ->assertOk()->assertJsonPath('success', true)->assertJsonPath('message', 'Caja aperturada con éxito');
        $cash = Cash::findOrFail($open->json('data.cash_id'));
        $this->assertSame($this->user->id, (int) $cash->user_id);
        $this->assertTrue((bool) $cash->state);
        $this->assertEquals(50, (float) $cash->beginning_balance);
        $opening = CashTransaction::where('cash_id', $cash->id)->firstOrFail();
        $this->assertEquals(50, (float) $opening->payment);
        $this->assertNotNull(GlobalPayment::where('payment_type', CashTransaction::class)->where('payment_id', $opening->id)->first());

        // Doble apertura: devuelve la misma caja sin tocarla
        $this->api('POST', 'cash/open', ['beginning_balance' => 999, 'user_id' => 0], $this->user)
            ->assertOk()->assertJsonPath('success', true)->assertJsonPath('data.cash_id', $cash->id);
        $this->assertEquals(50, (float) $cash->fresh()->beginning_balance);
        $this->assertSame(1, Cash::where('user_id', $this->user->id)->count());

        $this->api('GET', 'cash/opening_cash', [], $this->user)->assertOk()
            ->assertJsonPath('success', true)->assertJsonPath('data.cash_id', $cash->id);
        $this->api('GET', "cash/opening_cash_check/{$cash->id}", [], $this->user)->assertOk()
            ->assertJsonPath('success', true)->assertJsonPath('data.cash_id', $cash->id);
        $this->api('GET', 'cash/check-open-cash', [], $this->user)->assertOk()->assertJsonPath('success', true);
        $this->assertContains($cash->id, collect($this->api('GET', 'cash/available-restaurant')->assertOk()->json('data'))->pluck('id')->all());

        // Venta en efectivo
        $this->quickBoleta(30);
        $this->assertEquals(80, $this->balance($cash)['expected_cash']);

        // Arqueo con diferencia sin explicar: no cierra
        $this->api('GET', "cash/close/{$cash->id}?counted_amount=70", [], $this->user)->assertOk()
            ->assertJsonPath('success', false);
        $this->assertTrue((bool) $cash->fresh()->state);

        $closed = $this->api('GET', "cash/close/{$cash->id}?counted_amount=75&closing_notes=" . urlencode('Faltan 5 de vuelto'), [], $this->user)
            ->assertOk()->assertJsonPath('success', true)
            ->assertJsonPath('data.expected_cash', 80)
            ->assertJsonPath('data.counted_amount', 75)
            ->assertJsonPath('data.difference', -5);
        $this->assertStringContainsString('faltante', $closed->json('message'));

        $cash = $cash->fresh();
        $this->assertFalse((bool) $cash->state);
        $this->assertEquals(80, (float) $cash->final_balance);
        $this->assertEquals(-5, (float) $cash->difference);
        $this->assertSame($this->user->id, (int) $cash->closed_by_user_id);

        // Cierre duplicado
        $this->api('GET', "cash/close/{$cash->id}", [], $this->user)->assertOk()
            ->assertJsonPath('success', false)->assertJsonPath('message', 'La caja ya se encuentra cerrada.');
        $this->api('GET', 'cash/close/999999999', [], $this->user)->assertOk()->assertJsonPath('success', false);

        $this->api('GET', "cash/opening_cash_check/{$cash->id}")->assertOk()->assertJsonPath('success', false);

        // Una caja cerrada con arqueo no se elimina
        $this->api('DELETE', "cash/{$cash->id}", [], $this->user)->assertOk()->assertJsonPath('success', false);
        $this->assertNotNull(Cash::find($cash->id));
    }

    public function test_store_registra_y_edita_la_caja_y_valida()
    {
        $this->api('POST', 'cash', [], $this->user)->assertStatus(422);
        $this->api('POST', 'cash', ['beginning_balance' => -1], $this->user)->assertStatus(422);

        $id = $this->api('POST', 'cash', ['beginning_balance' => 20, 'reference_number' => 'TEST'], $this->user)
            ->assertOk()->assertJsonPath('success', true)->json('data.cash_id');
        $this->assertSame($this->user->id, (int) Cash::find($id)->user_id, 'Sin user_id la caja es del usuario autenticado');

        $this->api('POST', 'cash', ['id' => $id, 'beginning_balance' => 30], $this->user)
            ->assertOk()->assertJsonPath('message', 'Caja actualizada con éxito');
        $this->assertEquals(30, (float) Cash::find($id)->beginning_balance);
        $this->assertSame(1, CashTransaction::where('cash_id', $id)->count(), 'Editar no duplica el saldo inicial');

        $this->api('POST', 'cash', ['id' => 999999999, 'beginning_balance' => 1], $this->user)
            ->assertOk()->assertJsonPath('success', false)->assertJsonPath('message', 'Caja no encontrada');
    }

    public function test_consultas_listan_solo_las_cajas_del_usuario()
    {
        $other = $this->makeUser('seller');
        $mine = $this->openCash(10);
        $theirs = $this->openCash(10, $other);

        $records = $this->api('GET', 'cash/records', [], $this->user)->assertOk();
        $ids = collect($records->json('data'))->pluck('id');
        $this->assertTrue($ids->contains($mine->id));
        $this->assertFalse($ids->contains($theirs->id));

        $scroll = $this->api('GET', 'cash/records-scroll?state=1&limit=5', [], $this->user)->assertOk()
            ->assertJsonStructure(['data', 'pagination' => ['next_cursor', 'has_more']]);
        $this->assertSame([$mine->id], collect($scroll->json('data'))->pluck('id')->all());
        $this->api('GET', 'cash/records-scroll?state=0', [], $this->user)->assertOk()->assertJsonCount(0, 'data');
        $this->api('GET', 'cash/records-scroll?date_start=2000-01-01&date_end=2000-01-02', [], $this->user)->assertOk()->assertJsonCount(0, 'data');

        $this->api('GET', "cash/record/{$mine->id}", [], $this->user)->assertOk()->assertJsonPath('data.id', $mine->id);
    }

    public function test_eliminar_caja_sin_movimientos_y_no_con_cobros()
    {
        $empty = $this->openCash(10);
        $this->api('DELETE', "cash/{$empty->id}", [], $this->user)->assertOk()->assertJsonPath('success', true);
        $this->assertNull(Cash::find($empty->id));
        $this->assertSame(0, CashTransaction::where('cash_id', $empty->id)->count());

        $used = $this->openCash(0);
        $this->quickBoleta(15);
        $this->api('DELETE', "cash/{$used->id}", [], $this->user)->assertOk()->assertJsonPath('success', false);
        $this->assertNotNull(Cash::find($used->id));
    }

    public function test_vincular_comprobante_a_la_caja_no_duplica_pagos()
    {
        $cash = $this->openCash(0);
        $document = $this->quickBoleta(25);
        $payment_id = $document->payments->first()->id;

        $this->api('POST', 'cash/store-cash-document', ['document_id' => $document->id], $this->user)
            ->assertOk()->assertJsonPath('success', true);
        $this->api('POST', 'cash/store-cash-document', ['document_id' => $document->id], $this->user)->assertOk();

        $this->assertSame(1, CashDocument::where('cash_id', $cash->id)->where('document_id', $document->id)->count());
        $this->assertSame(1, CashDocumentPayment::where('document_payment_id', $payment_id)->count());

        $this->api('POST', 'cash/cash_document', ['document_id' => $document->id], $this->user)
            ->assertOk()->assertJsonPath('success', true);
        $this->assertSame(1, CashDocument::where('cash_id', $cash->id)->where('document_id', $document->id)->count());
        $this->assertSame(1, CashDocumentPayment::where('document_payment_id', $payment_id)->count(), 'cash/cash_document no duplica el vínculo del pago');
        $this->assertEquals(25, $this->balance($cash)['expected_cash'], 'El cobro cuenta una sola vez');

        // Una nota de venta también se vincula
        $sale_note = $this->saleNoteWithPayments(12, [$this->pay('01', 12, 'cash')]);
        $this->api('POST', 'cash/store-cash-document', ['sale_note_id' => $sale_note->id], $this->user)->assertOk();
        $this->assertSame(1, CashDocument::where('cash_id', $cash->id)->where('sale_note_id', $sale_note->id)->count());
    }

    public function test_caja_de_restaurante_queda_cerrada_con_los_totales()
    {
        $cash = $this->openCash(0);
        $document = $this->quickBoleta(40);
        $sale_note = $this->saleNoteWithPayments(10, [$this->pay('01', 10, 'cash')]);

        $this->api('POST', 'cash/restaurant', [
            'beginningBalance' => 5,
            'dateOpening' => date('Y-m-d'),
            'timeOpening' => '08:00:00',
            'referenceNumber' => 'TEST REST',
            'internalsId' => [
                ['external_id' => $document->external_id, 'type' => 'BOLETA'],
                ['external_id' => $sale_note->external_id, 'type' => 'NOTA'],
            ],
        ], $this->user)->assertOk()->assertJsonPath('success', true);

        $restaurant = Cash::where('user_id', $this->user->id)->where('reference_number', 'TEST REST')->firstOrFail();
        $this->assertFalse((bool) $restaurant->state);
        $this->assertTrue((bool) $restaurant->apply_restaurant);
        $this->assertEquals(50, (float) $restaurant->income);
        $this->assertEquals(55, (float) $restaurant->final_balance);
        $this->assertSame(2, CashDocument::where('cash_id', $restaurant->id)->count());
        $this->assertTrue((bool) $cash->fresh()->state, 'La caja abierta del usuario no se toca');
    }

    public function test_correo_y_reportes_pdf()
    {
        $cash = $this->openCash(0);
        $this->quickBoleta(30);

        $this->api('POST', 'cash/email', ['cash_id' => $cash->id], $this->user)->assertStatus(422);
        $this->api('POST', 'cash/email', ['cash_id' => $cash->id, 'email' => 'caja@example.test'], $this->user)
            ->assertOk()->assertJsonPath('success', true);

        $this->assertPdf($this->api('GET', "cash/general-report/{$cash->id}/a4", [], $this->user));
        $this->assertPdf($this->api('GET', "cash/general-report/{$cash->id}/ticket", [], $this->user));
        $this->assertPdf($this->api('GET', "cash/product-report/{$cash->id}", [], $this->user));
        $this->assertPdf($this->api('GET', "cash/income-egress-report/{$cash->id}", [], $this->user));
        $this->assertPdf($this->api('GET', "cash/income-summary-report/{$cash->id}", [], $this->user));
    }
}
