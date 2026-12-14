<?php

namespace App\Services\Purchases;

use DOMDocument;
use DOMElement;
use DOMXPath;
use Exception;

/**
 * Lee una factura o boleta electrónica (UBL 2.1, formato SUNAT) y la devuelve como arreglo
 * con los datos que necesita una compra: encabezado, proveedor, forma de pago, descuentos
 * globales, totales y líneas.
 *
 * No consulta la base de datos: solo interpreta el XML.
 */
class UblInvoiceParser
{
    const NS_CBC = 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2';
    const NS_CAC = 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2';

    /** Códigos de afectación de operaciones gratuitas (catálogo 07) */
    const FREE_AFFECTATIONS = ['11', '12', '13', '14', '15', '16', '17', '21', '31', '32', '33', '34', '35', '36', '37', '40'];

    /** Esquemas de tributo (catálogo 05) que definen la afectación de la línea */
    const AFFECTATION_SCHEMES = ['1000', '1016', '9995', '9996', '9997', '9998'];

    /** @var DOMXPath */
    protected $xpath;

    /**
     * @throws Exception
     */
    public function parse(string $xml): array
    {
        $xml = trim(preg_replace('/^\xEF\xBB\xBF/', '', $xml));

        if ($xml === '') {
            throw new Exception('El archivo está vacío.');
        }

        $dom = new DOMDocument();
        $previous = libxml_use_internal_errors(true);
        $loaded = $dom->loadXML($xml, LIBXML_NONET);
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        if (!$loaded || !$dom->documentElement) {
            throw new Exception('El archivo no es un XML válido.');
        }

        $root = $dom->documentElement;

        if ($root->localName !== 'Invoice') {
            $hint = in_array($root->localName, ['CreditNote', 'DebitNote'])
                ? 'Las notas de crédito y débito no se pueden importar como compra.'
                : 'Sube el XML de una factura o boleta electrónica.';
            throw new Exception("El XML no es una factura ({$root->localName}). {$hint}");
        }

        $this->xpath = new DOMXPath($dom);
        $this->xpath->registerNamespace('cbc', self::NS_CBC);
        $this->xpath->registerNamespace('cac', self::NS_CAC);

        $document_type_id = $this->text($root, 'cbc:InvoiceTypeCode');
        if (!in_array($document_type_id, ['01', '03'])) {
            throw new Exception('El XML no es una factura ni una boleta (tipo ' . ($document_type_id ?: 'vacío') . ').');
        }

        $full_number = $this->text($root, 'cbc:ID');
        $parts = explode('-', (string) $full_number, 2);
        if (count($parts) !== 2 || $parts[0] === '' || !is_numeric($parts[1])) {
            throw new Exception("No se pudo leer la serie y número del comprobante ({$full_number}).");
        }

        $date_of_issue = $this->text($root, 'cbc:IssueDate');
        if (!$date_of_issue) {
            throw new Exception('El XML no tiene fecha de emisión.');
        }

        $currency_type_id = $this->text($root, 'cbc:DocumentCurrencyCode') ?: 'PEN';
        $payment = $this->payment($root, $date_of_issue);

        $date_of_due = $this->text($root, 'cbc:DueDate')
            ?: ($payment['fees'] ? end($payment['fees'])['date'] : $date_of_issue);

        $lines = [];
        foreach ($this->nodes($root, 'cac:InvoiceLine') as $index => $node) {
            $lines[] = $this->line($node, $index);
        }

        if (count($lines) === 0) {
            throw new Exception('El XML no tiene líneas de detalle.');
        }

        return [
            'document_type_id' => $document_type_id,
            'series' => strtoupper(trim($parts[0])),
            'number' => (int) $parts[1],
            'date_of_issue' => $date_of_issue,
            'time_of_issue' => $this->text($root, 'cbc:IssueTime') ?: '00:00:00',
            'date_of_due' => $date_of_due,
            'currency_type_id' => $currency_type_id,
            'supplier' => $this->supplier($root),
            'customer_number' => $this->text($root, 'cac:AccountingCustomerParty/cac:Party/cac:PartyIdentification/cbc:ID'),
            'payment' => $payment,
            'allowances' => $this->allowances($root),
            'totals' => $this->totals($root),
            'lines' => $lines,
        ];
    }

    protected function supplier(DOMElement $root): array
    {
        $party = $this->first($root, 'cac:AccountingSupplierParty/cac:Party');
        if (!$party) {
            throw new Exception('El XML no tiene los datos del emisor (proveedor).');
        }

        $id_node = $this->first($party, 'cac:PartyIdentification/cbc:ID');
        $number = $id_node ? trim($id_node->textContent) : null;
        if (!$number) {
            throw new Exception('El XML no tiene el RUC del proveedor.');
        }

        $name = $this->text($party, 'cac:PartyLegalEntity/cbc:RegistrationName')
            ?: $this->text($party, 'cac:PartyName/cbc:Name');

        return [
            'identity_document_type_id' => ($id_node->getAttribute('schemeID') ?: '6'),
            'number' => $number,
            'name' => $name ?: $number,
            'trade_name' => $this->text($party, 'cac:PartyName/cbc:Name'),
            'address' => $this->text($party, 'cac:PartyLegalEntity/cac:RegistrationAddress/cac:AddressLine/cbc:Line'),
            'ubigeo' => $this->text($party, 'cac:PartyLegalEntity/cac:RegistrationAddress/cbc:ID'),
        ];
    }

    /**
     * Forma de pago (catálogo de SUNAT desde 2021): "Contado" o "Credito" con cuotas.
     * Sin el nodo se asume contado.
     */
    protected function payment(DOMElement $root, string $date_of_issue): array
    {
        $is_credit = false;
        $fees = [];

        foreach ($this->nodes($root, 'cac:PaymentTerms') as $term) {
            $id = $this->text($term, 'cbc:ID');
            $means = strtolower((string) $this->text($term, 'cbc:PaymentMeansID'));

            if ($id !== 'FormaPago') {
                continue;
            }

            if (strpos($means, 'credito') === 0 || strpos($means, 'crédito') === 0) {
                $is_credit = true;
            }

            if (strpos($means, 'cuota') === 0) {
                $amount = (float) $this->text($term, 'cbc:Amount');
                if ($amount > 0) {
                    $fees[] = [
                        'date' => $this->text($term, 'cbc:PaymentDueDate') ?: $date_of_issue,
                        'amount' => round($amount, 2),
                    ];
                }
            }
        }

        usort($fees, function ($a, $b) {
            return strcmp($a['date'], $b['date']);
        });

        return [
            'is_credit' => $is_credit || count($fees) > 0,
            'fees' => $fees,
        ];
    }

    /**
     * Descuentos y cargos globales (catálogo 53). Los de la línea ya vienen restados en su valor.
     */
    protected function allowances(DOMElement $root): array
    {
        $rows = [];
        foreach ($this->xpath->query('cac:AllowanceCharge', $root) as $node) {
            $rows[] = [
                'is_charge' => strtolower($this->text($node, 'cbc:ChargeIndicator')) === 'true',
                'code' => $this->text($node, 'cbc:AllowanceChargeReasonCode'),
                'factor' => (float) $this->text($node, 'cbc:MultiplierFactorNumeric'),
                'amount' => (float) $this->text($node, 'cbc:Amount'),
                'base' => (float) $this->text($node, 'cbc:BaseAmount'),
            ];
        }

        return $rows;
    }

    protected function totals(DOMElement $root): array
    {
        $by_scheme = [];
        foreach ($this->xpath->query('cac:TaxTotal/cac:TaxSubtotal', $root) as $subtotal) {
            $scheme = $this->text($subtotal, 'cac:TaxCategory/cac:TaxScheme/cbc:ID');
            $row = $by_scheme[$scheme] ?? ['base' => 0, 'amount' => 0];
            $row['base'] += (float) $this->text($subtotal, 'cbc:TaxableAmount');
            $row['amount'] += (float) $this->text($subtotal, 'cbc:TaxAmount');
            $by_scheme[$scheme] = $row;
        }

        $scheme = function ($id, $key) use ($by_scheme) {
            return round($by_scheme[$id][$key] ?? 0, 2);
        };

        $monetary = $this->first($root, 'cac:LegalMonetaryTotal');
        $amount = function ($name) use ($monetary) {
            return $monetary ? round((float) $this->text($monetary, "cbc:{$name}"), 2) : 0.0;
        };

        $tax_inclusive = $monetary ? $this->text($monetary, 'cbc:TaxInclusiveAmount') : null;

        return [
            'total_taxed' => round($scheme('1000', 'base') + $scheme('1016', 'base'), 2),
            'total_igv' => round($scheme('1000', 'amount') + $scheme('1016', 'amount'), 2),
            'total_exonerated' => $scheme('9997', 'base'),
            'total_unaffected' => $scheme('9998', 'base'),
            'total_exportation' => $scheme('9995', 'base'),
            'total_free' => $scheme('9996', 'base'),
            'total_base_isc' => $scheme('2000', 'base'),
            'total_isc' => $scheme('2000', 'amount'),
            'total_other_taxes' => round($scheme('7152', 'amount') + $scheme('9999', 'amount'), 2),
            'total_taxes' => round((float) $this->text($root, 'cac:TaxTotal/cbc:TaxAmount'), 2),
            'total_value' => $amount('LineExtensionAmount'),
            'total_tax_inclusive' => $tax_inclusive !== null ? round((float) $tax_inclusive, 2) : null,
            'total_discount' => $amount('AllowanceTotalAmount'),
            'total_charge' => $amount('ChargeTotalAmount'),
            'total_prepayment' => $amount('PrepaidAmount'),
            'total' => $amount('PayableAmount'),
        ];
    }

    protected function line(DOMElement $node, int $index): array
    {
        $quantity_node = $this->first($node, 'cbc:InvoicedQuantity');
        $quantity = $quantity_node ? (float) $quantity_node->textContent : 0;
        if ($quantity <= 0) {
            $quantity = 1;
        }

        $total_value = round((float) $this->text($node, 'cbc:LineExtensionAmount'), 2);

        $affectation = null;
        $percentage_igv = 0;
        $total_igv = 0;
        $total_isc = 0;
        $total_base_isc = 0;
        $percentage_isc = 0;
        $total_other_taxes = 0;

        foreach ($this->xpath->query('cac:TaxTotal/cac:TaxSubtotal', $node) as $subtotal) {
            $scheme = $this->text($subtotal, 'cac:TaxCategory/cac:TaxScheme/cbc:ID');
            $tax_amount = (float) $this->text($subtotal, 'cbc:TaxAmount');

            if (in_array($scheme, self::AFFECTATION_SCHEMES)) {
                $affectation = $affectation ?: $this->text($subtotal, 'cac:TaxCategory/cbc:TaxExemptionReasonCode');
                if (in_array($scheme, ['1000', '1016', '9996'])) {
                    $percentage_igv = (float) $this->text($subtotal, 'cac:TaxCategory/cbc:Percent') ?: $percentage_igv;
                    $total_igv += $tax_amount;
                }
            } elseif ($scheme === '2000') {
                $total_isc += $tax_amount;
                $total_base_isc += (float) $this->text($subtotal, 'cbc:TaxableAmount');
                $percentage_isc = (float) $this->text($subtotal, 'cac:TaxCategory/cbc:Percent');
            } else {
                // ICBPER (7152) y otros tributos (9999)
                $total_other_taxes += $tax_amount;
            }
        }

        $affectation = $affectation ?: '10';
        $is_free = in_array($affectation, self::FREE_AFFECTATIONS);

        $total_igv = round($total_igv, 2);
        $total_isc = round($total_isc, 2);
        $total_other_taxes = round($total_other_taxes, 2);
        $total_taxes = round($total_igv + $total_isc + $total_other_taxes, 2);
        $total = round($total_value + $total_taxes, 2);

        // El valor neto de la línea (descuentos de línea ya restados) dividido entre la cantidad:
        // así cantidad × valor reproduce exactamente el importe del XML.
        $unit_value = $quantity > 0 ? $total_value / $quantity : 0;
        $unit_price = $quantity > 0 ? $total / $quantity : 0;

        $description = [];
        foreach ($this->xpath->query('cac:Item/cbc:Description', $node) as $desc) {
            $text = trim($desc->textContent);
            if ($text !== '') $description[] = $text;
        }

        $standard = $this->text($node, 'cac:Item/cac:StandardItemIdentification/cbc:ID');
        $sunat_code = $this->text($node, 'cac:Item/cac:CommodityClassification/cbc:ItemClassificationCode');

        return [
            'index' => $index,
            'description' => trim(preg_replace('/\s+/', ' ', implode(' ', $description))) ?: 'PRODUCTO ' . ($index + 1),
            'supplier_code' => $this->text($node, 'cac:Item/cac:SellersItemIdentification/cbc:ID'),
            'barcode' => $standard,
            'sunat_code' => $sunat_code,
            'unit_type_id' => $quantity_node ? ($quantity_node->getAttribute('unitCode') ?: 'NIU') : 'NIU',
            'quantity' => $quantity,
            'unit_value' => round($unit_value, 6),
            'unit_price' => round($unit_price, 6),
            'affectation_igv_type_id' => $affectation,
            'is_free' => $is_free,
            'percentage_igv' => $percentage_igv ?: ($affectation === '10' ? 18 : 0),
            'total_base_igv' => $total_value,
            'total_igv' => $total_igv,
            'total_base_isc' => round($total_base_isc, 2),
            'percentage_isc' => $percentage_isc,
            'total_isc' => $total_isc,
            'total_other_taxes' => $total_other_taxes,
            'total_taxes' => $total_taxes,
            'total_value' => $total_value,
            'total' => $total,
        ];
    }

    // ---------------------------------------------------------------- helpers

    protected function nodes(DOMElement $context, string $path): array
    {
        return iterator_to_array($this->xpath->query($path, $context));
    }

    protected function first(DOMElement $context, string $path): ?DOMElement
    {
        $node = $this->xpath->query($path, $context)->item(0);

        return $node instanceof DOMElement ? $node : null;
    }

    protected function text(DOMElement $context, string $path): ?string
    {
        $node = $this->first($context, $path);
        if (!$node) {
            return null;
        }

        $value = trim($node->textContent);

        return $value === '' ? null : $value;
    }
}
