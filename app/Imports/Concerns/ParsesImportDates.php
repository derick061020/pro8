<?php

namespace App\Imports\Concerns;

use DateTime;
use PhpOffice\PhpSpreadsheet\Shared\Date;

/**
 * Lectura de fechas de las plantillas de importación.
 *
 * Acepta celdas con formato fecha de Excel (número de serie) y texto en
 * formato peruano día/mes/año (05/03/2027, 05-03-2027, 05.03.27) o ISO
 * (2027-03-05). No se usa Carbon::parse porque lee "05/03/2027" como
 * mes/día y guardaría otra fecha sin avisar.
 */
trait ParsesImportDates
{
    /** Número de serie de Excel del 1910-01-01 */
    private static $min_excel_serial = 3654;

    /** Número de serie de Excel del 9999-12-31 */
    private static $max_excel_serial = 2958465;

    /**
     * @return string|null fecha en Y-m-d, o null si está vacía o no es válida
     */
    protected function parseImportDate($value): ?string
    {
        if (is_null($value)) {
            return null;
        }

        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        if (is_numeric($value)) {
            // Solo números de serie de fechas reales (1910-01-01 … 9999-12-31): un
            // año escrito suelto ("2027") se leería como 1905-07-19 sin avisar
            if ((float) $value < self::$min_excel_serial || (float) $value > self::$max_excel_serial) {
                return null;
            }

            return Date::excelToDateTimeObject($value)->format('Y-m-d');
        }

        $value = trim((string) $value);

        if ($value === '') {
            return null;
        }

        // Día/mes/año con / - o . y año de 2 o 4 dígitos
        if (preg_match('/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2}|\d{4})$/', $value, $match)) {
            $year = strlen($match[3]) === 2 ? 2000 + (int) $match[3] : (int) $match[3];

            return $this->validImportDate($year, (int) $match[2], (int) $match[1]);
        }

        // Año-mes-día, con hora opcional
        if (preg_match('/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})(?:[ T].*)?$/', $value, $match)) {
            return $this->validImportDate((int) $match[1], (int) $match[2], (int) $match[3]);
        }

        return null;
    }

    private function validImportDate(int $year, int $month, int $day): ?string
    {
        if (!checkdate($month, $day, $year)) {
            return null;
        }

        return (new DateTime())->setDate($year, $month, $day)->format('Y-m-d');
    }
}
