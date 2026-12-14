<?php

namespace Tests\Feature\Imports;

use App\Imports\ProductsImport;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemUnitTypePrice;
use App\Models\Tenant\ItemWarehousePrice;
use App\Models\Tenant\PriceLabel;
use Modules\Item\Imports\ItemListPriceImport;
use Modules\Item\Imports\ItemUpdatePriceImport;

/**
 * Formatos sueltos con columnas elegibles: lista de precios
 * (/items/import/item-price-lists) y actualización de precios
 * (/items/import/items-update-prices[-establishment]).
 */
class PriceFormatsImportTest extends ImportTestCase
{
    // ---------------------------------------------------------------- lista de precios

    public function test_lista_de_precios_con_presentaciones_rellena_cada_lista_elegida(): void
    {
        $this->setEnableListProduct(true);
        $labels = $this->activeLabels();
        $item = $this->createItem();

        $format = ImportColumnCatalog::FORMAT_ITEM_PRICE_LISTS;
        $values = [
            'internal_id' => $item->internal_id,
            'unit_type_id' => 'BX',
            'factor' => 24,
            'presentation_description' => 'Caja x24 ' . $item->internal_id,
        ];
        $expected = [];
        foreach ($labels as $position => $label) {
            $expected[$label->id] = 200 - $position * 7.25;
            $values[ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id] = $expected[$label->id];
        }

        $map = ImportColumnMap::make($format, array_reverse(array_keys($values)));
        $data = $this->runImport(new ItemListPriceImport($map), $this->buildFile($format, $map, [$values]));

        $this->assertSame(1, $data['registered']);

        $presentation = $item->item_unit_types()->where('description', $values['presentation_description'])->first();
        $this->assertNotNull($presentation, 'No se creó la presentación');
        $this->assertSame('BX', $presentation->unit_type_id);
        $this->assertEquals(24, (float) $presentation->quantity_unit);
        $this->assertLabelPrices($presentation->id, $expected);
    }

    public function test_lista_de_precios_sin_presentaciones_solo_con_algunas_listas(): void
    {
        $this->setEnableListProduct(false);
        $labels = $this->activeLabels();
        $chosen = $labels->first();
        $item = $this->createItem(['sale_unit_price' => 50]);

        $format = ImportColumnCatalog::FORMAT_ITEM_PRICE_LISTS;
        $key = ImportColumnCatalog::PRICE_LABEL_PREFIX . $chosen->id;
        $map = ImportColumnMap::make($format, [$key, 'internal_id']);

        $data = $this->runImport(
            new ItemListPriceImport($map),
            $this->buildFile($format, $map, [['internal_id' => $item->internal_id, $key => 44.4]])
        );

        $this->assertSame(1, $data['registered']);

        $presentation = $item->item_unit_types()->first();
        $this->assertNotNull($presentation);

        $expected = [];
        foreach ($labels as $label) {
            $expected[$label->id] = $label->id === $chosen->id ? 44.4 : 50.0;
        }
        $this->assertLabelPrices($presentation->id, $expected);
    }

    // ---------------------------------------------------------------- actualizar precios

    public function test_actualizar_precios_generales_rellena_venta_y_compra(): void
    {
        $item = $this->createItem(['sale_unit_price' => 10, 'purchase_unit_price' => 5]);

        $format = ImportColumnCatalog::FORMAT_ITEMS_UPDATE_PRICES;
        $map = ImportColumnMap::make($format, ['purchase_unit_price', 'sale_unit_price', 'internal_id']);

        $data = $this->runImport(
            new ItemUpdatePriceImport($map),
            $this->buildFile($format, $map, [[
                'internal_id' => $item->internal_id,
                'sale_unit_price' => 19.9,
                'purchase_unit_price' => 8.75,
            ]])
        );

        $this->assertSame(1, $data['registered']);

        $item->refresh();
        $this->assertEquals(19.9, (float) $item->sale_unit_price);
        $this->assertEquals(8.75, (float) $item->purchase_unit_price);
    }

    public function test_actualizar_precios_sin_columna_de_compra_no_la_toca(): void
    {
        $item = $this->createItem(['sale_unit_price' => 10, 'purchase_unit_price' => 5]);

        $format = ImportColumnCatalog::FORMAT_ITEMS_UPDATE_PRICES;
        $map = ImportColumnMap::make($format, ['sale_unit_price', 'internal_id']);

        $this->runImport(
            new ItemUpdatePriceImport($map),
            $this->buildFile($format, $map, [['internal_id' => $item->internal_id, 'sale_unit_price' => 12]])
        );

        $item->refresh();
        $this->assertEquals(12, (float) $item->sale_unit_price);
        $this->assertEquals(5, (float) $item->purchase_unit_price);
    }

    public function test_actualizar_precios_por_establecimiento_rellena_el_precio_del_local(): void
    {
        $item = $this->createItem(['sale_unit_price' => 10]);

        $format = ImportColumnCatalog::FORMAT_ITEMS_UPDATE_PRICES;
        $map = ImportColumnMap::make($format, ['internal_id', 'sale_unit_price']);

        $data = $this->runImport(
            new ItemUpdatePriceImport($map, $this->warehouse->id),
            $this->buildFile($format, $map, [['internal_id' => $item->internal_id, 'sale_unit_price' => 13.5]])
        );

        $this->assertSame(1, $data['registered']);

        $price = ItemWarehousePrice::where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)->value('price');
        $this->assertEquals(13.5, (float) $price);

        // El precio general no cambia
        $this->assertEquals(10, (float) $item->fresh()->sale_unit_price);
    }

    // ---------------------------------------------------------------- helpers

    private function createItem(array $extra = []): Item
    {
        $format = ImportColumnCatalog::FORMAT_PRODUCTS;
        $values = array_merge([
            'internal_id' => $this->uniqueCode(),
            'description' => 'Producto precios',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
            'purchase_affectation_igv_type_id' => '10',
        ], $extra);

        $map = ImportColumnMap::make($format, array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT]);
        $data = $this->runImport(new ProductsImport($map, $this->warehouse->id), $this->buildFile($format, $map, [$values]));
        $this->assertSame([], $data['errors'], 'No se pudo crear el producto base');

        return Item::where('internal_id', $values['internal_id'])->firstOrFail();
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
                ->value('price');

            $this->assertNotNull($saved, "No se guardó la lista de precios {$label_id}");
            $this->assertEquals($price, (float) $saved, "Precio de la lista {$label_id}");
        }
    }
}
