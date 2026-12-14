<?php

namespace Tests\Unit;

use App\CoreFacturalo\Requests\Inputs\DocumentInput;
use PHPUnit\Framework\TestCase;

class DetractionAmountNormalizeTest extends TestCase
{
    public function test_redondea_a_soles_enteros(): void
    {
        $this->assertSame(118.0, DocumentInput::normalizeDetractionAmount(118.4));
        $this->assertSame(60.0, DocumentInput::normalizeDetractionAmount(59.5));
        $this->assertSame(121.0, DocumentInput::normalizeDetractionAmount(120.51));
        $this->assertSame(118.0, DocumentInput::normalizeDetractionAmount('118.4'));
    }

    public function test_monto_vacio_o_cero_no_cambia(): void
    {
        $this->assertNull(DocumentInput::normalizeDetractionAmount(null));
        $this->assertSame(0, DocumentInput::normalizeDetractionAmount(0));
        $this->assertSame('', DocumentInput::normalizeDetractionAmount(''));
    }

    public function test_neto_pendiente_con_detraccion(): void
    {
        $pen = ['total' => 1180, 'currency_type_id' => 'PEN', 'exchange_rate_sale' => 1,
            'detraction' => ['amount' => 141.6]];
        $this->assertSame(1038.0, DocumentInput::totalPendingWithDetraction($pen));

        $usd = ['total' => 100, 'currency_type_id' => 'USD', 'exchange_rate_sale' => 3.5,
            'detraction' => ['amount' => 42.0]];
        $this->assertSame(88.0, DocumentInput::totalPendingWithDetraction($usd));

        $this->assertNull(DocumentInput::totalPendingWithDetraction(['total' => 10, 'currency_type_id' => 'PEN']));
        $this->assertNull(DocumentInput::totalPendingWithDetraction(
            ['total' => 10, 'currency_type_id' => 'PEN', 'detraction' => ['amount' => 0]]));
    }
}
