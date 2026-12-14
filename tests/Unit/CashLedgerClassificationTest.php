<?php

namespace Tests\Unit;

use App\Models\Tenant\CashMovement;
use App\Models\Tenant\PaymentMethodType;
use App\Services\Tenant\CashLedger;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * Fija la decision contable de cada casuistica de caja.
 *
 * Cada caso de aqui es uno de los que hoy da un numero distinto en cada reporte:
 * cobranzas de creditos anteriores, gastos pagados con tarjeta, adelantos sobre
 * cotizacion, ingresos de finanzas y saldo inicial.
 */
class CashLedgerClassificationTest extends TestCase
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

        $this->seedPaymentMethodTypes();

        $this->ledger = new CashLedger();
    }

    protected function tearDown(): void
    {
        Schema::connection('tenant')->dropIfExists('payment_method_types');

        parent::tearDown();
    }

    /**
     * El catalogo estandar con su alcance de destino: es lo que decide si un
     * cobro entra al cajon o llega a una cuenta.
     */
    private function seedPaymentMethodTypes(): void
    {
        Schema::connection('tenant')->create('payment_method_types', function ($table) {
            $table->string('id')->primary();
            $table->string('description');
            $table->boolean('is_credit')->default(false);
            $table->boolean('is_cash')->default(false);
            $table->boolean('is_active')->default(true);
            $table->boolean('goes_to_cash_drawer')->default(false);
            $table->boolean('is_payment_medium')->default(true);
        });

        $catalog = [
            ['01', 'Efectivo', false, true, true],
            ['02', 'Tarjeta de crédito', false, false, true],
            ['03', 'Tarjeta de débito', false, false, true],
            ['04', 'Transferencia', false, false, true],
            ['05', 'Factura a 30 días', true, false, false],
            ['06', 'Tarjeta crédito visa', false, false, true],
            ['07', 'Contado contraentrega', false, false, false],
            ['08', 'A 30 días', true, false, false],
            ['09', 'Crédito', true, false, false],
            ['10', 'Contado', false, false, false],
            ['11', 'Yape', false, false, true],
            ['12', 'Plin', false, false, true],
        ];

        foreach ($catalog as [$id, $description, $is_credit, $to_drawer, $is_medium]) {
            PaymentMethodType::create([
                'id' => $id,
                'description' => $description,
                'is_credit' => $is_credit,
                'is_active' => true,
                'goes_to_cash_drawer' => $to_drawer,
                'is_payment_medium' => $is_medium,
            ]);
        }
    }

    /**
     * Comprobante o nota de venta simulados, solo con lo que mira la decision.
     */
    private function record(array $attributes = []): object
    {
        return (object) array_merge([
            'payment_condition_id' => '01',
            'payment_method_type_id' => '01',
        ], $attributes);
    }

    public function test_venta_al_contado_cobrada_en_efectivo_entra_al_cajon(): void
    {
        $result = $this->ledger->classify('document', '01', $this->record());

        $this->assertSame(CashMovement::DIRECTION_INCOME, $result['direction']);
        $this->assertSame(CashMovement::NATURE_CASH, $result['nature']);
        $this->assertSame(CashMovement::CONCEPT_CASH_SALE, $result['concept']);
    }

    public function test_venta_al_contado_cobrada_con_tarjeta_no_entra_al_cajon(): void
    {
        // La tarjeta de credito esta marcada is_cash = 1 en el catalogo, que en
        // realidad significa "al contado". Cobrarla no pone billetes en la caja.
        $result = $this->ledger->classify('document', '02', $this->record());

        $this->assertSame(CashMovement::NATURE_OTHER, $result['nature']);
        $this->assertSame(CashMovement::CONCEPT_CASH_SALE, $result['concept']);
    }

    public function test_cobranza_de_comprobante_a_credito_se_distingue_de_una_venta_al_contado(): void
    {
        $result = $this->ledger->classify('document', '01', $this->record(['payment_condition_id' => '02']));

        $this->assertSame(CashMovement::NATURE_CASH, $result['nature']);
        $this->assertSame(CashMovement::CONCEPT_CREDIT_COLLECTION, $result['concept']);
    }

    public function test_cobranza_de_nota_de_venta_a_credito_se_distingue_por_su_propio_campo(): void
    {
        // En notas de venta el credito no se marca con payment_condition_id
        // sino con payment_method_type_id = 09.
        $result = $this->ledger->classify('sale_note', '01', $this->record(['payment_method_type_id' => '09']));

        $this->assertSame(CashMovement::CONCEPT_CREDIT_COLLECTION, $result['concept']);
    }

    /**
     * Lo que se registra como pago sobre una nota de credito es dinero que se le
     * devuelve al cliente: sale de la caja.
     */
    public function test_un_pago_sobre_nota_de_credito_es_una_devolucion(): void
    {
        $result = $this->ledger->classify('document', '01', $this->record(['document_type_id' => '07']));

        $this->assertSame(CashMovement::DIRECTION_EGRESS, $result['direction']);
        $this->assertSame(CashMovement::CONCEPT_REFUND, $result['concept']);
    }

    public function test_nota_de_venta_al_contado_no_es_cobranza(): void
    {
        $result = $this->ledger->classify('sale_note', '01', $this->record(['payment_method_type_id' => '01']));

        $this->assertSame(CashMovement::CONCEPT_CASH_SALE, $result['concept']);
    }

    public function test_gasto_pagado_en_efectivo_sale_del_cajon(): void
    {
        // Un solo catalogo para cobros y pagos: el gasto se clasifica con la
        // misma regla que un cobro, sin casos especiales.
        $result = $this->ledger->classify('expense', '01', $this->record());

        $this->assertSame(CashMovement::DIRECTION_EGRESS, $result['direction']);
        $this->assertSame(CashMovement::NATURE_CASH, $result['nature']);
        $this->assertSame(CashMovement::CONCEPT_EXPENSE, $result['concept']);
    }

    public function test_gasto_pagado_con_tarjeta_no_sale_del_cajon(): void
    {
        // Una tarjeta no deja billetes en el cajon, se pague lo que se pague:
        // ese dinero sale de la tarjeta de la empresa y se cuadra contra su
        // estado de cuenta.
        $result = $this->ledger->classify('expense', '02', $this->record());

        $this->assertSame(CashMovement::DIRECTION_EGRESS, $result['direction']);
        $this->assertSame(CashMovement::NATURE_OTHER, $result['nature']);
    }

    /**
     * El catalogo de gastos retirado usaba otra serie de codigos ('1','2','3')
     * y escribia en la misma columna del libro: un gasto contaba en el efectivo
     * teorico pero salia en cero en el desglose por metodo del mismo reporte.
     */
    public function test_un_gasto_del_catalogo_viejo_se_traduce_al_comun(): void
    {
        $payment = (object) ['expense_method_type_id' => 1, 'payment_method_type_id' => null];

        $this->assertSame('01', $this->resolveMethod($payment, 'expense'));

        $payment = (object) ['expense_method_type_id' => 2, 'payment_method_type_id' => null];

        $this->assertSame('02', $this->resolveMethod($payment, 'expense'));
    }

    /**
     * Un gasto nuevo ya trae el codigo comun y no se traduce nada.
     */
    public function test_un_gasto_nuevo_usa_el_catalogo_comun_directamente(): void
    {
        $payment = (object) ['expense_method_type_id' => null, 'payment_method_type_id' => '04'];

        $this->assertSame('04', $this->resolveMethod($payment, 'expense'));
    }

    private function resolveMethod($payment, string $instance)
    {
        $method = new \ReflectionMethod(CashLedger::class, 'paymentMethod');
        $method->setAccessible(true);

        return $method->invoke($this->ledger, $payment, $instance);
    }

    public function test_compra_pagada_en_efectivo_es_egreso_del_cajon(): void
    {
        $result = $this->ledger->classify('purchase', '01', $this->record());

        $this->assertSame(CashMovement::DIRECTION_EGRESS, $result['direction']);
        $this->assertSame(CashMovement::NATURE_CASH, $result['nature']);
        $this->assertSame(CashMovement::CONCEPT_PURCHASE, $result['concept']);
    }

    public function test_adelanto_sobre_cotizacion_en_efectivo_entra_al_cajon(): void
    {
        $result = $this->ledger->classify('quotation', '01', $this->record());

        $this->assertSame(CashMovement::DIRECTION_INCOME, $result['direction']);
        $this->assertSame(CashMovement::NATURE_CASH, $result['nature']);
        $this->assertSame(CashMovement::CONCEPT_ADVANCE, $result['concept']);
    }

    public function test_ingreso_de_finanzas_en_efectivo_entra_al_cajon(): void
    {
        $result = $this->ledger->classify('income', '01', $this->record());

        $this->assertSame(CashMovement::NATURE_CASH, $result['nature']);
        $this->assertSame(CashMovement::CONCEPT_FINANCE_INCOME, $result['concept']);
    }

    public function test_ingreso_de_finanzas_por_transferencia_no_entra_al_cajon(): void
    {
        $result = $this->ledger->classify('income', '04', $this->record());

        $this->assertSame(CashMovement::NATURE_OTHER, $result['nature']);
    }

    public function test_el_saldo_inicial_no_sale_de_un_pago(): void
    {
        // Lo escribe syncOpeningBalance() desde cash.beginning_balance. Si
        // ademas se tomara del pago de CashTransaction habria dos movimientos
        // de saldo inicial por caja.
        $this->assertNull($this->ledger->classify('cash_transaction', '01', null));
    }

    public function test_una_familia_de_pago_sin_mapear_no_genera_movimiento(): void
    {
        $this->assertNull($this->ledger->classify('transfer_account', '01', null));
    }

    public function test_las_billeteras_no_entran_al_cajon(): void
    {
        // Yape y Plin llegan a una cuenta, no al cajon: el usuario cuadra cada
        // una contra su propia aplicacion.
        foreach (['11', '12'] as $id) {
            $this->assertFalse(PaymentMethodType::find($id)->goesToCashDrawer());
            $this->assertSame(
                CashMovement::NATURE_OTHER,
                $this->ledger->classify('document', $id, $this->record())['nature']
            );
        }
    }

    public function test_solo_el_efectivo_entra_al_cajon(): void
    {
        $drawer = PaymentMethodType::collectable()->get()
                    ->filter(fn ($method) => $method->goesToCashDrawer())
                    ->pluck('id')
                    ->all();

        $this->assertSame(['01'], $drawer);
    }

    public function test_servicio_tecnico_cobrado_en_efectivo_entra_al_cajon(): void
    {
        $result = $this->ledger->classify('technical_service', '01', $this->record());

        $this->assertSame(CashMovement::NATURE_CASH, $result['nature']);
        $this->assertSame(CashMovement::CONCEPT_TECHNICAL_SERVICE, $result['concept']);
    }

    public function test_yape_y_transferencia_no_entran_al_cajon(): void
    {
        foreach (['04', '11', '12'] as $method) {
            $this->assertSame(
                CashMovement::NATURE_OTHER,
                $this->ledger->classify('document', $method, $this->record())['nature'],
                "El metodo {$method} no deberia contar como efectivo"
            );
        }
    }

    public function test_un_medio_que_no_es_efectivo_no_entra_al_cajon_aunque_el_destino_diga_caja(): void
    {
        // Es el caso que rompia el arqueo: alguien registraba "Transferencia"
        // con destino CAJA GENERAL y el sistema esperaba ese dinero en el cajon.
        // El movimiento existe porque su destino era la caja, pero su
        // naturaleza la decide el medio.
        $this->assertSame(
            CashMovement::NATURE_OTHER,
            $this->ledger->classify('document', '04', $this->record())['nature']
        );
    }

    public function test_las_condiciones_de_pago_no_son_medios_de_cobro(): void
    {
        // El catalogo mezcla las dos cosas. "Contado" o "A 30 dias" dicen
        // cuando se cobra, no por donde entro el dinero, asi que no pueden
        // ofrecerse al registrar un cobro.
        foreach (['05', '07', '08', '09', '10'] as $id) {
            $this->assertFalse(
                PaymentMethodType::find($id)->isPaymentMedium(),
                "{$id} es una condicion de pago, no un medio"
            );
        }

        foreach (['01', '02', '03', '04', '06', '11'] as $id) {
            $this->assertTrue(
                PaymentMethodType::find($id)->isPaymentMedium(),
                "{$id} si es un medio de pago"
            );
        }
    }

    public function test_solo_los_medios_de_pago_se_pueden_usar_para_cobrar(): void
    {
        $collectable = PaymentMethodType::collectable()->pluck('id')->all();

        $this->assertSame(['01', '02', '03', '04', '06', '11', '12'], $collectable);
    }
}
