<?php

namespace Tests\Unit\Xml;

use App\CoreFacturalo\Helpers\Xml\GlobalDiscountProration;
use App\CoreFacturalo\Helpers\Xml\UblTotalsValidator;
use App\CoreFacturalo\Helpers\Xml\XmlFormat;
use App\CoreFacturalo\Template;
use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentItem;
use App\Models\Tenant\Invoice;
use DOMDocument;
use DOMXPath;
use Tests\TestCase;

/**
 * Descuento 00 en la cabecera de lo que entra por la API (caso F001-385, SUNAT
 * 3277). forInputs() lo reparte en las lineas antes de guardar; aqui se arma el
 * documento con esa entrada y se renderiza la plantilla XML real.
 *
 *   php vendor/bin/phpunit tests/Unit/Xml/GlobalDiscountProrationTest.php
 */
class GlobalDiscountProrationTest extends TestCase
{
    const PALA = ['description' => 'PALA', 'unit_value' => 141.53, 'total_value' => 141.53, 'igv' => 25.47];
    const DELIVERY = ['description' => 'DELIVERY', 'unit_value' => 11.44, 'total_value' => 11.44, 'igv' => 2.06];

    // ------------------------------------------------------------- casos

    public function test_f001_385_el_delivery_no_participa()
    {
        $inputs = GlobalDiscountProration::forInputs($this->f001385(141.53));

        $this->assertNull($inputs['discounts'], 'sin descuento en la cabecera');
        $this->assertTrue($inputs['items'][0]['discounts'][0]['from_global_distribution']);

        $xml = $this->xml($inputs);
        $lines = $this->lines($xml);

        $this->assertLine($lines[0], 127.37, 22.93, ['amount' => '14.16', 'base' => '141.53', 'factor' => '0.10005']);
        $this->assertSame('141.530000', $lines[0]['price']);           // valor unitario ANTES del descuento
        $this->assertSame('150.300000', $lines[0]['pricing_reference']); // (127.37 + 22.93) / 1
        $this->assertLine($lines[1], 11.44, 2.06, null);

        $this->assertHeader($xml, 138.81, 24.99, 163.80);
        $this->assertNoHeaderLineDiscount($xml);
        $this->assertSunatRules($xml);
    }

    public function test_f001_385_con_el_delivery_participando()
    {
        // La base del descuento es el total de las lineas: participan todas
        $xml = $this->xml(GlobalDiscountProration::forInputs($this->f001385(152.97)));
        $lines = $this->lines($xml);

        $this->assertLine($lines[0], 128.43, 23.12, ['amount' => '13.10', 'base' => '141.53']);
        $this->assertLine($lines[1], 10.38, 1.87, ['amount' => '1.06', 'base' => '11.44']);
        $this->assertHeader($xml, 138.81, 24.99, 163.80);
        $this->assertNoHeaderLineDiscount($xml);
        $this->assertSunatRules($xml);
    }

    public function test_sin_repartir_sale_el_xml_que_rechazo_sunat_y_el_validador_lo_bloquea()
    {
        $errors = UblTotalsValidator::errors($this->xml($this->f001385(141.53)));

        $this->assertCount(3, $errors);
        $this->assertStringContainsString('codigo 00 en la cabecera', $errors[0]);
        $this->assertStringContainsString('138.81 no coincide con la suma de lineas gravadas 152.97', $errors[1]);
        $this->assertStringContainsString('IGV de cabecera 24.99 no coincide con la suma del IGV de las lineas 27.53', $errors[2]);

        $this->expectExceptionMessage('El XML no se envia a SUNAT');
        UblTotalsValidator::assertValid($this->xml($this->f001385(141.53)));
    }

    public function test_el_residuo_de_redondeo_lo_absorbe_la_ultima_linea()
    {
        $this->assertSame([0.33, 0.33, 0.34], GlobalDiscountProration::distribute(1.00, [10.00, 10.00, 10.00]));

        $rows = [];
        for ($i = 0; $i < 3; $i++) {
            $rows[] = $this->row(['description' => "ITEM {$i}", 'unit_value' => 10, 'total_value' => 10, 'igv' => 1.80]);
        }
        $inputs = GlobalDiscountProration::forInputs($this->inputs($rows, [
            'total_taxed' => 29.00, 'total_igv' => 5.22, 'total_value' => 29.00, 'subtotal' => 34.22, 'total' => 34.22,
        ], [$this->headerDiscount(1.00, 30.00)]));

        $xml = $this->xml($inputs);
        $lines = $this->lines($xml);

        $this->assertEquals([0.33, 0.33, 0.34], array_map('floatval', array_column(array_column($lines, 'discount'), 'amount')));
        $this->assertLine($lines[2], 9.66, 1.74, ['amount' => '0.34', 'base' => '10.00']);
        $this->assertHeader($xml, 29.00, 5.22, 34.22);
        $this->assertSunatRules($xml);
    }

    public function test_las_lineas_gratuitas_no_reciben_descuento_ni_suman()
    {
        $inputs = GlobalDiscountProration::forInputs($this->inputs(
            [$this->row(self::PALA), $this->row(self::DELIVERY), $this->row(['description' => 'BONIFICACION', 'unit_value' => 20, 'total_value' => 20, 'igv' => 3.60], '13')],
            [
                'total_taxed' => 138.81, 'total_igv' => 24.99, 'total_value' => 138.81,
                'subtotal' => 163.80, 'total' => 163.80, 'total_free' => 20.00, 'total_igv_free' => 3.60,
            ],
            [$this->headerDiscount(14.16, 152.97)]
        ));

        $this->assertSame([], $inputs['items'][2]['discounts']);

        $xml = $this->xml($inputs);
        $lines = $this->lines($xml);
        $this->assertLine($lines[2], 20.00, 3.60, null);
        $this->assertHeader($xml, 138.81, 24.99, 163.80);
        $this->assertSame('20.00', $this->value($xml, "/r:Invoice/cac:TaxTotal/cac:TaxSubtotal[cac:TaxCategory/cac:TaxScheme/cbc:ID='9996']/cbc:TaxableAmount"));
        $this->assertSunatRules($xml);
    }

    public function test_sin_descuento_00_la_entrada_no_cambia()
    {
        $inputs = $this->inputs([$this->row(self::PALA), $this->row(self::DELIVERY)], [
            'total_taxed' => 152.97, 'total_igv' => 27.53, 'total_value' => 152.97, 'subtotal' => 180.50, 'total' => 180.50,
        ]);
        $this->assertSame($inputs, GlobalDiscountProration::forInputs($inputs));

        // Descuento global 02 (POS): se queda en la cabecera
        $with_02 = $inputs;
        $with_02['discounts'] = [['discount_type_id' => '02', 'description' => 'Descuento global', 'factor' => 0.1, 'amount' => 15.30, 'base' => 152.97]];
        $this->assertSame($with_02, GlobalDiscountProration::forInputs($with_02));
    }

    public function test_descuento_por_item_normal_como_f002_9506()
    {
        $rows = [];
        foreach (['A', 'B'] as $name) {
            $row = $this->row(['description' => $name, 'unit_value' => 100, 'total_value' => 85, 'igv' => 15.30]);
            $row['discounts'] = [['discount_type_id' => '00', 'description' => 'Descuento', 'factor' => 0.15, 'amount' => 15, 'base' => 100]];
            $row['total_discount'] = 15;
            $rows[] = $row;
        }
        $inputs = $this->inputs($rows, [
            'total_taxed' => 170.00, 'total_igv' => 30.60, 'total_value' => 170.00, 'subtotal' => 200.60, 'total' => 200.60,
        ]);

        $this->assertSame($inputs, GlobalDiscountProration::forInputs($inputs));

        $xml = $this->xml($inputs);
        $lines = $this->lines($xml);
        $this->assertLine($lines[0], 85.00, 15.30, ['amount' => '15', 'base' => '100']);
        $this->assertCount(1, $lines[0]['discounts']);
        $this->assertSunatRules($xml);
    }

    public function test_retencion_con_base_igual_al_importe_a_pagar()
    {
        $inputs = $this->f001385(141.53);
        $inputs['retention'] = ['code' => '62', 'percentage' => 0.03, 'amount' => 4.91, 'base' => 163.81];

        $xml = $this->xml(GlobalDiscountProration::forInputs($inputs));

        $payable = (float) $this->value($xml, '/r:Invoice/cac:LegalMonetaryTotal/cbc:PayableAmount');
        $this->assertEquals(163.80, $payable);
        $this->assertEquals($payable, (float) $this->value($xml, "/r:Invoice/cac:AllowanceCharge[cbc:AllowanceChargeReasonCode='62']/cbc:BaseAmount"));
        $this->assertSame('4.91', $this->value($xml, "/r:Invoice/cac:AllowanceCharge[cbc:AllowanceChargeReasonCode='62']/cbc:Amount"));
        $this->assertSunatRules($xml);

        // Si la base ya era correcta no se toca
        $inputs['retention']['base'] = 163.80;
        $this->assertSame(163.80, GlobalDiscountProration::forInputs($inputs)['retention']['base']);
    }

    public function test_no_duplica_si_las_lineas_ya_traen_el_prorrateo()
    {
        $pala = $this->row(['description' => 'PALA', 'unit_value' => 141.53, 'total_value' => 127.37, 'igv' => 22.93]);
        $pala['discounts'] = [['discount_type_id' => '00', 'description' => 'Descuento', 'factor' => 0.10005, 'amount' => 14.16, 'base' => 141.53, 'from_global_distribution' => true]];
        $inputs = GlobalDiscountProration::forInputs($this->inputs([$pala, $this->row(self::DELIVERY)], [
            'total_taxed' => 138.81, 'total_igv' => 24.99, 'total_value' => 138.81, 'subtotal' => 163.80, 'total' => 163.80,
        ], [$this->headerDiscount(14.16, 141.53)]));

        $this->assertNull($inputs['discounts']);
        $this->assertCount(1, $inputs['items'][0]['discounts']);
        $this->assertSunatRules($this->xml($inputs));
    }

    public function test_acepta_datos_de_modelos_como_objetos()
    {
        // generateCPE desde nota de venta: discounts llega como stdClass {"0": {...}}
        $inputs = $this->f001385(141.53);
        $inputs['discounts'] = json_decode(json_encode($inputs['discounts']), false);
        $inputs['items'][0]['discounts'] = null;

        $result = GlobalDiscountProration::forInputs($inputs);

        $this->assertNull($result['discounts']);
        $this->assertEquals(127.37, $result['items'][0]['total_value']);
        $this->assertSunatRules($this->xml($result));
    }

    public function test_guarda_el_ejemplo_f001_385()
    {
        $dir = getenv('XML_SAMPLE_DIR');
        if (!$dir) {
            $this->markTestSkipped('XML_SAMPLE_DIR no definido');
        }

        file_put_contents("{$dir}/F001-385-rechazado.xml", $this->xml($this->f001385(141.53)));
        file_put_contents("{$dir}/F001-385-corregido.xml", $this->xml(GlobalDiscountProration::forInputs($this->f001385(141.53))));
        $this->assertFileExists("{$dir}/F001-385-corregido.xml");
    }

    // ------------------------------------------------------------- fixtures

    private function f001385(float $discount_base): array
    {
        return $this->inputs([$this->row(self::PALA), $this->row(self::DELIVERY)], [
            'total_taxed' => 138.81, 'total_igv' => 24.99, 'total_value' => 138.81, 'subtotal' => 163.80, 'total' => 163.80,
            'total_discount' => 14.16,
        ], [$this->headerDiscount(14.16, $discount_base)]);
    }

    private function headerDiscount(float $amount, float $base): array
    {
        return [
            'discount_type_id' => '00',
            'description' => 'Descuentos que afectan la base imponible del IGV/IVAP',
            'factor' => round($amount / $base, 5),
            'amount' => $amount,
            'base' => $base,
        ];
    }

    /** Linea con las claves internas (las de DocumentTransform/DocumentInput). */
    private function row(array $data, string $affectation = '10'): array
    {
        return [
            'description' => $data['description'],
            'quantity' => 1,
            'unit_value' => $data['unit_value'],
            'unit_price' => round($data['total_value'] + $data['igv'], 2),
            'price_type_id' => $affectation === '10' ? '01' : '02',
            'affectation_igv_type_id' => $affectation,
            'percentage_igv' => 18,
            'total_value' => $data['total_value'],
            'total_base_igv' => $data['total_value'],
            'total_igv' => $data['igv'],
            'total_taxes' => $data['igv'],
            'total' => $affectation === '10' ? round($data['total_value'] + $data['igv'], 2) : 0,
            'total_isc' => 0, 'total_base_isc' => 0, 'total_other_taxes' => 0, 'total_plastic_bag_taxes' => 0,
            'total_discount' => 0, 'total_charge' => 0,
            'discounts' => null, 'charges' => null,
        ];
    }

    private function inputs(array $rows, array $totals, array $discounts = []): array
    {
        return array_merge([
            'document_type_id' => '01', 'currency_type_id' => 'PEN',
            'total_exportation' => 0, 'total_taxed' => 0, 'total_exonerated' => 0, 'total_unaffected' => 0,
            'total_free' => 0, 'total_igv' => 0, 'total_igv_free' => 0, 'total_base_isc' => 0, 'total_isc' => 0,
            'total_other_taxes' => 0, 'total_plastic_bag_taxes' => 0, 'total_taxes' => 0, 'total_discount' => 0,
            'total_charge' => 0, 'total_prepayment' => 0, 'total_value' => 0, 'subtotal' => 0, 'total' => 0,
            'charges' => null, 'retention' => null,
        ], $totals, [
            'total_taxes' => $totals['total_igv'] ?? 0,
            'items' => $rows,
            'discounts' => $discounts ?: null,
        ]);
    }

    /** Documento en memoria con lo que se guardaria a partir de la entrada. */
    private function document(array $inputs): Document
    {
        $money = function ($value) {
            return number_format((float) $value, 2, '.', '');
        };

        $document = new Document();
        $header = [];
        foreach ($inputs as $key => $value) {
            if (strpos($key, 'total') === 0 || $key === 'subtotal') {
                $header[$key] = $money($value);
            }
        }
        $document->setRawAttributes(array_merge($header, [
            'series' => 'F001', 'number' => 385, 'document_type_id' => '01', 'currency_type_id' => 'PEN',
            'date_of_issue' => '2026-12-09', 'time_of_issue' => '10:00:00', 'payment_condition_id' => '01',
            'legends' => json_encode([['code' => '1000', 'value' => 'MONTO']]),
            'establishment' => json_encode([
                'district_id' => '150101', 'code' => '0000', 'urbanization' => null, 'address' => 'AV. PRUEBA 123', 'country_id' => 'PE',
                'province' => ['description' => 'LIMA'], 'department' => ['description' => 'LIMA'], 'district' => ['description' => 'LIMA'],
                'email' => null, 'telephone' => null,
            ]),
            'customer' => json_encode([
                'identity_document_type_id' => '6', 'number' => '20100000001', 'name' => 'CLIENTE SAC',
                'address' => null, 'district_id' => null, 'country_id' => 'PE', 'email' => null, 'telephone' => null,
            ]),
        ]));
        $document->discounts = $inputs['discounts'] ? array_values((array) json_decode(json_encode($inputs['discounts']), true)) : null;
        $document->retention = $inputs['retention'] ?? null;

        $items = collect($inputs['items'])->map(function ($data) use ($money) {
            $row = new DocumentItem();
            $row->item = ['description' => $data['description'], 'internal_id' => null, 'unit_type_id' => 'NIU', 'item_code' => null, 'item_code_gs1' => null];
            $row->setRawAttributes(array_merge($row->getAttributes(), [
                'quantity' => number_format($data['quantity'], 4, '.', ''),
                'unit_value' => number_format($data['unit_value'], 6, '.', ''),
                'unit_price' => number_format($data['unit_price'], 6, '.', ''),
                'price_type_id' => $data['price_type_id'],
                'affectation_igv_type_id' => $data['affectation_igv_type_id'],
                'percentage_igv' => '18.00',
                'total_value' => $money($data['total_value']), 'total_base_igv' => $money($data['total_base_igv']),
                'total_igv' => $money($data['total_igv']), 'total_taxes' => $money($data['total_taxes']), 'total' => $money($data['total']),
                'total_isc' => '0.00', 'total_base_isc' => '0.00', 'total_other_taxes' => '0.00', 'total_plastic_bag_taxes' => '0.00',
                'total_discount' => $money($data['total_discount']), 'total_charge' => '0.00',
                'charges' => null, 'attributes' => null,
            ]));
            $row->discounts = $data['discounts'] ?: null;

            return $row;
        });
        $document->setRelation('items', $items);
        $document->setRelation('invoice', new Invoice(['operation_type_id' => '0101']));

        return $document;
    }

    // ------------------------------------------------------------- XML

    private function xml(array $inputs): string
    {
        $company = (object) ['number' => '20123456789', 'trade_name' => 'EMPRESA', 'name' => 'EMPRESA SAC'];

        return XmlFormat::format((new Template())->xml('invoice', $company, $this->document($inputs)));
    }

    private function xpath(string $xml): DOMXPath
    {
        $dom = new DOMDocument();
        $dom->loadXML($xml);
        $xp = new DOMXPath($dom);
        $xp->registerNamespace('r', 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2');
        $xp->registerNamespace('cac', UblTotalsValidator::NS_CAC);
        $xp->registerNamespace('cbc', UblTotalsValidator::NS_CBC);

        return $xp;
    }

    private function value(string $xml, string $path): ?string
    {
        $node = $this->xpath($xml)->query($path)->item(0);

        return $node ? trim($node->textContent) : null;
    }

    private function lines(string $xml): array
    {
        $xp = $this->xpath($xml);
        $lines = [];
        foreach ($xp->query('/r:Invoice/cac:InvoiceLine') as $line) {
            $get = function ($path) use ($xp, $line) {
                $node = $xp->query($path, $line)->item(0);

                return $node ? trim($node->textContent) : null;
            };
            $discounts = [];
            foreach ($xp->query("cac:AllowanceCharge[cbc:ChargeIndicator='false']", $line) as $node) {
                $discounts[] = [
                    'code' => trim($xp->query('cbc:AllowanceChargeReasonCode', $node)->item(0)->textContent),
                    'factor' => trim($xp->query('cbc:MultiplierFactorNumeric', $node)->item(0)->textContent),
                    'amount' => trim($xp->query('cbc:Amount', $node)->item(0)->textContent),
                    'base' => trim($xp->query('cbc:BaseAmount', $node)->item(0)->textContent),
                ];
            }
            $lines[] = [
                'line_extension' => $get('cbc:LineExtensionAmount'),
                'tax_amount' => $get('cac:TaxTotal/cbc:TaxAmount'),
                'taxable' => $get('cac:TaxTotal/cac:TaxSubtotal/cbc:TaxableAmount'),
                'igv' => $get('cac:TaxTotal/cac:TaxSubtotal/cbc:TaxAmount'),
                'pricing_reference' => $get('cac:PricingReference/cac:AlternativeConditionPrice/cbc:PriceAmount'),
                'price' => $get('cac:Price/cbc:PriceAmount'),
                'affectation' => $get('cac:TaxTotal/cac:TaxSubtotal/cac:TaxCategory/cbc:TaxExemptionReasonCode'),
                'discounts' => $discounts,
                'discount' => end($discounts) ?: null,
            ];
        }

        return $lines;
    }

    private function assertLine(array $line, float $value, float $igv, ?array $discount): void
    {
        $this->assertEquals($value, (float) $line['line_extension'], 'LineExtensionAmount');
        $this->assertEquals($value, (float) $line['taxable'], 'TaxableAmount de la linea');
        $this->assertEquals($igv, (float) $line['igv'], 'IGV de la linea');
        $this->assertEquals($igv, (float) $line['tax_amount'], 'TaxTotal/TaxAmount de la linea');

        if ($discount === null) {
            $this->assertEmpty($line['discounts'], 'la linea no debe llevar descuento');

            return;
        }

        $this->assertSame('00', $line['discount']['code']);
        // Los descuentos de linea se guardan como float (DocumentInput) y la
        // plantilla los imprime tal cual: 13.1 en vez de 13.10, como siempre.
        foreach ($discount as $key => $expected) {
            $this->assertEquals((float) $expected, (float) $line['discount'][$key], "descuento {$key}");
        }
        // MultiplierFactorNumeric = Amount / BaseAmount con 5 decimales
        $this->assertEquals(round($line['discount']['amount'] / $line['discount']['base'], 5), (float) $line['discount']['factor']);
    }

    private function assertHeader(string $xml, float $taxable, float $igv, float $payable): void
    {
        $this->assertEquals($taxable, (float) $this->value($xml, "/r:Invoice/cac:TaxTotal/cac:TaxSubtotal[cac:TaxCategory/cac:TaxScheme/cbc:ID='1000']/cbc:TaxableAmount"));
        $this->assertEquals($igv, (float) $this->value($xml, "/r:Invoice/cac:TaxTotal/cac:TaxSubtotal[cac:TaxCategory/cac:TaxScheme/cbc:ID='1000']/cbc:TaxAmount"));
        $this->assertEquals($igv, (float) $this->value($xml, '/r:Invoice/cac:TaxTotal/cbc:TaxAmount'));
        $this->assertEquals($taxable, (float) $this->value($xml, '/r:Invoice/cac:LegalMonetaryTotal/cbc:LineExtensionAmount'));
        $this->assertEquals($payable, (float) $this->value($xml, '/r:Invoice/cac:LegalMonetaryTotal/cbc:TaxInclusiveAmount'));
        $this->assertEquals($payable, (float) $this->value($xml, '/r:Invoice/cac:LegalMonetaryTotal/cbc:PayableAmount'));
    }

    private function assertNoHeaderLineDiscount(string $xml): void
    {
        $this->assertSame(0, $this->xpath($xml)->query("/r:Invoice/cac:AllowanceCharge[cbc:AllowanceChargeReasonCode='00']")->length);
    }

    /**
     * Regla de SUNAT (3277): Σ LineExtensionAmount de lineas gravadas =
     * TaxableAmount de cabecera, al centimo. Y el validador no se queja.
     */
    private function assertSunatRules(string $xml): void
    {
        $lines = array_filter($this->lines($xml), function ($line) {
            return $line['affectation'] === '10';
        });
        $sum = round(array_sum(array_map('floatval', array_column($lines, 'line_extension'))), 2);
        $taxable = (float) $this->value($xml, "/r:Invoice/cac:TaxTotal/cac:TaxSubtotal[cac:TaxCategory/cac:TaxScheme/cbc:ID='1000']/cbc:TaxableAmount");
        $this->assertEquals($taxable, $sum, 'Σ LineExtensionAmount gravadas = TaxableAmount');

        $igv = round(array_sum(array_map('floatval', array_column($lines, 'igv'))), 2);
        $this->assertEquals((float) $this->value($xml, "/r:Invoice/cac:TaxTotal/cac:TaxSubtotal[cac:TaxCategory/cac:TaxScheme/cbc:ID='1000']/cbc:TaxAmount"), $igv, 'Σ IGV lineas = IGV cabecera');

        $this->assertSame([], UblTotalsValidator::errors($xml));
    }
}
