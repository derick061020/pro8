<?php

namespace Tests\Feature\Cash;

use App\Http\Controllers\Tenant\DocumentPaymentController;
use App\Models\Tenant\CashDocumentCredit;
use App\Models\Tenant\PaymentMethodType;
use App\Services\Tenant\CashLedger;
use Illuminate\Http\Request;

/**
 * Un comprobante al contado que se queda sin pagos puede pasar a credito
 * desde el modal de pagos del listado.
 */
class ConvertToCreditTest extends CashTenantTestCase
{
    private function creditMethod(): PaymentMethodType
    {
        $method = PaymentMethodType::where('is_credit', true)->orderBy('id')->first();
        if (!$method) {
            $this->markTestSkipped('No hay métodos de crédito');
        }

        return $method;
    }

    private function cashSale(float $total, array $payments)
    {
        $document = $this->documentWithPayments($total, $payments);
        $document->payment_condition_id = '01';
        $document->save();

        return $document->fresh();
    }

    private function convert($document, $method_id): array
    {
        return (new DocumentPaymentController())->convertToCredit(
            new Request(['payment_method_type_id' => $method_id]),
            $document->id
        );
    }

    public function test_sin_pagos_pasa_a_credito_y_sale_en_creditos_de_caja(): void
    {
        $cash = $this->openCash();
        $method = $this->creditMethod();
        $document = $this->cashSale(118, [$this->pay('01', 118)]);

        foreach ($document->payments as $payment) {
            (new DocumentPaymentController())->destroy($payment->id);
        }

        $result = $this->convert($document, $method->id);
        $this->assertTrue($result['success'], $result['message']);

        $document = $document->fresh();
        $this->assertSame('02', $document->payment_condition_id);
        $this->assertSame((string) $method->id, (string) $document->payment_method_type_id);
        $this->assertCount(1, $document->fee);
        $this->assertEquals(118, $document->fee->first()->amount);
        $this->assertSame(
            now()->addDays((int) $method->number_days)->format('Y-m-d'),
            $document->fee->first()->date->format('Y-m-d')
        );

        $this->assertTrue(CashDocumentCredit::where([
            'cash_id' => $cash->id, 'document_id' => $document->id, 'status' => 'PENDING',
        ])->exists());

        $credits = app(CashLedger::class)->creditDocuments($cash->fresh());
        $this->assertTrue($credits->contains(fn ($row) => $row['record_type'] === 'document' && $row['record_id'] == $document->id));
    }

    public function test_con_pagos_no_pasa_a_credito(): void
    {
        $this->openCash();
        $document = $this->cashSale(118, [$this->pay('01', 50)]);

        $result = $this->convert($document, $this->creditMethod()->id);

        $this->assertFalse($result['success']);
        $this->assertSame('01', $document->fresh()->payment_condition_id);
    }

    public function test_rechaza_metodo_que_no_es_de_credito(): void
    {
        $this->openCash();
        $document = $this->cashSale(118, [$this->pay('01', 118)]);
        foreach ($document->payments as $payment) {
            (new DocumentPaymentController())->destroy($payment->id);
        }

        $result = $this->convert($document, '01');

        $this->assertFalse($result['success']);
        $this->assertSame('01', $document->fresh()->payment_condition_id);
    }

    public function test_preview_del_ultimo_pago_muestra_lo_que_cambia(): void
    {
        $cash = $this->openCash();
        $method = $this->creditMethod();
        $document = $this->cashSale(118, [$this->pay('01', 18), $this->pay('01', 100)]);
        [$first, $last] = $document->payments->sortBy('id')->values()->all();

        $preview = (new DocumentPaymentController())->deletePreview($first->id);
        $this->assertNull($preview['blocked']);
        $this->assertFalse($preview['leaves_empty']);
        $this->assertNull($preview['credit']);

        (new DocumentPaymentController())->destroy($first->id);

        $preview = (new DocumentPaymentController())->deletePreview($last->id);
        $this->assertTrue($preview['leaves_empty']);
        $this->assertEquals(100, $preview['payment']['amount']);
        $this->assertSame($cash->id, $preview['payment']['cash']['id']);
        $this->assertEquals(118, $preview['credit']['balance']);
        $this->assertSame($cash->id, $preview['credit']['target_cash']['id']);

        $row = collect($preview['credit']['methods'])->firstWhere('id', $method->id);
        $this->assertNotNull($row);
        $this->assertSame(
            now()->addDays((int) $method->number_days)->format('Y-m-d'),
            $row['date_of_due']
        );

        // El preview no cambia nada.
        $this->assertSame('01', $document->fresh()->payment_condition_id);
        $this->assertTrue(\App\Models\Tenant\DocumentPayment::whereKey($last->id)->exists());
    }

    public function test_preview_no_ofrece_credito_si_ya_es_credito(): void
    {
        $this->openCash();
        $document = $this->documentWithPayments(118, [$this->pay('01', 118)]);
        $document->payment_condition_id = '02';
        $document->save();

        $preview = (new DocumentPaymentController())->deletePreview($document->payments->first()->id);

        $this->assertTrue($preview['leaves_empty']);
        $this->assertNull($preview['credit']);
    }

    public function test_preview_bloquea_pago_de_caja_cerrada(): void
    {
        $cash = $this->openCash();
        $document = $this->cashSale(118, [$this->pay('01', 118)]);
        $cash->state = false;
        $cash->date_closed = now()->format('Y-m-d');
        $cash->time_closed = now()->format('H:i:s');
        $cash->save();

        $preview = (new DocumentPaymentController())->deletePreview($document->payments->first()->id);

        $this->assertNotNull($preview['blocked']);
        $this->assertNull($preview['credit']);
    }
}
