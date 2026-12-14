<?php

namespace Tests\Unit;

use App\Models\Tenant\CashMovement;
use App\Models\Tenant\DocumentPayment;
use App\Services\Tenant\CashLedger;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Finance\Models\GlobalPayment;
use Tests\TestCase;

/**
 * Una caja cerrada no cambia por reprocesar el libro, y un pago registrado
 * despues del cierre no cae en ella.
 */
class CashLedgerClosedCashTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['database.connections.tenant' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '']]);
        DB::purge('tenant');
        $s = Schema::connection('tenant');
        $s->create('cash_movements', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('cash_id');
            $t->string('status')->default('active');
            $t->string('source_type')->nullable();
            $t->unsignedInteger('source_id')->nullable();
            $t->decimal('amount', 14, 4)->default(0);
            $t->timestamps();
        });
        $s->create('cash', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('user_id')->nullable();
            $t->boolean('state')->default(true);
            $t->date('date_closed')->nullable();
            $t->time('time_closed')->nullable();
            $t->timestamps();
        });
        $s->create('cash_documents', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('cash_id');
            $t->unsignedInteger('document_id')->nullable();
            $t->unsignedInteger('sale_note_id')->nullable();
        });
        $s->create('cash_document_payments', function ($t) {
            $t->increments('id');
            $t->unsignedInteger('cash_id');
            $t->unsignedInteger('document_payment_id')->nullable();
            $t->unsignedInteger('sale_note_payment_id')->nullable();
        });
    }

    protected function tearDown(): void
    {
        foreach (['cash_movements', 'cash', 'cash_documents', 'cash_document_payments'] as $t) {
            Schema::connection('tenant')->dropIfExists($t);
        }
        parent::tearDown();
    }

    private function global(DocumentPayment $payment, array $attributes): GlobalPayment
    {
        $global = new GlobalPayment();
        $global->forceFill($attributes + ['payment_type' => DocumentPayment::class, 'payment_id' => $payment->id]);
        $global->setRelation('payment', $payment);
        return $global;
    }

    private function method(string $name)
    {
        $m = new \ReflectionMethod(CashLedger::class, $name);
        $m->setAccessible(true);
        return $m;
    }

    public function test_reprocesar_no_reescribe_un_movimiento_de_caja_cerrada(): void
    {
        $db = DB::connection('tenant');
        $db->table('cash')->insert(['id' => 1, 'state' => false, 'date_closed' => '2026-09-20', 'time_closed' => '20:00:00']);
        $db->table('cash_movements')->insert(['id' => 7, 'cash_id' => 1, 'status' => 'active', 'source_type' => DocumentPayment::class, 'source_id' => 5, 'amount' => 100]);

        $payment = new DocumentPayment(['payment' => 100]);
        $payment->id = 5;
        $global = $this->global($payment, ['destination_type' => \App\Models\Tenant\Cash::class, 'destination_id' => 1]);

        $result = (new CashLedger())->record($global);

        $this->assertSame(7, $result->id);
        $this->assertSame('active', CashMovement::find(7)->status);
    }

    public function test_pago_registrado_despues_del_cierre_no_cae_en_la_caja_del_comprobante(): void
    {
        $db = DB::connection('tenant');
        $db->table('cash')->insert(['id' => 1, 'state' => false, 'date_closed' => '2026-09-20', 'time_closed' => '20:00:00']);

        $after = $this->global(new DocumentPayment(), ['created_at' => '2026-09-21 09:00:00']);
        $before = $this->global(new DocumentPayment(), ['created_at' => '2026-09-20 18:00:00']);

        $m = $this->method('registeredAfterClosing');
        $this->assertTrue($m->invoke(new CashLedger(), $after, 1));
        $this->assertFalse($m->invoke(new CashLedger(), $before, 1), 'lo cobrado en su turno sigue en esa caja (backfill)');
    }

    public function test_caja_abierta_siempre_vale(): void
    {
        DB::connection('tenant')->table('cash')->insert(['id' => 2, 'state' => true]);
        $m = $this->method('registeredAfterClosing');
        $this->assertFalse($m->invoke(new CashLedger(), $this->global(new DocumentPayment(), ['created_at' => '2030-01-01 00:00:00']), 2));
    }
}
