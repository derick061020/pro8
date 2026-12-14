<?php

namespace Tests\Feature\Imports;

use App\Imports\ProductsImport;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemSupply;
use App\Models\Tenant\ItemUnitTypePrice;
use App\Models\Tenant\ItemWarehousePrice;
use App\Models\Tenant\PriceLabel;

/**
 * Columnas en órdenes mezclados al azar (semilla fija por caso, para poder
 * reproducir un fallo): cada precio debe quedar en su campo, y una importación
 * no debe tocar los insumos de un producto ni los productos que lo usan.
 */
class ProductsImportMixedColumnsTest extends ImportTestCase
{
    private const FORMAT = ImportColumnCatalog::FORMAT_PRODUCTS;

    public function seeds(): array
    {
        $cases = [];
        foreach ([11, 23, 37, 41, 59, 73, 89, 97] as $seed) {
            $cases["semilla {$seed}"] = [$seed];
        }

        return $cases;
    }

    // ---------------------------------------------------------------- crear

    /**
     * @dataProvider seeds
     */
    public function test_crear_con_columnas_mezcladas_guarda_cada_precio_en_su_campo(int $seed): void
    {
        $this->setEnableListProduct(false);
        $labels = $this->activeLabels();
        $code = $this->uniqueCode('TST-MIX');

        $values = [
            'internal_id' => $code,
            'description' => 'Mezcla ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 25.5 + $seed / 100,
            'sale_affectation_igv_type_id' => '10',
            'has_igv' => $seed % 2 ? 'SI' : 'NO',
            'purchase_unit_price' => 12.75 + $seed / 100,
            'purchase_affectation_igv_type_id' => '10',
            'stock' => $seed,
            'stock_min' => 2,
            'warehouse_price' => 27.9 + $seed / 100,
            'barcode' => '775' . str_pad((string) $seed, 10, '0', STR_PAD_LEFT),
            'model' => 'MOD-' . $seed,
        ];
        $expectedLabels = [];
        foreach ($labels as $position => $label) {
            $expectedLabels[$label->id] = round(30 + $position * 3.25 + $seed / 10, 2);
            $values[ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id] = $expectedLabels[$label->id];
        }

        $keys = $this->shuffled(array_keys($values), $seed);
        $data = $this->import($keys, [ImportColumnCatalog::SCOPE_PRODUCT, ImportColumnCatalog::SCOPE_PRICE_LISTS], [$values]);

        $this->assertSame([], $data['errors'], 'Orden: ' . implode(', ', $keys));
        $item = $this->findItem($code);

        $this->assertEqualsWithDelta($values['sale_unit_price'], (float) $item->sale_unit_price, 0.0001, 'Precio de venta');
        $this->assertEqualsWithDelta($values['purchase_unit_price'], (float) $item->purchase_unit_price, 0.0001, 'Precio de compra');
        $this->assertSame($values['has_igv'] === 'SI', (bool) $item->has_igv, 'Precio incluye IGV');
        $this->assertEqualsWithDelta($values['warehouse_price'], $this->warehousePrice($item->id), 0.0001, 'Precio en el establecimiento');
        $this->assertSame($values['barcode'], (string) $item->barcode, 'Código de barras (no debe cruzarse con un precio)');
        $this->assertSame($values['model'], (string) $item->model);
        $this->assertEquals($seed, $this->stock($item->id), 'Stock');
        $this->assertLedgerMatchesStock($item->id);

        $presentation = $item->item_unit_types()->first();
        $this->assertNotNull($presentation, 'No se creó la presentación de las listas');
        $this->assertLabelPrices($presentation->id, $expectedLabels);
    }

    /**
     * @dataProvider seeds
     */
    public function test_listas_con_presentaciones_y_columnas_mezcladas(int $seed): void
    {
        $this->setEnableListProduct(true);
        $labels = $this->activeLabels();
        $code = $this->uniqueCode('TST-MIX');

        $values = [
            'internal_id' => $code,
            'description' => 'Presentaciones ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 4.5,
            'sale_affectation_igv_type_id' => '10',
            'presentation_unit_type_id' => 'BX',
            'presentation_factor' => 6 + $seed % 5,
            'presentation_description' => 'Caja ' . $code,
        ];
        $expectedLabels = [];
        foreach ($labels as $position => $label) {
            $expectedLabels[$label->id] = round(50 - $position * 2.5 + $seed / 100, 2);
            $values[ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id] = $expectedLabels[$label->id];
        }

        $keys = $this->shuffled(array_keys($values), $seed);
        $data = $this->import($keys, [ImportColumnCatalog::SCOPE_PRODUCT, ImportColumnCatalog::SCOPE_PRICE_LISTS], [$values], false);

        $this->assertSame([], $data['errors'], 'Orden: ' . implode(', ', $keys));
        $item = $this->findItem($code);
        $this->assertEqualsWithDelta(4.5, (float) $item->sale_unit_price, 0.0001);

        $presentation = $item->item_unit_types()->where('description', 'Caja ' . $code)->first();
        $this->assertNotNull($presentation, 'No se creó la presentación');
        $this->assertSame('BX', $presentation->unit_type_id);
        $this->assertEquals($values['presentation_factor'], (float) $presentation->quantity_unit, 'Factor');
        $this->assertLabelPrices($presentation->id, $expectedLabels);
    }

    // ---------------------------------------------------------------- actualizar

    /**
     * @dataProvider seeds
     */
    public function test_actualizar_precios_con_columnas_mezcladas_no_toca_otros_datos(int $seed): void
    {
        $this->setEnableListProduct(false);
        $labels = $this->activeLabels();
        $code = $this->uniqueCode('TST-MIX');
        $item = $this->createProduct($code, ['model' => 'ORIGINAL', 'barcode' => '7750000000999', 'stock' => 4]);

        $values = [
            'internal_id' => $code,
            'sale_unit_price' => 99.99 - $seed / 10,
            'purchase_unit_price' => 50.05 + $seed / 10,
            'warehouse_price' => 101.01,
        ];
        foreach ($labels as $position => $label) {
            $values[ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id] = round(70 + $position + $seed / 10, 2);
        }

        $keys = $this->shuffled(array_keys($values), $seed);
        $data = $this->import($keys, [ImportColumnCatalog::SCOPE_PRODUCT, ImportColumnCatalog::SCOPE_PRICE_LISTS], [$values]);

        $this->assertSame([], $data['errors'], 'Orden: ' . implode(', ', $keys));
        $item->refresh();

        $this->assertEqualsWithDelta($values['sale_unit_price'], (float) $item->sale_unit_price, 0.0001, 'Precio de venta');
        $this->assertEqualsWithDelta($values['purchase_unit_price'], (float) $item->purchase_unit_price, 0.0001, 'Precio de compra');
        $this->assertEqualsWithDelta(101.01, $this->warehousePrice($item->id), 0.0001);
        $this->assertSame('ORIGINAL', (string) $item->model, 'Una columna que no vino no debe cambiar');
        $this->assertSame('7750000000999', (string) $item->barcode);
        $this->assertEquals(4, $this->stock($item->id), 'Sin columna stock no se ajusta el stock');

        $expected = [];
        foreach ($labels as $position => $label) {
            $expected[$label->id] = $values[ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id];
        }
        $this->assertLabelPrices($item->item_unit_types()->first()->id, $expected);
    }

    public function test_precios_en_texto_con_punto_decimal_se_guardan_como_numero(): void
    {
        $code = $this->uniqueCode('TST-MIX');
        $values = [
            'sale_unit_price' => '19.90',
            'internal_id' => $code,
            'purchase_unit_price' => '7.333333',
            'description' => 'Texto ' . $code,
            'currency_type_id' => 'PEN',
            'unit_type_id' => 'NIU',
            'sale_affectation_igv_type_id' => '10',
        ];

        $data = $this->import(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);

        $this->assertSame([], $data['errors']);
        $item = $this->findItem($code);
        $this->assertEqualsWithDelta(19.90, (float) $item->sale_unit_price, 0.0001);
        $this->assertEqualsWithDelta(7.333333, (float) $item->purchase_unit_price, 0.000001);
    }

    public function test_precio_con_coma_decimal_se_rechaza_sin_guardar_un_valor_equivocado(): void
    {
        $code = $this->uniqueCode('TST-MIX');
        $values = [
            'internal_id' => $code,
            'description' => 'Coma ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => '12,50',
            'sale_affectation_igv_type_id' => '10',
        ];

        try {
            $data = $this->import(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
            $this->fail('Debió rechazarse: ' . json_encode($data));
        } catch (\Exception $e) {
            $this->assertStringContainsString('12,50', $e->getMessage());
        }

        $this->assertNull(Item::where('internal_id', $code)->first(), 'No debe crearse con un precio mal leído');
    }

    // ---------------------------------------------------------------- insumos

    /**
     * @dataProvider seeds
     */
    public function test_actualizar_producto_con_insumos_no_borra_ni_cambia_sus_insumos(int $seed): void
    {
        [$product, $supplyA, $supplyB] = $this->productWithSupplies();
        $before = $this->suppliesOf($product);
        $stockA = $this->stock($supplyA->id);
        $stockB = $this->stock($supplyB->id);

        $values = [
            'internal_id' => $product->internal_id,
            'description' => 'Compuesto actualizado ' . $seed,
            'sale_unit_price' => 45 + $seed,
            'purchase_unit_price' => 20 + $seed,
            'stock' => 10 + $seed,
            'warehouse_price' => 47 + $seed,
        ];

        $keys = $this->shuffled(array_keys($values), $seed);
        $data = $this->import($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);

        $this->assertSame([], $data['errors'], 'Orden: ' . implode(', ', $keys));
        $product->refresh();

        $this->assertSame($values['description'], $product->description);
        $this->assertEqualsWithDelta($values['sale_unit_price'], (float) $product->sale_unit_price, 0.0001);
        $this->assertEqualsWithDelta($values['purchase_unit_price'], (float) $product->purchase_unit_price, 0.0001);
        $this->assertEquals($values['stock'], $this->stock($product->id));

        $this->assertSame($before, $this->suppliesOf($product), 'La importación cambió los insumos del producto');
        $this->assertEquals($stockA, $this->stock($supplyA->id), 'Ajustar el stock del compuesto no debe consumir el insumo A');
        $this->assertEquals($stockB, $this->stock($supplyB->id), 'Ajustar el stock del compuesto no debe consumir el insumo B');
    }

    public function test_actualizar_un_insumo_mantiene_su_uso_en_los_productos_compuestos(): void
    {
        [$product, $supplyA] = $this->productWithSupplies();
        $before = $this->suppliesOf($product);

        $values = [
            'stock' => 80,
            'purchase_unit_price' => 3.25,
            'internal_id' => $supplyA->internal_id,
            'description' => 'Insumo renombrado',
            'sale_unit_price' => 4.75,
        ];

        $data = $this->import($this->shuffled(array_keys($values), 5), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);

        $this->assertSame([], $data['errors']);
        $supplyA->refresh();
        $this->assertSame('Insumo renombrado', $supplyA->description);
        $this->assertEqualsWithDelta(3.25, (float) $supplyA->purchase_unit_price, 0.0001);
        $this->assertEquals(80, $this->stock($supplyA->id));
        $this->assertSame($before, $this->suppliesOf($product), 'El compuesto perdió o cambió el insumo');
    }

    public function test_importar_varios_productos_en_un_archivo_no_cruza_precios_entre_filas(): void
    {
        $this->setEnableListProduct(false);
        $rows = [];
        foreach (range(1, 6) as $n) {
            $rows[] = [
                'internal_id' => $this->uniqueCode('TST-MIX'),
                'description' => "Fila {$n}",
                'unit_type_id' => 'NIU',
                'currency_type_id' => 'PEN',
                'sale_unit_price' => $n * 10 + 0.1,
                'purchase_unit_price' => $n * 5 + 0.05,
                'sale_affectation_igv_type_id' => '10',
                'warehouse_price' => $n * 10 + 0.9,
                'stock' => $n,
            ];
        }

        $keys = $this->shuffled(array_keys($rows[0]), 7);
        $data = $this->import($keys, [ImportColumnCatalog::SCOPE_PRODUCT], $rows);

        $this->assertSame([], $data['errors']);
        $this->assertSame(6, $data['created']);

        foreach ($rows as $row) {
            $item = $this->findItem($row['internal_id']);
            $this->assertSame($row['description'], $item->description);
            $this->assertEqualsWithDelta($row['sale_unit_price'], (float) $item->sale_unit_price, 0.0001, $row['description']);
            $this->assertEqualsWithDelta($row['purchase_unit_price'], (float) $item->purchase_unit_price, 0.0001, $row['description']);
            $this->assertEqualsWithDelta($row['warehouse_price'], $this->warehousePrice($item->id), 0.0001, $row['description']);
            $this->assertEquals($row['stock'], $this->stock($item->id), $row['description']);
        }
    }

    // ---------------------------------------------------------------- helpers

    private function import(array $keys, array $scopes, array $rows, bool $with_warehouse = true): array
    {
        $map = ImportColumnMap::make(self::FORMAT, $keys, $scopes);
        $file = $this->buildFile(self::FORMAT, $map, $rows);

        return $this->runImport(new ProductsImport($map, $with_warehouse ? $this->warehouse->id : null), $file);
    }

    private function shuffled(array $keys, int $seed): array
    {
        mt_srand($seed);
        shuffle($keys);
        mt_srand();

        return $keys;
    }

    private function createProduct(string $code, array $extra = []): Item
    {
        $values = array_merge([
            'internal_id' => $code,
            'description' => 'Base ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
        ], $extra);

        $data = $this->import(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
        $this->assertSame([], $data['errors'], 'No se pudo crear el producto base');

        return $this->findItem($code);
    }

    /**
     * Producto compuesto con dos insumos (2 unidades de A y 0.5 de B).
     */
    private function productWithSupplies(): array
    {
        $supplyA = $this->createProduct($this->uniqueCode('TST-INS'), ['stock' => 50]);
        $supplyB = $this->createProduct($this->uniqueCode('TST-INS'), ['stock' => 30]);
        $product = $this->createProduct($this->uniqueCode('TST-CMP'), ['stock' => 5]);

        ItemSupply::create(['item_id' => $product->id, 'individual_item_id' => $supplyA->id, 'quantity' => 2]);
        ItemSupply::create(['item_id' => $product->id, 'individual_item_id' => $supplyB->id, 'quantity' => 0.5]);

        return [$product, $supplyA, $supplyB];
    }

    private function suppliesOf(Item $item): array
    {
        return ItemSupply::where('item_id', $item->id)
            ->orderBy('individual_item_id')
            ->get(['individual_item_id', 'quantity'])
            ->map(function ($supply) {
                return [(int) $supply->individual_item_id, (float) $supply->quantity];
            })
            ->all();
    }

    private function findItem(string $code): Item
    {
        $item = Item::where('internal_id', $code)->first();
        $this->assertNotNull($item, "No existe el producto {$code}");

        return $item;
    }

    private function warehousePrice(int $item_id): ?float
    {
        $price = ItemWarehousePrice::where('item_id', $item_id)
            ->where('warehouse_id', $this->warehouse->id)
            ->value('price');

        return is_null($price) ? null : (float) $price;
    }

    private function activeLabels()
    {
        $labels = PriceLabel::active()->ordered()->get()->values();

        if ($labels->isEmpty()) {
            $this->markTestSkipped('El tenant no tiene listas de precios activas');
        }

        return $labels;
    }

    private function assertLabelPrices(int $item_unit_type_id, array $expected): void
    {
        foreach ($expected as $label_id => $price) {
            $saved = ItemUnitTypePrice::where('item_unit_type_id', $item_unit_type_id)
                ->where('price_label_id', $label_id)
                ->first();

            $this->assertNotNull($saved, "No se guardó la lista de precios {$label_id}");
            $this->assertEqualsWithDelta($price, (float) $saved->price, 0.0001, "Precio de la lista {$label_id}");
        }
    }
}
