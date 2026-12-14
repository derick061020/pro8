<?php

namespace Tests\Feature\Cash;

use App\Exceptions\CashRuleException;
use App\Http\Controllers\Tenant\PurchaseController;
use App\Http\Requests\Tenant\PurchaseImportRequest;
use App\Models\Tenant\Person;
use App\Models\Tenant\Purchase;
use Illuminate\Support\Str;
use Modules\Sale\Http\Controllers\ContractController;
use Modules\Sale\Models\Contract;

/**
 * Caminos de pago fuera de la venta: contratos e importacion de compras.
 * Antes podian guardar el pago sin destino.
 */
class OtherPaymentPathsTest extends CashTenantTestCase
{
    private function contract(float $total): Contract
    {
        $contract = new Contract();
        $contract->forceFill(array_merge($this->headerFields($total), $this->customer(), [
            'prefix' => 'CT',
        ]))->save();

        return $contract;
    }

    private function saveContractPayments(Contract $contract, array $payments): void
    {
        $controller = (new \ReflectionClass(ContractController::class))->newInstanceWithoutConstructor();
        $method = new \ReflectionMethod($controller, 'savePayments');
        $method->setAccessible(true);
        $method->invoke($controller, $contract, $payments);
    }

    public function test_contrato_con_yape_sin_destino_usa_la_cuenta_fija(): void
    {
        $this->openCash();
        $this->configureMethod('13', $this->wallet->id, null);
        $contract = $this->contract(40);

        $this->saveContractPayments($contract, [$this->pay('13', 40)]);

        $this->assertEveryPaymentHasDestination($contract->fresh());
        $this->assertEquals(40.0, $this->accountIncome($this->wallet));
    }

    public function test_contrato_con_yape_sin_cuenta_fija_se_rechaza(): void
    {
        $this->openCash();
        $contract = $this->contract(40);

        $this->expectException(CashRuleException::class);
        $this->saveContractPayments($contract, [$this->pay('13', 40)]);
    }

    private function importPurchase(string $method, $destination = null): array
    {
        $supplier = Person::where('type', 'suppliers')->orderBy('id')->firstOrFail();
        $number = random_int(100000, 999999);

        $request = PurchaseImportRequest::create('/purchases/import', 'POST', array_merge(
            array_diff_key($this->headerFields(30), ['establishment' => 1, 'external_id' => 1, 'user_id' => 1]),
            [
                'supplier_ruc' => $supplier->number,
                'document_type_id' => '01',
                'series' => 'T001',
                'number' => $number,
                'payment_method_type_id' => $method,
                'payment_destination_id' => $destination,
                'items' => [],
            ]
        ));

        $response = (new \ReflectionClass(PurchaseController::class))->newInstanceWithoutConstructor()->import($request);
        $response['purchase'] = Purchase::where('series', 'T001')->where('number', $number)->first();

        return $response;
    }

    public function test_compra_importada_en_efectivo_sale_de_la_caja(): void
    {
        $cash = $this->openCash(100);

        $response = $this->importPurchase('01');

        $this->assertTrue($response['success'], $response['message'] ?? '');
        $this->assertEveryPaymentHasDestination($response['purchase']);
        $this->assertEquals(70.0, $this->balance($cash)['expected_cash'], 'Apertura 100 - compra 30');
    }

    public function test_compra_importada_por_transferencia_sin_cuenta_no_se_guarda(): void
    {
        $this->openCash(100);

        $response = $this->importPurchase('04');

        $this->assertFalse($response['success']);
        $this->assertStringContainsString('Configuración → Métodos de pago', $response['message']);
        $this->assertNull($response['purchase']);
    }

    public function test_compra_importada_al_credito_no_registra_pago(): void
    {
        $response = $this->importPurchase('09');

        $this->assertTrue($response['success'], $response['message'] ?? '');
        $this->assertCount(0, $response['purchase']->purchase_payments);
    }
}
