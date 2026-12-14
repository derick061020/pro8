<?php

namespace Tests\Unit;

use App\Http\Controllers\Tenant\SaleNoteController;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNotePayment;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Mockery;
use Modules\Pos\Models\Tip;
use Tests\TestCase;

/**
 * Flujos de cobro con propina en SaleNoteController::savePayments.
 * Solo se simula la persistencia de los pagos; el calculo de vuelto es el real.
 */
class PosTipsFlowsTest extends TestCase
{
    /** @var array */
    private $created = [];

    protected function setUp(): void
    {
        parent::setUp();
        config(['database.connections.tenant' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '']]);
        DB::purge('tenant');
        Schema::connection('tenant')->create('payment_method_types', function ($t) {
            $t->string('id')->primary();
            $t->string('description');
            $t->boolean('goes_to_cash_drawer')->default(false);
        });
        DB::connection('tenant')->table('payment_method_types')->insert([
            ['id' => '01', 'description' => 'Efectivo', 'goes_to_cash_drawer' => true],
            ['id' => '14', 'description' => 'Yape', 'goes_to_cash_drawer' => false],
        ]);
    }

    protected function tearDown(): void
    {
        Schema::connection('tenant')->dropIfExists('payment_method_types');
        Mockery::close();
        parent::tearDown();
    }

    private function saleNote(float $total, ?float $tip, ?bool $collected): SaleNote
    {
        $relation = new class($this) {
            private $test;
            public function __construct($test) { $this->test = $test; }
            public function create($row) { return $this->test->record($row); }
        };
        $sale = Mockery::mock(SaleNote::class)->makePartial();
        $sale->shouldReceive('payments')->andReturn($relation);
        $sale->total = $total;
        $sale->setRelation('tip', $tip === null ? null : new Tip(['total' => $tip, 'collected' => $collected]));
        return $sale;
    }

    public function record($row)
    {
        $this->created[] = ['method' => $row['payment_method_type_id'], 'payment' => round((float) $row['payment'], 2), 'change' => $row['change'] ?? null];
        return new SaleNotePayment();
    }

    private function controller()
    {
        $c = Mockery::mock(SaleNoteController::class)->makePartial()->shouldAllowMockingProtectedMethods();
        $c->shouldReceive('defaultPaymentDestination')->andReturnUsing(fn ($row) => $row);
        $c->shouldReceive('createGlobalPayment', 'createCashDocumentPayment')->andReturnNull();
        return $c;
    }

    private function row(string $method, float $amount): array
    {
        return ['date_of_payment' => '2026-09-24', 'payment_method_type_id' => $method, 'reference' => null, 'payment' => $amount];
    }

    // --- Alta desde el POS (collect_tip = true) ---

    public function test_pos_efectivo_exacto_con_propina_conserva_la_propina(): void
    {
        $this->controller()->savePayments($this->saleNote(100, 10, true), [$this->row('01', 110)], false, true);
        $this->assertSame([['method' => '01', 'payment' => 110.0, 'change' => null]], $this->created);
    }

    public function test_pos_efectivo_con_vuelto_y_propina(): void
    {
        $this->controller()->savePayments($this->saleNote(100, 10, true), [$this->row('01', 150)], false, true);
        $this->assertSame([['method' => '01', 'payment' => 110.0, 'change' => 40.0]], $this->created);
    }

    public function test_pos_yape_con_propina_se_acepta(): void
    {
        $this->controller()->savePayments($this->saleNote(100, 10, true), [$this->row('14', 110)], false, true);
        $this->assertSame(110.0, $this->created[0]['payment']);
    }

    public function test_pos_dividido_yape_mas_efectivo_con_vuelto(): void
    {
        $this->controller()->savePayments($this->saleNote(100, 10, true), [$this->row('14', 60), $this->row('01', 70)], false, true);
        $this->assertSame(130.0 - 20.0, array_sum(array_column($this->created, 'payment')));
        $this->assertSame(20.0, $this->created[1]['change']);
    }

    public function test_vuelto_con_efectivo_en_varias_filas(): void
    {
        // 30 + 30 en efectivo sobre un total de 40: antes se rechazaba porque
        // la primera fila (30) no cubria el vuelto (20).
        $this->controller()->savePayments($this->saleNote(40, null, null), [$this->row('01', 30), $this->row('01', 30)], false, false);
        $this->assertSame(40.0, array_sum(array_column($this->created, 'payment')));
        $this->assertSame(20.0, array_sum(array_column($this->created, 'change')));
    }

    public function test_vuelto_mayor_que_todo_el_efectivo_se_rechaza(): void
    {
        $this->expectException(HttpResponseException::class);
        $this->controller()->savePayments($this->saleNote(40, null, null), [$this->row('14', 50), $this->row('01', 5)], false, false);
    }

    // --- Edicion: el formulario de NV no envia collect_tip ---

    public function test_editar_nv_pagada_en_efectivo_no_debe_quitar_la_propina(): void
    {
        // Pagos tal como quedaron guardados al crear desde el POS: 110.
        $this->controller()->savePayments($this->saleNote(100, 10, true), [$this->row('01', 110)], true, false);
        $this->assertSame(110.0, $this->created[0]['payment'], 'La propina cobrada se convirtio en vuelto al editar');
    }

    public function test_editar_nv_pagada_con_yape_no_debe_fallar(): void
    {
        try {
            $this->controller()->savePayments($this->saleNote(100, 10, true), [$this->row('14', 110)], true, false);
        } catch (HttpResponseException $e) {
            $this->fail('Editar la NV falla con 422: ' . $e->getResponse()->getData()->message);
        }
        $this->assertSame(110.0, $this->created[0]['payment']);
    }

    // --- Vuelto impreso en el PDF (SaleNote::getChangePayment) ---

    private function printed(float $total, ?float $tip, ?bool $collected, array $payments): float
    {
        $sale = new SaleNote();
        $sale->total = $total;
        $sale->setRelation('tip', $tip === null ? null : new Tip(['total' => $tip, 'collected' => $collected]));
        $sale->setRelation('payments', collect(array_map(fn ($p) => new SaleNotePayment(['payment' => $p[0], 'change' => $p[1]]), $payments)));
        return round($sale->getChangePayment(), 2);
    }

    public function test_pdf_tarjeta_con_propina_no_imprime_vuelto(): void
    {
        $this->assertSame(0.0, $this->printed(100, 10, true, [[110, null]]));
    }

    public function test_pdf_efectivo_con_propina_imprime_el_vuelto_real(): void
    {
        // Pago 150: se guarda 110 y vuelto 40.
        $this->assertSame(-40.0, $this->printed(100, 10, true, [[110, 40]]));
    }

    public function test_pdf_sin_propina_no_cambia(): void
    {
        $this->assertSame(-50.0, $this->printed(100, null, null, [[100, 50]]));
    }

    public function test_collected_tip_amount_solo_cuenta_la_cobrada(): void
    {
        foreach ([[true, 10.0], [false, 0.0], [null, 0.0]] as [$collected, $expected]) {
            $sale = new SaleNote();
            $sale->setRelation('tip', new Tip(['total' => 10, 'collected' => $collected]));
            $this->assertSame($expected, $sale->collectedTipAmount());
        }
    }

    // --- Propina solo anotada ---

    public function test_propina_anotada_el_exceso_en_efectivo_es_vuelto(): void
    {
        $this->controller()->savePayments($this->saleNote(100, 10, false), [$this->row('01', 110)], false, false);
        $this->assertSame([['method' => '01', 'payment' => 100.0, 'change' => 10.0]], $this->created);
    }
}
