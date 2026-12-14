<?php

namespace App\CoreFacturalo\Requests\Inputs\Common;

use Carbon\Carbon;
use Throwable;

/**
 * Atributos por línea (catálogo 55 → cac:AdditionalItemProperty).
 *
 * Los conceptos de fecha o duración deben ir en cac:UsabilityPeriod; si solo
 * llegan en "value" SUNAT rechaza con 3065 ("El XML no contiene tag de la fecha
 * del concepto por linea"), p. ej. en exportación de servicios de hospedaje.
 */
class ItemAttributeInput
{
    /** Conceptos que van en cbc:StartDate. */
    public const START_DATE_CODES = ['3005', '3059', '4002', '4003', '4006', '4048', '4062', '4064', '7005'];

    /** Conceptos que van en cbc:EndDate. */
    public const END_DATE_CODES = ['4004', '4063'];

    /** Conceptos que van en cbc:DurationMeasure (días). */
    public const DURATION_CODES = ['4005'];

    /** Guía XML SUNAT (numeral 47): en estos conceptos no se usa cbc:Value, el dato va en UsabilityPeriod. */
    public const VALUE_NOT_USED_CODES = ['3005', '4003', '4004', '4005', '4006', '7005', '8001'];

    public static function sendsValue($attribute): bool
    {
        $attribute = (array) $attribute;
        if (!isset($attribute['value']) || trim((string) $attribute['value']) === '') {
            return false;
        }

        return !in_array((string) ($attribute['attribute_type_id'] ?? ''), self::VALUE_NOT_USED_CODES, true);
    }

    /**
     * Atributos que SUNAT exige en cada línea según el tipo de operación.
     * 0202: exportación de servicios de hospedaje a no domiciliados.
     */
    public const REQUIRED_BY_OPERATION = [
        '0202' => ['4000', '4001', '4002', '4003', '4004', '4005', '4007', '4008', '4009'],
    ];

    /** @return string[] */
    public static function requiredCodes(?string $operation_type_id): array
    {
        return self::REQUIRED_BY_OPERATION[(string) $operation_type_id] ?? [];
    }

    /**
     * Códigos obligatorios que faltan (o no tienen dato) en los atributos de una línea.
     * Se espera la fila ya normalizada: fecha en start_date/end_date y días en duration.
     *
     * @return string[]
     */
    public static function missingRequired(?string $operation_type_id, $attributes): array
    {
        $required = self::requiredCodes($operation_type_id);
        if (!$required) {
            return [];
        }

        $filled = [];
        foreach ((array) $attributes as $row) {
            $row = (array) $row;
            $code = (string) ($row['attribute_type_id'] ?? '');
            if (in_array($code, self::START_DATE_CODES, true)) {
                $ok = !empty($row['start_date']);
            } elseif (in_array($code, self::END_DATE_CODES, true)) {
                $ok = !empty($row['end_date']);
            } elseif (in_array($code, self::DURATION_CODES, true)) {
                $ok = isset($row['duration']) && is_numeric($row['duration']) && $row['duration'] > 0;
            } else {
                $ok = isset($row['value']) && trim((string) $row['value']) !== '';
            }
            if ($ok) {
                $filled[] = $code;
            }
        }

        return array_values(array_diff($required, $filled));
    }

    public static function normalize(array $row): array
    {
        $code = isset($row['attribute_type_id']) ? (string) $row['attribute_type_id'] : null;
        $value = isset($row['value']) && $row['value'] !== '' ? trim((string) $row['value']) : null;
        $start = self::date($row['start_date'] ?? null);
        $end = self::date($row['end_date'] ?? null);
        $duration = $row['duration'] ?? null;

        if (in_array($code, self::START_DATE_CODES, true)) {
            $start = $start ?: self::date($value);
            if ($start) {
                $value = $start;
            }
        } elseif (in_array($code, self::END_DATE_CODES, true)) {
            // El formulario guardaba la fecha de salida en start_date.
            $end = $end ?: ($start ?: self::date($value));
            $start = null;
            if ($end) {
                $value = $end;
            }
        } elseif (in_array($code, self::DURATION_CODES, true)) {
            if (($duration === null || $duration === '') && $value !== null && is_numeric($value)) {
                $duration = (int) $value;
            }
        }

        return [
            'attribute_type_id' => $row['attribute_type_id'] ?? null,
            'description' => $row['description'] ?? null,
            'value' => $value,
            'start_date' => $start,
            'end_date' => $end,
            'duration' => ($duration === '' ? null : $duration),
        ];
    }

    /** Devuelve la fecha en Y-m-d (acepta Y-m-d, d/m/Y y d-m-Y) o null. */
    private static function date($value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        $value = trim((string) $value);

        foreach (['Y-m-d', 'd/m/Y', 'd-m-Y', 'Y/m/d'] as $format) {
            try {
                $date = Carbon::createFromFormat('!' . $format, $value);
            } catch (Throwable $e) {
                continue;
            }
            if ($date && $date->format($format) === $value) {
                return $date->format('Y-m-d');
            }
        }

        if (preg_match('/^(\d{4}-\d{2}-\d{2})[T ]/', $value, $m)) {
            return self::date($m[1]);
        }

        return null;
    }
}
