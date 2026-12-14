<?php

namespace Tests\Unit;

use Modules\Finance\Traits\MovementRowsTrait;
use Tests\TestCase;

/**
 * Saldo del reporte de movimientos y transacciones.
 *
 * Antes se acumulaba en el orden en que se guardaron los pagos y, desde la
 * pagina 2, partia de un arrastre calculado con 20 filas por pagina.
 */
class MovementRunningBalanceTest extends TestCase
{
    private function rows(array $rows)
    {
        $builder = new class {
            use MovementRowsTrait;

            public function run(array $rows)
            {
                return $this->withRunningBalance($rows);
            }
        };

        return $builder->run($rows);
    }

    public function test_el_saldo_corre_en_orden_de_fecha_y_no_de_registro()
    {
        $rows = $this->rows([
            ['id' => 3, 'sort_date' => '2026-11-03 10:00:00', 'input' => '-', 'output' => '1850.00'],
            ['id' => 1, 'sort_date' => '2026-11-01 09:00:00', 'input' => '42.10', 'output' => '-'],
            ['id' => 2, 'sort_date' => '2026-11-02 18:30:00', 'input' => '-', 'output' => '21.40'],
        ]);

        $this->assertSame([1, 2, 3], array_column($rows, 'id'));
        $this->assertSame([1, 2, 3], array_column($rows, 'index'));
        $this->assertSame(['42.10', '20.70', '-1829.30'], array_column($rows, 'balance'));
    }

    public function test_a_la_misma_hora_ordena_por_id()
    {
        $rows = $this->rows([
            ['id' => 9, 'sort_date' => '2026-11-01 09:00:00', 'input' => '-', 'output' => '5.00'],
            ['id' => 8, 'sort_date' => '2026-11-01 09:00:00', 'input' => '10.00', 'output' => '-'],
        ]);

        $this->assertSame([8, 9], array_column($rows, 'id'));
        $this->assertSame(['10.00', '5.00'], array_column($rows, 'balance'));
    }
}
