<?php

namespace Tests\Unit;

use App\CoreFacturalo\Requests\Inputs\DocumentInput;
use Exception;
use PHPUnit\Framework\TestCase;
use ReflectionMethod;

/**
 * SUNAT 3264: la base de la retención (AllowanceCharge 62) no puede ser mayor
 * al importe total. Caso real F002-9506: base 17804.36 con total 17804.35.
 */
class RetentionBaseGuardTest extends TestCase
{
    private function retention(array $inputs)
    {
        $method = new ReflectionMethod(DocumentInput::class, 'retention');

        return $method->invoke(null, $inputs);
    }

    private function inputs(float $base, float $amount): array
    {
        return [
            'total' => 17804.35,
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'retention' => ['code' => '62', 'percentage' => 0.03, 'base' => $base, 'amount' => $amount],
        ];
    }

    public function test_base_igual_al_total_pasa(): void
    {
        $retention = $this->retention($this->inputs(17804.35, 534.13));

        $this->assertSame(17804.35, $retention['base']);
        $this->assertSame(534.13, $retention['amount']);
        $this->assertSame(17270.22, round(17804.35 - $retention['amount'], 2));
    }

    public function test_base_mayor_al_total_no_se_emite(): void
    {
        $this->expectException(Exception::class);
        $this->expectExceptionMessage('17804.36');

        $this->retention($this->inputs(17804.36, 534.13));
    }
}
