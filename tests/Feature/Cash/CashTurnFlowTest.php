<?php

namespace Tests\Feature\Cash;

use App\Exceptions\CashRuleException;
use App\Models\Tenant\CashMovement;
use App\Services\Tenant\CashLedger;
use Modules\CashReport\Services\Builders\CashBookBuilder;
use Modules\CashReport\Services\CashReportRegistry;

/**
 * Flujo completo de un cobro: comprobante -> pago -> global_payment ->
 * libro del turno (cash_movements) -> balance -> reporte de cierre.
 *
 * Invariantes que se comprueban:
 *  - todo pago de dinero tiene global_payment (destino);
 *  - el efectivo suma al arqueo y lo demas no, pero ambos son venta del turno;
 *  - lo que no esta en el cajon se agrupa por su cuenta de destino;
 *  - el reporte de cierre dice lo mismo que el balance del libro;
 *  - un comprobante rechazado no deja nada guardado.
 */
class CashTurnFlowTest extends CashTenantTestCase
{
    private function report($cash): array
    {
        return app(CashBookBuilder::class)->build($cash->fresh(), ['type' => CashReportRegistry::TYPE_CLOSE])['data'];
    }

    private function destinationIncome(array $balance, string $name): float
    {
        return (float) collect($balance['by_destination'])->where('name', $name)->sum('income');
    }

    // ---------------------------------------------------------------- venta mixta

    public function test_nota_de_venta_mixta_cuadra_en_turno_libro_y_reporte(): void
    {
        $cash = $this->openCash(100);
        $this->configureMethod('13', $this->wallet->id, null);

        // Yape sin destino (cuenta fija) y tarjeta con su pasarela explicita
        $note = $this->saleNoteWithPayments(100, [
            $this->pay('01', 50),
            $this->pay('13', 30),
            $this->pay('02', 20, $this->gateway->id),
        ]);

        $this->assertEveryPaymentHasDestination($note);

        foreach ($note->payments as $payment) {
            $movement = $this->movementOf($payment);
            $this->assertNotNull($movement, "El pago {$payment->payment_method_type_id} no entro al turno");
            $this->assertSame($cash->id, (int) $movement->cash_id);
            $this->assertSame(
                $payment->payment_method_type_id === '01' ? CashMovement::NATURE_CASH : CashMovement::NATURE_OTHER,
                $movement->nature
            );
        }

        $balance = $this->balance($cash);
        $this->assertEquals(150.0, $balance['expected_cash'], 'Arqueo: apertura + solo el efectivo');
        $this->assertEquals(50.0, $balance['other_income'], 'Yape + tarjeta fuera del cajon');
        $this->assertEquals(30.0, $this->destinationIncome($balance, 'TEST YAPE'));
        $this->assertEquals(20.0, $this->destinationIncome($balance, 'TEST NIUBIZ'));

        $report = $this->report($cash);
        $this->assertEquals(50.0, $report['turn_totals']['cash']['income']);
        $this->assertEquals(50.0, $report['turn_totals']['other']['income']);
        $this->assertEquals(100.0, $report['turn_totals']['total']['income'], 'Venta del turno = total de la nota');
        $this->assertEquals(150.0, $report['arqueo']['beginning_balance'] + $report['arqueo']['cash_income']);
        $this->assertEquals($balance['by_destination'], $report['destinations']);

        // El saldo de las cuentas (Finanzas) recibe lo mismo que el turno informa
        $this->assertEquals(30.0, $this->accountIncome($this->wallet));
        $this->assertEquals(20.0, $this->accountIncome($this->gateway));
    }

    public function test_boleta_mixta_por_api_con_cash_heredado_cuadra(): void
    {
        $cash = $this->openCash();
        $this->configureMethod('13', $this->wallet->id, null);
        $this->asApi();

        // Cliente antiguo: manda 'cash' para todo
        $document = $this->documentWithPayments(70, [
            $this->pay('01', 40, 'cash'),
            $this->pay('13', 30, 'cash'),
        ]);

        $this->assertEveryPaymentHasDestination($document);

        $yape = $document->payments->firstWhere('payment_method_type_id', '13');
        $this->assertSame($this->wallet->id, (int) $this->globalPaymentOf($yape)->destination_id, 'El Yape fue corregido a su cuenta');

        $balance = $this->balance($cash);
        $this->assertEquals(40.0, $balance['expected_cash'], 'El Yape no infla el arqueo');
        $this->assertEquals(30.0, $balance['other_income']);
        $this->assertEquals(70.0, $this->report($cash)['turn_totals']['total']['income']);
    }

    // ---------------------------------------------------------------- vuelto

    public function test_vuelto_solo_descuenta_del_efectivo(): void
    {
        $cash = $this->openCash();
        $this->configureMethod('13', $this->wallet->id, null);

        // Total 80: Yape 30 + efectivo 60 -> vuelto 10
        $note = $this->saleNoteWithPayments(80, [
            $this->pay('13', 30),
            $this->pay('01', 60),
        ]);

        $this->assertEquals(50.0, (float) $note->payments->firstWhere('payment_method_type_id', '01')->payment);

        $balance = $this->balance($cash);
        $this->assertEquals(50.0, $balance['expected_cash']);
        $this->assertEquals(30.0, $balance['other_income']);
        $this->assertEquals(80.0, $this->report($cash)['turn_totals']['total']['income']);
    }

    // ---------------------------------------------------------------- rechazos atomicos

    public function test_yape_sin_cuenta_rechaza_toda_la_nota_sin_dejar_datos(): void
    {
        $cash = $this->openCash();

        $error = $this->attempt(fn () => $this->saleNoteWithPayments(80, [
            $this->pay('01', 50),
            $this->pay('13', 30),
        ]));

        $this->assertInstanceOf(CashRuleException::class, $error);
        $this->assertStringContainsString('Configuración → Métodos de pago', $error->getMessage());
        $this->assertEquals(0.0, $this->balance($cash)['expected_cash'], 'El efectivo de la venta rechazada no quedo en la caja');
    }

    public function test_api_yape_cash_sin_cuenta_rechaza_la_boleta_sin_dejar_datos(): void
    {
        $this->openCash();
        $this->asApi();

        $error = $this->attempt(fn () => $this->documentWithPayments(30, [$this->pay('13', 30, 'cash')]));

        $this->assertInstanceOf(CashRuleException::class, $error);
    }

    public function test_api_efectivo_sin_caja_rechaza_la_boleta(): void
    {
        $this->asApi();

        $error = $this->attempt(fn () => $this->documentWithPayments(30, [$this->pay('01', 30)]));

        $this->assertInstanceOf(CashRuleException::class, $error);
        $this->assertStringContainsString('Abre una caja', $error->getMessage());
    }

    public function test_api_efectivo_cash_sin_caja_rechaza_la_boleta(): void
    {
        $this->asApi();

        $error = $this->attempt(fn () => $this->documentWithPayments(30, [$this->pay('01', 30, 'cash')]));

        $this->assertInstanceOf(CashRuleException::class, $error);
        $this->assertStringContainsString('caja', $error->getMessage());
    }

    // ---------------------------------------------------------------- turno

    public function test_cajero_web_sin_caja_no_puede_cobrar_yape(): void
    {
        $this->configureMethod('13', $this->wallet->id, null);

        $error = $this->attempt(fn () => $this->documentWithPayments(30, [$this->pay('13', 30)]));

        $this->assertInstanceOf(CashRuleException::class, $error);
        $this->assertStringContainsString('Abre una caja', $error->getMessage());
    }

    public function test_api_yape_sin_caja_se_rechaza(): void
    {
        $this->configureMethod('13', $this->wallet->id, null);
        $this->asApi();

        $error = $this->attempt(fn () => $this->documentWithPayments(30, [$this->pay('13', 30)]));

        $this->assertInstanceOf(CashRuleException::class, $error);
        $this->assertStringContainsString('Abre una caja', $error->getMessage());
        $this->assertEquals(0.0, $this->accountIncome($this->wallet));
    }

    public function test_administrador_sin_caja_tampoco_cobra_yape(): void
    {
        $admin = $this->makeUser('admin');
        \Illuminate\Support\Facades\Auth::login($admin);
        $this->user = $admin;
        $this->configureMethod('13', $this->wallet->id, null);

        $error = $this->attempt(fn () => $this->documentWithPayments(30, [$this->pay('13', 30)]));

        $this->assertInstanceOf(CashRuleException::class, $error);
        $this->assertStringContainsString('Abre una caja', $error->getMessage());
    }

    public function test_api_yape_con_caja_entra_al_turno_de_quien_cobra(): void
    {
        $cash = $this->openCash();
        $this->configureMethod('13', $this->wallet->id, null);
        $this->asApi();

        $document = $this->documentWithPayments(30, [$this->pay('13', 30)]);

        $this->assertSame($cash->id, (int) $this->movementOf($document->payments->first())->cash_id);
        $this->assertEquals(30.0, $this->balance($cash)['other_income']);
    }

    public function test_cobro_registrado_con_caja_abierta_va_a_ese_turno(): void
    {
        $other_user = $this->makeUser('seller');
        $other_cash = $this->openCash(0, $other_user);
        $cash = $this->openCash();
        $this->configureMethod('13', $this->wallet->id, null);

        $note = $this->saleNoteWithPayments(30, [$this->pay('13', 30)]);

        $this->assertSame($cash->id, (int) $this->movementOf($note->payments->first())->cash_id);
        $this->assertEquals(0.0, $this->balance($other_cash)['other_income'], 'No se cuela en la caja de otro usuario');
    }

    // ---------------------------------------------------------------- credito

    public function test_venta_al_credito_no_entra_al_turno_como_dinero(): void
    {
        $cash = $this->openCash();

        // El credito va en la cabecera y las cuotas: sin filas de pago
        $document = $this->documentWithPayments(50, []);

        $this->assertCount(0, $document->payments);
        $balance = $this->balance($cash);
        $this->assertEquals(0.0, $balance['expected_cash']);
        $this->assertEquals(0.0, $balance['other_income']);
    }

    public function test_fila_de_pago_credito_rechaza_el_comprobante(): void
    {
        $this->openCash();

        $error = $this->attempt(fn () => $this->documentWithPayments(50, [$this->pay('09', 50)]));

        $this->assertInstanceOf(CashRuleException::class, $error);
    }

    /**
     * Cobro posterior (Cuentas por cobrar / app movil): mismo camino que
     * DocumentPaymentController::store.
     */
    public function test_cobro_de_credito_con_yape_es_cobranza_del_turno_fuera_del_arqueo(): void
    {
        $cash = $this->openCash();
        $this->configureMethod('13', $this->wallet->id, null);
        // Venta al credito real: sin filas de pago, solo saldo pendiente
        $document = $this->documentWithPayments(50, []);

        $row = $this->pay('13', 50, $this->wallet->id) + ['document_id' => $document->id];
        $payment = \App\Models\Tenant\DocumentPayment::create($row);
        $finance = $this->finance();
        $finance->createGlobalPayment($payment, $row);
        $finance->createCashDocumentPayment($payment, true);

        $movement = $this->movementOf($payment);
        $this->assertNotNull($movement);
        $this->assertSame($cash->id, (int) $movement->cash_id);
        $this->assertSame(CashMovement::NATURE_OTHER, $movement->nature);

        $balance = $this->balance($cash);
        $this->assertEquals(0.0, $balance['expected_cash']);
        $this->assertEquals(50.0, $balance['other_income']);
        $this->assertEquals(50.0, $this->destinationIncome($balance, 'TEST YAPE'));
    }

    public function test_cobro_posterior_yape_a_caja_se_rechaza(): void
    {
        $this->openCash();
        $document = $this->documentWithPayments(50, []);

        $row = $this->pay('13', 50, 'cash') + ['document_id' => $document->id];

        $error = $this->attempt(function () use ($row) {
            $payment = \App\Models\Tenant\DocumentPayment::create($row);
            $this->finance()->createGlobalPayment($payment, $row);
        });

        $this->assertInstanceOf(CashRuleException::class, $error);
    }

    // ---------------------------------------------------------------- anulacion

    public function test_nota_anulada_sale_del_arqueo_y_del_reporte(): void
    {
        $cash = $this->openCash();
        $this->configureMethod('13', $this->wallet->id, null);

        $note = $this->saleNoteWithPayments(80, [$this->pay('01', 50), $this->pay('13', 30)]);
        $this->assertEquals(50.0, $this->balance($cash)['expected_cash']);

        $note->state_type_id = '11';
        $note->save();

        $balance = $this->balance($cash);
        $this->assertEquals(0.0, $balance['expected_cash']);
        $this->assertEquals(0.0, $balance['other_income']);
        $this->assertSame(2, $balance['voided_count']);
        $this->assertEquals(0.0, $this->report($cash)['turn_totals']['total']['income']);
    }

    // ---------------------------------------------------------------- integridad del reporte

    public function test_el_reporte_repone_un_movimiento_perdido(): void
    {
        $cash = $this->openCash();
        $this->configureMethod('13', $this->wallet->id, null);

        $note = $this->saleNoteWithPayments(80, [$this->pay('01', 50), $this->pay('13', 30)]);

        // Simula un cobro que no paso por el observador
        CashMovement::where('cash_id', $cash->id)
            ->where('source_type', get_class($note->payments->first()))
            ->whereIn('source_id', $note->payments->pluck('id'))
            ->delete();

        $report = $this->report($cash);
        $this->assertEquals(50.0, $report['turn_totals']['cash']['income']);
        $this->assertEquals(30.0, $report['turn_totals']['other']['income']);
    }

    public function test_metodos_y_destinos_del_reporte_suman_lo_mismo_que_el_turno(): void
    {
        $cash = $this->openCash(20);
        $this->configureMethod('13', $this->wallet->id, null);

        $this->saleNoteWithPayments(60, [$this->pay('01', 60)]);
        $this->saleNoteWithPayments(45, [$this->pay('13', 45)]);
        $this->documentWithPayments(35, [$this->pay('02', 15, $this->gateway->id), $this->pay('04', 20, $this->bank->id)]);

        $balance = $this->balance($cash);
        $by_method = round(collect($balance['by_method'])->sum('income'), 2);
        $by_destination = round(collect($balance['by_destination'])->sum('income'), 2);

        $this->assertEquals(140.0, $by_method, 'Por metodo = todo lo cobrado');
        $this->assertEquals(80.0, $by_destination, 'Por destino = solo lo que no esta en el cajon');
        $this->assertEquals(80.0, $balance['expected_cash'], 'Apertura 20 + efectivo 60');

        $report = $this->report($cash);
        $this->assertEquals($by_method, $report['turn_totals']['total']['income']);
        $this->assertEquals(
            round($report['turn_totals']['cash']['income'] + $by_destination, 2),
            $report['turn_totals']['total']['income']
        );
    }

    // ---------------------------------------------------------------- caja cerrada

    public function test_no_se_edita_un_pago_de_una_caja_cerrada(): void
    {
        $cash = $this->openCash();
        $note = $this->saleNoteWithPayments(50, [$this->pay('01', 50)]);
        $payment = $note->payments->first();

        $cash->state = false;
        $cash->save();

        $this->expectException(CashRuleException::class);
        app(CashLedger::class)->assertNotInClosedCash(get_class($payment), $payment->id, 'editar');
    }
}
