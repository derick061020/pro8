<?php

namespace Tests\Feature\Api\Legacy\Billing;

/**
 * La detracción siempre va en soles enteros (RS 183-2004/SUNAT, Quinta Disposición Final)
 * y el neto pendiente (total_pending_payment) se recalcula en backend.
 */
class DetractionAmountApiTest extends LegacyBillingTestCase
{
    private function detraccion(float $monto): array
    {
        return [
            'codigo_tipo_detraccion' => '012',
            'porcentaje' => 12,
            'monto' => $monto,
            'codigo_metodo_pago' => '001',
            'cuenta_bancaria' => '00-000-000000',
        ];
    }

    public function test_detraccion_en_soles_se_guarda_entera_y_recalcula_el_neto_pendiente()
    {
        $this->openCash(0);
        $item = $this->newItem(5);

        // total 1180 al 12% = 141.60 -> 142 enteros; el cliente manda un neto sin coherencia
        $document = $this->emitDocument($this->documentPayload($item, 1, 1180, '01', null, null, [
            'codigo_condicion_de_pago' => '01',
            'detraccion' => $this->detraccion(141.6),
            'totales' => ['total_pendiente_pago' => 999],
        ]));

        $document = $document->fresh();
        $this->assertEquals(142, $document->detraction->amount);
        $this->assertEquals(1180, $document->total, 'La detracción no altera el total');
        $this->assertEquals(1038, $document->total_pending_payment);
    }

    public function test_detraccion_en_dolares_se_guarda_entera_y_el_neto_se_convierte_con_el_tipo_de_cambio()
    {
        $this->openCash(0);
        $item = $this->newItem(5);

        // 400 USD x 3.5 = 1400 soles al 12% = 168 -> neto 400 - 168/3.5 = 352
        $document = $this->emitDocument($this->documentPayload($item, 1, 400, '01', null, null, [
            'codigo_tipo_moneda' => 'USD',
            'factor_tipo_de_cambio' => 3.5,
            'detraccion' => $this->detraccion(168.4),
        ]));

        $document = $document->fresh();
        $this->assertEquals(168, $document->detraction->amount);
        $this->assertEquals(400, $document->total);
        $this->assertEquals(352, $document->total_pending_payment);
    }

    public function test_sin_detraccion_no_se_toca_el_neto_pendiente()
    {
        $this->openCash(0);
        $item = $this->newItem(5);

        $document = $this->emitDocument($this->documentPayload($item, 1, 100, '01', [$this->pago('01', 100)]));

        $this->assertNull($document->fresh()->detraction);
        $this->assertEquals(0, $document->fresh()->total_pending_payment);
    }
}
