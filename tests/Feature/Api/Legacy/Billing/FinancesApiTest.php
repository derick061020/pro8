<?php

namespace Tests\Feature\Api\Legacy\Billing;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Cash;
use Modules\Expense\Models\Expense;
use Modules\Expense\Models\ExpensePayment;
use Modules\Expense\Models\ExpenseReason;
use Modules\Expense\Models\ExpenseType;
use Modules\Finance\Models\Income;
use Modules\Finance\Models\IncomePayment;
use Modules\Finance\Models\IncomeReason;
use Modules\Finance\Models\IncomeType;

/**
 * Finanzas de la app (carpetas 5 a 8, rutas de MobileApp): ingresos y gastos
 * diversos con sus pagos, anulación, movimientos y saldo, catálogos y cuentas
 * bancarias.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Billing/FinancesApiTest.php
 */
class FinancesApiTest extends LegacyBillingTestCase
{
    private function incomePayload(float $total, array $payments): array
    {
        return [
            'income_type_id' => IncomeType::value('id'),
            'income_reason_id' => IncomeReason::value('id'),
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'currency_type_id' => 'PEN',
            // Buho app lo manda siempre (finance-payload-builder.ts); sin él la base lo rechaza
            'exchange_rate_sale' => 1,
            'establishment_id' => $this->user->establishment_id,
            'customer' => 'TEST CLIENTE INGRESO',
            'total' => $total,
            'items' => [['description' => 'TEST INGRESO API', 'total' => $total]],
            'payments' => $payments,
        ];
    }

    private function expensePayload(float $total, array $payments): array
    {
        return [
            'expense_type_id' => ExpenseType::value('id'),
            'expense_reason_id' => ExpenseReason::value('id'),
            'number' => 'G-' . random_int(1000, 9999),
            'supplier_id' => $this->crudSupplier()->id,
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'currency_type_id' => 'PEN',
            // Buho app lo manda siempre (finance-payload-builder.ts); sin él la base lo rechaza
            'exchange_rate_sale' => 1,
            'establishment_id' => $this->user->establishment_id,
            'total' => $total,
            'items' => [['description' => 'TEST GASTO API', 'total' => $total]],
            'payments' => $payments,
        ];
    }

    private function row(string $method, float $amount, $destination = 'cash'): array
    {
        return ['payment_method_type_id' => $method, 'payment_destination_id' => $destination, 'payment' => $amount, 'reference' => null, 'date_of_payment' => date('Y-m-d')];
    }

    public function test_catalogos_de_finanzas()
    {
        $this->api('GET', 'finances/tables', [], $this->user)->assertOk()->assertJsonPath('data.open_cash', null);

        $cash = $this->openCash(0);
        $tables = $this->api('GET', 'finances/tables', [], $this->user)->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.open_cash.id', $cash->id)
            ->assertJsonStructure(['data' => ['income_types', 'income_reasons', 'expense_types', 'expense_reasons', 'expense_method_types',
                'payment_method_types', 'payment_destinations', 'currency_types', 'expense_number_optional_type_id', 'instance_types']]);
        $this->assertContains('expense', collect($tables->json('data.instance_types'))->pluck('id')->all());
    }

    public function test_ingreso_en_efectivo_entra_a_la_caja_y_anular_lo_saca()
    {
        $cash = $this->openCash(0);

        $response = $this->api('POST', 'finances/income', $this->incomePayload(40, [$this->row('01', 40)]), $this->user)
            ->assertOk()->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['id', 'external_id', 'number', 'print_url']]);

        $income = Income::findOrFail($response->json('data.id'));
        $this->assertSame($this->user->id, (int) $income->user_id);
        $this->assertEquals(40, (float) $income->total);
        $payment = IncomePayment::where('income_id', $income->id)->firstOrFail();
        $global = $this->globalPaymentOf($payment);
        $this->assertSame(Cash::class, $global->destination_type);
        $this->assertSame($cash->id, (int) $global->destination_id);
        $this->assertEquals(40, $this->balance($cash)['expected_cash']);

        // Aparece en los movimientos de la caja abierta y en el resumen
        $movements = collect($this->api('GET', 'finances/movements-scroll?last_cash_opening=1&instance_types[]=income', [], $this->user)
            ->assertOk()->assertJsonPath('success', true)->json('data'));
        $this->assertNotEmpty($movements);
        $summary = $this->api('GET', 'finances/movements-summary?last_cash_opening=1&instance_types[]=income', [], $this->user)
            ->assertOk()->json('data');
        $this->assertEquals(40, $summary['total_input']);
        $this->assertEquals(0, $summary['total_output']);
        $this->assertEquals(40, $summary['balance']);

        $this->api('POST', "finances/income/{$income->id}/void", [], $this->user)->assertOk()->assertJsonPath('success', true);
        $this->assertSame('11', $income->fresh()->state_type_id);
        $this->assertEquals(0, $this->balance($cash)['expected_cash'], 'Anular el ingreso lo saca de la caja');
    }

    public function test_ingreso_validaciones()
    {
        $this->openCash(0);
        $before = $this->counts(['income', 'income_payments', 'global_payments']);

        $this->api('POST', 'finances/income', [], $this->user)->assertStatus(422);
        // La suma de pagos no cuadra con el total
        $this->api('POST', 'finances/income', $this->incomePayload(40, [$this->row('01', 30)]), $this->user)
            ->assertStatus(422);

        $this->assertSame($before, $this->counts(['income', 'income_payments', 'global_payments']));
    }

    public function test_gasto_por_transferencia_sale_de_la_cuenta_y_anular_lo_revierte()
    {
        $this->openCash(0);
        // Transferencia habilitada para pagar (use_for_expense) y saldo previo en la cuenta
        \App\Models\Tenant\PaymentMethodType::where('id', '04')->update(['use_for_expense' => true]);
        $this->api('POST', 'finances/income', $this->incomePayload(100, [$this->row('04', 100, $this->bank->id)]), $this->user)->assertOk()->assertJsonPath('success', true);

        $response = $this->api('POST', 'finances/expense', $this->expensePayload(30, [$this->row('04', 30, $this->bank->id)]), $this->user);
        $this->assertTrue((bool) $response->json('success'), $response->getContent());
        $response->assertOk()
            ->assertJsonStructure(['data' => ['id', 'external_id', 'print_url']]);

        $expense = Expense::findOrFail($response->json('data.id'));
        $payment = ExpensePayment::where('expense_id', $expense->id)->firstOrFail();
        $global = $this->globalPaymentOf($payment);
        $this->assertSame(BankAccount::class, $global->destination_type);
        $this->assertSame($this->bank->id, (int) $global->destination_id);

        $summary = $this->api('GET', "finances/movements-summary?destination=bank:{$this->bank->id}", [], $this->user)->assertOk()->json('data');
        $this->assertEquals(100, $summary['total_input']);
        $this->assertEquals(30, $summary['total_output']);
        $this->assertEquals(70, $summary['balance']);

        $outputs = collect($this->api('GET', "finances/movements-scroll?type_movement=output&destination=bank:{$this->bank->id}", [], $this->user)->assertOk()->json('data'));
        $this->assertCount(1, $outputs);

        $this->api('POST', "finances/expense/{$expense->id}/void", [], $this->user)->assertOk()->assertJsonPath('success', true);
        $this->assertSame('11', $expense->fresh()->state_type_id);
        $this->assertEquals(0, $this->api('GET', "finances/movements-summary?type_movement=output&destination=bank:{$this->bank->id}", [], $this->user)->json('data.total_output'));
    }

    public function test_gasto_en_efectivo_con_el_catalogo_viejo_de_la_app_va_a_la_caja()
    {
        $cash = $this->openCash(100);

        $this->api('POST', 'finances/expense', $this->expensePayload(25, [[
            'expense_method_type_id' => 1, 'payment' => 25, 'reference' => null, 'date_of_payment' => date('Y-m-d'),
        ]]), $this->user)->assertOk()->assertJsonPath('success', true);

        $this->assertEquals(75, $this->balance($cash)['expected_cash'], 'Método 1 (CAJA GENERAL) sale del cajón');
    }

    public function test_gasto_rechazos()
    {
        $before = $this->counts(['expenses', 'expense_payments', 'global_payments']);

        $this->api('POST', 'finances/expense', [], $this->user)->assertStatus(422);
        $this->api('POST', 'finances/expense', $this->expensePayload(10, [$this->row('01', 20)]), $this->user)->assertStatus(422);

        // Efectivo sin caja abierta: lo rechaza la regla de caja
        $no_cash = $this->api('POST', 'finances/expense', $this->expensePayload(10, [$this->row('01', 10)]), $this->user);
        $this->assertNotSame(true, $no_cash->json('success'));

        $this->assertSame($before, $this->counts(['expenses', 'expense_payments', 'global_payments']));
    }

    public function test_movimientos_sin_caja_abierta_y_paginacion()
    {
        $this->api('GET', 'finances/movements-scroll?last_cash_opening=1', [], $this->user)->assertOk()
            ->assertJsonPath('data', [])->assertJsonPath('pagination.has_more', false);
        $this->api('GET', 'finances/movements-summary?last_cash_opening=1', [], $this->user)->assertOk()
            ->assertJsonPath('data.count', 0);

        $this->openCash(0);
        foreach ([10, 20] as $amount) {
            $this->api('POST', 'finances/income', $this->incomePayload($amount, [$this->row('01', $amount)]), $this->user)->assertOk();
        }
        $page = $this->api('GET', 'finances/movements-scroll?last_cash_opening=1&instance_types[]=income&limit=1', [], $this->user)->assertOk();
        $this->assertCount(1, $page->json('data'));
        $this->assertTrue($page->json('pagination.has_more'));
        $next = $this->api('GET', 'finances/movements-scroll?last_cash_opening=1&instance_types[]=income&limit=1&cursor=' . urlencode($page->json('pagination.next_cursor')), [], $this->user)->assertOk();
        $this->assertCount(1, $next->json('data'));
        $this->assertFalse($next->json('pagination.has_more'));
    }

    public function test_cuentas_bancarias()
    {
        $shown = $this->makeAccount(BankAccount::TYPE_BANK, 'TEST CUENTA PDF', ['show_in_documents' => true]);

        $scroll = collect($this->api('GET', 'bank-accounts/records-scroll?limit=100&show_in_documents=1&input=' . urlencode('TEST CUENTA PDF'), [], $this->user)
            ->assertOk()->assertJsonPath('success', true)->json('data'));
        $this->assertTrue($scroll->pluck('id')->contains($shown->id));
        $this->assertFalse($scroll->pluck('id')->contains($this->wallet->id));

        $this->api('GET', 'bank-accounts/records-scroll?limit=1', [], $this->user)->assertOk()
            ->assertJsonStructure(['data', 'pagination' => ['next_cursor', 'has_more']])->assertJsonCount(1, 'data');

        $pdf = collect($this->api('GET', 'bank-accounts/for-pdf', [], $this->user)->assertOk()->assertJsonPath('success', true)->json('data'));
        $this->assertTrue($pdf->pluck('id')->contains($shown->id), 'Una cuenta con show_in_documents sale en el PDF');
        $this->assertFalse($pdf->pluck('id')->contains($this->bank->id));
    }
}
