<?php

namespace Tests\Feature\Cash;

use App\Exceptions\CashRuleException;
use App\Models\Tenant\BankAccount;

/**
 * Reglas de destino de un pago (FinanceTrait::defaultPaymentDestination y
 * fixLegacyCashDestination): todo pago de dinero termina con un destino que
 * se puede resolver, o se rechaza con un mensaje que dice que configurar.
 *
 * Metodos del catalogo usados: 01 Efectivo (cajon), 02 Tarjeta de credito,
 * 04 Transferencia, 09 Credito (plazo), 10 Contado (condicion), 13 Yape.
 */
class PaymentDestinationRulesTest extends CashTenantTestCase
{
    private function resolve(array $row): array
    {
        return $this->finance()->defaultPaymentDestination($row);
    }

    private function assertRejected(callable $callback, string $message_part): void
    {
        try {
            $callback();
        } catch (CashRuleException $e) {
            $this->assertStringContainsString($message_part, $e->getMessage());

            return;
        }

        $this->fail("Se esperaba el rechazo: \"{$message_part}\"");
    }

    // ---------------------------------------------------------------- efectivo

    public function test_efectivo_sin_destino_con_caja_abierta_va_a_la_caja(): void
    {
        $this->openCash();

        $this->assertSame('cash', $this->resolve($this->pay('01', 10))['payment_destination_id']);
    }

    public function test_efectivo_sin_destino_ni_caja_se_rechaza_en_web_api_y_consola(): void
    {
        foreach (['asWeb', 'asApi', 'asConsole'] as $channel) {
            $this->{$channel}();
            $this->assertRejected(fn () => $this->resolve($this->pay('01', 10)), 'Abre una caja');
        }
    }

    // ---------------------------------------------------------------- billeteras y cuentas

    public function test_yape_sin_destino_con_cuenta_fija_va_a_su_cuenta(): void
    {
        $this->configureMethod('13', $this->wallet->id, null);

        foreach (['asWeb', 'asApi', 'asConsole'] as $channel) {
            $this->{$channel}();
            $this->assertSame($this->wallet->id, (int) $this->resolve($this->pay('13', 10))['payment_destination_id']);
        }
    }

    public function test_yape_sin_destino_ni_cuenta_fija_pide_configurarla_en_todo_canal(): void
    {
        foreach (['asWeb', 'asApi', 'asConsole'] as $channel) {
            $this->{$channel}();
            $this->assertRejected(fn () => $this->resolve($this->pay('13', 10)), 'Configuración → Métodos de pago');
        }
    }

    public function test_yape_con_solo_tipo_permitido_y_sin_destino_tambien_se_rechaza(): void
    {
        // "Cualquier billetera" no elige cuenta: no se adivina
        $this->configureMethod('13', null, BankAccount::TYPE_WALLET);

        $this->assertRejected(fn () => $this->resolve($this->pay('13', 10)), 'Configuración → Métodos de pago');
    }

    public function test_api_yape_con_cash_y_cuenta_fija_se_corrige_a_la_cuenta(): void
    {
        $this->asApi();
        $this->configureMethod('13', $this->wallet->id, null);

        $this->assertSame($this->wallet->id, (int) $this->resolve($this->pay('13', 10, 'cash'))['payment_destination_id']);
    }

    public function test_api_yape_con_cash_sin_cuenta_fija_pide_configurarla(): void
    {
        $this->asApi();

        $this->assertRejected(fn () => $this->resolve($this->pay('13', 10, 'cash')), 'Configuración → Métodos de pago');
    }

    public function test_web_yape_con_cash_no_se_corrige_y_la_regla_lo_rechaza(): void
    {
        $this->openCash();
        $note = $this->saleNoteWithPayments(10, []);
        $payment = $note->payments()->create($this->pay('13', 10, 'cash'));

        $row = $this->resolve($this->pay('13', 10, 'cash'));
        $this->assertSame('cash', $row['payment_destination_id']);

        $this->assertRejected(fn () => $this->finance()->createGlobalPayment($payment, $row), 'no pasa por el cajón');
    }

    public function test_api_efectivo_con_cash_no_se_toca(): void
    {
        $this->asApi();

        $this->assertSame('cash', $this->resolve($this->pay('01', 10, 'cash'))['payment_destination_id']);
    }

    // ---------------------------------------------------------------- condiciones y datos invalidos

    public function test_plazo_de_credito_como_fila_de_pago_se_rechaza(): void
    {
        // Dejaba el comprobante saldado sin dinero y bloqueaba el cobro real
        $this->assertRejected(fn () => $this->resolve($this->pay('09', 10)), 'plazo de crédito');
    }

    public function test_condicion_contado_sin_destino_se_rechaza(): void
    {
        $this->assertRejected(fn () => $this->resolve($this->pay('10', 10)), 'condición de pago');
    }

    public function test_pago_sin_metodo_se_rechaza(): void
    {
        $this->assertRejected(fn () => $this->resolve($this->pay('', 10)), 'método de pago');
    }

    public function test_metodo_inexistente_se_rechaza(): void
    {
        $this->assertRejected(fn () => $this->resolve($this->pay('ZZ', 10)), 'no existe');
    }

    // ---------------------------------------------------------------- destino explicito (createGlobalPayment)

    private function paymentRow(string $method, $destination)
    {
        $this->openCash();
        $note = $this->saleNoteWithPayments(10, []);

        return [$note->payments()->create($this->pay($method, 10, $destination)), $this->pay($method, 10, $destination)];
    }

    public function test_cuenta_inexistente_se_rechaza(): void
    {
        [$payment, $row] = $this->paymentRow('13', 999999);

        $this->assertRejected(fn () => $this->finance()->createGlobalPayment($payment, $row), 'no existe');
    }

    public function test_cuenta_distinta_a_la_fija_se_rechaza(): void
    {
        $this->configureMethod('13', $this->wallet->id, null);
        [$payment, $row] = $this->paymentRow('13', $this->bank->id);

        $this->expectException(CashRuleException::class);
        $this->finance()->createGlobalPayment($payment, $row);
    }

    public function test_cuenta_de_otro_tipo_que_el_permitido_se_rechaza(): void
    {
        $this->configureMethod('13', null, BankAccount::TYPE_WALLET);
        [$payment, $row] = $this->paymentRow('13', $this->bank->id);

        $this->assertRejected(fn () => $this->finance()->createGlobalPayment($payment, $row), 'billetera');
    }

    public function test_cuenta_que_no_recibe_cobros_se_rechaza(): void
    {
        [$payment, $row] = $this->paymentRow('04', $this->company_card->id);

        $this->assertRejected(fn () => $this->finance()->createGlobalPayment($payment, $row), 'no recibe cobros');
    }

    public function test_efectivo_a_una_cuenta_se_rechaza(): void
    {
        [$payment, $row] = $this->paymentRow('01', $this->bank->id);

        $this->assertRejected(fn () => $this->finance()->createGlobalPayment($payment, $row), 'es efectivo');
    }

    public function test_cuenta_de_otra_moneda_se_rechaza(): void
    {
        $usd = $this->makeAccount(BankAccount::TYPE_BANK, 'TEST USD', ['currency_type_id' => 'USD']);
        [$payment, $row] = $this->paymentRow('04', $usd->id);

        $this->expectException(CashRuleException::class);
        $this->finance()->createGlobalPayment($payment, $row);
    }

    public function test_cuenta_de_otra_sucursal_se_rechaza(): void
    {
        $other = \App\Models\Tenant\Establishment::where('id', '!=', $this->user->establishment_id)->value('id');

        if (!$other) {
            $this->markTestSkipped('El tenant tiene una sola sucursal');
        }

        $account = $this->makeAccount(BankAccount::TYPE_BANK, 'TEST OTRA SUCURSAL', ['establishment_id' => $other]);
        [$payment, $row] = $this->paymentRow('04', $account->id);

        $this->assertRejected(fn () => $this->finance()->createGlobalPayment($payment, $row), 'Elige una cuenta de tu sucursal');
    }
}
