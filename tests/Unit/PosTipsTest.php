<?php

namespace Tests\Unit;

use App\Models\Tenant\Cash;
use App\Models\Tenant\CashMovement;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNotePayment;
use App\Services\Tenant\CashLedger;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Finance\Traits\FinanceTrait;
use Tests\TestCase;

/**
 * Propinas del POS (commits ed8543ec7, 244cac3be, 30a76dc1a):
 * - tipsSummary: cobrada (collected=true), solo anotada (false), legado (null).
 * - assertNotOverpaid: el sobrepago admite hasta la propina anotada.
 * - DocumentInput::tip guarda la marca collected.
 */
class PosTipsTest extends TestCase
{
    use FinanceTrait;

    protected function setUp(): void
    {
        parent::setUp();

        config(['database.connections.tenant' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '']]);
        DB::purge('tenant');
        $s = Schema::connection('tenant');

        $s->create('cash_documents', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('cash_id');
            $t->unsignedInteger('document_id')->nullable();
            $t->unsignedInteger('sale_note_id')->nullable();
            $t->timestamps();
        });
        // Relaciones que SaleNote / SaleNotePayment cargan por defecto ($with).
        foreach (['users', 'soap_types', 'state_types', 'cat_currency_types', 'payment_method_types', 'card_brands'] as $stub) {
            $s->create($stub, function ($t) {
                $t->string('id')->primary();
                $t->string('description')->nullable();
            });
        }
        $s->create('sale_note_items', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('sale_note_id');
        });
        $s->create('documents', function ($t) {
            $t->increments('id');
            $t->decimal('total', 12, 2)->default(0);
        });
        $s->create('sale_notes', function ($t) {
            $t->increments('id');
            $t->decimal('total', 12, 2);
            $t->string('state_type_id')->default('01');
            $t->string('number_full')->nullable();
            $t->timestamps();
        });
        $s->create('sale_note_payments', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('sale_note_id');
            $t->string('payment_method_type_id')->default('01');
            $t->decimal('payment', 12, 2);
            $t->timestamps();
        });
        $s->create('tips', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('origin_id');
            $t->string('origin_type');
            $t->decimal('total', 12, 2);
            $t->boolean('collected')->nullable();
            $t->timestamps();
        });
        $s->create('cash_movements', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('cash_id')->default(1);
            $t->string('nature');
            $t->string('source_type')->nullable();
            $t->unsignedInteger('source_id')->nullable();
            $t->decimal('amount', 14, 4);
            $t->string('status')->default('active');
            $t->timestamps();
        });
    }

    protected function tearDown(): void
    {
        foreach (['documents', 'cash_documents', 'sale_notes', 'sale_note_payments', 'tips', 'cash_movements'] as $t) {
            Schema::connection('tenant')->dropIfExists($t);
        }
        parent::tearDown();
    }

    /** @param array<array{0:string,1:float}> $payments [nature, amount] */
    private function sale(float $total, ?float $tip, $collected, array $payments, string $state = '01'): int
    {
        $db = DB::connection('tenant');
        $id = $db->table('sale_notes')->insertGetId(['total' => $total, 'state_type_id' => $state, 'number_full' => 'NV01-1']);
        $db->table('cash_documents')->insert(['cash_id' => 1, 'sale_note_id' => $id]);
        if ($tip !== null) {
            $db->table('tips')->insert(['origin_id' => $id, 'origin_type' => SaleNote::class, 'total' => $tip, 'collected' => $collected]);
        }
        foreach ($payments as [$nature, $amount]) {
            $pid = $db->table('sale_note_payments')->insertGetId(['sale_note_id' => $id, 'payment' => $amount]);
            $db->table('cash_movements')->insert([
                'nature' => $nature, 'source_type' => SaleNotePayment::class,
                'source_id' => $pid, 'amount' => $amount, 'status' => 'active',
            ]);
        }
        return $id;
    }

    private function summary(): array
    {
        $cash = new Cash();
        $cash->exists = true;
        $cash->id = 1;
        return (new CashLedger())->tipsSummary($cash);
    }

    public function test_propina_cobrada_en_efectivo_entra_al_cajon(): void
    {
        $this->sale(100, 10, true, [[CashMovement::NATURE_CASH, 110]]);
        $s = $this->summary();
        $this->assertSame(10.0, $s['registered']);
        $this->assertSame(10.0, $s['with_sale_cash']);
        $this->assertSame(0.0, $s['with_sale_other']);
        $this->assertSame(0.0, $s['in_hand']);
        $this->assertSame(1, $s['count']);
    }

    public function test_propina_solo_anotada_no_se_espera_en_el_cajon(): void
    {
        $this->sale(100, 10, false, [[CashMovement::NATURE_CASH, 100]]);
        $s = $this->summary();
        $this->assertSame(10.0, $s['registered']);
        $this->assertSame(0.0, $s['with_sale_cash']);
        $this->assertSame(10.0, $s['in_hand']);
    }

    public function test_marca_false_manda_aunque_haya_exceso_de_pago(): void
    {
        $this->sale(100, 10, false, [[CashMovement::NATURE_CASH, 110]]);
        $this->assertSame(0.0, $this->summary()['with_sale_cash']);
    }

    public function test_propina_legada_sin_marca_se_deduce_del_exceso(): void
    {
        $this->sale(100, 10, null, [[CashMovement::NATURE_CASH, 105]]);
        $s = $this->summary();
        $this->assertSame(5.0, $s['with_sale_cash']);
        $this->assertSame(5.0, $s['in_hand']);
    }

    public function test_propina_cobrada_se_reparte_primero_efectivo_luego_otros_medios(): void
    {
        $this->sale(100, 10, true, [[CashMovement::NATURE_CASH, 4], [CashMovement::NATURE_OTHER, 106]]);
        $s = $this->summary();
        $this->assertSame(4.0, $s['with_sale_cash']);
        $this->assertSame(6.0, $s['with_sale_other']);
        $this->assertSame(0.0, $s['in_hand']);
    }

    public function test_venta_anulada_no_cuenta_su_propina(): void
    {
        $this->sale(100, 10, true, [[CashMovement::NATURE_CASH, 110]], '11');
        $this->assertSame(0, $this->summary()['count']);
    }

    public function test_varias_ventas_suman(): void
    {
        $this->sale(100, 10, true, [[CashMovement::NATURE_CASH, 110]]);
        $this->sale(50, 5, false, [[CashMovement::NATURE_OTHER, 50]]);
        $this->sale(20, null, null, [[CashMovement::NATURE_CASH, 20]]);
        $s = $this->summary();
        $this->assertSame(15.0, $s['registered']);
        $this->assertSame(10.0, $s['with_sale_cash']);
        $this->assertSame(5.0, $s['in_hand']);
        $this->assertSame(2, $s['count']);
    }

    // --- Sobrepago con propina (FinanceTrait::assertNotOverpaid) ---

    private function lastPayment(int $saleId): SaleNotePayment
    {
        return SaleNotePayment::where('sale_note_id', $saleId)->orderByDesc('id')->first();
    }

    private function callAssert(SaleNotePayment $p): void
    {
        $m = new \ReflectionMethod($this, 'assertNotOverpaid');
        $m->setAccessible(true);
        $m->invoke($this, $p);
    }

    public function test_sobrepago_hasta_la_propina_se_admite(): void
    {
        $id = $this->sale(100, 10, true, [[CashMovement::NATURE_CASH, 110]]);
        $this->callAssert($this->lastPayment($id));
        $this->assertTrue(true);
    }

    public function test_sobrepago_por_encima_de_la_propina_se_rechaza(): void
    {
        $id = $this->sale(100, 10, true, [[CashMovement::NATURE_CASH, 111]]);
        $this->expectException(\App\Exceptions\CashRuleException::class);
        $this->callAssert($this->lastPayment($id));
    }

    public function test_propina_solo_anotada_no_admite_sobrepago(): void
    {
        $id = $this->sale(100, 10, false, [[CashMovement::NATURE_CASH, 110]]);
        $this->expectException(\App\Exceptions\CashRuleException::class);
        $this->callAssert($this->lastPayment($id));
    }

    public function test_propina_legada_sin_marca_no_admite_un_sobrepago_nuevo(): void
    {
        // Antes de la marca, el exceso se devolvia como vuelto: un pago nuevo
        // por encima del total no puede ser esa propina.
        $id = $this->sale(100, 10, null, [[CashMovement::NATURE_CASH, 110]]);
        $this->expectException(\App\Exceptions\CashRuleException::class);
        $this->callAssert($this->lastPayment($id));
    }

    public function test_sin_propina_el_sobrepago_se_rechaza(): void
    {
        $id = $this->sale(100, null, null, [[CashMovement::NATURE_CASH, 110]]);
        $this->expectException(\App\Exceptions\CashRuleException::class);
        $this->callAssert($this->lastPayment($id));
    }

    // --- DocumentInput::tip ---

    public function test_document_input_guarda_la_marca_collected(): void
    {
        $base = ['worker_full_name_tips' => 'Mozo', 'total_tips' => 10, 'date_of_issue' => '2026-09-24'];
        $this->assertTrue(\App\CoreFacturalo\Requests\Inputs\DocumentInput::tip($base + ['collect_tip' => 'true'], '01')['collected']);
        $this->assertFalse(\App\CoreFacturalo\Requests\Inputs\DocumentInput::tip($base, '01')['collected']);
        $this->assertNull(\App\CoreFacturalo\Requests\Inputs\DocumentInput::tip(array_merge($base, ['worker_full_name_tips' => '']), '01'));
        $this->assertNull(\App\CoreFacturalo\Requests\Inputs\DocumentInput::tip(array_merge($base, ['total_tips' => 0]), '01'));
    }
}
