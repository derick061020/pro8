<?php

namespace Tests\Feature\Api\Legacy\Billing;

use App\Models\Tenant\Document;
use Illuminate\Support\Facades\Storage;

/**
 * POST api/documents con el descuento 00 en la cabecera (caso F001-385, 3277).
 * El XML firmado debe llevar el descuento dentro de la linea y ninguno en la
 * cabecera; si los totales no cuadran, la API responde error y no emite.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php vendor/bin/phpunit tests/Feature/Api/Legacy/Billing/GlobalDiscountHeaderApiTest.php
 */
class GlobalDiscountHeaderApiTest extends LegacyBillingTestCase
{
    private function f001385Payload(array $totales): array
    {
        $pala = $this->newItem(10);
        $delivery = $this->newItem(10);

        $line = function ($item, $value, $igv) {
            return [
                'codigo_interno' => $item->internal_id,
                'descripcion' => $item->description,
                'unidad_de_medida' => 'NIU',
                'cantidad' => 1,
                'valor_unitario' => $value,
                'codigo_tipo_precio' => '01',
                'precio_unitario' => round($value + $igv, 2),
                'codigo_tipo_afectacion_igv' => '10',
                'total_base_igv' => $value,
                'porcentaje_igv' => 18,
                'total_igv' => $igv,
                'total_impuestos' => $igv,
                'total_valor_item' => $value,
                'total_item' => round($value + $igv, 2),
            ];
        };

        $payload = $this->documentPayload($pala, 1, 167.00, '01');
        $payload['items'] = [$line($pala, 141.53, 25.47), $line($delivery, 11.44, 2.06)];
        $payload['totales'] = array_merge($payload['totales'], $totales);
        $payload['descuentos'] = [[
            'codigo' => '00',
            'descripcion' => 'Descuentos que afectan la base imponible del IGV/IVAP',
            'factor' => 0.10005,
            'monto' => 14.16,
            'base' => 141.53,
        ]];

        return $payload;
    }

    public function test_descuento_00_en_cabecera_va_a_la_linea_en_el_xml()
    {
        $document = $this->emitDocument($this->f001385Payload([
            'total_descuentos' => 14.16,
            'total_operaciones_gravadas' => 138.81,
            'total_igv' => 24.99,
            'total_impuestos' => 24.99,
            'total_valor' => 138.81,
            'total_venta' => 163.80,
        ]));

        // Se guarda ya repartido: sin 00 en la cabecera y con el descuento en la linea
        $this->assertNull($document->discounts);
        $this->assertEquals(138.81, (float) $document->total_taxed);
        $this->assertEquals(24.99, (float) $document->total_igv);
        $this->assertEquals(163.80, (float) $document->total);

        $pala = $document->items->sortBy('id')->values()[0];
        $this->assertEquals(127.37, (float) $pala->total_value);
        $this->assertEquals(22.93, (float) $pala->total_igv);
        $this->assertEquals(150.30, round((float) $pala->unit_price, 2));
        $this->assertEquals(14.16, (float) $pala->discounts->{0}->amount);
        $this->assertTrue((bool) $pala->discounts->{0}->from_global_distribution);

        $xml = Storage::disk('tenant')->get('signed/' . $document->filename . '.xml');
        $dom = new \DOMDocument();
        $dom->loadXML($xml);
        $xp = new \DOMXPath($dom);
        $xp->registerNamespace('cac', 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2');
        $xp->registerNamespace('cbc', 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2');

        $this->assertSame(0, $xp->query('/*/cac:AllowanceCharge')->length, 'sin descuento en la cabecera');

        $lines = $xp->query('/*/cac:InvoiceLine');
        $this->assertSame('127.37', $xp->evaluate('string(cbc:LineExtensionAmount)', $lines->item(0)));
        $this->assertSame('22.93', $xp->evaluate('string(cac:TaxTotal/cbc:TaxAmount)', $lines->item(0)));
        $this->assertSame('00', $xp->evaluate('string(cac:AllowanceCharge/cbc:AllowanceChargeReasonCode)', $lines->item(0)));
        $this->assertEquals(14.16, (float) $xp->evaluate('string(cac:AllowanceCharge/cbc:Amount)', $lines->item(0)));
        $this->assertEquals(141.53, (float) $xp->evaluate('string(cac:AllowanceCharge/cbc:BaseAmount)', $lines->item(0)));

        $this->assertSame('11.44', $xp->evaluate('string(cbc:LineExtensionAmount)', $lines->item(1)));
        $this->assertSame(0, $xp->query('cac:AllowanceCharge', $lines->item(1))->length, 'el delivery no participa');

        $this->assertSame('138.81', $xp->evaluate('string(/*/cac:TaxTotal/cac:TaxSubtotal/cbc:TaxableAmount)'));
        $this->assertSame('24.99', $xp->evaluate('string(/*/cac:TaxTotal/cbc:TaxAmount)'));
        $this->assertSame('163.80', $xp->evaluate('string(/*/cac:LegalMonetaryTotal/cbc:TaxInclusiveAmount)'));
    }

    public function test_totales_que_no_cuadran_no_se_emiten()
    {
        $before = Document::max('id');

        // Sin descuento alguno, pero la cabecera dice 120.00 y las lineas suman 152.97
        $payload = $this->f001385Payload([
            'total_operaciones_gravadas' => 120.00,
            'total_igv' => 21.60,
            'total_impuestos' => 21.60,
            'total_valor' => 120.00,
            'total_venta' => 141.60,
        ]);
        unset($payload['descuentos']);

        $response = $this->api('POST', 'documents', $payload, $this->user);

        $this->assertFalse((bool) $response->json('success'));
        $this->assertStringContainsString('El XML no se envia a SUNAT', (string) $response->json('message'));
        $this->assertSame($before, Document::max('id'), 'no queda comprobante guardado');
    }
}
