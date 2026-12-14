<?php

namespace Tests\Unit;

use App\Http\Controllers\Tenant\DocumentController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class QuotationToDocumentPaymentsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['database.connections.tenant' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '']]);
        DB::purge('tenant');
        Schema::connection('tenant')->create('quotation_payments', function ($table) {
            $table->increments('id');
            $table->unsignedInteger('quotation_id');
            $table->decimal('payment', 12, 2);
        });
    }

    protected function tearDown(): void
    {
        Schema::connection('tenant')->dropIfExists('quotation_payments');
        parent::tearDown();
    }

    private function transfer(array $data): array
    {
        $controller = (new \ReflectionClass(DocumentController::class))->newInstanceWithoutConstructor();
        $method = new \ReflectionMethod($controller, 'transferQuotationPayments');
        $method->setAccessible(true);

        return $method->invoke($controller, $data);
    }

    private function row(float $amount): array
    {
        return [
            'payment_method_type_id' => '01',
            'payment' => $amount,
            'payment_destination_id' => 'cash',
            'reference' => null,
            'date_of_payment' => '2026-11-18',
        ];
    }

    public function test_adelanto_de_cotizacion_se_transfiere_sin_ser_cobro_nuevo(): void
    {
        DB::connection('tenant')->table('quotation_payments')->insert([
            'quotation_id' => 1,
            'payment' => 100,
        ]);

        $result = $this->transfer(['quotation_id' => 1, 'payments' => [$this->row(100)]]);

        $this->assertCount(1, $result);
        $this->assertSame(100.0, (float) $result[0]['payment']);
        $this->assertTrue($result[0]['from_quotation']);
    }

    public function test_solo_el_excedente_es_cobro_nuevo(): void
    {
        DB::connection('tenant')->table('quotation_payments')->insert([
            'quotation_id' => 1,
            'payment' => 30,
        ]);

        $result = $this->transfer(['quotation_id' => 1, 'payments' => [$this->row(100)]]);

        $this->assertSame([30.0, 70.0], array_map('floatval', array_column($result, 'payment')));
        $this->assertTrue($result[0]['from_quotation']);
        $this->assertFalse($result[1]['from_quotation']);
    }

    public function test_libro_no_repite_un_pago_transferido_de_cotizacion(): void
    {
        $payment = new \App\Models\Tenant\DocumentPayment(['payment' => 100, 'from_quotation' => true]);
        $global = new \Modules\Finance\Models\GlobalPayment([
            'destination_type' => \App\Models\Tenant\Cash::class,
            'destination_id' => 1,
        ]);
        $global->setRelation('payment', $payment);

        $this->assertNull((new \App\Services\Tenant\CashLedger())->record($global));
    }
}
