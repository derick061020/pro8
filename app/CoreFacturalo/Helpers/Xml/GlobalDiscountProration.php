<?php

namespace App\CoreFacturalo\Helpers\Xml;

/**
 * Descuento global prorrateado entre las lineas, para lo que entra por la API.
 *
 * SUNAT solo resta a nivel de cabecera el descuento 02 (y los de anticipo
 * 04/05/06). El 00 ("descuento que afecta la base imponible") es de LINEA:
 * si llega en la cabecera SUNAT no lo resta y la suma de las lineas no cuadra
 * con el TaxableAmount de cabecera (3277, caso F001-385).
 *
 * El formulario web ya reparte el descuento global en las lineas
 * (invoice_generate.vue, discountGlobalItems). Los clientes de la API pueden
 * mandar `descuentos: [{codigo: "00"}]` en la cabecera con las lineas sin
 * descontar: forInputs() lo reparte ANTES de guardar, asi la base de datos,
 * el PDF y el XML quedan iguales.
 */
class GlobalDiscountProration
{
    /** Operaciones onerosas que participan del prorrateo. */
    const PARTICIPATING_AFFECTATIONS = ['10', '20', '30', '40'];

    /** Descuentos/cargos de cabecera que ajustan bases imponibles. */
    const HEADER_BASE_ADJUSTMENTS = ['02', '04', '05', '06', '49'];

    /** Lineas maximas para buscar que subconjunto suma la base del descuento. */
    const MAX_SUBSET_LINES = 16;

    /**
     * Reparte $amount entre $bases: desc_i = round(D * base_i / Σbase, 2) y la
     * ultima linea absorbe la diferencia de redondeo (Σdesc_i = D exacto).
     *
     * @param  float  $amount
     * @param  array  $bases  clave => base
     * @return array  clave => descuento
     */
    public static function distribute(float $amount, array $bases): array
    {
        $amount = round($amount, 2);
        $sum = array_sum($bases);
        $result = [];

        if ($sum <= 0 || empty($bases)) {
            return $result;
        }

        $keys = array_keys($bases);
        $last = end($keys);
        $assigned = 0.0;

        foreach ($bases as $key => $base) {
            if ($key === $last) {
                $result[$key] = round($amount - $assigned, 2);
                break;
            }

            $part = round($amount * $base / $sum, 2);
            $result[$key] = $part;
            $assigned = round($assigned + $part, 2);
        }

        return $result;
    }

    /**
     * Entrada de un comprobante (claves internas: items, discounts, total_*).
     * Si no hay descuento 00 en la cabecera la devuelve sin cambios.
     */
    public static function forInputs(array $inputs): array
    {
        $header_discounts = array_values(self::toArray($inputs['discounts'] ?? null));

        $line_level = array_values(array_filter($header_discounts, function ($discount) {
            return (string) ($discount['discount_type_id'] ?? '') === '00';
        }));

        if (empty($line_level) || empty($inputs['items'])) {
            return $inputs;
        }

        // Datos de modelos (nota de venta) llegan como objetos: se pasan a arrays
        foreach (['items', 'charges', 'retention'] as $key) {
            if (isset($inputs[$key]) && !is_null($inputs[$key])) {
                $inputs[$key] = self::toArray($inputs[$key]);
            }
        }
        foreach ($inputs['items'] as $i => $row) {
            $inputs['items'][$i]['discounts'] = self::toArray($row['discounts'] ?? null);
        }

        $rest = array_values(array_filter($header_discounts, function ($discount) {
            return (string) ($discount['discount_type_id'] ?? '') !== '00';
        }));
        $inputs['discounts'] = empty($rest) ? null : $rest;

        $amount = round(array_sum(array_map(function ($discount) {
            return round((float) ($discount['amount'] ?? 0), 2);
        }, $line_level)), 2);

        // Las lineas ya traen el prorrateo: el 00 de cabecera era una copia.
        $already_distributed = 0.0;
        foreach ($inputs['items'] as $row) {
            foreach (($row['discounts'] ?? []) ?: [] as $discount) {
                if (!empty($discount['from_global_distribution'])) {
                    $already_distributed += round((float) ($discount['amount'] ?? 0), 2);
                }
            }
        }
        if ($amount <= 0 || ($already_distributed > 0 && abs($already_distributed - $amount) <= 0.01)) {
            return $inputs;
        }

        $participants = self::participants($inputs['items'], $line_level);
        if (empty($participants)) {
            return $inputs;
        }

        $description = $line_level[0]['description'] ?? null ?: 'Descuentos que afectan la base imponible del IGV/IVAP';

        foreach (self::distribute($amount, $participants) as $index => $part) {
            if ($part > 0) {
                $inputs['items'][$index] = self::applyLineDiscount($inputs['items'][$index], $part, $description);
            }
        }

        return self::recalculateHeader($inputs, $rest);
    }

    /**
     * Lineas que reciben el descuento: indice => valor de venta antes del
     * descuento. Por defecto todas las onerosas; si la base del descuento de
     * cabecera coincide con un subconjunto de ellas (p. ej. sin el delivery),
     * solo ese subconjunto.
     */
    private static function participants(array $items, array $line_level): array
    {
        $eligible = [];
        foreach ($items as $index => $row) {
            if (!in_array((string) ($row['affectation_igv_type_id'] ?? ''), self::PARTICIPATING_AFFECTATIONS, true)) {
                continue;
            }
            $value = round((float) ($row['total_value'] ?? 0), 2);
            if ($value > 0) {
                $eligible[$index] = $value;
            }
        }

        if (count($eligible) <= 1) {
            return $eligible;
        }

        $base = round(array_sum(array_map(function ($discount) {
            return (float) ($discount['base'] ?? 0);
        }, $line_level)), 2);

        if ($base <= 0 || abs(array_sum($eligible) - $base) <= 0.01 || count($eligible) > self::MAX_SUBSET_LINES) {
            return $eligible;
        }

        $keys = array_keys($eligible);
        $n = count($keys);
        $best = null;

        // Subconjunto mas grande cuya suma es la base declarada
        for ($mask = 1; $mask < (1 << $n) - 1; $mask++) {
            $sum = 0.0;
            $subset = [];
            for ($i = 0; $i < $n; $i++) {
                if ($mask & (1 << $i)) {
                    $sum += $eligible[$keys[$i]];
                    $subset[$keys[$i]] = $eligible[$keys[$i]];
                }
            }
            if (abs($sum - $base) <= 0.01 && ($best === null || count($subset) > count($best))) {
                $best = $subset;
            }
        }

        return $best ?: $eligible;
    }

    private static function toArray($value): array
    {
        if (empty($value)) {
            return [];
        }
        // (object) json_decode(...) de los modelos deja listas como {"0": ..};
        // al volver a decodificar como array quedan con claves 0, 1, ...
        $array = json_decode(json_encode($value), true);

        return is_array($array) ? $array : [];
    }

    private static function applyLineDiscount(array $row, float $part, string $description): array
    {
        $base = round((float) $row['total_value'], 2);
        $net = round($base - $part, 2);
        $quantity = (float) ($row['quantity'] ?? 1) ?: 1;

        $discounts = array_values(($row['discounts'] ?? []) ?: []);
        $discounts[] = [
            'discount_type_id' => '00',
            'description' => $description,
            'factor' => round($base > 0 ? $part / $base : 0, 5),
            'amount' => $part,
            'base' => $base,
            'from_global_distribution' => true,
        ];
        $row['discounts'] = $discounts;

        $isc = round((float) ($row['total_isc'] ?? 0), 2);
        $igv = 0.0;
        if ((string) $row['affectation_igv_type_id'] === '10') {
            $igv = round(($net + $isc) * ((float) ($row['percentage_igv'] ?? 18) / 100), 2);
        }
        $taxes = round($igv + $isc + (float) ($row['total_plastic_bag_taxes'] ?? 0) + (float) ($row['total_other_taxes'] ?? 0), 2);

        $row['total_discount'] = round((float) ($row['total_discount'] ?? 0) + $part, 2);
        $row['total_value'] = $net;
        $row['total_base_igv'] = round($net + $isc, 2);
        $row['total_igv'] = $igv;
        $row['total_taxes'] = $taxes;
        $row['total'] = round($net + $taxes, 2);
        // PricingReference 01: precio con IGV despues del descuento.
        // cac:Price (unit_value) sigue siendo el valor ANTES del descuento.
        $row['unit_price'] = round(($net + $igv + $isc) / $quantity, 6);

        return $row;
    }

    /**
     * Totales de cabecera = suma de los valores ya redondeados de las lineas.
     *
     * Si la cabecera trae ademas otros ajustes de base (02, anticipos, cargo
     * 49) los totales recibidos ya los incluyen junto con el descuento movido
     * a las lineas, asi que se dejan como estan.
     */
    private static function recalculateHeader(array $inputs, array $rest): array
    {
        $adjustments = array_filter(array_merge($rest, ($inputs['charges'] ?? []) ?: []), function ($row) {
            $code = (string) ($row['discount_type_id'] ?? $row['charge_type_id'] ?? '');

            return in_array($code, self::HEADER_BASE_ADJUSTMENTS, true);
        });

        if (!empty($adjustments)) {
            return $inputs;
        }

        $sum = function ($affectation, $field) use ($inputs) {
            $total = 0.0;
            foreach ($inputs['items'] as $row) {
                if ((string) ($row['affectation_igv_type_id'] ?? '') === $affectation) {
                    $total += round((float) ($row[$field] ?? 0), 2);
                }
            }

            return round($total, 2);
        };

        $taxed = $sum('10', 'total_value');
        $exonerated = $sum('20', 'total_value');
        $unaffected = $sum('30', 'total_value');
        $exportation = $sum('40', 'total_value');
        $igv = $sum('10', 'total_igv');

        $value = round($taxed + $exonerated + $unaffected + $exportation, 2);
        $taxes = round($igv + (float) ($inputs['total_isc'] ?? 0) + (float) ($inputs['total_plastic_bag_taxes'] ?? 0) + (float) ($inputs['total_other_taxes'] ?? 0), 2);
        $subtotal = round($value + $taxes, 2);

        $old_subtotal = (float) ($inputs['subtotal'] ?? $inputs['total'] ?? 0);
        $old_total = (float) ($inputs['total'] ?? 0);

        $inputs['total_taxed'] = $taxed;
        $inputs['total_exonerated'] = $exonerated;
        $inputs['total_unaffected'] = $unaffected;
        $inputs['total_exportation'] = $exportation;
        $inputs['total_igv'] = $igv;
        $inputs['total_taxes'] = $taxes;
        $inputs['total_value'] = $value;
        // Lo que separa subtotal de total (03, cargos 50/46...) se conserva.
        $inputs['total'] = round($old_total + ($subtotal - $old_subtotal), 2);
        $inputs['subtotal'] = $subtotal;

        // La retencion (62) nunca puede tener una base mayor al importe a pagar.
        if (!empty($inputs['retention']) && (float) ($inputs['retention']['base'] ?? 0) > $inputs['total']) {
            $inputs['retention']['base'] = $inputs['total'];
            $inputs['retention']['amount'] = round($inputs['total'] * (float) ($inputs['retention']['percentage'] ?? 0), 2);
        }

        return $inputs;
    }
}
