<?php

namespace Tests\Feature\Exports;

use App\Exports\Support\ItemExportColumnCatalog;
use App\Http\Controllers\Tenant\ItemController;
use App\Imports\ProductsImport;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use App\Models\Tenant\PriceLabel;
use DateTime;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Models\Warehouse;
use App\Exports\ItemColumnsExport;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\IOFactory;
use ReflectionClass;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Tests\Feature\Imports\ImportTestCase;

/**
 * Exportación de productos con columnas elegidas (/items/export?columns=...),
 * llamando al controlador con los mismos parámetros que envía la pantalla.
 */
class ItemExportTest extends ImportTestCase
{
    private const EXCEL = ItemExportColumnCatalog::FORMAT_EXCEL;
    private const WOO = ItemExportColumnCatalog::FORMAT_WOOCOMMERCE;

    protected function setUp(): void
    {
        parent::setUp();
        $this->resetExportCatalogCache();
    }

    protected function tearDown(): void
    {
        $this->resetExportCatalogCache();
        parent::tearDown();
    }

    // ---------------------------------------------------------------- encabezados y orden

    public function columnOrders(): array
    {
        return [
            'orden del catálogo' => ['catalog'],
            'orden invertido' => ['reversed'],
            'precio primero y descripción al final' => ['custom'],
        ];
    }

    /**
     * @dataProvider columnOrders
     */
    public function test_el_archivo_trae_exactamente_las_columnas_elegidas_en_ese_orden(string $order): void
    {
        $keys = ['internal_id', 'description', 'model', 'sale_unit_price', 'stock_min', 'category_name'];
        if ($order === 'reversed') {
            $keys = array_reverse($keys);
        } elseif ($order === 'custom') {
            $keys = ['sale_unit_price', 'internal_id', 'model', 'category_name', 'stock_min', 'description'];
        }

        $sheet = $this->exportExcel(['columns' => implode(',', $keys)]);

        $headings = ItemExportColumnCatalog::headings(self::EXCEL);
        $this->assertSame(
            array_map(function ($key) use ($headings) {
                return $headings[$key];
            }, $keys),
            $sheet['headings']
        );
    }

    public function test_el_codigo_interno_se_agrega_al_inicio_si_no_se_eligio(): void
    {
        $sheet = $this->exportExcel(['columns' => 'description,model']);

        $this->assertSame(['Código interno', 'Descripción', 'Modelo'], $sheet['headings']);
    }

    public function test_columnas_desconocidas_o_repetidas_se_descartan(): void
    {
        $sheet = $this->exportExcel(['columns' => 'internal_id,description,no_existe,description, model ']);

        $this->assertSame(['Código interno', 'Descripción', 'Modelo'], $sheet['headings']);
    }

    public function test_sin_columnas_validas_responde_error(): void
    {
        $this->assertExportRejected(['columns' => 'no_existe,tampoco'], 'Elija al menos una columna');
    }

    public function test_formato_desconocido_responde_error(): void
    {
        $this->assertExportRejected(['columns' => 'internal_id', 'format' => 'pdf'], 'Formato de exportación no reconocido');
    }

    // ---------------------------------------------------------------- valores

    /**
     * Cada columna del Excel trae el dato correcto del producto.
     */
    public function test_cada_columna_trae_el_dato_que_le_corresponde(): void
    {
        $this->setEnableListProduct(true);
        $product = $this->createFullProduct();
        $item = $product['item'];

        $keys = array_column(ItemExportColumnCatalog::columns(self::EXCEL), 'key');
        $sheet = $this->exportExcel([
            'columns' => implode(',', $keys),
            'establishment_id' => $this->user->establishment_id,
        ]);

        $row = $this->rowFor($sheet, $item->internal_id);
        $item->refresh();

        $expected = [
            'internal_id' => $item->internal_id,
            'description' => $item->description,
            'name' => 'Nombre corto',
            'second_name' => 'Segundo nombre',
            'model' => 'MOD-EXP',
            'item_code' => '43211503',
            'barcode' => '7750000000123',
            'factory_code' => 'FAB-001',
            'unit_type_id' => 'NIU',
            'image_url' => null,
            'technical_specifications' => 'Acero inoxidable',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 25.5,
            'sale_affectation_igv_type_id' => '10',
            'has_igv' => 'NO',
            'purchase_unit_price' => 12.75,
            'purchase_affectation_igv_type_id' => '20',
            'warehouse_price' => 27.9,
            'stock' => 15,
            'stock_min' => 3,
            'lot_code' => $product['lot_code'],
            'date_of_due' => '2027-03-31',
            'category_name' => $product['category'],
            'brand_name' => $product['brand'],
            'presentation_unit_type_id' => 'BX',
            'presentation_factor' => 6,
            'presentation_description' => $product['presentation'],
            'variations' => 'Talla: S, M',
            'sanitary' => 'RS-123',
            'cod_digemid' => 'DG-456',
            'active' => 'SI',
            'created_at' => $item->created_at->format('Y-m-d H:i:s'),
        ];
        foreach ($product['label_prices'] as $label_id => $price) {
            $expected[ImportColumnCatalog::PRICE_LABEL_PREFIX . $label_id] = $price;
        }

        foreach ($expected as $key => $value) {
            if (!in_array($key, $keys, true)) {
                continue;
            }

            $cell = $row[$key];
            if (is_float($value) || is_int($value)) {
                $this->assertEquals($value, (float) $cell, "Columna {$key}");
            } else {
                $this->assertSame($value, is_null($cell) ? null : (string) $cell, "Columna {$key}");
            }
        }

        // Toda columna del catálogo quedó verificada
        $this->assertSame([], array_values(array_diff($keys, array_keys($expected))), 'Hay columnas sin verificar');
    }

    public function test_producto_sin_categoria_marca_presentacion_ni_variaciones_deja_celdas_vacias(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $this->createProduct(['internal_id' => $code]);

        $keys = ['internal_id', 'category_name', 'brand_name', 'presentation_unit_type_id', 'presentation_factor', 'presentation_description', 'variations', 'lot_code', 'date_of_due', 'image_url', 'warehouse_price'];
        foreach (PriceLabel::active()->ordered()->get() as $label) {
            $keys[] = ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id;
        }

        $this->setEnableListProduct(true);
        $row = $this->rowFor($this->exportExcel(['columns' => implode(',', $keys), 'establishment_id' => $this->user->establishment_id]), $code);

        foreach (array_slice($keys, 1) as $key) {
            $this->assertNull($row[$key], "La columna {$key} debería quedar vacía");
        }
    }

    public function test_lista_de_precios_exporta_una_fila_por_cada_presentacion(): void
    {
        $this->setEnableListProduct(true);
        $code = $this->uniqueCode('TST-EXP-PRESENTACIONES');
        $item = $this->createProduct(['internal_id' => $code]);
        $labels = PriceLabel::active()->ordered()->get()->values();

        $expected = [
            ['unit_type_id' => 'NIU', 'quantity_unit' => 1, 'description' => 'Unidad ' . $code, 'base_price' => 11.25],
            ['unit_type_id' => 'BX', 'quantity_unit' => 6, 'description' => 'Caja x6 ' . $code, 'base_price' => 62.50],
            ['unit_type_id' => 'PK', 'quantity_unit' => 24, 'description' => 'Paquete x24 ' . $code, 'base_price' => 210.75],
        ];

        foreach ($expected as $presentationData) {
            $presentation = $item->item_unit_types()->create([
                'unit_type_id' => $presentationData['unit_type_id'],
                'quantity_unit' => $presentationData['quantity_unit'],
                'description' => $presentationData['description'],
            ]);

            foreach ($labels as $position => $label) {
                $presentation->prices()->create([
                    'price_label_id' => $label->id,
                    'price' => $presentationData['base_price'] + $position,
                    'is_active' => true,
                ]);
            }
        }

        $keys = ['internal_id', 'presentation_unit_type_id', 'presentation_factor', 'presentation_description'];
        foreach ($labels as $label) {
            $keys[] = ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id;
        }

        $sheet = $this->exportExcel(['columns' => implode(',', $keys)]);
        $rows = array_values(array_filter($sheet['rows'], function (array $row) use ($code) {
            return (string) $row['internal_id'] === $code;
        }));

        $this->assertCount(count($expected), $rows);
        foreach ($expected as $index => $presentationData) {
            $row = $rows[$index];
            $this->assertSame($presentationData['unit_type_id'], (string) $row['presentation_unit_type_id']);
            $this->assertEquals($presentationData['quantity_unit'], (float) $row['presentation_factor']);
            $this->assertSame($presentationData['description'], (string) $row['presentation_description']);

            foreach ($labels as $position => $label) {
                $key = ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id;
                $this->assertEquals($presentationData['base_price'] + $position, (float) $row[$key], "Precio {$label->id} de la presentación {$index}");
            }
        }
    }

    public function test_url_de_imagen_apunta_al_archivo_del_producto(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $item = $this->createProduct(['internal_id' => $code]);
        $item->image = 'producto-exportado.png';
        $item->save();

        $row = $this->rowFor($this->exportExcel(['columns' => 'internal_id,image_url']), $code);

        $this->assertSame(asset('storage/uploads/items/producto-exportado.png'), $row['image_url']);
    }

    public function test_codigos_con_ceros_a_la_izquierda_se_exportan_como_texto(): void
    {
        $code = '00' . random_int(100000, 999999);
        $this->createProduct([
            'internal_id' => $code,
            'barcode' => '0012345678905',
            'item_code' => '01010101',
        ]);

        $row = $this->rowFor($this->exportExcel(['columns' => 'internal_id,barcode,item_code']), $code);

        $this->assertSame($code, $row['internal_id'], 'El código interno perdió los ceros');
        $this->assertSame('0012345678905', $row['barcode'], 'El código de barras perdió los ceros');
        $this->assertSame('01010101', $row['item_code'], 'El código SUNAT perdió los ceros');
    }

    public function test_codigo_de_barras_largo_no_pierde_digitos(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $this->createProduct(['internal_id' => $code, 'barcode' => '12345678901234567890']);

        $row = $this->rowFor($this->exportExcel(['columns' => 'internal_id,barcode']), $code);

        $this->assertSame('12345678901234567890', $row['barcode']);
    }

    // ---------------------------------------------------------------- stock y establecimiento

    public function test_stock_del_establecimiento_elegido_o_suma_de_todos_los_almacenes(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $item = $this->createProduct(['internal_id' => $code, 'stock' => 10]);

        $other = Warehouse::create([
            'establishment_id' => $this->warehouse->establishment_id,
            'description' => 'Almacén de prueba exportación',
        ]);
        ItemWarehouse::create(['item_id' => $item->id, 'warehouse_id' => $other->id, 'stock' => 4]);

        $with = $this->rowFor($this->exportExcel(['columns' => 'internal_id,stock', 'establishment_id' => $this->user->establishment_id]), $code);
        $without = $this->rowFor($this->exportExcel(['columns' => 'internal_id,stock']), $code);

        $this->assertEquals(10, $with['stock'], 'Stock del establecimiento elegido');
        $this->assertEquals(14, $without['stock'], 'Stock sumado de todos los almacenes');
    }

    /**
     * Producto con dos lotes (L1 = 10, L2 = 5). Con la columna de lote, el
     * stock exportado es el del lote, que es como lo lee la importación.
     */
    public function test_stock_con_columna_de_lote_es_la_cantidad_de_ese_lote(): void
    {
        $item = $this->createProductWithTwoLots();

        $with_lot = $this->rowFor($this->exportExcel(['columns' => 'internal_id,lot_code,stock', 'establishment_id' => $this->user->establishment_id]), $item->internal_id);
        $without_lot = $this->rowFor($this->exportExcel(['columns' => 'internal_id,stock', 'establishment_id' => $this->user->establishment_id]), $item->internal_id);

        $this->assertSame('L1-' . $item->internal_id, $with_lot['lot_code']);
        $this->assertEquals(10, $with_lot['stock'], 'Con la columna de lote: cantidad del lote');
        $this->assertEquals(15, $without_lot['stock'], 'Sin la columna de lote: stock total');
    }

    /**
     * Antes, reimportar ponía el total (15) en el lote L1 y el almacén subía a 20.
     */
    public function test_reimportar_stock_con_lote_no_descuadra_los_demas_lotes(): void
    {
        $item = $this->createProductWithTwoLots();

        foreach (['internal_id,lot_code,stock', 'internal_id,stock'] as $columns) {
            $keys = explode(',', $columns);
            $path = $this->exportExcelPath(['columns' => $columns, 'establishment_id' => $this->user->establishment_id]);

            $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, $keys, [ImportColumnCatalog::SCOPE_PRODUCT]);
            $data = $this->runImport(new ProductsImport($map, $this->warehouse->id), new UploadedFile($path, 'exportado.xlsx', null, null, true));

            $this->assertSame([], array_values(array_filter($data['errors'], function ($error) use ($item) {
                return strpos($error, $item->internal_id) !== false;
            })), "Columnas {$columns}");

            $lots = \Modules\Item\Models\ItemLotsGroup::where('item_id', $item->id)->orderBy('code')->pluck('quantity', 'code')->map(function ($quantity) {
                return (float) $quantity;
            })->all();

            $this->assertEquals(['L1-' . $item->internal_id => 10.0, 'L2-' . $item->internal_id => 5.0], $lots, "Lotes con columnas {$columns}");
            $this->assertEquals(15, $this->stock($item->id), "Stock con columnas {$columns}");
            $this->assertEquals(15, $this->kardexBalance($item->id), "Kardex con columnas {$columns}");
        }
    }

    public function test_servicio_exporta_stock_cero(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $this->createProduct(['internal_id' => $code, 'unit_type_id' => 'ZZ']);

        $row = $this->rowFor($this->exportExcel(['columns' => 'internal_id,stock']), $code);

        $this->assertNotNull($row['stock'], 'El stock 0 salió como celda vacía');
        $this->assertEquals(0, $row['stock']);
    }

    /**
     * Sin comparación estricta Laravel Excel escribe el 0 como celda vacía.
     */
    public function test_los_ceros_se_exportan_como_cero_y_no_como_celda_vacia(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $this->createProduct([
            'internal_id' => $code,
            'stock' => 0,
            'stock_min' => 0,
            'purchase_unit_price' => 0,
        ]);

        $row = $this->rowFor($this->exportExcel([
            'columns' => 'internal_id,stock,stock_min,purchase_unit_price',
            'establishment_id' => $this->user->establishment_id,
        ]), $code);

        foreach (['stock', 'stock_min', 'purchase_unit_price'] as $key) {
            $this->assertNotNull($row[$key], "{$key} = 0 salió como celda vacía");
            $this->assertEquals(0, $row[$key], $key);
        }
    }

    public function test_precio_del_establecimiento_solo_con_establecimiento_elegido(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $this->createProduct(['internal_id' => $code, 'warehouse_price' => 18.5]);

        $with = $this->rowFor($this->exportExcel(['columns' => 'internal_id,warehouse_price', 'establishment_id' => $this->user->establishment_id]), $code);
        $without = $this->rowFor($this->exportExcel(['columns' => 'internal_id,warehouse_price']), $code);

        $this->assertEquals(18.5, $with['warehouse_price']);
        $this->assertNull($without['warehouse_price']);
    }

    // ---------------------------------------------------------------- filtros

    public function test_filtro_de_activos_e_inactivos(): void
    {
        $active = $this->createProduct(['internal_id' => $this->uniqueCode('TST-EXP')]);
        $inactive = $this->createProduct(['internal_id' => $this->uniqueCode('TST-EXP')]);
        $inactive->active = false;
        $inactive->save();

        $all = $this->codes($this->exportExcel(['columns' => 'internal_id', 'active' => 'all']));
        $only_active = $this->codes($this->exportExcel(['columns' => 'internal_id', 'active' => 'active']));
        $only_inactive = $this->codes($this->exportExcel(['columns' => 'internal_id', 'active' => 'inactive']));

        $this->assertContains($active->internal_id, $all);
        $this->assertContains($inactive->internal_id, $all);
        $this->assertContains($active->internal_id, $only_active);
        $this->assertNotContains($inactive->internal_id, $only_active);
        $this->assertContains($inactive->internal_id, $only_inactive);
        $this->assertNotContains($active->internal_id, $only_inactive);
    }

    public function test_variaciones_solo_como_filas_si_se_pide(): void
    {
        $parent = $this->createProduct(['internal_id' => $this->uniqueCode('TST-EXP'), 'sale_unit_price' => 20]);
        $this->addVariations($parent, 'Talla: S, M');
        $children = $parent->variations()->pluck('internal_id')->all();
        $this->assertCount(2, $children);

        $without = $this->codes($this->exportExcel(['columns' => 'internal_id,variations']));
        $with = $this->codes($this->exportExcel(['columns' => 'internal_id,variations', 'include_variations' => 'true']));

        $this->assertContains($parent->internal_id, $without);
        foreach ($children as $child) {
            $this->assertNotContains($child, $without, 'Se exportó una variación sin pedirlo');
            $this->assertContains($child, $with, 'Falta la variación al pedirla');
        }
    }

    public function test_los_combos_no_se_exportan(): void
    {
        $set = $this->createProduct(['internal_id' => $this->uniqueCode('TST-EXP')]);
        $set->is_set = true;
        $set->save();

        $this->assertNotContains($set->internal_id, $this->codes($this->exportExcel(['columns' => 'internal_id'])));
    }

    public function test_la_cantidad_de_filas_coincide_con_los_productos_exportables(): void
    {
        $this->createProduct(['internal_id' => $this->uniqueCode('TST-EXP')]);

        $sheet = $this->exportExcel(['columns' => 'internal_id']);
        $expected = Item::whereNotIsSet()->whereNull('parent_item_id')->count();

        $this->assertCount($expected, $sheet['rows']);
        $this->assertCount($expected, array_unique($this->codes($sheet)), 'Hay productos repetidos');
    }

    // ---------------------------------------------------------------- volver a importar

    /**
     * Exportar con todas las columnas que comparte con la importación y
     * reimportar el archivo sin cambios no debe modificar nada.
     */
    public function test_reimportar_el_excel_exportado_sin_cambios_no_modifica_nada(): void
    {
        $this->setEnableListProduct(true);
        $product = $this->createFullProduct();
        $item = $product['item'];

        $keys = $this->sharedKeys();
        $path = $this->exportExcelPath(['columns' => implode(',', $keys), 'establishment_id' => $this->user->establishment_id]);

        $before = $this->snapshot($item);

        $scopes = [ImportColumnCatalog::SCOPE_PRODUCT, ImportColumnCatalog::SCOPE_PRICE_LISTS, ImportColumnCatalog::SCOPE_VARIATIONS];
        $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, $keys, $scopes);
        $variations_before = Item::whereNotNull('parent_item_id')->count();
        $data = $this->runImport(new ProductsImport($map, $this->warehouse->id), new UploadedFile($path, 'exportado.xlsx', null, null, true));

        $this->assertSame([], $data['errors'], 'El Excel exportado no se pudo volver a importar');
        $this->assertSame(0, $data['created'], 'Reimportar creó productos nuevos');
        $this->assertSame(0, $data['variations_created'], 'Reimportar creó variaciones (también en productos que ya existían)');
        $this->assertSame($variations_before, Item::whereNotNull('parent_item_id')->count());
        $this->assertEquals($before, $this->snapshot($item->fresh()), 'Reimportar sin cambios modificó el producto');
    }

    /**
     * Variaciones con todas las combinaciones (S/M × Rojo/Azul): el texto
     * exportado las describe exactamente y reimportarlo no crea nada.
     */
    public function test_reimportar_variaciones_completas_no_crea_nada(): void
    {
        $parent = $this->createProduct(['internal_id' => $this->uniqueCode('TST-EXP'), 'sale_unit_price' => 20]);
        $this->addVariations($parent, 'Talla: S, M; Acabado: Mate, Brillante');
        $this->assertSame(4, $parent->variations()->count());

        $row = $this->rowFor($this->exportExcel(['columns' => 'internal_id,variations']), $parent->internal_id);
        $this->assertSame('Talla: S, M; Acabado: Mate, Brillante', $row['variations']);

        $data = $this->reimportRows($parent, ['internal_id' => $parent->internal_id, 'variations' => $row['variations']]);
        $this->assertSame(0, $data['variations_created']);
        $this->assertSame(4, $parent->variations()->count());
    }

    /**
     * Variaciones que no forman todas las combinaciones (p. ej. "Rojo" sola,
     * "L" sola y Negro × S/M). Reimportar el Excel exportado sin cambios no
     * debe inventar combinaciones que nunca existieron.
     */
    public function test_reimportar_variaciones_incompletas_no_inventa_combinaciones(): void
    {
        $parent = $this->createProduct(['internal_id' => $this->uniqueCode('TST-EXP'), 'sale_unit_price' => 20]);
        $this->addVariations($parent, 'Talla: S, M; Acabado: Mate');
        $this->addVariations($parent, 'Talla: L');
        $before = $parent->variations()->pluck('internal_id')->sort()->values()->all();
        $this->assertCount(3, $before);

        $row = $this->rowFor($this->exportExcel(['columns' => 'internal_id,variations']), $parent->internal_id);
        $data = $this->reimportRows($parent, ['internal_id' => $parent->internal_id, 'variations' => $row['variations']]);

        $this->assertSame([], $data['errors']);
        $this->assertSame(
            $before,
            $parent->variations()->pluck('internal_id')->sort()->values()->all(),
            "Reimportar \"{$row['variations']}\" creó variaciones que no existían"
        );
    }

    /**
     * [variaciones creadas (un texto por importación), texto exportado esperado]
     */
    public function variationShapes(): array
    {
        return [
            'completas' => [
                ['Talla: S, M; Acabado: Mate, Brillante'],
                'Talla: S, M; Acabado: Mate, Brillante',
            ],
            'una variable sola' => [
                ['Talla: S, M, L'],
                'Talla: S, M, L',
            ],
            'combinaciones más una talla suelta' => [
                ['Talla: S, M; Acabado: Mate', 'Talla: L'],
                'Talla: S, M; Acabado: Mate | Talla: L',
            ],
            'sin formar rectángulo (S con dos acabados, M con uno)' => [
                ['Talla: S; Acabado: Mate, Brillante', 'Talla: M; Acabado: Mate'],
                // Mismas tres variaciones (S-Mate, M-Mate, S-Brillante) agrupadas por acabado
                'Talla: S, M; Acabado: Mate | Talla: S; Acabado: Brillante',
            ],
            'sueltas de distintas variables (como el producto 00015)' => [
                ['Acabado: Satinado', 'Acabado: Mate, Brillante; Talla: S, M', 'Talla: L'],
                'Acabado: Satinado | Acabado: Mate, Brillante; Talla: S, M | Talla: L',
            ],
            'tres variables' => [
                ['Talla: S, M; Acabado: Mate; Tela: Algodón', 'Talla: S; Acabado: Brillante; Tela: Seda'],
                'Talla: S, M; Acabado: Mate; Tela: Algodón | Talla: S; Acabado: Brillante; Tela: Seda',
            ],
        ];
    }

    /**
     * El texto exportado describe exactamente las variaciones que existen y
     * reimportarlo no crea ninguna.
     *
     * @dataProvider variationShapes
     */
    public function test_texto_de_variaciones_exacto_y_reimportable(array $created_with, string $expected): void
    {
        $parent = $this->createProduct(['internal_id' => $this->uniqueCode('TST-EXP'), 'sale_unit_price' => 20]);
        foreach ($created_with as $text) {
            $this->addVariations($parent, $text);
        }
        $before = $parent->variations()->pluck('internal_id')->sort()->values()->all();

        $row = $this->rowFor($this->exportExcel(['columns' => 'internal_id,variations']), $parent->internal_id);
        $this->assertSame($expected, $row['variations']);

        $data = $this->reimportRows($parent, ['internal_id' => $parent->internal_id, 'variations' => $row['variations']]);
        $this->assertSame([], $data['errors']);
        $this->assertSame(0, $data['variations_created']);
        $this->assertSame($before, $parent->variations()->pluck('internal_id')->sort()->values()->all());
    }

    public function test_los_encabezados_de_la_exportacion_coinciden_con_los_de_la_importacion(): void
    {
        $this->setEnableListProduct(true);

        $export = ItemExportColumnCatalog::headings(self::EXCEL);
        $import = ImportColumnCatalog::labels(ImportColumnCatalog::FORMAT_PRODUCTS);

        foreach ($this->sharedKeys() as $key) {
            $this->assertSame($import[$key], $export[$key], "Encabezado distinto para {$key}");
        }
    }

    // ---------------------------------------------------------------- WooCommerce

    public function test_csv_de_woocommerce_con_encabezados_y_valores_correctos(): void
    {
        $product = $this->createProduct(['internal_id' => $this->uniqueCode('TST-WC'), 'sale_unit_price' => 30, 'stock' => 7, 'category_name' => 'Cat WC', 'brand_name' => 'Marca WC']);
        $product->name = 'Corto WC';
        $product->technical_specifications = 'Especificación WC';
        $product->barcode = '7751234567890';
        $product->save();

        $service = $this->createProduct(['internal_id' => $this->uniqueCode('TST-WC'), 'unit_type_id' => 'ZZ', 'sale_affectation_igv_type_id' => '20']);
        $service->active = false;
        $service->save();

        $parent = $this->createProduct(['internal_id' => $this->uniqueCode('TST-WC'), 'sale_unit_price' => 20]);
        $this->addVariations($parent, 'Talla: S, M');

        $keys = array_column(ItemExportColumnCatalog::columns(self::WOO), 'key');
        $csv = $this->exportCsv([
            'format' => self::WOO,
            'columns' => implode(',', $keys),
            'establishment_id' => $this->user->establishment_id,
            'include_variations' => 'true',
        ]);

        $this->assertTrue($csv['bom'], 'El CSV debe empezar con BOM UTF-8');
        $this->assertSame(
            ['Type', 'SKU', 'Name', 'Published', 'Short description', 'Description', 'GTIN, UPC, EAN, or ISBN', 'Images', 'Regular price', 'Tax status', 'Manage stock?', 'In stock?', 'Stock', 'Categories', 'Brands'],
            $csv['headings']
        );

        $row = $csv['rows'][$product->internal_id];
        $this->assertSame('simple', $row['wc_type']);
        $this->assertSame($product->description, $row['wc_name']);
        $this->assertSame('1', $row['wc_published']);
        $this->assertSame('Corto WC', $row['wc_short_description']);
        $this->assertSame('Especificación WC', $row['wc_description']);
        $this->assertSame('7751234567890', $row['wc_gtin']);
        $this->assertEquals(30, (float) $row['wc_regular_price']);
        $this->assertSame('taxable', $row['wc_tax_status']);
        $this->assertSame('1', $row['wc_manage_stock']);
        $this->assertSame('1', $row['wc_in_stock']);
        $this->assertEquals(7, (float) $row['wc_stock']);
        $this->assertSame('Cat WC', $row['wc_categories']);
        $this->assertSame('Marca WC', $row['wc_brands']);

        $row = $csv['rows'][$service->internal_id];
        $this->assertSame('0', $row['wc_published'], 'Producto inactivo');
        $this->assertSame('none', $row['wc_tax_status'], 'Exonerado');
        $this->assertSame('0', $row['wc_manage_stock'], 'Servicio');
        $this->assertSame('1', $row['wc_in_stock'], 'Servicio siempre disponible');
        $this->assertSame('', $row['wc_stock']);

        // WooCommerce solo recibe productos simples: nunca variaciones
        foreach ($parent->variations()->pluck('internal_id') as $child) {
            $this->assertArrayNotHasKey($child, $csv['rows']);
        }
    }

    public function test_csv_de_woocommerce_usa_el_precio_del_establecimiento_si_tiene(): void
    {
        $code = $this->uniqueCode('TST-WC');
        $this->createProduct(['internal_id' => $code, 'sale_unit_price' => 30, 'warehouse_price' => 28]);

        $with = $this->exportCsv(['format' => self::WOO, 'columns' => 'wc_sku,wc_regular_price', 'establishment_id' => $this->user->establishment_id]);
        $without = $this->exportCsv(['format' => self::WOO, 'columns' => 'wc_sku,wc_regular_price']);

        $this->assertEquals(28, (float) $with['rows'][$code]['wc_regular_price']);
        $this->assertEquals(30, (float) $without['rows'][$code]['wc_regular_price']);
    }

    public function test_csv_de_woocommerce_con_comas_y_comillas_en_los_textos(): void
    {
        $code = $this->uniqueCode('TST-WC');
        $item = $this->createProduct(['internal_id' => $code]);
        $item->description = 'Polo "Premium", talla M';
        $item->save();

        $csv = $this->exportCsv(['format' => self::WOO, 'columns' => 'wc_sku,wc_name']);

        $this->assertSame('Polo "Premium", talla M', $csv['rows'][$code]['wc_name']);
    }

    // ---------------------------------------------------------------- casos de error (auditoría)

    /**
     * Códigos que Excel leería como número ("84.50" → 84.5, "7E12" → 7000000000000)
     * se escriben como texto, así al reimportar se encuentra el mismo producto.
     */
    public function test_codigos_que_parecen_numero_se_exportan_como_texto_y_se_reimportan(): void
    {
        $codes = [];
        foreach (['8%d.50', '7E1%d', '1%d.0'] as $pattern) {
            do {
                $code = sprintf($pattern, random_int(100, 999));
            } while (Item::where('internal_id', $code)->exists());

            $this->createProduct(['internal_id' => $code]);
            $codes[] = $code;
        }

        $path = $this->exportExcelPath(['columns' => 'internal_id,description']);
        $cells = $this->cellsByCode($path);

        foreach ($codes as $code) {
            $this->assertArrayHasKey($code, $cells, "El código {$code} no salió igual en el archivo");
            $this->assertSame(DataType::TYPE_STRING, $cells[$code]->getDataType(), "El código {$code} se exportó como número");
        }

        $before = Item::count();
        $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, ['internal_id', 'description'], [ImportColumnCatalog::SCOPE_PRODUCT]);
        $data = $this->runImport(new ProductsImport($map, $this->warehouse->id), new UploadedFile($path, 'exportado.xlsx', null, null, true));

        $this->assertSame([], $data['errors']);
        $this->assertSame(0, $data['created'], 'Reimportar creó productos con el código convertido a número');
        $this->assertSame($before, Item::count());
    }

    /**
     * Un texto que empieza con "=" se exporta como texto, no como fórmula
     * (en Excel saldría #NAME? o pediría reparar el archivo).
     */
    public function test_texto_que_empieza_con_igual_no_se_exporta_como_formula(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $item = $this->createProduct(['internal_id' => $code]);
        $item->description = '=Oferta 2x1';
        $item->save();

        $path = $this->exportExcelPath(['columns' => 'internal_id,description']);
        $sheet = IOFactory::load($path)->getActiveSheet();
        $line = $this->cellsByCode($path)[$code]->getRow();
        $cell = $sheet->getCell('B' . $line);

        $this->assertSame(DataType::TYPE_STRING, $cell->getDataType());
        $this->assertSame('=Oferta 2x1', $cell->getValue());
    }

    /**
     * En el CSV no hay tipos de celda: un texto que empieza con = + - @ lleva
     * un apóstrofo delante, como lo exporta WooCommerce (su importador lo quita).
     */
    public function test_csv_de_woocommerce_neutraliza_formulas(): void
    {
        $code = $this->uniqueCode('TST-WC');
        $item = $this->createProduct(['internal_id' => $code]);
        $item->description = '=HYPERLINK("http://ejemplo.com")';
        $item->name = '-50% de descuento';
        $item->save();

        $csv = $this->exportCsv(['format' => self::WOO, 'columns' => 'wc_sku,wc_name,wc_short_description']);

        $this->assertSame('\'=HYPERLINK("http://ejemplo.com")', $csv['rows'][$code]['wc_name']);
        $this->assertSame("'-50% de descuento", $csv['rows'][$code]['wc_short_description']);
    }

    /**
     * Sin establecimiento el stock es la suma de todos los almacenes: el
     * encabezado lo dice y ese archivo no se puede reimportar sobre un almacén.
     */
    public function test_stock_total_no_se_puede_reimportar_sobre_un_almacen(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $this->createProduct(['internal_id' => $code, 'stock' => 5]);

        $path = $this->exportExcelPath(['columns' => 'internal_id,stock']);
        $this->assertSame(ItemColumnsExport::STOCK_TOTAL_HEADING, IOFactory::load($path)->getActiveSheet()->getCell('B1')->getValue());

        $with_establishment = $this->exportExcelPath(['columns' => 'internal_id,stock', 'establishment_id' => $this->user->establishment_id]);
        $this->assertSame('Stock', IOFactory::load($with_establishment)->getActiveSheet()->getCell('B1')->getValue());

        $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, ['internal_id', 'stock'], [ImportColumnCatalog::SCOPE_PRODUCT]);

        try {
            $this->runImport(new ProductsImport($map, $this->warehouse->id), new UploadedFile($path, 'exportado.xlsx', null, null, true));
            $this->fail('Se reimportó el stock total sobre un solo almacén');
        } catch (\Exception $e) {
            $this->assertStringContainsString('sumado de todos los almacenes', $e->getMessage());
        }

        $this->assertEquals(5, $this->stock(Item::where('internal_id', $code)->value('id')));
    }

    /**
     * Una columna que solo existe en la exportación se explica al reimportar.
     */
    public function test_columna_solo_de_exportacion_se_explica_al_reimportar(): void
    {
        $code = $this->uniqueCode('TST-EXP');
        $this->createProduct(['internal_id' => $code]);

        $path = $this->exportExcelPath(['columns' => 'internal_id,description,created_at']);
        $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, ['internal_id', 'description'], [ImportColumnCatalog::SCOPE_PRODUCT]);

        try {
            $this->runImport(new ProductsImport($map, $this->warehouse->id), new UploadedFile($path, 'exportado.xlsx', null, null, true));
            $this->fail('Se aceptó una columna que la importación no tiene');
        } catch (\Exception $e) {
            $this->assertStringContainsString('Fecha de registro', $e->getMessage());
            $this->assertStringContainsString('solo de exportación', $e->getMessage());
        }
    }

    /**
     * Valores con , ; : | (talla "38,5") salen escapados con \ y al reimportar
     * se leen como un solo valor, sin crear variaciones nuevas.
     */
    public function test_variaciones_con_separadores_en_el_valor_se_reimportan(): void
    {
        $parent = $this->createProduct(['internal_id' => $this->uniqueCode('TST-EXP'), 'sale_unit_price' => 20]);
        $this->addVariations($parent, 'Talla calzado: 38\,5, 39; Acabado: Mate\|Brillo');
        $this->assertSame(2, $parent->variations()->count());

        $row = $this->rowFor($this->exportExcel(['columns' => 'internal_id,variations']), $parent->internal_id);
        $this->assertSame('Talla calzado: 38\,5, 39; Acabado: Mate\|Brillo', $row['variations']);

        $data = $this->reimportRows($parent, ['internal_id' => $parent->internal_id, 'variations' => $row['variations']]);
        $this->assertSame([], $data['errors']);
        $this->assertSame(0, $data['variations_created']);
        $this->assertSame(2, $parent->variations()->count());
        $this->assertTrue(
            \Modules\Item\Models\ProductVariableValue::where('value', '38,5')->exists(),
            'El valor "38,5" no se guardó como un solo valor'
        );
    }

    /**
     * Celdas de la columna A (código interno) indexadas por su texto.
     *
     * @return array<string, \PhpOffice\PhpSpreadsheet\Cell\Cell>
     */
    private function cellsByCode(string $path): array
    {
        $sheet = IOFactory::load($path)->getActiveSheet();
        $cells = [];

        for ($line = 2; $line <= $sheet->getHighestDataRow(); $line++) {
            $cell = $sheet->getCell('A' . $line);
            $cells[(string) $cell->getValue()] = $cell;
        }

        return $cells;
    }

    // ---------------------------------------------------------------- helpers de datos

    /**
     * Producto con todos los datos: lote, presentación, listas, variaciones,
     * precio del establecimiento y campos que no se importan.
     */
    private function createFullProduct(): array
    {
        $code = $this->uniqueCode('TST-EXP');
        $category = 'Categoría exp ' . $code;
        $brand = 'Marca exp ' . $code;
        $lot_code = 'L-' . $code;
        $presentation = 'Caja x6 ' . $code;

        $values = [
            'internal_id' => $code,
            'description' => 'Producto exportado ' . $code,
            'model' => 'MOD-EXP',
            'item_code' => '43211503',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 25.5,
            'sale_affectation_igv_type_id' => '10',
            'has_igv' => 'NO',
            'purchase_unit_price' => 12.75,
            'purchase_affectation_igv_type_id' => '20',
            'stock' => 15,
            'stock_min' => 3,
            'category_name' => $category,
            'brand_name' => $brand,
            'name' => 'Nombre corto',
            'second_name' => 'Segundo nombre',
            'lot_code' => $lot_code,
            'date_of_due' => new DateTime('2027-03-31'),
            'barcode' => '7750000000123',
            'warehouse_price' => 27.9,
            'presentation_unit_type_id' => 'BX',
            'presentation_factor' => 6,
            'presentation_description' => $presentation,
        ];

        $label_prices = [];
        foreach (PriceLabel::active()->ordered()->get()->values() as $position => $label) {
            $label_prices[$label->id] = 60.0 + $position;
            $values[ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id] = $label_prices[$label->id];
        }

        $values['variations'] = 'Talla: S, M';

        $scopes = [ImportColumnCatalog::SCOPE_PRODUCT, ImportColumnCatalog::SCOPE_PRICE_LISTS, ImportColumnCatalog::SCOPE_VARIATIONS];
        $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, array_keys($values), $scopes);
        $data = $this->runImport(new ProductsImport($map, $this->warehouse->id), $this->buildFile(ImportColumnCatalog::FORMAT_PRODUCTS, $map, [$values]));
        $this->assertSame([], $data['errors'], 'No se pudo crear el producto completo');

        $item = Item::where('internal_id', $code)->firstOrFail();
        $item->factory_code = 'FAB-001';
        $item->technical_specifications = 'Acero inoxidable';
        $item->sanitary = 'RS-123';
        $item->cod_digemid = 'DG-456';
        $item->save();

        return compact('item', 'category', 'brand', 'lot_code', 'presentation', 'label_prices');
    }

    private function createProduct(array $values): Item
    {
        $values = array_merge([
            'description' => 'Producto ' . $values['internal_id'],
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
        ], $values);

        $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT]);
        $data = $this->runImport(new ProductsImport($map, $this->warehouse->id), $this->buildFile(ImportColumnCatalog::FORMAT_PRODUCTS, $map, [$values]));
        $this->assertSame([], $data['errors'], 'No se pudo crear el producto');

        return Item::where('internal_id', $values['internal_id'])->firstOrFail();
    }

    private function createProductWithTwoLots(): Item
    {
        $code = $this->uniqueCode('TST-EXP');
        $item = $this->createProduct([
            'internal_id' => $code,
            'stock' => 10,
            'lot_code' => 'L1-' . $code,
            'date_of_due' => new DateTime('2027-01-31'),
        ]);

        $values = ['internal_id' => $code, 'lot_code' => 'L2-' . $code, 'date_of_due' => new DateTime('2027-06-30'), 'stock' => 5];
        $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT]);
        $data = $this->runImport(new ProductsImport($map, $this->warehouse->id), $this->buildFile(ImportColumnCatalog::FORMAT_PRODUCTS, $map, [$values]));
        $this->assertSame([], $data['errors']);
        $this->assertEquals(15, $this->stock($item->id));

        return $item->fresh();
    }

    private function reimportRows(Item $item, array $values): array
    {
        $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, array_keys($values), [ImportColumnCatalog::SCOPE_VARIATIONS]);

        return $this->runImport(new ProductsImport($map, $this->warehouse->id), $this->buildFile(ImportColumnCatalog::FORMAT_PRODUCTS, $map, [$values]));
    }

    private function addVariations(Item $parent, string $variations): void
    {
        $values = ['internal_id' => $parent->internal_id, 'variations' => $variations];
        $map = ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, array_keys($values), [ImportColumnCatalog::SCOPE_VARIATIONS]);
        $data = $this->runImport(new ProductsImport($map, $this->warehouse->id), $this->buildFile(ImportColumnCatalog::FORMAT_PRODUCTS, $map, [$values]));
        $this->assertSame([], $data['errors']);
    }

    /**
     * Columnas que existen tanto en la exportación como en la importación
     * (sin la imagen, que al reimportar intentaría descargarse).
     */
    private function sharedKeys(): array
    {
        $import = ImportColumnCatalog::columnKeys(ImportColumnCatalog::FORMAT_PRODUCTS);
        $export = array_column(ItemExportColumnCatalog::columns(self::EXCEL), 'key');

        return array_values(array_diff(array_intersect($export, $import), ['image_url']));
    }

    private function snapshot(Item $item): array
    {
        $item->load(['item_unit_types.prices', 'variations', 'lots_group']);

        $attributes = $item->getAttributes();
        unset($attributes['updated_at']);

        return [
            'item' => $attributes,
            'stock' => $this->stock($item->id),
            'kardex' => $this->kardexBalance($item->id),
            'presentations' => $item->item_unit_types->map(function ($presentation) {
                return [
                    $presentation->description,
                    $presentation->unit_type_id,
                    (float) $presentation->quantity_unit,
                    $presentation->prices->sortBy('price_label_id')->map(function ($price) {
                        return [$price->price_label_id, (float) $price->price];
                    })->values()->all(),
                ];
            })->all(),
            'variations' => $item->variations->map(function ($variation) {
                return [$variation->internal_id, (float) $variation->sale_unit_price, $this->stock($variation->id)];
            })->sortBy(0)->values()->all(),
            'lots' => $item->lots_group->map(function ($lot) {
                return [$lot->code, (float) $lot->quantity, (string) $lot->date_of_due];
            })->all(),
        ];
    }

    // ---------------------------------------------------------------- helpers de exportación

    private function resetExportCatalogCache(): void
    {
        $prop = (new ReflectionClass(ItemExportColumnCatalog::class))->getProperty('columns');
        $prop->setAccessible(true);
        $prop->setValue(null, []);
    }

    protected function setEnableListProduct(bool $enabled): void
    {
        parent::setEnableListProduct($enabled);
        $this->resetExportCatalogCache();
    }

    private function callExport(array $params)
    {
        $params = array_merge(['format' => self::EXCEL, 'active' => 'all'], $params);

        return app(ItemController::class)->export(Request::create('/items/export', 'GET', $params));
    }

    private function exportExcelPath(array $params): string
    {
        $response = $this->callExport($params);
        $path = $this->tempPath();
        copy($response->getFile()->getPathname(), $path);

        return $path;
    }

    /**
     * @return array{keys: array, headings: array, rows: array<int, array<string, mixed>>}
     */
    private function exportExcel(array $params): array
    {
        $path = $this->exportExcelPath($params);
        $sheet = IOFactory::load($path)->getActiveSheet();

        $keys = ItemExportColumnCatalog::resolveSelection($params['format'] ?? self::EXCEL, $params['columns']);
        $columns = count($keys);

        $headings = [];
        for ($c = 1; $c <= $columns; $c++) {
            $headings[] = $sheet->getCell(Coordinate::stringFromColumnIndex($c) . '1')->getValue();
        }
        $this->assertNull($sheet->getCell(Coordinate::stringFromColumnIndex($columns + 1) . '1')->getValue(), 'El archivo trae columnas de más');

        $rows = [];
        for ($line = 2; $line <= $sheet->getHighestDataRow(); $line++) {
            $row = [];
            foreach ($keys as $position => $key) {
                $row[$key] = $sheet->getCell(Coordinate::stringFromColumnIndex($position + 1) . $line)->getValue();
            }
            $rows[] = $row;
        }

        return compact('keys', 'headings', 'rows');
    }

    private function exportCsv(array $params): array
    {
        $response = $this->callExport($params);
        $content = file_get_contents($response->getFile()->getPathname());

        $bom = substr($content, 0, 3) === "\xEF\xBB\xBF";
        if ($bom) {
            $content = substr($content, 3);
        }

        $handle = fopen('php://memory', 'r+');
        fwrite($handle, $content);
        rewind($handle);

        $headings = fgetcsv($handle, 0, ',', '"', '\\');
        $keys = ItemExportColumnCatalog::resolveSelection(self::WOO, $params['columns']);

        $rows = [];
        while (($line = fgetcsv($handle, 0, ',', '"', '\\')) !== false) {
            $row = array_combine($keys, $line);
            $rows[$row['wc_sku']] = $row;
        }
        fclose($handle);

        return compact('bom', 'headings', 'rows');
    }

    private function rowFor(array $sheet, string $code): array
    {
        foreach ($sheet['rows'] as $row) {
            if ((string) $row['internal_id'] === $code) {
                return $row;
            }
        }

        $this->fail("El producto {$code} no está en el archivo exportado");
    }

    private function codes(array $sheet): array
    {
        return array_map(function ($row) {
            return (string) $row['internal_id'];
        }, $sheet['rows']);
    }

    private function assertExportRejected(array $params, string $message): void
    {
        try {
            $this->callExport($params);
        } catch (HttpException $e) {
            $this->assertSame(422, $e->getStatusCode());
            $this->assertStringContainsString($message, $e->getMessage());
            return;
        }

        $this->fail('La exportación debía rechazarse');
    }
}
