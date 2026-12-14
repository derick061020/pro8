<?php

namespace Tests\Feature\Inventory;

use App\CoreFacturalo\Facturalo;
use App\Models\Tenant\Document;
use Illuminate\Validation\ValidationException;

class PrepaymentConsumptionTest extends TenantTestCase
{
    private function prepayment(float $total = 300): Document
    {
        $document = $this->makeBoleta($this->makeItem(10), 1);
        $document->update([
            'state_type_id' => '05',
            'total' => $total,
            'has_prepayment' => true,
            'affectation_type_prepayment' => '10',
            'pending_amount_prepayment' => $total,
            'was_deducted_prepayment' => false,
        ]);

        return $document->fresh();
    }

    private function row(Document $document, float $total): array
    {
        return [
            'number' => $document->series . '-' . $document->number,
            'document_type_id' => '03',
            'amount' => round($total / 1.18, 2),
            'total' => $total,
        ];
    }

    private function consume(array $rows, array $previous = []): void
    {
        $facturalo = (new \ReflectionClass(Facturalo::class))->newInstanceWithoutConstructor();
        $method = new \ReflectionMethod($facturalo, 'updatePrepaymentDocuments');
        $method->setAccessible(true);
        $method->invoke($facturalo, ['prepayments' => $rows], $previous);
    }

    public function test_creating_and_editing_with_the_same_prepayment_consumes_it_once(): void
    {
        $prepayment = $this->prepayment();
        $row = $this->row($prepayment, 300);

        $this->consume([$row]);
        $this->assertSame(0.0, (float) $prepayment->fresh()->pending_amount_prepayment);

        $this->consume([$row], [$row]);
        $this->assertSame(0.0, (float) $prepayment->fresh()->pending_amount_prepayment);
    }

    public function test_editing_can_change_or_remove_the_prepayment_amount(): void
    {
        $prepayment = $this->prepayment();
        $original = $this->row($prepayment, 300);

        $this->consume([$original]);
        $this->consume([$this->row($prepayment, 200)], [$original]);
        $this->assertSame(100.0, (float) $prepayment->fresh()->pending_amount_prepayment);

        $this->consume([], [$this->row($prepayment, 200)]);
        $this->assertSame(300.0, (float) $prepayment->fresh()->pending_amount_prepayment);
    }

    public function test_multiple_prepayments_are_consumed_independently(): void
    {
        $first = $this->prepayment(300);
        $second = $this->prepayment(200);

        $this->consume([$this->row($first, 300), $this->row($second, 200)]);

        $this->assertSame(0.0, (float) $first->fresh()->pending_amount_prepayment);
        $this->assertSame(0.0, (float) $second->fresh()->pending_amount_prepayment);
    }

    public function test_duplicate_or_excessive_prepayment_references_do_not_change_balances(): void
    {
        $prepayment = $this->prepayment();
        $row = $this->row($prepayment, 300);

        try {
            $this->consume([$row, $row]);
            $this->fail('Una referencia repetida debe rechazarse.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('prepayments', $exception->errors());
        }
        $this->assertSame(300.0, (float) $prepayment->fresh()->pending_amount_prepayment);

        try {
            $this->consume([$this->row($prepayment, 301)]);
            $this->fail('No se debe consumir más del saldo disponible.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('prepayments', $exception->errors());
        }
        $this->assertSame(300.0, (float) $prepayment->fresh()->pending_amount_prepayment);
    }

    public function test_voiding_an_edited_document_restores_its_prepayment_once(): void
    {
        $prepayment = $this->prepayment();
        $row = $this->row($prepayment, 300);
        $target = $this->makeBoleta($this->makeItem(10), 1);

        $this->consume([$row]);
        $this->consume([$row], [$row]);
        $target->update(['state_type_id' => '05', 'prepayments' => [$row]]);

        $target->update(['state_type_id' => '11']);
        $this->assertSame(300.0, (float) $prepayment->fresh()->pending_amount_prepayment);

        $target->save();
        $this->assertSame(300.0, (float) $prepayment->fresh()->pending_amount_prepayment);
    }
}
