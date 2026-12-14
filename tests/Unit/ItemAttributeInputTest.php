<?php

namespace Tests\Unit;

use App\CoreFacturalo\Requests\Inputs\Common\ItemAttributeInput;
use PHPUnit\Framework\TestCase;

class ItemAttributeInputTest extends TestCase
{
    private function attr(string $code, $value, array $extra = []): array
    {
        return ItemAttributeInput::normalize(array_merge([
            'attribute_type_id' => $code,
            'description' => 'x',
            'value' => $value,
            'start_date' => null,
            'end_date' => null,
            'duration' => null,
        ], $extra));
    }

    public function test_fechas_de_inicio_van_a_start_date(): void
    {
        foreach (['4002', '4003', '4006', '3059', '4048'] as $code) {
            $row = $this->attr($code, '10/11/2026');
            $this->assertSame('2026-11-10', $row['start_date'], $code);
            $this->assertSame('2026-11-10', $row['value'], $code);
            $this->assertNull($row['end_date'], $code);
        }
    }

    public function test_fecha_de_salida_va_a_end_date_aunque_llegue_en_start_date(): void
    {
        $row = $this->attr('4004', '2026-11-15', ['start_date' => '2026-11-15']);
        $this->assertSame('2026-11-15', $row['end_date']);
        $this->assertNull($row['start_date']);
    }

    public function test_dias_de_permanencia_van_a_duration(): void
    {
        $this->assertSame(5, $this->attr('4005', '5')['duration']);
    }

    public function test_atributo_comun_no_cambia(): void
    {
        $row = $this->attr('4007', 'JUAN PEREZ');
        $this->assertSame('JUAN PEREZ', $row['value']);
        $this->assertNull($row['start_date']);
        $this->assertNull($row['end_date']);
        $this->assertNull($row['duration']);
    }

    public function test_fecha_invalida_queda_sin_usability_period(): void
    {
        $row = $this->attr('4003', 'mañana');
        $this->assertNull($row['start_date']);
        $this->assertSame('mañana', $row['value']);
    }

    public function test_claves_faltantes_no_rompen(): void
    {
        $row = ItemAttributeInput::normalize(['attribute_type_id' => '4006', 'description' => 'x', 'value' => '2026-11-01']);
        $this->assertSame('2026-11-01', $row['start_date']);
    }

    private function hospedaje(array $except = []): array
    {
        $rows = [
            ['4000', 'USA'], ['4001', 'USA'], ['4002', '01/11/2026'], ['4003', '2026-11-10'],
            ['4004', '2026-11-12'], ['4005', '2'], ['4007', 'JOHN DOE'], ['4008', '7'], ['4009', 'X1234567'],
        ];
        $out = [];
        foreach ($rows as [$code, $value]) {
            if (!in_array($code, $except, true)) {
                $out[] = $this->attr($code, $value);
            }
        }
        return $out;
    }

    public function test_0202_completo_no_falta_nada(): void
    {
        $this->assertSame([], ItemAttributeInput::missingRequired('0202', $this->hospedaje()));
    }

    public function test_0202_detecta_faltantes_y_fechas_invalidas(): void
    {
        $rows = $this->hospedaje(['4009']);
        $rows[] = $this->attr('4003', 'ayer'); // no reemplaza al válido, pero 4004 se vacía abajo
        foreach ($rows as &$row) {
            if ($row['attribute_type_id'] === '4004') {
                $row = $this->attr('4004', 'sin fecha');
            }
        }
        $this->assertSame(['4004', '4009'], ItemAttributeInput::missingRequired('0202', $rows));
    }

    public function test_otras_operaciones_no_exigen_atributos(): void
    {
        $this->assertSame([], ItemAttributeInput::missingRequired('0101', []));
        $this->assertSame([], ItemAttributeInput::missingRequired('0201', null));
    }

    public function test_fechas_y_dias_no_envian_value(): void
    {
        $this->assertFalse(ItemAttributeInput::sendsValue($this->attr('4003', '2026-11-10')));
        $this->assertFalse(ItemAttributeInput::sendsValue($this->attr('4005', '2')));
        $this->assertTrue(ItemAttributeInput::sendsValue($this->attr('4002', '2026-11-01')));
        $this->assertTrue(ItemAttributeInput::sendsValue($this->attr('4009', 'X1')));
        $this->assertFalse(ItemAttributeInput::sendsValue($this->attr('4009', '')));
    }
}
