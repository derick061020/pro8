<?php

namespace App\Imports\Concerns;

use Exception;

/**
 * Lectura de columnas SI / NO de las plantillas de importación.
 *
 * Acepta las formas habituales (Sí con tilde, S, 1, VERDADERO, celdas
 * booleanas de Excel...). Un valor que no se reconoce es un error: antes se
 * guardaba como NO sin avisar.
 */
trait ParsesImportBooleans
{
    /**
     * @param mixed  $value
     * @param string $label nombre de la columna para el mensaje de error
     *
     * @return bool|null null si la celda está vacía
     *
     * @throws Exception
     */
    protected function parseImportYesNo($value, string $label): ?bool
    {
        if (is_null($value)) {
            return null;
        }

        if (is_bool($value)) {
            return $value;
        }

        $text = mb_strtoupper(trim((string) $value), 'UTF-8');
        $text = strtr($text, ['Í' => 'I', 'Ì' => 'I']);

        if ($text === '') {
            return null;
        }

        if (in_array($text, ['SI', 'S', '1', 'TRUE', 'VERDADERO', 'YES', 'Y', 'X'], true)) {
            return true;
        }

        if (in_array($text, ['NO', 'N', '0', 'FALSE', 'FALSO'], true)) {
            return false;
        }

        throw new Exception("{$label} debe ser SI o NO. Valor recibido: \"{$value}\"");
    }
}
