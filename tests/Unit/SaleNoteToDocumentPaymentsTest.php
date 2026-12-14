<?php

namespace Tests\Unit;

use App\Http\Controllers\Tenant\DocumentController;
use App\Models\Tenant\SaleNote;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * NV -> CPE: lo cobrado en la nota no vuelve a entrar a caja (B1) y la
 * propina cobrada se queda en la nota (B2/B3).
 */
class SaleNoteToDocumentPaymentsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['database.connections.tenant' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '']]);
        DB::purge('tenant');
        $s = Schema::connection('tenant');
        $s->create('sale_note_payments', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('sale_note_id');
            $t->decimal('payment', 12, 2);
        });
        $s->create('tips', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('origin_id');
            $t->string('origin_type');
            $t->decimal('total', 12, 2);
            $t->boolean('collected')->nullable();
        });
        $s->create('payment_method_types', function ($t) {
            $t->string('id')->primary();
            $t->string('description');
            $t->boolean('goes_to_cash_drawer')->default(false);
        });
        DB::connection('tenant')->table('payment_method_types')->insert(['id' => '01', 'description' => 'Efectivo', 'goes_to_cash_drawer' => true]);
    }

    protected function tearDown(): void
    {
        foreach (['sale_note_payments', 'tips', 'payment_method_types'] as $t) {
            Schema::connection('tenant')->dropIfExists($t);
        }
        parent::tearDown();
    }

    private function note(int $id, array $payments, ?float $tip = null, ?bool $collected = null): void
    {
        foreach ($payments as $p) {
            DB::connection('tenant')->table('sale_note_payments')->insert(['sale_note_id' => $id, 'payment' => $p]);
        }
        if ($tip !== null) {
            DB::connection('tenant')->table('tips')->insert(['origin_id' => $id, 'origin_type' => SaleNote::class, 'total' => $tip, 'collected' => $collected]);
        }
    }

    private function transfer(array $data): array
    {
        $controller = (new \ReflectionClass(DocumentController::class))->newInstanceWithoutConstructor();
        $m = new \ReflectionMethod($controller, 'transferSaleNotePayments');
        $m->setAccessible(true);
        return $m->invoke($controller, $data);
    }

    private function row(float $amount, $destination = 'cash', string $method = '01'): array
    {
        return ['payment_method_type_id' => $method, 'payment' => $amount, 'payment_destination_id' => $destination, 'reference' => null, 'date_of_payment' => '2026-09-24'];
    }

    public function test_sin_propina_todo_se_transfiere_marcado(): void
    {
        $this->note(1, [100]);
        $r = $this->transfer(['sale_note_id' => 1, 'payments' => [$this->row(100)]]);
        $this->assertCount(1, $r);
        $this->assertSame(100.0, (float) $r[0]['payment']);
        // Conserva el destino (finanzas) y va marcado (el libro no lo repite).
        $this->assertSame('cash', $r[0]['payment_destination_id']);
        $this->assertTrue($r[0]['from_sale_note']);
    }

    public function test_la_propina_cobrada_se_queda_en_la_nota(): void
    {
        $this->note(1, [110], 10, true);
        $r = $this->transfer(['sale_note_id' => 1, 'payments' => [$this->row(110)]]);
        $this->assertSame(100.0, array_sum(array_column($r, 'payment')));
    }

    public function test_propina_con_pago_dividido_se_descuenta_de_lo_transferido(): void
    {
        $this->note(1, [60, 50], 10, true);
        $r = $this->transfer(['sale_note_id' => 1, 'payments' => [$this->row(60, 'cash'), $this->row(50, 3, '14')]]);
        $this->assertSame(100.0, array_sum(array_column($r, 'payment')));
        $this->assertTrue(collect($r)->every(fn ($row) => !empty($row['from_sale_note'])));
    }

    public function test_propina_anotada_no_se_descuenta(): void
    {
        $this->note(1, [100], 10, false);
        $r = $this->transfer(['sale_note_id' => 1, 'payments' => [$this->row(100)]]);
        $this->assertSame(100.0, array_sum(array_column($r, 'payment')));
    }

    public function test_dinero_nuevo_conserva_su_destino(): void
    {
        $this->note(1, [50]);
        $r = $this->transfer(['sale_note_id' => 1, 'payments' => [$this->row(100)]]);
        $this->assertSame([50.0, 50.0], array_map('floatval', array_column($r, 'payment')));
        $this->assertTrue($r[0]['from_sale_note']);
        $this->assertArrayNotHasKey('from_sale_note', $r[1]);
    }

    public function test_varias_notas_con_propina(): void
    {
        $this->note(1, [110], 10, true);
        $this->note(2, [55], 5, true);
        $r = $this->transfer(['sale_notes_relateds' => [['id' => 1], ['id' => 2]], 'payments' => [$this->row(165)]]);
        $this->assertSame(150.0, array_sum(array_column($r, 'payment')));
    }

    public function test_el_libro_no_repite_un_pago_transferido_de_nota(): void
    {
        $payment = new \App\Models\Tenant\DocumentPayment(['payment' => 100, 'from_sale_note' => true]);
        $global = new \Modules\Finance\Models\GlobalPayment(['destination_type' => \App\Models\Tenant\Cash::class, 'destination_id' => 1]);
        $global->setRelation('payment', $payment);
        $this->assertNull((new \App\Services\Tenant\CashLedger())->record($global));
    }
}
