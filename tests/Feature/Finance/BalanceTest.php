<?php

namespace Tests\Feature\Finance;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Cash;
use App\Models\Tenant\CashMovement;
use App\Models\Tenant\PurchaseSettlementPayment;
use App\Models\Tenant\TransferAccountPayment;
use App\Services\Tenant\CashLedger;
use Illuminate\Http\Request;
use Modules\Finance\Http\Controllers\BalanceController;
use Modules\Finance\Models\GlobalPayment;
use Tests\Feature\Cash\CashTenantTestCase;

/**
 * Finanzas -> Balance: la caja sale del libro de caja (cuadra con el arqueo),
 * los bancos arrastran el saldo anterior al periodo y los traspasos se validan
 * en el servidor.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Finance/BalanceTest.php
 */
class BalanceTest extends CashTenantTestCase
{
    /**
     * El id de Yape cambia segun el tenant (en macot el 13 es "A 7 dias").
     */
    private function yape(): string
    {
        return \App\Models\Tenant\PaymentMethodType::where('description', 'like', '%yape%')->value('id') ?: '13';
    }

    private function request(array $overrides = []): array
    {
        return array_merge([
            'period' => 'date',
            'date_start' => date('Y-m-d'),
            'date_end' => date('Y-m-d'),
            'month_start' => null,
            'month_end' => null,
            'currency_type_id' => 'PEN',
        ], $overrides);
    }

    private function records(array $overrides = [])
    {
        return (new BalanceController())->getRecords($this->request($overrides));
    }

    private function row($records, $id): ?array
    {
        return collect($records)->first(fn ($row) => (string) $row['id'] === (string) $id);
    }

    private function cashRow(array $overrides = []): array
    {
        return $this->row($this->records($overrides), 'cash');
    }

    private function transfer(string $from, string $to, float $amount, ?float $received = null): array
    {
        $request = Request::create('/finances/balance/transfer', 'POST', ['data' => [
            'from' => $from,
            'to' => $to,
            'amount_transform_temp' => $amount,
            'amount_transform' => $received ?? $amount,
        ]]);

        return (new BalanceController())->makeTransfer($request);
    }

    // ---------------------------------------------------------------- caja

    public function test_caja_general_es_la_suma_del_arqueo_de_las_cajas_activas(): void
    {
        $before = $this->cashRow();
        $before_usd = $this->cashRow(['currency_type_id' => 'USD']);

        $this->configureMethod($this->yape(), $this->wallet->id, null);
        $this->openCash(100);
        $this->saleNoteWithPayments(80, [
            $this->pay('01', 50),
            $this->pay($this->yape(), 30),
        ]);

        $after = $this->cashRow();

        $this->assertEquals(100.0, round($after['initial_balance'] - $before['initial_balance'], 2), 'El saldo inicial de la caja entra');
        $this->assertEquals(50.0, round($after['sale_note_payment'] - $before['sale_note_payment'], 2), 'Solo el efectivo de la nota');
        $this->assertEquals(0.0, round($after['income_payment'] - $before['income_payment'], 2), 'El saldo inicial ya no se repite en Ingresos');
        $this->assertEquals(150.0, round($after['balance'] - $before['balance'], 2));

        $ledger = app(CashLedger::class);
        $expected = collect($ledger->activeCashIds(date('Y-m-d'), date('Y-m-d')))
            ->sum(fn ($id) => $ledger->balance(Cash::find($id))['expected_cash']);
        $this->assertEquals(round($expected, 2), (float) $after['balance'], 'CAJA GENERAL cuadra con el arqueo de las cajas activas');

        $after_usd = $this->cashRow(['currency_type_id' => 'USD']);
        $this->assertEquals((float) $before_usd['balance'], (float) $after_usd['balance'], 'Los soles no se convierten a dolares');
    }

    public function test_caja_abierta_de_dias_anteriores_lleva_lo_previo_al_saldo_inicial(): void
    {
        $yesterday = now()->subDay();
        $cash = $this->openCash(100);
        $cash->update(['date_opening' => $yesterday->format('Y-m-d')]);
        CashMovement::where('cash_id', $cash->id)->update(['occurred_at' => $yesterday]);

        $day1_before = $this->cashRow(['date_start' => $yesterday->format('Y-m-d'), 'date_end' => $yesterday->format('Y-m-d')]);
        $today_before = $this->cashRow();

        $this->saleNoteWithPayments(50, [$this->pay('01', 50)]);

        $day1 = $this->cashRow(['date_start' => $yesterday->format('Y-m-d'), 'date_end' => $yesterday->format('Y-m-d')]);
        $today = $this->cashRow();

        $this->assertEquals((float) $day1_before['balance'], (float) $day1['balance'], 'La venta de hoy no entra en el dia anterior');
        $this->assertEquals(50.0, round($today['sale_note_payment'] - $today_before['sale_note_payment'], 2), 'Las columnas son solo del periodo');
        $this->assertEquals(50.0, round($today['balance'] - $today_before['balance'], 2));
        $this->assertEquals(
            round((float) $today['initial_balance'] + (float) $today['sale_note_payment'] + (float) $today['document_payment'] + (float) $today['income_payment']
                + (float) $today['quotation_payment'] + (float) $today['contract_payment'] + (float) $today['technical_service_payment'] + (float) $today['transfer_beween_account']
                - (float) $today['purchase_payment'] - (float) $today['expense_payment'], 2),
            (float) $today['balance'],
            'S. Inicial + columnas = saldo'
        );

        $ledger = app(CashLedger::class);
        $arqueo = collect($ledger->activeCashIds(date('Y-m-d'), date('Y-m-d')))
            ->sum(fn ($id) => $ledger->balance(Cash::find($id))['expected_cash']);
        $this->assertEquals(round($arqueo, 2), (float) $today['balance'], 'El saldo de hoy es el arqueo');
    }

    public function test_cobro_no_efectivo_con_destino_caja_va_aparte_y_no_suma(): void
    {
        $cash = $this->openCash();
        $controller = new BalanceController();
        $before = $controller->setTotals([], $this->records());

        // Dato antiguo: un Yape guardado con destino caja.
        CashMovement::create([
            'cash_id' => $cash->id,
            'occurred_at' => now(),
            'direction' => CashMovement::DIRECTION_INCOME,
            'nature' => CashMovement::NATURE_OTHER,
            'concept' => CashMovement::CONCEPT_CASH_SALE,
            'payment_method_type_id' => $this->yape(),
            'source_type' => \App\Models\Tenant\DocumentPayment::class,
            'source_id' => 999999999,
            'currency_type_id' => 'PEN',
            'exchange_rate' => 1,
            'amount' => 25,
            'amount_pen' => 25,
            'status' => CashMovement::STATUS_ACTIVE,
            'destination_type' => Cash::class,
            'destination_id' => $cash->id,
            'destination_name' => 'Caja',
            'destination_kind' => 'cash',
        ]);

        $records = $this->records();
        $misfiled = $this->row($records, 'cash_misfiled');

        $this->assertNotNull($misfiled, 'Se muestra para poder corregirlo');
        $this->assertTrue($misfiled['excluded_from_totals']);
        $this->assertGreaterThanOrEqual(25.0, (float) $misfiled['document_payment']);

        $after = $controller->setTotals([], $records);
        $this->assertEquals($before['totals']['t_balance'], $after['totals']['t_balance'], 'No suma al saldo');
    }

    // ---------------------------------------------------------------- ventas

    private function money($row, string $key): float
    {
        return $row ? (float) str_replace(',', '', $row[$key]) : 0.0;
    }

    public function test_venta_con_transferencia_al_banco_suma_en_su_fila_y_no_en_caja(): void
    {
        $this->openCash();
        $before = $this->records();

        $this->documentWithPayments(100, [$this->pay('04', 100, $this->bank->id)]);

        $after = $this->records();
        $bank_before = $this->row($before, $this->bank->id);
        $bank_after = $this->row($after, $this->bank->id);

        $this->assertEquals(100.0, round($this->money($bank_after, 'document_payment') - $this->money($bank_before, 'document_payment'), 2));
        $this->assertEquals(100.0, round($this->money($bank_after, 'balance') - $this->money($bank_before, 'balance'), 2));
        $this->assertEquals($this->money($this->row($before, 'cash'), 'balance'), $this->money($this->row($after, 'cash'), 'balance'), 'No entra a la caja');
        $this->assertEquals($this->money($this->row($before, 'cash_misfiled'), 'balance'), $this->money($this->row($after, 'cash_misfiled'), 'balance'), 'No es un cobro mal registrado');
    }

    public function test_venta_mixta_reparte_el_efectivo_a_caja_y_el_yape_a_su_cuenta(): void
    {
        $this->configureMethod($this->yape(), $this->wallet->id, null);
        $this->openCash();
        $before = $this->records();

        $this->saleNoteWithPayments(80, [$this->pay('01', 50), $this->pay($this->yape(), 30)]);

        $after = $this->records();
        $this->assertEquals(50.0, round($this->money($this->row($after, 'cash'), 'sale_note_payment') - $this->money($this->row($before, 'cash'), 'sale_note_payment'), 2));
        $this->assertEquals(30.0, round($this->money($this->row($after, $this->wallet->id), 'sale_note_payment') - $this->money($this->row($before, $this->wallet->id), 'sale_note_payment'), 2));

        $controller = new BalanceController();
        $this->assertEquals(80.0, round(
            (float) str_replace(',', '', $controller->setTotals([], $after)['totals']['t_balance'])
            - (float) str_replace(',', '', $controller->setTotals([], $before)['totals']['t_balance']), 2), 'El total crece lo cobrado');
    }

    public function test_venta_anulada_sale_del_banco_y_de_la_caja(): void
    {
        $this->openCash();
        $before = $this->records();

        $document = $this->documentWithPayments(100, [$this->pay('01', 40), $this->pay('04', 60, $this->bank->id)]);
        $document->state_type_id = '11';
        $document->save();

        $after = $this->records();
        $this->assertEquals($this->money($this->row($before, $this->bank->id), 'balance'), $this->money($this->row($after, $this->bank->id), 'balance'), 'El banco no conserva el cobro anulado');
        $this->assertEquals($this->money($this->row($before, 'cash'), 'balance'), $this->money($this->row($after, 'cash'), 'balance'), 'La caja no conserva el efectivo anulado');
    }

    public function test_el_modal_de_traspaso_muestra_el_saldo_del_balance(): void
    {
        $this->openCash();
        $this->documentWithPayments(100, [$this->pay('04', 100, $this->bank->id)]);
        $voided = $this->documentWithPayments(40, [$this->pay('04', 40, $this->bank->id)]);
        $voided->state_type_id = '11';
        $voided->save();

        $modal = collect((new BalanceController())->getBankAcounts()['banks'])->firstWhere('id', "B:{$this->bank->id}");
        $row = $this->row($this->records(), $this->bank->id);

        $this->assertEquals(100.0, (float) $modal['balance'], 'El cobro anulado no cuenta en el modal');
        $this->assertEquals($this->money($row, 'balance'), (float) $modal['balance']);
    }

    public function test_el_saldo_final_de_un_dia_es_el_inicial_del_siguiente(): void
    {
        $this->openCash();
        $yesterday = now()->subDay()->format('Y-m-d');
        $today = date('Y-m-d');

        $old = $this->pay('04', 70, $this->bank->id);
        $old['date_of_payment'] = $yesterday;
        $this->documentWithPayments(70, [$old]);
        $this->documentWithPayments(30, [$this->pay('04', 30, $this->bank->id)]);

        $day1 = $this->row($this->records(['date_start' => $yesterday, 'date_end' => $yesterday]), $this->bank->id);
        $day2 = $this->row($this->records(), $this->bank->id);
        $both = $this->row($this->records(['period' => 'between_dates', 'date_start' => $yesterday, 'date_end' => $today]), $this->bank->id);

        $this->assertEquals($this->money($day1, 'balance'), $this->money($day2, 'initial_balance'));
        $this->assertEquals(30.0, $this->money($day2, 'document_payment'));
        $this->assertEquals($this->money($both, 'balance'), $this->money($day2, 'balance'), 'Dos dias juntos = el segundo con arrastre');
    }

    // ---------------------------------------------------------------- bancos

    public function test_liquidacion_de_compra_resta_en_el_banco(): void
    {
        $record = new \App\Models\Tenant\PurchaseSettlement();
        $record->currency_type_id = 'PEN';
        $record->exchange_rate_sale = 1;

        $payment = new PurchaseSettlementPayment();
        $payment->payment = 40;
        $payment->setRelation('associated_record_payment', $record);

        $global = new GlobalPayment(['payment_type' => PurchaseSettlementPayment::class]);
        $global->setRelation('payment', $payment);

        $this->bank->setRelation('global_destination', new \Illuminate\Database\Eloquent\Collection([$global]));
        $this->bank->setRelation('bank', null);

        $row = $this->finance()->getBalanceByBankAcounts(collect([$this->bank]), 'PEN')->first();

        $this->assertEquals(40.0, (float) $row['purchase_payment']);
        $this->assertEquals(-40.0, (float) $row['balance']);
    }

    public function test_prestamos_se_unen_por_su_prestamo(): void
    {
        $sql = $this->bank->bank_loan_items()->toSql();

        $this->assertStringContainsString('`bank_loans`.`id` = `bank_loan_items`.`bank_loan_id`', $sql);
    }

    public function test_banco_arrastra_el_saldo_anterior_al_periodo(): void
    {
        $this->bank->update(['initial_balance' => 10]);

        foreach ([[200, now()->subDays(10)], [50, now()], [70, now()->addDays(5)]] as [$amount, $date]) {
            $transfer = new TransferAccountPayment();
            $transfer->forceFill([
                'origin_id' => $this->wallet->id,
                'origin_type' => BankAccount::class,
                'destiny_id' => $this->bank->id,
                'destiny_type' => BankAccount::class,
                'amount' => $amount,
                'date_of_movement' => $date,
                'user_id' => $this->user->id,
            ])->save();
        }

        $row = $this->row($this->records(), $this->bank->id);

        $this->assertEquals(210.0, (float) $row['initial_balance'], 'Saldo inicial + traspaso anterior');
        $this->assertEquals(50.0, (float) $row['transfer_beween_account'], 'Solo el traspaso del periodo');
        $this->assertEquals(260.0, (float) $row['balance'], 'El traspaso futuro no entra');
    }

    // ---------------------------------------------------------------- traspasos

    public function test_traspaso_con_monto_cero_se_rechaza(): void
    {
        $cash = $this->openCash(100);

        $result = $this->transfer("C:{$cash->id}", "B:{$this->bank->id}", 0);

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('mayor que cero', $result['message']);
    }

    public function test_traspaso_a_la_misma_cuenta_se_rechaza(): void
    {
        $this->bank->update(['initial_balance' => 500]);

        $result = $this->transfer("B:{$this->bank->id}", "B:{$this->bank->id}", 10);

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('misma', $result['message']);
    }

    public function test_traspaso_desde_caja_no_supera_el_efectivo(): void
    {
        $cash = $this->openCash(100);

        $result = $this->transfer("C:{$cash->id}", "B:{$this->bank->id}", 150);

        $this->assertFalse($result['success']);
        $this->assertEquals(100.0, $this->balance($cash)['expected_cash']);
    }

    public function test_traspaso_desde_banco_no_supera_su_saldo(): void
    {
        $this->bank->update(['initial_balance' => 30]);

        $result = $this->transfer("B:{$this->bank->id}", "B:{$this->wallet->id}", 50);

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('saldo', $result['message']);
    }

    public function test_traspaso_de_caja_a_banco_cuadra_en_el_libro_y_en_el_banco(): void
    {
        $cash = $this->openCash(100);

        // El navegador manda un monto recibido distinto: se ignora en la misma moneda.
        $result = $this->transfer("C:{$cash->id}", "B:{$this->bank->id}", 60, 999);

        $this->assertTrue($result['success'], $result['message'] ?? '');
        $this->assertEquals(40.0, $this->balance($cash)['expected_cash'], 'Sale del efectivo de la caja');

        $row = $this->row($this->records(), $this->bank->id);
        $this->assertEquals(60.0, (float) $row['transfer_beween_account']);
        $this->assertEquals(60.0, (float) $row['balance']);
    }
}
