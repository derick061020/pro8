<?php

namespace Tests\Unit;

use App\Imports\Concerns\ParsesImportDates;
use DateTime;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use PHPUnit\Framework\TestCase;

class ParsesImportDatesTest extends TestCase
{
    private function parser()
    {
        return new class {
            use ParsesImportDates;

            public function parse($value)
            {
                return $this->parseImportDate($value);
            }
        };
    }

    public function validDates(): array
    {
        return [
            'dd/mm/yyyy' => ['05/03/2027', '2027-03-05'],
            'día mayor a 12' => ['31/03/2027', '2027-03-31'],
            'd/m/yyyy sin ceros' => ['5/3/2027', '2027-03-05'],
            'dd-mm-yyyy' => ['05-03-2027', '2027-03-05'],
            'dd.mm.yyyy' => ['05.03.2027', '2027-03-05'],
            'dd/mm/yy' => ['05/03/27', '2027-03-05'],
            'yyyy-mm-dd' => ['2027-03-05', '2027-03-05'],
            'yyyy-mm-dd con hora' => ['2027-03-05 10:30:00', '2027-03-05'],
            'yyyy/mm/dd' => ['2027/03/05', '2027-03-05'],
            'con espacios' => ['  05/03/2027 ', '2027-03-05'],
            '29 de febrero bisiesto' => ['29/02/2028', '2028-02-29'],
        ];
    }

    /**
     * @dataProvider validDates
     */
    public function test_lee_fechas_en_texto(string $text, string $expected): void
    {
        $this->assertSame($expected, $this->parser()->parse($text));
    }

    public function test_lee_celdas_con_formato_fecha_de_excel(): void
    {
        $serial = Date::PHPToExcel(new DateTime('2027-03-05'));

        $this->assertSame('2027-03-05', $this->parser()->parse($serial));
        $this->assertSame('2027-03-05', $this->parser()->parse((string) $serial));
    }

    public function invalidDates(): array
    {
        return [
            'vacía' => [''],
            'solo espacios' => ['   '],
            'nula' => [null],
            'mes 13' => ['05/13/2027'],
            '31 de febrero' => ['31/02/2027'],
            '29 de febrero no bisiesto' => ['29/02/2027'],
            'texto libre' => ['marzo 2027'],
            'incompleta' => ['05/03'],
            // Un año escrito suelto no es un número de serie de fecha (sería 1905)
            'año suelto como número' => [2027],
            'año suelto como texto' => ['2027'],
            'número negativo' => [-5],
            'número fuera de rango' => [99999999],
        ];
    }

    /**
     * Una fecha que no se entiende devuelve null (el importador la reporta)
     * en lugar de guardar otra fecha.
     *
     * @dataProvider invalidDates
     */
    public function test_fechas_invalidas_devuelven_null($text): void
    {
        $this->assertNull($this->parser()->parse($text));
    }
}
