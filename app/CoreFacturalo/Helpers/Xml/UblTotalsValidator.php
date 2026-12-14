<?php

namespace App\CoreFacturalo\Helpers\Xml;

use DOMDocument;
use DOMElement;
use DOMXPath;
use Exception;

/**
 * Revisa los totales del XML UBL 2.1 antes de firmarlo. Si algo no cuadra se
 * lanza una excepcion y el comprobante no se firma ni se envia a SUNAT.
 *
 * Reglas:
 *  - Ningun cac:AllowanceCharge de cabecera con codigo 00 (es de linea).
 *  - TaxableAmount IGV = Σ LineExtensionAmount de lineas gravadas − descuentos 02/04
 *    + cargos 49 (3277).
 *  - IGV de cabecera = Σ IGV de lineas gravadas.
 *  - PayableAmount = TaxInclusiveAmount − AllowanceTotalAmount
 *    + ChargeTotalAmount + PayableRoundingAmount (no se revisa con anticipos).
 *
 * Las sumas usan la misma tolerancia de ±1.00 que aplica SUNAT a estas
 * comparaciones: el redondeo linea a linea puede dejar centimos de diferencia
 * que SUNAT acepta, y bloquearlos dejaria sin emitir ventas validas.
 */
class UblTotalsValidator
{
    const TOLERANCE = 1.0;

    const NS_CAC = 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2';
    const NS_CBC = 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2';

    /**
     * @return string[] errores encontrados (vacio si el XML cuadra)
     */
    public static function errors(string $xml): array
    {
        $dom = new DOMDocument();
        if (!@$dom->loadXML($xml)) {
            return [];
        }

        $root = $dom->documentElement;
        if (!in_array($root->localName, ['Invoice', 'CreditNote', 'DebitNote'], true)) {
            return [];
        }

        $xp = new DOMXPath($dom);
        $xp->registerNamespace('cac', self::NS_CAC);
        $xp->registerNamespace('cbc', self::NS_CBC);
        $xp->registerNamespace('r', $root->namespaceURI);

        $errors = [];
        $line_tag = ['Invoice' => 'InvoiceLine', 'CreditNote' => 'CreditNoteLine', 'DebitNote' => 'DebitNoteLine'][$root->localName];

        // 1. AllowanceCharge 00 en la cabecera
        $header_allowances = [];
        foreach ($xp->query('/r:*/cac:AllowanceCharge') as $node) {
            $code = self::text($xp, 'cbc:AllowanceChargeReasonCode', $node);
            $is_charge = self::text($xp, 'cbc:ChargeIndicator', $node) === 'true';
            $amount = self::number($xp, 'cbc:Amount', $node);
            $header_allowances[] = compact('code', 'is_charge', 'amount');

            if (!$is_charge && $code === '00') {
                $errors[] = 'Descuento con codigo 00 en la cabecera: es un descuento de linea y SUNAT no lo resta (3277). Debe ir prorrateado en cada cac:' . $line_tag . '.';
            }
        }

        // 2 y 3. Base e IGV de cabecera contra las lineas gravadas
        $header_igv = $xp->query("/r:*/cac:TaxTotal/cac:TaxSubtotal[cac:TaxCategory/cac:TaxScheme/cbc:ID='1000']")->item(0);
        if ($header_igv) {
            $lines_base = 0.0;
            $lines_igv = 0.0;
            foreach ($xp->query("/r:*/cac:{$line_tag}[cac:TaxTotal/cac:TaxSubtotal/cac:TaxCategory/cac:TaxScheme/cbc:ID='1000']") as $line) {
                $lines_base += self::number($xp, 'cbc:LineExtensionAmount', $line);
                foreach ($xp->query("cac:TaxTotal/cac:TaxSubtotal[cac:TaxCategory/cac:TaxScheme/cbc:ID='1000']", $line) as $subtotal) {
                    $lines_igv += self::number($xp, 'cbc:TaxAmount', $subtotal);
                }
            }

            $adjust = 0.0;
            foreach ($header_allowances as $row) {
                if (!$row['is_charge'] && in_array($row['code'], ['02', '04'], true)) {
                    $adjust -= $row['amount'];
                }
                if ($row['is_charge'] && $row['code'] === '49') {
                    $adjust += $row['amount'];
                }
            }

            $expected = round($lines_base + $adjust, 2);
            $taxable = self::number($xp, 'cbc:TaxableAmount', $header_igv);
            if (abs($taxable - $expected) > self::TOLERANCE) {
                $errors[] = sprintf('TaxableAmount IGV de cabecera %.2f no coincide con la suma de lineas gravadas %.2f (3277).', $taxable, $expected);
            }

            // Con descuento 02 el IGV de cabecera sale de la base ya descontada
            $has_global_base_discount = abs($adjust) > 0;
            $tax = self::number($xp, 'cbc:TaxAmount', $header_igv);
            if (!$has_global_base_discount && abs($tax - round($lines_igv, 2)) > self::TOLERANCE) {
                $errors[] = sprintf('IGV de cabecera %.2f no coincide con la suma del IGV de las lineas %.2f.', $tax, round($lines_igv, 2));
            }
        }

        // 4. PayableAmount
        $monetary = $xp->query('/r:*/cac:LegalMonetaryTotal | /r:*/cac:RequestedMonetaryTotal')->item(0);
        // Con anticipos el PayableAmount sigue sus propias reglas (descuento 04 + PrepaidAmount)
        if ($monetary && $xp->query('cbc:TaxInclusiveAmount', $monetary)->length
            && self::number($xp, 'cbc:PrepaidAmount', $monetary) <= 0) {
            $expected = self::number($xp, 'cbc:TaxInclusiveAmount', $monetary)
                - self::number($xp, 'cbc:AllowanceTotalAmount', $monetary)
                + self::number($xp, 'cbc:ChargeTotalAmount', $monetary)
                + self::number($xp, 'cbc:PayableRoundingAmount', $monetary);
            $payable = self::number($xp, 'cbc:PayableAmount', $monetary);

            if (abs($payable - round($expected, 2)) > self::TOLERANCE) {
                $errors[] = sprintf('PayableAmount %.2f no coincide con TaxInclusiveAmount - descuentos + cargos (%.2f).', $payable, round($expected, 2));
            }
        }

        return $errors;
    }

    /**
     * @throws Exception
     */
    public static function assertValid(string $xml): void
    {
        $errors = self::errors($xml);
        if (!empty($errors)) {
            throw new Exception('El XML no se envia a SUNAT: ' . implode(' ', $errors));
        }
    }

    private static function text(DOMXPath $xp, string $path, DOMElement $context): ?string
    {
        $node = $xp->query($path, $context)->item(0);

        return $node ? trim($node->textContent) : null;
    }

    private static function number(DOMXPath $xp, string $path, DOMElement $context): float
    {
        return (float) self::text($xp, $path, $context);
    }
}
