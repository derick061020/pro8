<?php

namespace Tests\Unit;

use App\Models\Tenant\Cash;
use App\Models\Tenant\CashMovement;
use App\Services\Tenant\CashLedger;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * Fija el calculo del saldo y los invariantes del libro.
 *
 * Antes existian cinco calculos distintos del mismo saldo. Estas pruebas
 * aseguran que el que queda no vuelva a desviarse.
 */
class CashLedgerBalanceTest extends TestCase
{
    private CashLedger $ledger;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.connections.tenant' => [
                'driver' => 'sqlite',
                'database' => ':memory:',
                'prefix' => '',
            ],
        ]);

        $schema = Schema::connection('tenant');

        $schema->create('cash_movements', function ($table) {
            $table->increments('id');
            $table->unsignedInteger('cash_id');
            $table->dateTime('occurred_at');
            $table->date('date_of_payment')->nullable();
            $table->string('direction');
            $table->string('nature');
            $table->string('destination_type')->nullable();
            $table->unsignedInteger('destination_id')->nullable();
            $table->string('destination_name')->nullable();
            $table->string('destination_kind')->nullable();
            $table->string('concept');
            $table->boolean('is_prior_collection')->default(false);
            $table->unsignedInteger('origin_cash_id')->nullable();
            $table->string('payment_method_type_id')->nullable();
            $table->string('source_type')->nullable();
            $table->unsignedInteger('source_id')->nullable();
            $table->string('currency_type_id')->default('PEN');
            $table->decimal('exchange_rate', 12, 6)->default(1);
            $table->decimal('document_exchange_rate', 12, 6)->nullable();
            $table->decimal('amount', 14, 4);
            $table->decimal('amount_pen', 14, 4);
            $table->string('status')->default('active');
            $table->timestamp('voided_at')->nullable();
            $table->string('voided_reason')->nullable();
            $table->unsignedInteger('user_id')->nullable();
            $table->string('reference')->nullable();
            $table->string('description')->nullable();
            $table->string('document_type_description')->nullable();
            $table->string('counterparty_name')->nullable();
            $table->string('counterparty_number')->nullable();
            $table->date('date_of_issue')->nullable();
            $table->decimal('source_total', 14, 4)->nullable();
            $table->timestamps();

            $table->unique(['source_type', 'source_id']);
        });

        // Anular consulta si la caja esta cerrada: una caja cerrada no se toca.
        $schema->create('cash', function ($table) {
            $table->increments('id');
            $table->unsignedInteger('user_id')->nullable();
            $table->boolean('state')->default(true);
            $table->decimal('beginning_balance', 12, 2)->default(0);
            $table->decimal('beginning_balance_usd', 12, 2)->default(0);
            $table->timestamps();
        });

        $schema->create('cash_pending_adjustments', function ($table) {
            $table->increments('id');
            $table->unsignedInteger('cash_movement_id')->unique();
            $table->unsignedInteger('user_id')->nullable();
            $table->boolean('voided');
            $table->string('reason')->nullable();
            $table->timestamps();
        });

        $schema->create('users', function ($table) {
            $table->increments('id');
            $table->string('name')->nullable();
        });

        $this->ledger = new CashLedger();
    }

    protected function tearDown(): void
    {
        Schema::connection('tenant')->dropIfExists('cash_movements');
        Schema::connection('tenant')->dropIfExists('cash');
        Schema::connection('tenant')->dropIfExists('users');
        Schema::connection('tenant')->dropIfExists('cash_pending_adjustments');

        parent::tearDown();
    }

    private function cash(float $beginning_balance = 100): Cash
    {
        $cash = new Cash();
        $cash->exists = true;
        $cash->id = 1;
        $cash->user_id = 1;
        $cash->beginning_balance = $beginning_balance;
        $cash->date_opening = '2026-01-10';
        $cash->time_opening = '08:00:00';
        $cash->syncOriginal();

        return $cash;
    }

    private function move(array $attributes): CashMovement
    {
        $amount = $attributes['amount'] ?? 0;

        return CashMovement::create(array_merge([
            'cash_id' => 1,
            'occurred_at' => '2026-01-10 10:00:00',
            'direction' => CashMovement::DIRECTION_INCOME,
            'nature' => CashMovement::NATURE_CASH,
            'concept' => CashMovement::CONCEPT_CASH_SALE,
            'is_prior_collection' => false,
            'payment_method_type_id' => '01',
            'currency_type_id' => 'PEN',
            'exchange_rate' => 1,
            'amount' => $amount,
            'amount_pen' => $amount,
            'status' => CashMovement::STATUS_ACTIVE,
        ], $attributes));
    }

    public function test_el_saldo_inicial_se_registra_una_sola_vez(): void
    {
        $cash = $this->cash(150);

        $this->ledger->syncOpeningBalance($cash);
        $this->ledger->syncOpeningBalance($cash);
        $this->ledger->syncOpeningBalance($cash);

        $openings = CashMovement::where('concept', CashMovement::CONCEPT_OPENING_BALANCE)->get();

        $this->assertCount(1, $openings);
        $this->assertSame(150.0, (float) $openings->first()->amount_pen);
        $this->assertSame(150.0, $this->ledger->balance($cash)['expected_cash']);
    }

    public function test_cambiar_el_saldo_inicial_actualiza_su_movimiento_sin_duplicarlo(): void
    {
        $cash = $this->cash(100);
        $this->ledger->syncOpeningBalance($cash);

        $cash->beginning_balance = 250;
        $this->ledger->syncOpeningBalance($cash);

        $this->assertSame(1, CashMovement::count());
        $this->assertSame(250.0, $this->ledger->balance($cash)['expected_cash']);
    }

    public function test_un_saldo_inicial_en_cero_no_deja_movimiento(): void
    {
        $cash = $this->cash(100);
        $this->ledger->syncOpeningBalance($cash);

        $cash->beginning_balance = 0;
        $this->ledger->syncOpeningBalance($cash);

        $this->assertSame(0, CashMovement::count());
    }

    public function test_el_efectivo_teorico_solo_cuenta_lo_que_pasa_por_el_cajon(): void
    {
        $cash = $this->cash(100);
        $this->ledger->syncOpeningBalance($cash);

        $this->move(['amount' => 500, 'source_type' => 'Doc', 'source_id' => 1]);
        $this->move(['amount' => 300, 'nature' => CashMovement::NATURE_OTHER,
                     'payment_method_type_id' => '03', 'source_type' => 'Doc', 'source_id' => 2]);
        $this->move(['amount' => 80, 'direction' => CashMovement::DIRECTION_EGRESS,
                     'concept' => CashMovement::CONCEPT_EXPENSE, 'source_type' => 'Exp', 'source_id' => 1]);

        $balance = $this->ledger->balance($cash);

        // 100 inicial + 500 en efectivo - 80 de gasto. Los 300 con tarjeta no
        // estan en el cajon y se informan aparte.
        $this->assertSame(520.0, $balance['expected_cash']);
        $this->assertSame(300.0, $balance['other_income']);
        $this->assertSame(600.0, $balance['cash_income']);
        $this->assertSame(80.0, $balance['cash_egress']);
    }

    public function test_un_movimiento_anulado_deja_de_sumar_pero_no_desaparece(): void
    {
        $cash = $this->cash(0);
        $this->move(['amount' => 200, 'source_type' => 'Doc', 'source_id' => 1]);

        $this->assertSame(200.0, $this->ledger->balance($cash)['expected_cash']);

        $this->ledger->setVoided('Doc', [1], true, 'Comprobante anulado');

        $this->assertSame(0.0, $this->ledger->balance($cash)['expected_cash']);
        $this->assertSame(1, CashMovement::count());
        $this->assertSame(CashMovement::STATUS_VOIDED, CashMovement::first()->status);

        // Reactivar el comprobante devuelve el dinero al saldo.
        $this->ledger->setVoided('Doc', [1], false);

        $this->assertSame(200.0, $this->ledger->balance($cash)['expected_cash']);
    }

    public function test_una_cobranza_de_credito_suma_igual_que_una_venta_al_contado(): void
    {
        $cash = $this->cash(0);

        $this->move(['amount' => 100, 'source_type' => 'Doc', 'source_id' => 1]);
        $this->move(['amount' => 100, 'concept' => CashMovement::CONCEPT_CREDIT_COLLECTION,
                     'source_type' => 'Doc', 'source_id' => 2]);

        $balance = $this->ledger->balance($cash);

        $this->assertSame(200.0, $balance['expected_cash']);
        $this->assertSame(100.0, $balance['by_concept'][CashMovement::CONCEPT_CREDIT_COLLECTION]['income']);
        $this->assertSame(100.0, $balance['by_concept'][CashMovement::CONCEPT_CASH_SALE]['income']);
    }

    public function test_el_desglose_por_metodo_excluye_el_saldo_inicial(): void
    {
        $cash = $this->cash(100);
        $this->ledger->syncOpeningBalance($cash);
        $this->move(['amount' => 60, 'source_type' => 'Doc', 'source_id' => 1]);

        $balance = $this->ledger->balance($cash);

        // El saldo inicial no se cobro con ningun medio de pago.
        $this->assertSame(60.0, $balance['by_method']['01']['income']);
        $this->assertSame(160.0, $balance['expected_cash']);
    }

    /**
     * El importe se convierte una sola vez, al registrar, y ese equivalente es
     * el que usa el total combinado: nadie vuelve a convertir al leer.
     *
     * Pero el efectivo teorico en soles no lo incluye. Antes este test exigia
     * que cien dolares aparecieran como S/ 380 en el cajon, una cifra que ningun
     * cajero puede contar.
     */
    public function test_un_importe_en_dolares_se_guarda_convertido_pero_se_cuenta_en_dolares(): void
    {
        $cash = $this->cash(0);

        $this->move([
            'amount' => 100,
            'amount_pen' => 380,
            'currency_type_id' => 'USD',
            'exchange_rate' => 3.8,
            'source_type' => 'Doc',
            'source_id' => 1,
        ]);

        $balance = $this->ledger->balance($cash);

        $this->assertSame(380.0, $balance['cash_income_equiv']);
        $this->assertSame(0.0, $balance['expected_cash']);
        $this->assertSame(100.0, $balance['expected_cash_usd']);
    }

    public function test_las_cobranzas_de_comprobantes_anteriores_se_separan_de_las_ventas_del_turno(): void
    {
        $cash = $this->cash(0);

        $this->move(['amount' => 300, 'source_type' => 'Doc', 'source_id' => 1]);
        $this->move(['amount' => 120, 'is_prior_collection' => true, 'source_type' => 'Doc', 'source_id' => 2]);

        $balance = $this->ledger->balance($cash);

        // El efectivo es el mismo, pero solo 300 se vendio en este turno.
        $this->assertSame(420.0, $balance['expected_cash']);
        $this->assertSame(120.0, $balance['prior_collections_cash']);
    }

    public function test_lo_que_no_entra_al_cajon_se_agrupa_por_donde_quedo(): void
    {
        // Es lo que permite cuadrar Niubiz contra su liquidacion y el banco
        // contra su estado de cuenta, en vez de un unico total de "otros
        // medios" que no se puede contrastar con nada.
        $cash = $this->cash(0);

        $this->move(['amount' => 100, 'source_type' => 'Doc', 'source_id' => 1]);
        $this->move(['amount' => 250, 'nature' => CashMovement::NATURE_OTHER,
                     'destination_name' => 'Niubiz', 'destination_kind' => 'gateway',
                     'source_type' => 'Doc', 'source_id' => 2]);
        $this->move(['amount' => 80, 'nature' => CashMovement::NATURE_OTHER,
                     'destination_name' => 'Niubiz', 'destination_kind' => 'gateway',
                     'source_type' => 'Doc', 'source_id' => 3]);
        $this->move(['amount' => 40, 'nature' => CashMovement::NATURE_OTHER,
                     'destination_name' => 'BCP - Corriente', 'destination_kind' => 'bank',
                     'source_type' => 'Doc', 'source_id' => 4]);

        $balance = $this->ledger->balance($cash);
        $destinations = collect($balance['by_destination'])->keyBy('name');

        // El cajon no se mezcla con lo demas.
        $this->assertSame(100.0, $balance['expected_cash']);
        $this->assertSame(330.0, $destinations['Niubiz']['net']);
        $this->assertSame(40.0, $destinations['BCP - Corriente']['net']);
        $this->assertSame('Pasarela de pago', $destinations['Niubiz']['kind_label']);
    }

    /**
     * El cierre del turno: lo que entro al cajon, lo que no, y la suma.
     *
     * La tabla de destinos sola respondia "donde quedo el dinero que no entro a
     * la caja", pero no "cuanto se movio en este turno": habia que sumar el
     * efectivo a mano.
     */
    public function test_el_total_del_turno_suma_el_efectivo_y_lo_que_quedo_fuera(): void
    {
        $cash = $this->cash(300);
        $this->ledger->syncOpeningBalance($cash);

        $this->move(['amount' => 220, 'source_type' => 'Doc', 'source_id' => 11]);
        $this->move(['amount' => 20, 'direction' => CashMovement::DIRECTION_EGRESS,
                     'source_type' => 'Gasto', 'source_id' => 12]);
        $this->move(['amount' => 245, 'nature' => CashMovement::NATURE_OTHER,
                     'destination_name' => 'Izipay', 'destination_kind' => 'gateway',
                     'source_type' => 'Doc', 'source_id' => 13]);
        $this->move(['amount' => 35, 'nature' => CashMovement::NATURE_OTHER,
                     'destination_name' => 'PLINNN', 'destination_kind' => 'wallet',
                     'source_type' => 'Ingreso', 'source_id' => 14]);

        $totals = (new \Modules\CashReport\Services\Builders\CashBookBuilder())
            ->turnTotals($this->ledger->balance($cash));

        // El efectivo va sin saldo inicial: es lo cobrado y pagado en el turno,
        // la misma base que usa el arqueo.
        $this->assertSame(220.0, $totals['cash']['income']);
        $this->assertSame(20.0, $totals['cash']['egress']);
        $this->assertSame(200.0, $totals['cash']['net']);

        $this->assertSame(280.0, $totals['other']['income']);
        $this->assertSame(0.0, $totals['other']['egress']);

        $this->assertSame(500.0, $totals['total']['income']);
        $this->assertSame(20.0, $totals['total']['egress']);
        $this->assertSame(480.0, $totals['total']['net']);

        // Y el saldo inicial sigue contando para el efectivo teorico, que es
        // otra pregunta: cuanto debe haber fisicamente en el cajon.
        $balance = $this->ledger->balance($cash);
        $this->assertSame(500.0, $balance['expected_cash']);
    }

    /**
     * El caso que motivo el arqueo por moneda: cien dolares en el cajon no son
     * S/ 336.20 que contar. Se cuentan como cien dolares.
     */
    public function test_el_efectivo_en_dolares_no_infla_el_teorico_en_soles(): void
    {
        $cash = $this->cash(200);
        $this->ledger->syncOpeningBalance($cash);

        $this->move(['amount' => 397, 'source_type' => 'Doc', 'source_id' => 21]);
        $this->move(['amount' => 120, 'direction' => CashMovement::DIRECTION_EGRESS,
                     'source_type' => 'Gasto', 'source_id' => 22]);
        $this->move(['amount' => 100, 'amount_pen' => 336.20, 'currency_type_id' => 'USD',
                     'exchange_rate' => 3.362, 'source_type' => 'Doc', 'source_id' => 23]);

        $balance = $this->ledger->balance($cash);

        $this->assertSame(477.0, $balance['expected_cash']);
        $this->assertSame(100.0, $balance['expected_cash_usd']);
        $this->assertSame(100.0, $balance['cash_by_currency']['USD']['income']);
        $this->assertSame(200.0, $balance['opening_balance']);
    }

    public function test_el_saldo_inicial_en_dolares_se_cuenta_en_dolares(): void
    {
        $cash = $this->cash(0);
        $cash->beginning_balance_usd = 50;

        $this->ledger->syncOpeningBalance($cash);
        $this->ledger->syncOpeningBalance($cash);

        $opening = CashMovement::where('source_type', CashLedger::OPENING_USD_SOURCE)->get();

        // Un solo movimiento, aunque se sincronice dos veces, y sin chocar con
        // el saldo en soles, que ocupa el origen de la caja.
        $this->assertCount(1, $opening);
        $this->assertSame('USD', $opening->first()->currency_type_id);

        $balance = $this->ledger->balance($cash);
        $this->assertSame(50.0, $balance['expected_cash_usd']);
        $this->assertSame(0.0, $balance['expected_cash']);

        $cash->beginning_balance_usd = 0;
        $this->ledger->syncOpeningBalance($cash);
        $this->assertSame(0, CashMovement::where('source_type', CashLedger::OPENING_USD_SOURCE)->count());
    }

    public function test_el_total_del_turno_se_desglosa_por_moneda(): void
    {
        $cash = $this->cash(0);

        $this->move(['amount' => 397, 'source_type' => 'Doc', 'source_id' => 31]);
        $this->move(['amount' => 245, 'nature' => CashMovement::NATURE_OTHER,
                     'destination_name' => 'Izipay', 'destination_kind' => 'gateway',
                     'source_type' => 'Doc', 'source_id' => 32]);
        $this->move(['amount' => 100, 'amount_pen' => 336.20, 'currency_type_id' => 'USD',
                     'exchange_rate' => 3.362, 'source_type' => 'Doc', 'source_id' => 33]);
        $this->move(['amount' => 50, 'amount_pen' => 168.10, 'currency_type_id' => 'USD',
                     'exchange_rate' => 3.362, 'nature' => CashMovement::NATURE_OTHER,
                     'destination_name' => 'BCP dólares', 'destination_kind' => 'bank',
                     'source_type' => 'Doc', 'source_id' => 34]);

        $balance = $this->ledger->balance($cash);
        $totals = (new \Modules\CashReport\Services\Builders\CashBookBuilder())->turnTotals($balance);
        $by_currency = collect($totals['by_currency'])->keyBy('currency_type_id');

        $this->assertTrue($totals['has_foreign']);
        $this->assertSame(642.0, $by_currency['PEN']['net']);
        $this->assertSame(150.0, $by_currency['USD']['net']);
        $this->assertSame(504.3, $by_currency['USD']['net_pen']);
        $this->assertSame(3.362, $by_currency['USD']['rate']);

        // El total combinado es la suma de cada moneda a su equivalente.
        $this->assertSame(1146.3, $totals['total']['net']);

        // La cuenta en dolares se cuadra en dolares.
        $destinations = collect($balance['by_destination'])->keyBy('name');
        $this->assertSame('USD', $destinations['BCP dólares']['currency_type_id']);
        $this->assertSame(50.0, $destinations['BCP dólares']['net']);
        $this->assertSame(168.1, $destinations['BCP dólares']['net_pen']);
    }

    /**
     * Cobrar hoy una factura en dolares emitida otro dia: el reporte de caja
     * la valora al cambio de hoy, el de ventas al de emision. La diferencia
     * tiene que verse para poder conciliarlos.
     */
    public function test_la_cobranza_en_dolares_muestra_su_diferencia_de_cambio(): void
    {
        $cash = $this->cash(0);

        $this->move(['amount' => 100, 'amount_pen' => 336.20, 'currency_type_id' => 'USD',
                     'exchange_rate' => 3.362, 'document_exchange_rate' => 3.300,
                     'is_prior_collection' => true, 'concept' => CashMovement::CONCEPT_CREDIT_COLLECTION,
                     'source_type' => 'Doc', 'source_id' => 41]);

        $row = $this->ledger->rows($cash)->first();

        $this->assertSame(3.3, $row['document_exchange_rate']);
        $this->assertSame(6.2, $row['exchange_difference']);
    }

    /**
     * Anular algo cobrado en una caja cerrada no toca esa caja: su arqueo ya se
     * firmo. La devolucion sale de la caja abierta, que es donde hoy sale el
     * dinero.
     */
    public function test_anular_en_una_caja_cerrada_registra_un_reverso_en_la_abierta(): void
    {
        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([
            ['id' => 1, 'user_id' => 7, 'state' => false],
            ['id' => 2, 'user_id' => 7, 'state' => true],
        ]);

        $this->move(['amount' => 120, 'cash_id' => 1, 'user_id' => 7, 'reference' => 'NV01-5',
                     'source_type' => 'Nota', 'source_id' => 5]);

        $this->ledger->setVoided('Nota', [5], true, 'Nota anulada');

        $this->assertSame(120.0, $this->ledger->balance(Cash::find(1))['expected_cash']);
        $this->assertSame(CashMovement::STATUS_ACTIVE, CashMovement::where('source_type', 'Nota')->first()->status);

        $reversal = CashMovement::where('source_type', CashLedger::REVERSAL_PREFIX.'Nota')->first();
        $this->assertSame(2, (int) $reversal->cash_id);
        $this->assertSame(CashMovement::DIRECTION_EGRESS, $reversal->direction);
        $this->assertSame(CashMovement::CONCEPT_REVERSAL, $reversal->concept);
        $this->assertSame(-120.0, $this->ledger->balance(Cash::find(2))['expected_cash']);

        // Reactivar la operacion retira el reverso.
        $this->ledger->setVoided('Nota', [5], false);
        $this->assertSame(0, CashMovement::where('source_type', CashLedger::REVERSAL_PREFIX.'Nota')->count());
    }

    private function closeCash(int $id): void
    {
        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->where('id', $id)->update(['state' => false]);
    }

    public function test_anular_dos_veces_una_caja_cerrada_no_descuenta_dos_veces(): void
    {
        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([
            ['id' => 1, 'user_id' => 7, 'state' => false],
            ['id' => 2, 'user_id' => 7, 'state' => true],
        ]);
        $this->move(['amount' => 100, 'cash_id' => 1, 'user_id' => 7, 'source_type' => 'Nota', 'source_id' => 5]);

        $this->ledger->setVoided('Nota', [5], true);
        $this->ledger->setVoided('Nota', [5], true);

        $this->assertSame(-100.0, $this->ledger->balance(Cash::find(2))['expected_cash']);
    }

    public function test_anulado_en_su_caja_y_reactivado_tras_el_cierre_vuelve_en_la_abierta(): void
    {
        // Rechazo SUNAT con la caja abierta: el movimiento se anula dentro de ella.
        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([['id' => 1, 'user_id' => 7, 'state' => true]]);
        $this->move(['amount' => 100, 'cash_id' => 1, 'user_id' => 7, 'source_type' => 'Nota', 'source_id' => 5]);
        $this->ledger->setVoided('Nota', [5], true);
        $this->closeCash(1);
        $closed_before = $this->ledger->balance(Cash::find(1))['expected_cash'];

        // Se reenvia y SUNAT lo acepta con otra caja abierta.
        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([['id' => 2, 'user_id' => 7, 'state' => true]]);
        $this->ledger->setVoided('Nota', [5], false);

        $this->assertSame(100.0, $this->ledger->balance(Cash::find(2))['expected_cash']);
        $this->assertSame($closed_before, $this->ledger->balance(Cash::find(1))['expected_cash'], 'la caja cerrada no cambia');

        // Rechazado otra vez: sale el reingreso, no un reverso adicional.
        $this->ledger->setVoided('Nota', [5], true);
        $this->assertSame(0.0, $this->ledger->balance(Cash::find(2))['expected_cash']);
    }

    public function test_reactivar_con_el_reverso_en_una_caja_ya_cerrada_no_la_modifica(): void
    {
        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([
            ['id' => 1, 'user_id' => 7, 'state' => false],
            ['id' => 2, 'user_id' => 7, 'state' => true],
        ]);
        $this->move(['amount' => 100, 'cash_id' => 1, 'user_id' => 7, 'source_type' => 'Nota', 'source_id' => 5]);
        $this->ledger->setVoided('Nota', [5], true);
        $this->closeCash(2);

        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([['id' => 3, 'user_id' => 7, 'state' => true]]);
        $this->ledger->setVoided('Nota', [5], false);

        $this->assertSame(-100.0, $this->ledger->balance(Cash::find(2))['expected_cash'], 'el reverso sigue en la caja 2');
        $this->assertSame(100.0, $this->ledger->balance(Cash::find(3))['expected_cash'], 'reingreso en la 3');
    }

    public function test_sin_caja_abierta_la_anulacion_espera_a_la_siguiente(): void
    {
        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([['id' => 1, 'user_id' => 7, 'state' => false]]);
        $this->move(['amount' => 100, 'cash_id' => 1, 'user_id' => 7, 'source_type' => 'Nota', 'source_id' => 5]);

        $this->ledger->setVoided('Nota', [5], true);

        $this->assertSame(100.0, $this->ledger->balance(Cash::find(1))['expected_cash'], 'la caja cerrada no cambia');
        $this->assertSame(1, \Illuminate\Support\Facades\DB::connection('tenant')->table('cash_pending_adjustments')->count());

        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([['id' => 2, 'user_id' => 7, 'state' => true]]);
        $this->assertSame(1, $this->ledger->applyPendingAdjustments(Cash::find(2)));

        $this->assertSame(-100.0, $this->ledger->balance(Cash::find(2))['expected_cash']);
        $this->assertSame(0, \Illuminate\Support\Facades\DB::connection('tenant')->table('cash_pending_adjustments')->count());
    }

    public function test_no_se_puede_tocar_un_pago_de_una_caja_cerrada(): void
    {
        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([
            ['id' => 1, 'user_id' => 7, 'state' => false],
            ['id' => 2, 'user_id' => 7, 'state' => true],
        ]);

        $this->move(['amount' => 60, 'cash_id' => 1, 'source_type' => 'Pago', 'source_id' => 1]);
        $this->move(['amount' => 60, 'cash_id' => 2, 'source_type' => 'Pago', 'source_id' => 2]);

        // En una caja abierta se puede.
        $this->ledger->assertNotInClosedCash('Pago', 2, 'eliminar');

        $this->expectException(\App\Exceptions\CashRuleException::class);
        $this->ledger->assertNotInClosedCash('Pago', 1, 'eliminar');
    }

    /**
     * Un borrado masivo que no pasa por los eventos del modelo deja movimientos
     * sin origen, que seguian sumando en la caja.
     */
    public function test_se_purgan_los_movimientos_cuyo_origen_ya_no_existe(): void
    {
        \Illuminate\Support\Facades\DB::connection('tenant')->table('cash')->insert([['id' => 3, 'user_id' => 7, 'state' => true]]);

        $this->move(['amount' => 50, 'cash_id' => 3, 'concept' => CashMovement::CONCEPT_OPENING_BALANCE,
                     'source_type' => Cash::class, 'source_id' => 3]);
        $this->move(['amount' => 70, 'cash_id' => 9, 'concept' => CashMovement::CONCEPT_OPENING_BALANCE,
                     'source_type' => Cash::class, 'source_id' => 9]);

        $this->assertSame(1, $this->ledger->purgeOrphans());
        $this->assertSame(1, CashMovement::count());
    }

    public function test_el_mismo_pago_no_puede_generar_dos_movimientos(): void
    {
        $this->move(['amount' => 50, 'source_type' => 'Doc', 'source_id' => 7]);

        $this->expectException(\Illuminate\Database\QueryException::class);

        $this->move(['amount' => 50, 'source_type' => 'Doc', 'source_id' => 7]);
    }

    public function test_el_efectivo_por_moneda_se_cuenta_en_su_moneda()
    {
        $cash = $this->cash(100);
        $this->ledger->syncOpeningBalance($cash);
        $this->move(['amount' => 50]);
        $this->move(['amount' => 10, 'currency_type_id' => 'USD', 'exchange_rate' => 3.5, 'amount_pen' => 35, 'source_id' => 2]);
        $this->move(['amount' => 20, 'direction' => CashMovement::DIRECTION_EGRESS, 'concept' => CashMovement::CONCEPT_EXPENSE, 'source_id' => 3]);
        $this->move(['amount' => 40, 'nature' => CashMovement::NATURE_OTHER, 'destination_kind' => 'wallet', 'destination_name' => 'Yape', 'source_id' => 4]);

        $balance = $this->ledger->balance($cash);

        // Los soles se cuentan en soles y los dolares en dolares.
        $this->assertSame(130.0, $balance['expected_cash']);
        $this->assertSame(10.0, $balance['expected_cash_usd']);
        $this->assertSame(35.0, $balance['cash_by_currency']['USD']['expected_pen']);
        $this->assertSame(130.0, $balance['cash_by_currency']['PEN']['expected_pen']);
        // El total combinado si suma todo en soles.
        $this->assertSame(85.0, $balance['cash_income_equiv']);
    }

    public function test_concepto_por_canal_reparte_cada_movimiento_en_una_sola_celda()
    {
        $cash = $this->cash(0);
        $this->move(['amount' => 50]);
        $this->move(['amount' => 40, 'nature' => CashMovement::NATURE_OTHER, 'destination_kind' => 'wallet', 'source_id' => 2]);
        $this->move(['amount' => 30, 'nature' => CashMovement::NATURE_OTHER, 'destination_kind' => 'gateway', 'source_id' => 3]);
        $this->move(['amount' => 20, 'direction' => CashMovement::DIRECTION_EGRESS, 'concept' => CashMovement::CONCEPT_PURCHASE, 'source_id' => 4]);
        $this->move(['amount' => 5, 'direction' => CashMovement::DIRECTION_EGRESS, 'concept' => CashMovement::CONCEPT_EXPENSE, 'nature' => CashMovement::NATURE_OTHER, 'destination_kind' => 'card', 'source_id' => 5]);

        $balance = $this->ledger->balance($cash);
        $rows = collect($balance['by_concept_kind'])->keyBy('concept');

        $this->assertSame(50.0, $rows['venta_contado']['income']['cash']);
        $this->assertSame(40.0, $rows['venta_contado']['income']['wallet']);
        $this->assertSame(30.0, $rows['venta_contado']['income']['gateway']);
        $this->assertSame(120.0, $rows['venta_contado']['total_income']);
        $this->assertSame(20.0, $rows['compra']['egress']['cash']);
        $this->assertSame(5.0, $rows['gasto']['egress']['card']);

        $total_income = round($rows->sum('total_income'), 2);
        $total_egress = round($rows->sum('total_egress'), 2);
        $this->assertSame(round($balance['cash_income'] + $balance['other_income'], 2), $total_income);
        $this->assertSame(round($balance['cash_egress'] + $balance['other_egress'], 2), $total_egress);
        $this->assertSame(2, $balance['movements_count'] - 3);
    }

    public function test_tipo_de_comprobante_separa_turno_de_cobranzas_anteriores()
    {
        $cash = $this->cash(0);
        $this->move(['amount' => 100, 'document_type_description' => 'FACTURA']);
        $this->move(['amount' => 30, 'document_type_description' => 'BOLETA', 'source_id' => 2]);
        $this->move(['amount' => 15, 'document_type_description' => 'FACTURA', 'is_prior_collection' => true, 'concept' => CashMovement::CONCEPT_CREDIT_COLLECTION, 'source_id' => 3]);

        $balance = $this->ledger->balance($cash);

        $turn = collect($balance['by_doc_type_kind'])->keyBy('label');
        $prior = collect($balance['by_doc_type_kind_prior'])->keyBy('label');

        $this->assertSame(100.0, $turn['FACTURA']['total_income']);
        $this->assertSame(30.0, $turn['BOLETA']['total_income']);
        $this->assertArrayNotHasKey('BOLETA', $prior->all());
        $this->assertSame(15.0, $prior['FACTURA']['total_income']);
    }

    public function test_las_filas_se_filtran_y_los_anulados_se_cuentan_aparte()
    {
        $cash = $this->cash(0);
        $this->move(['amount' => 100]);
        $this->move(['amount' => 40, 'nature' => CashMovement::NATURE_OTHER, 'destination_kind' => 'bank', 'source_id' => 2]);
        $this->move(['amount' => 20, 'direction' => CashMovement::DIRECTION_EGRESS, 'concept' => CashMovement::CONCEPT_EXPENSE, 'source_id' => 3]);
        $this->move(['amount' => 99, 'status' => CashMovement::STATUS_VOIDED, 'source_id' => 4, 'date_of_payment' => '2026-01-09']);

        $this->assertCount(3, $this->ledger->rows($cash));
        $this->assertCount(4, $this->ledger->rows($cash, ['include_voided' => true]));
        $this->assertCount(2, $this->ledger->rows($cash, ['nature' => 'cash']));
        $this->assertCount(1, $this->ledger->rows($cash, ['direction' => 'egress']));

        $voided = $this->ledger->rows($cash, ['include_voided' => true])->firstWhere('status', 'voided');
        $this->assertSame('2026-01-09', $voided['date_of_payment']);
        $this->assertSame('cash', $voided['kind']);

        $first_desc = $this->ledger->rows($cash, ['sort' => 'desc'])->first();
        $this->assertSame(3, $first_desc['id']);

        $this->assertSame(1, $this->ledger->balance($cash)['voided_count']);
        $this->assertSame(3, $this->ledger->balance($cash)['movements_count']);
    }
}
