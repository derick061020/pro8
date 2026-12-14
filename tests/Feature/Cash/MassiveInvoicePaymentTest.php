<?php

namespace Tests\Feature\Cash;

use App\CoreFacturalo\Requests\Api\Transform\DocumentTransform;
use App\Exceptions\CashRuleException;
use App\Http\Controllers\System\ServiceController;
use App\Models\System\Client;
use App\Models\Tenant\CashMovement;
use App\Models\Tenant\Document;
use App\Services\MassiveInvoiceService;

/**
 * Facturacion masiva: cada fila se emite al contado con su pago en efectivo.
 *
 * La masiva llama a /api/documents del tenant. Aqui se arma el payload con el
 * servicio real, se pasa por el mismo DocumentTransform de la API y se guarda
 * por Facturalo::savePayments en canal API: el mismo camino que cualquier
 * cobro en efectivo que entra a caja.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Cash/MassiveInvoicePaymentTest.php
 */
class MassiveInvoicePaymentTest extends CashTenantTestCase
{
    /** @var Client */
    private $issuer;

    protected function setUp(): void
    {
        parent::setUp();

        $this->issuer = Client::whereNotNull('token')->where('token', '<>', '')->orderBy('id')->first();
        if (!$this->issuer) {
            $this->markTestSkipped('No hay clientes con token en la base del sistema');
        }

        $this->asApi();
    }

    // ------------------------------------------------------------------ helpers

    /**
     * Servicio real sin la consulta del receptor a la red.
     */
    private function service(): MassiveInvoiceService
    {
        return new class(app(ServiceController::class)) extends MassiveInvoiceService {
            protected function getReceptorData($numero, $tipoComprobante)
            {
                return [
                    'apellidos_y_nombres_o_razon_social' => 'CLIENTE TEST',
                    'direccion' => 'DIRECCION TEST',
                    'ubigeo' => '150101',
                ];
            }
        };
    }

    /**
     * Fila del formato formato_facturas_masivas.xlsx.
     */
    private function row(array $overrides = []): array
    {
        $row = [
            0 => date('Y-m-d'),            // Fecha de emision
            1 => date('Y-m-d'),            // Fecha de vencimiento
            2 => $this->issuer->number,    // RUC emisor
            3 => 'Boleta',                 // Tipo comprobante
            4 => 'B001',                   // Serie
            5 => '11111111',               // DNI/RUC receptor
            6 => 'test@example.test',      // Correo
            7 => 'PEN',                    // Moneda
            8 => 'CONTADO',                // Forma de pago
            9 => 'PRUEBA',                 // Observacion
            10 => null,                    // Orden de compra
            11 => 'si',                    // Incluye IGV
            12 => '1',                     // Item
            13 => 'COMISION SERVICIO TAXI', // Descripcion
            14 => '1',                     // Cantidad
            15 => 'UNIDAD SERVICIOS',      // Unidad
            16 => '10',                    // Tipo afectacion
            17 => '150',                   // Precio
        ];

        return array_replace($row, $overrides);
    }

    private function payload(array $row): array
    {
        $method = new \ReflectionMethod(MassiveInvoiceService::class, 'transformToJsonRequests');
        $method->setAccessible(true);

        return $method->invoke($this->service(), [$row])[0]['data'];
    }

    /**
     * Pagos tal como los recibe Facturalo despues del transform de la API.
     */
    private function apiPayments(array $payload): array
    {
        return DocumentTransform::transform($payload)['payments'];
    }

    /**
     * Saldo que muestra el listado de comprobantes (el que decia "Pendiente"),
     * con la misma formula que DocumentCollection.
     */
    private function balanceShownInList(Document $document): float
    {
        $document = $document->fresh();

        return round(max(0, $document->total - $document->payments->sum('payment')), 2);
    }

    // ------------------------------------------------------------------ payload

    public function test_cada_fila_lleva_un_pago_en_efectivo_a_caja_por_el_total(): void
    {
        $payload = $this->payload($this->row());

        $this->assertSame('01', $payload['codigo_condicion_de_pago']);
        $this->assertCount(1, $payload['pagos']);
        $this->assertSame('01', $payload['pagos'][0]['codigo_metodo_pago']);
        $this->assertSame('cash', $payload['pagos'][0]['codigo_destino_pago']);
        $this->assertEquals($payload['totales']['total_venta'], $payload['pagos'][0]['monto']);
        $this->assertEquals(150.0, $payload['pagos'][0]['monto']);
    }

    public function test_forma_de_pago_credito_tambien_sale_al_contado(): void
    {
        $payload = $this->payload($this->row([8 => 'CREDITO']));

        $this->assertSame('01', $payload['codigo_condicion_de_pago']);
        $this->assertArrayNotHasKey('cuotas', $payload);
        $this->assertEquals($payload['totales']['total_venta'], $payload['pagos'][0]['monto']);
    }

    public function test_el_pago_cubre_el_total_en_todas_las_afectaciones(): void
    {
        $cases = [
            'gravado con IGV incluido' => [[11 => 'si', 16 => '10', 17 => '150'], 150.0],
            'gravado sin IGV' => [[11 => 'no', 16 => '10', 17 => '100'], 118.0],
            'exonerado' => [[11 => 'no', 16 => '20', 17 => '80', 14 => '2'], 160.0],
            'inafecto' => [[11 => 'si', 16 => '30', 17 => '45.50'], 45.5],
            'factura gravada' => [[3 => 'Factura', 4 => 'F001', 5 => '20100070970', 11 => 'si', 17 => '99.90'], 99.9],
        ];

        foreach ($cases as $label => [$overrides, $expected]) {
            $payload = $this->payload($this->row($overrides));

            $this->assertEquals($expected, $payload['totales']['total_venta'], "{$label}: total");
            $this->assertEquals($payload['totales']['total_venta'], $payload['pagos'][0]['monto'], "{$label}: pago = total");
        }
    }

    public function test_la_api_recibe_el_pago_con_metodo_destino_y_fecha_de_emision(): void
    {
        $payload = $this->payload($this->row([0 => '2026-11-02']));
        $payments = $this->apiPayments($payload);

        $this->assertCount(1, $payments);
        $this->assertSame('01', $payments[0]['payment_method_type_id']);
        $this->assertSame('cash', $payments[0]['payment_destination_id']);
        $this->assertSame('2026-11-02', $payments[0]['date_of_payment']);
        $this->assertEquals(150.0, $payments[0]['payment']);
    }

    // ------------------------------------------------------------------ caja

    public function test_con_caja_abierta_queda_pagado_y_entra_al_arqueo(): void
    {
        $cash = $this->openCash(20);
        $payload = $this->payload($this->row());
        $total = (float) $payload['totales']['total_venta'];

        $document = $this->documentWithPayments($total, $this->apiPayments($payload));

        $this->assertEveryPaymentHasDestination($document);
        $this->assertEquals(0.0, $this->balanceShownInList($document), 'Ya no sale como pendiente de pago');

        $payment = $document->payments->first();
        $global = $this->globalPaymentOf($payment);
        $this->assertSame(\App\Models\Tenant\Cash::class, $global->destination_type);
        $this->assertSame($cash->id, (int) $global->destination_id);

        $movement = $this->movementOf($payment);
        $this->assertNotNull($movement, 'El cobro entra al libro del turno');
        $this->assertSame($cash->id, (int) $movement->cash_id);
        $this->assertSame(CashMovement::NATURE_CASH, $movement->nature);

        $balance = $this->balance($cash);
        $this->assertEquals(170.0, $balance['expected_cash'], 'Saldo inicial 20 + 150 en efectivo');
    }

    public function test_sin_caja_abierta_se_rechaza_sin_dejar_datos(): void
    {
        $payload = $this->payload($this->row());

        $error = $this->attempt(fn () => $this->documentWithPayments(
            (float) $payload['totales']['total_venta'],
            $this->apiPayments($payload)
        ));

        $this->assertInstanceOf(CashRuleException::class, $error);
        $this->assertStringContainsString('caja', $error->getMessage());
    }

    public function test_sigue_el_mismo_flujo_que_un_cobro_en_efectivo_de_caja(): void
    {
        $cash = $this->openCash();
        $payload = $this->payload($this->row());
        $total = (float) $payload['totales']['total_venta'];

        $massive = $this->documentWithPayments($total, $this->apiPayments($payload));
        $pos = $this->documentWithPayments($total, [$this->pay('01', $total, 'cash')]);

        $shape = function (Document $document) {
            $payment = $document->payments->first();
            $global = $this->globalPaymentOf($payment);
            $movement = $this->movementOf($payment);

            return [
                'payments' => $document->payments->count(),
                'method' => $payment->payment_method_type_id,
                'payment' => (float) $payment->payment,
                'change' => $payment->change,
                'destination_type' => $global->destination_type,
                'destination_id' => (int) $global->destination_id,
                'cash_id' => (int) $movement->cash_id,
                'nature' => $movement->nature,
                'direction' => $movement->direction,
                'concept' => $movement->concept,
                'amount' => (float) $movement->amount,
                'balance' => $this->balanceShownInList($document),
            ];
        };

        $this->assertSame($shape($pos), $shape($massive));
        $this->assertEquals(2 * $total, $this->balance($cash)['expected_cash']);
    }

    public function test_caja_de_otro_usuario_no_sirve(): void
    {
        $this->openCash(0, $this->makeUser('seller'));
        $payload = $this->payload($this->row());

        $error = $this->attempt(fn () => $this->documentWithPayments(
            (float) $payload['totales']['total_venta'],
            $this->apiPayments($payload)
        ));

        $this->assertInstanceOf(CashRuleException::class, $error, 'Solo vale la caja del usuario del token');
    }
}
