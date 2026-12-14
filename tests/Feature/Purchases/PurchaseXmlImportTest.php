<?php

namespace Tests\Feature\Purchases;

use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\SupplierItemCode;
use App\Services\Purchases\PurchaseXmlImportService;
use App\Services\Purchases\UblInvoiceParser;
use Exception;
use Illuminate\Support\Str;
use Tests\Feature\Inventory\TenantTestCase;

/**
 * Importación de compras por XML: vista previa, creación de proveedor y productos,
 * relación código del proveedor → producto, stock en el almacén elegido y pago/cuotas.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Purchases
 */
class PurchaseXmlImportTest extends TenantTestCase
{
    /** @var PurchaseXmlImportService */
    protected $service;

    /** @var string */
    protected $ruc;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new PurchaseXmlImportService();
        $this->ruc = '20' . random_int(100000000, 999999999);
    }

    // ---------------------------------------------------------------- lectura del XML

    public function test_lee_cantidad_precios_y_totales_de_cada_linea()
    {
        $invoice = (new UblInvoiceParser())->parse($this->xml([
            ['code' => 'A-1', 'description' => 'ACEITE 1L', 'quantity' => 12, 'value' => 6.355932],
        ]));

        $line = $invoice['lines'][0];
        $this->assertEquals(12, $line['quantity']);
        $this->assertEquals('A-1', $line['supplier_code']);
        $this->assertEquals('10', $line['affectation_igv_type_id']);
        $this->assertEqualsWithDelta(76.27, $line['total_value'], 0.001);
        $this->assertEqualsWithDelta(13.73, $line['total_igv'], 0.001);
        $this->assertEqualsWithDelta(90.00, $line['total'], 0.001);
        $this->assertEqualsWithDelta(7.50, $line['unit_price'], 0.0001);
        $this->assertEquals('F001', $invoice['series']);
        $this->assertEqualsWithDelta(90.00, $invoice['totals']['total'], 0.001);
    }

    public function test_acepta_facturas_sin_fecha_de_vencimiento_ni_hora()
    {
        $invoice = (new UblInvoiceParser())->parse($this->xml([
            ['code' => 'A-1', 'description' => 'X', 'quantity' => 1, 'value' => 10],
        ], ['due_date' => null, 'time' => null]));

        $this->assertEquals($invoice['date_of_issue'], $invoice['date_of_due']);
        $this->assertEquals('00:00:00', $invoice['time_of_issue']);
    }

    public function test_lee_credito_con_cuotas()
    {
        $invoice = (new UblInvoiceParser())->parse($this->xml([
            ['code' => 'A-1', 'description' => 'X', 'quantity' => 1, 'value' => 100],
        ], ['credit' => [['2026-12-01', 59], ['2026-12-31', 59]]]));

        $this->assertTrue($invoice['payment']['is_credit']);
        $this->assertCount(2, $invoice['payment']['fees']);
        $this->assertEquals('2026-12-31', $invoice['payment']['fees'][1]['date']);
        $this->assertEquals(59, $invoice['payment']['fees'][1]['amount']);
    }

    public function test_rechaza_notas_de_credito()
    {
        $this->expectExceptionMessage('notas de crédito');
        (new UblInvoiceParser())->parse('<?xml version="1.0"?><CreditNote xmlns="urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2"/>');
    }

    // ---------------------------------------------------------------- vista previa

    public function test_vista_previa_marca_proveedor_y_productos_nuevos_y_cuadra_las_sumas()
    {
        $preview = $this->service->preview($this->xml([
            ['code' => 'NO-EXISTE-' . Str::random(6), 'description' => 'PRODUCTO ZZQX ' . Str::random(8), 'quantity' => 3, 'value' => 10],
        ]));

        $this->assertFalse($preview['supplier']['exists']);
        $this->assertEquals('new', $preview['lines'][0]['status']);
        $this->assertTrue($preview['totals']['matches']);
        $this->assertNull($preview['duplicate']);
    }

    public function test_vista_previa_encuentra_por_codigo_de_barras_y_sugiere_por_codigo_interno()
    {
        $by_barcode = $this->makeItem(0, ['barcode' => 'BC' . random_int(10000000, 99999999)]);
        $by_internal = $this->makeItem(0);

        $preview = $this->service->preview($this->xml([
            ['code' => 'X-' . Str::random(5), 'barcode' => $by_barcode->barcode, 'description' => 'LO QUE SEA', 'quantity' => 1, 'value' => 10],
            ['code' => $by_internal->internal_id, 'description' => 'OTRA COSA', 'quantity' => 1, 'value' => 10],
        ]));

        $this->assertEquals('found', $preview['lines'][0]['status']);
        $this->assertEquals($by_barcode->id, $preview['lines'][0]['item']['id']);
        $this->assertEquals('suggested', $preview['lines'][1]['status']);
        $this->assertEquals($by_internal->id, $preview['lines'][1]['item']['id']);
    }

    public function test_mismo_codigo_interno_y_misma_descripcion_se_da_por_encontrado()
    {
        $item = $this->makeItem(0, ['description' => 'GALLETA SODA ' . Str::upper(Str::random(6)) . ' X 6']);

        $preview = $this->service->preview($this->xml([
            ['code' => $item->internal_id, 'description' => strtolower($item->description), 'quantity' => 1, 'value' => 10],
        ]));

        $this->assertEquals('found', $preview['lines'][0]['status']);
        $this->assertEquals($item->id, $preview['lines'][0]['item']['id']);
    }

    public function test_vista_previa_sugiere_producto_con_descripcion_parecida()
    {
        $token = 'QWZ' . Str::upper(Str::random(5));
        $item = $this->makeItem(0, ['description' => "DETERGENTE {$token} 900G"]);

        $preview = $this->service->preview($this->xml([
            ['code' => 'D-' . Str::random(5), 'description' => "Detergente {$token} 900 g", 'quantity' => 1, 'value' => 10],
        ]));

        $this->assertEquals('suggested', $preview['lines'][0]['status']);
        $this->assertEquals('description', $preview['lines'][0]['source']);
        $this->assertEquals($item->id, $preview['lines'][0]['item']['id']);
    }

    // ---------------------------------------------------------------- guardar

    public function test_importa_creando_proveedor_y_producto_con_stock_en_el_almacen_elegido()
    {
        $existing = $this->makeItem(0);
        $code_new = 'NEW-' . Str::random(6);
        $xml = $this->xml([
            ['code' => 'EX-1', 'description' => 'EXISTENTE', 'quantity' => 12, 'value' => 5],
            ['code' => $code_new, 'description' => 'PRODUCTO NUEVO ' . Str::random(6), 'quantity' => 4, 'value' => 10, 'unit' => 'KGM'],
        ], ['credit' => [['2026-12-31', 118 * 0.6 + 47.2]]]);

        $result = $this->service->import([
            'xml' => $xml,
            'warehouse_id' => $this->warehouse->id,
            'payment_condition_id' => '02',
            'lines' => [
                ['index' => 0, 'item_id' => $existing->id],
                ['index' => 1, 'create' => true, 'sale_unit_price' => 15],
            ],
        ]);

        $purchase = $result['purchase']->fresh();
        $this->assertTrue($result['supplier_created']);
        $supplier = Person::where('type', 'suppliers')->where('number', $this->ruc)->first();
        $this->assertNotNull($supplier);
        $this->assertEquals($supplier->id, $purchase->supplier_id);
        $this->assertEquals('02', $purchase->payment_condition_id);
        $this->assertEquals(0, $purchase->purchase_payments()->count());
        $this->assertEquals(1, $purchase->fee()->count());

        // Cantidades reales del XML, no 1
        $this->assertEquals(12, $this->stock($existing->id));
        $this->assertStockMatchesKardex($existing->id);

        $created = $result['created_items'][0];
        $this->assertEquals(4, $this->stock($created->id));
        $this->assertEquals('KGM', $created->unit_type_id);
        $this->assertEquals(15, (float) $created->sale_unit_price);
        $this->assertEqualsWithDelta(11.80, (float) $created->purchase_unit_price, 0.0001);
        $this->assertEquals($code_new, $created->internal_id);

        $this->assertEqualsWithDelta(
            (float) $purchase->total,
            (float) $purchase->items()->sum('total'),
            0.01
        );

        // La relación queda guardada para la próxima factura
        $this->assertEquals($existing->id, SupplierItemCode::where('person_id', $supplier->id)->where('supplier_code', 'EX-1')->value('item_id'));
        $this->assertEquals($created->id, SupplierItemCode::where('person_id', $supplier->id)->where('supplier_code', $code_new)->value('item_id'));
    }

    public function test_al_contado_registra_el_pago_con_destino()
    {
        $item = $this->makeItem(0);
        // Efectivo siempre sale de la caja abierta del usuario
        $destination = collect($this->service->getPaymentDestinations())->firstWhere('id', 'cash');
        if (!$destination) {
            $this->markTestSkipped('El usuario no tiene caja abierta');
        }

        try {
            $result = $this->service->import([
                'xml' => $this->xml([['code' => 'C', 'description' => 'C', 'quantity' => 1, 'value' => 1]]),
                'warehouse_id' => $this->warehouse->id,
                'payment_condition_id' => '01',
                'payment_method_type_id' => '01',
                'payment_destination_id' => $destination['id'],
                'lines' => [['index' => 0, 'item_id' => $item->id]],
            ]);
        } catch (\App\Exceptions\CashRuleException $e) {
            // p. ej. la caja no cubre el egreso: es una regla de caja, no de la importación
            $this->markTestSkipped($e->getMessage());
        }

        $purchase = $result['purchase']->fresh();
        $this->assertEquals('01', $purchase->payment_condition_id);
        $this->assertEquals(1, $purchase->purchase_payments()->count());
        $this->assertEqualsWithDelta((float) $purchase->total, (float) $purchase->purchase_payments()->sum('payment'), 0.001);
        $this->assertNotNull($purchase->purchase_payments()->first()->global_payment);
    }

    public function test_controlador_vista_previa_y_guardado_con_pdf()
    {
        $controller = app(\App\Http\Controllers\Tenant\PurchaseController::class);
        $xml = $this->xml([['code' => 'P-' . Str::random(5), 'description' => 'PRODUCTO HTTP ' . Str::random(6), 'quantity' => 2, 'value' => 10]]);

        $preview = $controller->importPreview(\Illuminate\Http\Request::create('/', 'POST', ['xml' => $xml]), $this->service);
        $this->assertTrue($preview['success'], $preview['message'] ?? '');
        $this->assertEquals('new', $preview['data']['lines'][0]['status']);

        $request = \App\Http\Requests\Tenant\PurchaseImportRequest::create('/', 'POST', [
            'xml' => $xml,
            'warehouse_id' => $this->warehouse->id,
            'payment_condition_id' => '02',
            'lines' => [['index' => 0, 'create' => true, 'sale_unit_price' => 20]],
        ]);
        $response = $controller->import($request, $this->service);

        $this->assertTrue($response['success'], $response['message'] ?? '');
        $this->assertCount(1, $response['data']['created_items']);
        $this->assertTrue($response['data']['supplier_created']);
        $this->assertNotEmpty(Purchase::find($response['data']['id'])->filename);
    }

    public function test_la_segunda_factura_del_proveedor_se_cruza_sola()
    {
        $item = $this->makeItem(0);
        $this->service->import([
            'xml' => $this->xml([['code' => 'PROV-77', 'description' => 'NOMBRE DEL PROVEEDOR', 'quantity' => 2, 'value' => 5]], ['number' => 1]),
            'warehouse_id' => $this->warehouse->id,
            'payment_condition_id' => '02',
            'lines' => [['index' => 0, 'item_id' => $item->id]],
        ]);

        $preview = $this->service->preview(
            $this->xml([['code' => 'PROV-77', 'description' => 'NOMBRE DEL PROVEEDOR', 'quantity' => 3, 'value' => 5]], ['number' => 2])
        );

        $this->assertTrue($preview['supplier']['exists']);
        $this->assertEquals('found', $preview['lines'][0]['status']);
        $this->assertEquals('mapping', $preview['lines'][0]['source']);
        $this->assertEquals($item->id, $preview['lines'][0]['item']['id']);
    }

    public function test_recuerda_lineas_sin_codigo_por_su_descripcion()
    {
        $item = $this->makeItem(0);
        $description = 'SIN CODIGO ' . Str::random(8);
        $this->service->import([
            'xml' => $this->xml([['code' => null, 'description' => $description, 'quantity' => 1, 'value' => 5]], ['number' => 1]),
            'warehouse_id' => $this->warehouse->id,
            'payment_condition_id' => '02',
            'lines' => [['index' => 0, 'item_id' => $item->id]],
        ]);

        $preview = $this->service->preview(
            $this->xml([['code' => null, 'description' => strtolower($description), 'quantity' => 1, 'value' => 5]], ['number' => 2])
        );

        $this->assertEquals('found', $preview['lines'][0]['status']);
        $this->assertEquals($item->id, $preview['lines'][0]['item']['id']);
    }

    public function test_no_permite_importar_dos_veces_la_misma_factura()
    {
        $item = $this->makeItem(0);
        $xml = $this->xml([['code' => 'A', 'description' => 'A', 'quantity' => 1, 'value' => 5]]);
        $input = [
            'xml' => $xml,
            'warehouse_id' => $this->warehouse->id,
            'payment_condition_id' => '02',
            'lines' => [['index' => 0, 'item_id' => $item->id]],
        ];

        $this->service->import($input);

        $this->assertNotNull($this->service->preview($xml)['duplicate']);
        $this->expectExceptionMessage('ya fue registrada');
        $this->service->import($input);
    }

    public function test_exige_decidir_todas_las_lineas_y_no_crea_nada_si_falta_alguna()
    {
        $items_before = Item::count();

        try {
            $this->service->import([
                'xml' => $this->xml([
                    ['code' => 'A', 'description' => 'A', 'quantity' => 1, 'value' => 5],
                    ['code' => 'B', 'description' => 'B', 'quantity' => 1, 'value' => 5],
                ]),
                'warehouse_id' => $this->warehouse->id,
                'payment_condition_id' => '02',
                'lines' => [['index' => 0, 'create' => true]],
            ]);
            $this->fail('Debió rechazar la línea sin decidir');
        } catch (Exception $e) {
            $this->assertStringContainsString('Línea 2', $e->getMessage());
        }

        $this->assertEquals($items_before, Item::count());
        $this->assertNull(Person::where('number', $this->ruc)->first());
    }

    public function test_bloquea_productos_con_lotes_o_series()
    {
        $item = $this->makeItem(0, ['lots_enabled' => true]);

        $this->expectExceptionMessage('maneja lotes');
        $this->service->import([
            'xml' => $this->xml([['code' => 'L', 'description' => 'L', 'quantity' => 1, 'value' => 5]]),
            'warehouse_id' => $this->warehouse->id,
            'payment_condition_id' => '02',
            'lines' => [['index' => 0, 'item_id' => $item->id]],
        ]);
    }

    public function test_factura_en_dolares_exige_tipo_de_cambio()
    {
        $item = $this->makeItem(0);

        $this->expectExceptionMessage('tipo de cambio');
        $this->service->import([
            'xml' => $this->xml([['code' => 'U', 'description' => 'U', 'quantity' => 1, 'value' => 5]], ['currency' => 'USD']),
            'warehouse_id' => $this->warehouse->id,
            'payment_condition_id' => '02',
            'lines' => [['index' => 0, 'item_id' => $item->id]],
        ]);
    }

    public function test_presentacion_por_codigo_de_barras_multiplica_el_stock()
    {
        $item = $this->makeItem(0);
        $barcode = 'CJ' . random_int(10000000, 99999999);
        $unit = $item->item_unit_types()->create([
            'description' => 'CAJA X 12',
            'unit_type_id' => 'BX',
            'quantity_unit' => 12,
            'price1' => 0, 'price2' => 0, 'price3' => 0,
            'price_default' => 2,
            'barcode' => $barcode,
        ]);

        $preview = $this->service->preview($this->xml([
            ['code' => 'CAJA', 'barcode' => $barcode, 'description' => 'CAJA', 'quantity' => 2, 'value' => 50],
        ]));
        $this->assertEquals($unit->id, $preview['lines'][0]['item_unit_type_id']);

        $this->service->import([
            'xml' => $this->xml([['code' => 'CAJA', 'barcode' => $barcode, 'description' => 'CAJA', 'quantity' => 2, 'value' => 50]]),
            'warehouse_id' => $this->warehouse->id,
            'payment_condition_id' => '02',
            'lines' => [['index' => 0, 'item_id' => $item->id, 'item_unit_type_id' => $unit->id]],
        ]);

        $this->assertEquals(24, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);
    }

    // ---------------------------------------------------------------- XML de prueba

    /**
     * Factura UBL 2.1 mínima con líneas gravadas al 18 %.
     *
     * $lines: [['code', 'barcode'?, 'description', 'quantity', 'value' (valor unitario sin IGV), 'unit'?]]
     */
    protected function xml(array $lines, array $options = []): string
    {
        $options = array_merge([
            'number' => random_int(1000, 999999),
            'currency' => 'PEN',
            'due_date' => '2026-11-30',
            'time' => '10:00:00',
            'credit' => null,
        ], $options);

        $currency = $options['currency'];
        $line_xml = '';
        $total_value = 0;
        $total_igv = 0;

        foreach ($lines as $i => $line) {
            $value = round($line['quantity'] * $line['value'], 2);
            $igv = round($value * 0.18, 2);
            $total_value += $value;
            $total_igv += $igv;
            $price = round($line['value'] * 1.18, 6);
            $unit = $line['unit'] ?? 'NIU';
            $code = !empty($line['code']) ? "<cac:SellersItemIdentification><cbc:ID>{$line['code']}</cbc:ID></cac:SellersItemIdentification>" : '';
            $barcode = !empty($line['barcode']) ? "<cac:StandardItemIdentification><cbc:ID>{$line['barcode']}</cbc:ID></cac:StandardItemIdentification>" : '';
            $n = $i + 1;

            $line_xml .= <<<XML
  <cac:InvoiceLine>
    <cbc:ID>{$n}</cbc:ID>
    <cbc:InvoicedQuantity unitCode="{$unit}">{$line['quantity']}</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="{$currency}">{$value}</cbc:LineExtensionAmount>
    <cac:PricingReference><cac:AlternativeConditionPrice><cbc:PriceAmount currencyID="{$currency}">{$price}</cbc:PriceAmount><cbc:PriceTypeCode>01</cbc:PriceTypeCode></cac:AlternativeConditionPrice></cac:PricingReference>
    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="{$currency}">{$igv}</cbc:TaxAmount>
      <cac:TaxSubtotal>
        <cbc:TaxableAmount currencyID="{$currency}">{$value}</cbc:TaxableAmount>
        <cbc:TaxAmount currencyID="{$currency}">{$igv}</cbc:TaxAmount>
        <cac:TaxCategory><cbc:Percent>18</cbc:Percent><cbc:TaxExemptionReasonCode>10</cbc:TaxExemptionReasonCode><cac:TaxScheme><cbc:ID>1000</cbc:ID><cbc:Name>IGV</cbc:Name><cbc:TaxTypeCode>VAT</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>
      </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:Item><cbc:Description><![CDATA[{$line['description']}]]></cbc:Description>{$code}{$barcode}</cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="{$currency}">{$line['value']}</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>

XML;
        }

        $total_value = round($total_value, 2);
        $total_igv = round($total_igv, 2);
        $total = round($total_value + $total_igv, 2);

        $due = $options['due_date'] ? "<cbc:DueDate>{$options['due_date']}</cbc:DueDate>" : '';
        $time = $options['time'] ? "<cbc:IssueTime>{$options['time']}</cbc:IssueTime>" : '';

        if ($options['credit']) {
            $amount = array_sum(array_column($options['credit'], 1));
            $terms = "<cac:PaymentTerms><cbc:ID>FormaPago</cbc:ID><cbc:PaymentMeansID>Credito</cbc:PaymentMeansID><cbc:Amount currencyID=\"{$currency}\">{$amount}</cbc:Amount></cac:PaymentTerms>";
            foreach ($options['credit'] as $k => [$date, $fee]) {
                $id = sprintf('Cuota%03d', $k + 1);
                $terms .= "<cac:PaymentTerms><cbc:ID>FormaPago</cbc:ID><cbc:PaymentMeansID>{$id}</cbc:PaymentMeansID><cbc:Amount currencyID=\"{$currency}\">{$fee}</cbc:Amount><cbc:PaymentDueDate>{$date}</cbc:PaymentDueDate></cac:PaymentTerms>";
            }
        } else {
            $terms = '<cac:PaymentTerms><cbc:ID>FormaPago</cbc:ID><cbc:PaymentMeansID>Contado</cbc:PaymentMeansID></cac:PaymentTerms>';
        }

        return <<<XML
<?xml version="1.0" encoding="utf-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:ID>F001-{$options['number']}</cbc:ID>
  <cbc:IssueDate>2026-11-04</cbc:IssueDate>
  {$time}
  {$due}
  <cbc:InvoiceTypeCode listID="0101">01</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>{$currency}</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty><cac:Party>
    <cac:PartyIdentification><cbc:ID schemeID="6">{$this->ruc}</cbc:ID></cac:PartyIdentification>
    <cac:PartyName><cbc:Name><![CDATA[PROVEEDOR PRUEBA]]></cbc:Name></cac:PartyName>
    <cac:PartyLegalEntity><cbc:RegistrationName><![CDATA[PROVEEDOR PRUEBA SAC]]></cbc:RegistrationName>
      <cac:RegistrationAddress><cbc:ID>150101</cbc:ID><cac:AddressLine><cbc:Line><![CDATA[AV. PRUEBA 123]]></cbc:Line></cac:AddressLine></cac:RegistrationAddress>
    </cac:PartyLegalEntity>
  </cac:Party></cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID="6">20000000001</cbc:ID></cac:PartyIdentification></cac:Party></cac:AccountingCustomerParty>
  {$terms}
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="{$currency}">{$total_igv}</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="{$currency}">{$total_value}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="{$currency}">{$total_igv}</cbc:TaxAmount>
      <cac:TaxCategory><cac:TaxScheme><cbc:ID>1000</cbc:ID><cbc:Name>IGV</cbc:Name><cbc:TaxTypeCode>VAT</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="{$currency}">{$total_value}</cbc:LineExtensionAmount>
    <cbc:TaxInclusiveAmount currencyID="{$currency}">{$total}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="{$currency}">{$total}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
{$line_xml}</Invoice>
XML;
    }
}
