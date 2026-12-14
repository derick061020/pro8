<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Cash;
use App\Models\Tenant\ExchangeRate;
use Illuminate\Support\Facades\DB;
use Modules\Expense\Models\Expense;
use Modules\Expense\Models\ExpensePayment;
use Modules\Expense\Models\ExpenseReason;
use Modules\Expense\Models\ExpenseType;
use Modules\Finance\Models\GlobalPayment;
use Modules\Finance\Models\Income;
use Modules\Finance\Models\IncomeReason;
use Modules\Finance\Models\IncomeType;

/**
 * Alta y anulación de gastos e ingresos por la API CRUD (POST /api/expenses,
 * /api/incomes y .../{id}/void), con la misma lógica que /api/finances/* de la
 * app (FinanceRecordCrudService): efectivo a la caja abierta, cuentas
 * bancarias, sin caja → 409, tipo de cambio del día cuando no viene o es 0,
 * anular revierte caja y libro, anulado dos veces → 409, caja cerrada → 409,
 * vendedor ajeno → 403.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=1024M vendor/bin/phpunit tests/Feature/Api/Crud/FinanceCreateVoidTest.php
 */
class FinanceCreateVoidTest extends CrudApiTestCase
{
    /** Tipo de cambio de prueba del día (no choca con uno real) */
    private const RATE = 3.777;

    protected function setUp(): void
    {
        parent::setUp();

        // Tipo de cambio de hoy conocido: sin red y con un valor reconocible
        ExchangeRate::query()->where('date', date('Y-m-d'))->delete();
        ExchangeRate::create([
            'date' => date('Y-m-d'), 'date_original' => date('Y-m-d'),
            'purchase' => 3.7, 'purchase_original' => 3.7, 'sale' => self::RATE, 'sale_original' => self::RATE,
        ]);
    }

    private function expensePayload(float $total, array $payments, array $extra = []): array
    {
        return array_merge([
            'expense_type_id' => ExpenseType::value('id'),
            'expense_reason_id' => ExpenseReason::value('id'),
            'number' => 'G-' . random_int(1000, 9999),
            'supplier_id' => $this->crudSupplier()->id,
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'establishment_id' => $this->user->establishment_id,
            'total' => $total,
            'items' => [['description' => 'TEST GASTO CRUD', 'total' => $total]],
            'payments' => $payments,
        ], $extra);
    }

    private function incomePayload(float $total, array $payments, array $extra = []): array
    {
        return array_merge([
            'income_type_id' => IncomeType::value('id'),
            'income_reason_id' => IncomeReason::value('id'),
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'establishment_id' => $this->user->establishment_id,
            'customer' => 'TEST CLIENTE CRUD',
            'total' => $total,
            'items' => [['description' => 'TEST INGRESO CRUD', 'total' => $total]],
            'payments' => $payments,
        ], $extra);
    }

    private function row(string $method, float $amount, $destination = 'cash'): array
    {
        return ['payment_method_type_id' => $method, 'payment_destination_id' => $destination, 'payment' => $amount, 'reference' => null, 'date_of_payment' => date('Y-m-d')];
    }

    private function countsOf(array $tables): array
    {
        return collect($tables)->mapWithKeys(fn ($t) => [$t => DB::connection('tenant')->table($t)->count()])->all();
    }

    private function globalOf($record): GlobalPayment
    {
        $payment = $record->payments()->firstOrFail();

        return GlobalPayment::where('payment_type', get_class($payment))->where('payment_id', $payment->id)->firstOrFail();
    }

    public function test_gasto_en_efectivo_sale_de_la_caja_y_anular_lo_devuelve()
    {
        $cash = $this->openCash(100);

        $response = $this->api('POST', 'expenses', $this->expensePayload(30, [$this->row('01', 30)]), $this->user)
            ->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Gasto registrado')
            ->assertJsonPath('data.total', 30)
            ->assertJsonPath('data.state_type_id', '05')
            ->assertJsonPath('data.user_id', $this->user->id)
            ->assertJsonPath('data.items.0.description', 'TEST GASTO CRUD')
            ->assertJsonPath('data.payments.0.payment', 30)
            ->assertJsonStructure(['data' => ['id', 'external_id', 'print_url', 'supplier' => ['name', 'number']]]);

        $expense = Expense::findOrFail($response->json('data.id'));
        $global = $this->globalOf($expense);
        $this->assertSame(Cash::class, $global->destination_type);
        $this->assertSame($cash->id, (int) $global->destination_id);
        $this->assertEquals(70, $this->balance($cash)['expected_cash'], 'El gasto en efectivo sale del cajón');

        $this->api('POST', "expenses/{$expense->id}/void", [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.state_type_id', '11')
            ->assertJsonPath('message', 'Gasto anulado exitosamente');
        $this->assertEquals(100, $this->balance($cash)['expected_cash'], 'Anular el gasto devuelve el efectivo a la caja');
        $this->assertNotNull($this->movementOf($expense->payments()->first()));

        // Anulado dos veces: 409 sin tocar nada
        $this->api('POST', "expenses/{$expense->id}/void", [], $this->user)
            ->assertStatus(409)->assertJsonPath('success', false)->assertJsonPath('message', 'El gasto ya está anulado.');
        $this->assertEquals(100, $this->balance($cash)['expected_cash']);
    }

    public function test_ingreso_en_efectivo_y_con_cuenta_bancaria()
    {
        $cash = $this->openCash(0);

        $cash_income = $this->api('POST', 'incomes', $this->incomePayload(40, [$this->row('01', 40)]), $this->user)
            ->assertStatus(201)
            ->assertJsonPath('message', 'Ingreso registrado')
            ->assertJsonPath('data.customer', 'TEST CLIENTE CRUD')
            ->assertJsonPath('data.payments.0.payment', 40)
            ->assertJsonStructure(['data' => ['id', 'number', 'print_url']])
            ->json('data');
        $income = Income::findOrFail($cash_income['id']);
        $this->assertSame(Cash::class, $this->globalOf($income)->destination_type);
        $this->assertEquals(40, $this->balance($cash)['expected_cash']);

        // Sin cliente: "-" como en la app
        $bank_income = $this->api('POST', 'incomes', $this->incomePayload(60, [$this->row('04', 60, $this->bank->id)], ['customer' => null]), $this->user)
            ->assertStatus(201)->assertJsonPath('data.customer', '-')->json('data');
        $global = $this->globalOf(Income::findOrFail($bank_income['id']));
        $this->assertSame(BankAccount::class, $global->destination_type);
        $this->assertSame($this->bank->id, (int) $global->destination_id);
        $this->assertEquals(60, $this->accountIncome($this->bank));
        $this->assertEquals(40, $this->balance($cash)['expected_cash'], 'El ingreso a la cuenta no entra al cajón');

        $this->api('POST', "incomes/{$income->id}/void", [], $this->user)
            ->assertOk()->assertJsonPath('data.state_type_id', '11')->assertJsonPath('message', 'Ingreso anulado exitosamente');
        $this->assertEquals(0, $this->balance($cash)['expected_cash'], 'Anular el ingreso lo saca de la caja');

        $this->api('POST', "incomes/{$income->id}/void", [], $this->user)
            ->assertStatus(409)->assertJsonPath('message', 'El ingreso ya está anulado.');
    }

    public function test_gasto_con_cuenta_bancaria_sale_de_la_cuenta()
    {
        $this->openCash(0);
        // Transferencia habilitada para pagar (en el tenant puede venir solo para cobrar)
        $this->configureMethod('04', null, null, ['use_for_expense' => true, 'use_for_income' => true]);
        $this->api('POST', 'incomes', $this->incomePayload(100, [$this->row('04', 100, $this->bank->id)]), $this->user)->assertStatus(201);

        $response = $this->api('POST', 'expenses', $this->expensePayload(30, [$this->row('04', 30, $this->bank->id)]), $this->user);
        $this->assertSame(201, $response->status(), $response->getContent());
        $data = $response->json('data');

        $expense = Expense::findOrFail($data['id']);
        $global = $this->globalOf($expense);
        $this->assertSame(BankAccount::class, $global->destination_type);
        $this->assertSame($this->bank->id, (int) $global->destination_id);
        $this->assertNotEmpty($data['payments'][0]['destination_description']);

        $this->api('POST', "expenses/{$expense->id}/void", [], $this->user)->assertOk();
        $this->assertSame('11', $expense->fresh()->state_type_id);
    }

    public function test_efectivo_sin_caja_abierta_responde_409_sin_guardar()
    {
        $before = $this->countsOf(['expenses', 'expense_payments', 'income', 'income_payments', 'global_payments']);

        $this->api('POST', 'expenses', $this->expensePayload(10, [$this->row('01', 10)]), $this->user)
            ->assertStatus(409)->assertJsonPath('success', false);
        $this->api('POST', 'incomes', $this->incomePayload(10, [$this->row('01', 10)]), $this->user)
            ->assertStatus(409)->assertJsonPath('success', false)
            ->assertJsonPath('message', 'La caja se encuentra cerrada. Debes abrirla antes de registrar un ingreso.');

        $this->assertSame($before, $this->countsOf(['expenses', 'expense_payments', 'income', 'income_payments', 'global_payments']));
    }

    public function test_tipo_de_cambio_del_dia_si_no_viene_o_es_cero()
    {
        $this->openCash(100);

        $without = $this->expensePayload(5, [$this->row('01', 5)]);
        unset($without['exchange_rate_sale']);
        $this->api('POST', 'expenses', $without, $this->user)->assertStatus(201)->assertJsonPath('data.exchange_rate_sale', self::RATE);

        // Buho app manda 0
        $this->api('POST', 'expenses', $this->expensePayload(5, [$this->row('01', 5)], ['exchange_rate_sale' => 0]), $this->user)
            ->assertStatus(201)->assertJsonPath('data.exchange_rate_sale', self::RATE);
        $this->api('POST', 'expenses', $this->expensePayload(5, [$this->row('01', 5)], ['exchange_rate_sale' => 3.5]), $this->user)
            ->assertStatus(201)->assertJsonPath('data.exchange_rate_sale', 3.5);

        $income = $this->incomePayload(5, [$this->row('01', 5)]);
        unset($income['exchange_rate_sale']);
        $this->api('POST', 'incomes', $income, $this->user)->assertStatus(201)->assertJsonPath('data.exchange_rate_sale', self::RATE);

        // El bug de la app: sin el campo respondía success:false con el SQL crudo
        $legacy = $this->api('POST', 'finances/expense', $without, $this->user)->assertOk()->assertJsonPath('success', true);
        $this->assertEquals(self::RATE, (float) Expense::findOrFail($legacy->json('data.id'))->exchange_rate_sale);
        $legacy = $this->api('POST', 'finances/income', $income, $this->user)->assertOk()->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['id', 'external_id', 'number', 'print_url']]);
        $this->assertEquals(self::RATE, (float) Income::findOrFail($legacy->json('data.id'))->exchange_rate_sale);

        // En soles sin tipo de cambio registrado del día: 1, sin consultar fuera
        ExchangeRate::query()->where('date', date('Y-m-d'))->delete();
        $this->api('POST', 'expenses', $this->expensePayload(5, [$this->row('01', 5)], ['exchange_rate_sale' => 0]), $this->user)
            ->assertStatus(201)->assertJsonPath('data.exchange_rate_sale', 1);
    }

    public function test_anular_gasto_de_una_caja_cerrada_responde_409()
    {
        $cash = $this->openCash(50);
        $expense_id = $this->api('POST', 'expenses', $this->expensePayload(10, [$this->row('01', 10)]), $this->user)
            ->assertStatus(201)->json('data.id');
        $income_id = $this->api('POST', 'incomes', $this->incomePayload(10, [$this->row('01', 10)]), $this->user)
            ->assertStatus(201)->json('data.id');

        $cash->forceFill(['state' => false, 'time_opening' => '00:00:00', 'date_closed' => date('Y-m-d'), 'time_closed' => '23:59:59'])->save();

        $this->api('POST', "expenses/{$expense_id}/void", [], $this->user)
            ->assertStatus(409)->assertJsonPath('message', 'No se puede anular un gasto que pertenece a una caja cerrada');
        $this->assertSame('05', Expense::findOrFail($expense_id)->state_type_id);

        // Igual que el web: el ingreso sí se anula; el libro deja la reversión
        // pendiente para la siguiente caja del cajero (la cerrada no cambia).
        $this->api('POST', "incomes/{$income_id}/void", [], $this->user)->assertOk()->assertJsonPath('data.state_type_id', '11');
    }

    public function test_vendedor_solo_anula_los_suyos()
    {
        $this->openCash(50);
        $expense_id = $this->api('POST', 'expenses', $this->expensePayload(10, [$this->row('01', 10)]), $this->user)->assertStatus(201)->json('data.id');
        $income_id = $this->api('POST', 'incomes', $this->incomePayload(10, [$this->row('01', 10)]), $this->user)->assertStatus(201)->json('data.id');

        $stranger = $this->makeUser('seller');
        $this->api('POST', "expenses/{$expense_id}/void", [], $stranger)->assertStatus(403);
        $this->api('POST', "incomes/{$income_id}/void", [], $stranger)->assertStatus(403);
        $this->assertSame('05', Expense::findOrFail($expense_id)->state_type_id);
        $this->assertSame('05', Income::findOrFail($income_id)->state_type_id);

        $this->api('POST', 'expenses/999999999/void', [], $this->user)->assertStatus(404);
        $this->api('POST', 'incomes/999999999/void', [], $this->user)->assertStatus(404);

        // El administrador anula los de cualquier vendedor
        $this->api('POST', "expenses/{$expense_id}/void")->assertOk()->assertJsonPath('data.state_type_id', '11');
    }

    public function test_validaciones_responden_422_sin_guardar()
    {
        $this->openCash(100);
        $before = $this->countsOf(['expenses', 'expense_payments', 'income', 'income_payments', 'global_payments']);

        $this->api('POST', 'expenses', [], $this->user)->assertStatus(422)
            ->assertJsonValidationErrors(['expense_type_id', 'supplier_id', 'total', 'items', 'payments'], 'message');
        $this->api('POST', 'expenses', $this->expensePayload(10, [$this->row('01', 20)]), $this->user)
            ->assertStatus(422)->assertJsonValidationErrors('payments', 'message');
        $this->api('POST', 'expenses', $this->expensePayload(10, [$this->row('01', 10)], ['exchange_rate_sale' => 'abc']), $this->user)
            ->assertStatus(422)->assertJsonValidationErrors('exchange_rate_sale', 'message');
        $this->api('POST', 'expenses', $this->expensePayload(10, [$this->row('01', 10)], ['exchange_rate_sale' => -1]), $this->user)
            ->assertStatus(422)->assertJsonValidationErrors('exchange_rate_sale', 'message');

        $this->api('POST', 'incomes', [], $this->user)->assertStatus(422)
            ->assertJsonValidationErrors(['income_type_id', 'total', 'items', 'payments'], 'message');
        $this->api('POST', 'incomes', $this->incomePayload(40, [$this->row('01', 30)]), $this->user)
            ->assertStatus(422)->assertJsonValidationErrors('payments', 'message');

        $this->assertSame($before, $this->countsOf(['expenses', 'expense_payments', 'income', 'income_payments', 'global_payments']));
    }

    public function test_crear_nunca_edita_un_registro_existente()
    {
        $this->openCash(100);
        $existing = $this->newExpense(['total' => 10, 'number' => 'ORIGINAL-1']);

        $data = $this->api('POST', 'expenses', $this->expensePayload(15, [$this->row('01', 15)], ['id' => $existing->id, 'number' => 'NUEVO-1']), $this->user)
            ->assertStatus(201)->json('data');

        $this->assertNotEquals($existing->id, $data['id']);
        $this->assertSame('ORIGINAL-1', $existing->fresh()->number);
        $this->assertSame(0, ExpensePayment::where('expense_id', $existing->id)->count());
    }
}
