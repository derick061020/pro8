<?php

namespace Tests\Feature\Imports;

use App\Exports\ItemColumnsExport;
use App\Exports\Support\ItemExportColumnCatalog;
use App\Imports\ItemsImport;
use App\Imports\ProductsImport;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemUnitTypePrice;
use App\Models\Tenant\PriceLabel;
use Exception;
use Illuminate\Http\UploadedFile;
use Maatwebsite\Excel\Excel as ExcelType;
use Maatwebsite\Excel\Facades\Excel;
use Modules\Item\Imports\ItemListPriceImport;
use Modules\Item\Imports\ItemUpdatePriceImport;
use Modules\Item\Imports\ItemVariationsImport;

/**
 * Interferencia de datos: el importador lee por posición, así que si el Excel
 * no tiene las columnas en el orden configurado (el usuario las movió en la
 * pantalla después de llenar el archivo, borró una, usó otra plantilla...)
 * cada dato terminaría en el campo equivocado. Estas pruebas verifican que ese
 * archivo se rechaza completo, sin guardar nada, y que los archivos válidos
 * (plantilla nueva, plantillas antiguas, Excel exportado) se siguen aceptando.
 */
class ColumnHeadingsTest extends ImportTestCase
{
    private const PRODUCTS = ImportColumnCatalog::FORMAT_PRODUCTS;

    // ---------------------------------------------------------------- se rechaza

    /**
     * [orden en el archivo, orden configurado en la pantalla]
     */
    public function misalignedProductFiles(): array
    {
        $base = ['internal_id', 'description', 'model', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id', 'purchase_unit_price', 'purchase_affectation_igv_type_id', 'name'];

        return [
            'descripción y modelo intercambiados' => [
                $base,
                $this->swapKeys($base, 'description', 'model'),
            ],
            'afectación IGV de venta y de compra intercambiadas' => [
                $base,
                $this->swapKeys($base, 'sale_affectation_igv_type_id', 'purchase_affectation_igv_type_id'),
            ],
            'precio de venta y de compra intercambiados' => [
                $base,
                $this->swapKeys($base, 'sale_unit_price', 'purchase_unit_price'),
            ],
            'nombre y descripción intercambiados' => [
                $base,
                $this->swapKeys($base, 'description', 'name'),
            ],
            'código interno movido al final solo en la pantalla' => [
                $base,
                array_merge(array_values(array_diff($base, ['internal_id'])), ['internal_id']),
            ],
            'columna quitada de la pantalla pero sigue en el archivo' => [
                $base,
                array_values(array_diff($base, ['model'])),
            ],
            'columna agregada en la pantalla pero no en el archivo' => [
                array_values(array_diff($base, ['model'])),
                $base,
            ],
            'columna de más al final del archivo' => [
                array_merge($base, ['barcode']),
                $base,
            ],
        ];
    }

    /**
     * @dataProvider misalignedProductFiles
     */
    public function test_archivo_con_columnas_desalineadas_se_rechaza_sin_guardar_nada(array $file_keys, array $config_keys): void
    {
        $code = $this->uniqueCode();
        $file = $this->productFile($file_keys, [$this->productRow($code)]);

        $error = $this->importError(
            new ProductsImport(ImportColumnMap::make(self::PRODUCTS, $config_keys, [ImportColumnCatalog::SCOPE_PRODUCT]), $this->warehouse->id),
            $file
        );

        $this->assertNotNull($error, 'Se aceptó un archivo con las columnas en otro orden');
        $this->assertStringContainsString('no coinciden con las columnas configuradas', $error);
        $this->assertStringContainsString('no se importó nada', $error);
        $this->assertNull(Item::where('internal_id', $code)->first(), 'Se guardó el producto pese al error');
    }

    public function test_el_mensaje_indica_la_columna_y_los_nombres_cruzados(): void
    {
        $keys = ['internal_id', 'description', 'model', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id'];
        $file = $this->productFile($keys, [$this->productRow($this->uniqueCode())]);

        $error = $this->importError(
            new ProductsImport(ImportColumnMap::make(self::PRODUCTS, $this->swapKeys($keys, 'description', 'model'), [ImportColumnCatalog::SCOPE_PRODUCT])),
            $file
        );

        $this->assertStringContainsString('la columna B del archivo es "Descripción" pero en la configuración es "Modelo"', $error);
        $this->assertStringContainsString('la columna C del archivo es "Modelo" pero en la configuración es "Descripción"', $error);
        $this->assertStringContainsString('descargue de nuevo la plantilla', $error);
    }

    public function test_un_archivo_con_varias_filas_no_guarda_ninguna(): void
    {
        $keys = ['internal_id', 'description', 'model', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id'];
        $codes = [$this->uniqueCode(), $this->uniqueCode(), $this->uniqueCode()];
        $file = $this->productFile($keys, array_map(function ($code) {
            return $this->productRow($code);
        }, $codes));

        $error = $this->importError(
            new ProductsImport(ImportColumnMap::make(self::PRODUCTS, $this->swapKeys($keys, 'description', 'model'), [ImportColumnCatalog::SCOPE_PRODUCT])),
            $file
        );

        $this->assertNotNull($error);
        $this->assertSame(0, Item::whereIn('internal_id', $codes)->count());
    }

    public function test_encabezado_vacio_en_medio_se_rechaza(): void
    {
        $keys = ['internal_id', 'description', 'model', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id'];
        $headings = $this->labelsFor(self::PRODUCTS, $keys);
        $headings[2] = null;

        $code = $this->uniqueCode();
        $error = $this->importError(
            new ProductsImport(ImportColumnMap::make(self::PRODUCTS, $keys, [ImportColumnCatalog::SCOPE_PRODUCT])),
            $this->rawFile($headings, [$this->rowFor($keys, $this->productRow($code))])
        );

        $this->assertStringContainsString('la columna C no tiene encabezado y debería ser "Modelo"', $error);
        $this->assertNull(Item::where('internal_id', $code)->first());
    }

    public function test_listas_de_precios_intercambiadas_se_rechazan(): void
    {
        $labels = PriceLabel::active()->ordered()->get()->values();
        if ($labels->count() < 2) {
            $this->markTestSkipped('Se necesitan al menos dos listas de precios activas');
        }

        $this->setEnableListProduct(false);
        $code = $this->uniqueCode();
        $this->createProduct($code);

        $first = ImportColumnCatalog::PRICE_LABEL_PREFIX . $labels[0]->id;
        $second = ImportColumnCatalog::PRICE_LABEL_PREFIX . $labels[1]->id;

        $file = $this->rawFile(
            $this->labelsFor(self::PRODUCTS, ['internal_id', $first, $second]),
            [[$code, 11, 22]]
        );

        $error = $this->importError(
            new ProductsImport(ImportColumnMap::make(self::PRODUCTS, ['internal_id', $second, $first], [ImportColumnCatalog::SCOPE_PRICE_LISTS])),
            $file
        );

        $this->assertNotNull($error, 'Se aceptaron las listas de precios intercambiadas');
        $this->assertSame(0, ItemUnitTypePrice::whereIn('item_unit_type_id', Item::where('internal_id', $code)->first()->item_unit_types()->pluck('id'))->count());
    }

    public function test_precio_y_stock_de_variaciones_intercambiados_se_rechazan(): void
    {
        $code = $this->uniqueCode();
        $parent = $this->createProduct($code);

        $file_keys = ['internal_id', 'variations', 'variation_sale_unit_price', 'variation_stock'];
        $file = $this->rawFile($this->labelsFor(self::PRODUCTS, $file_keys), [[$code, 'Talla: S, M', 30, 4]]);

        $error = $this->importError(
            new ProductsImport(
                ImportColumnMap::make(self::PRODUCTS, $this->swapKeys($file_keys, 'variation_sale_unit_price', 'variation_stock'), [ImportColumnCatalog::SCOPE_VARIATIONS]),
                $this->warehouse->id
            ),
            $file
        );

        $this->assertNotNull($error);
        $this->assertSame(0, $parent->variations()->count());
    }

    public function test_plantilla_antigua_con_otro_orden_configurado_se_rechaza(): void
    {
        $code = $this->uniqueCode();
        $file = $this->fillExistingFile(public_path('formats/items.xlsx'), [$this->legacyItemsRow($code)]);

        // En la pantalla se cruzaron descripción y nombre: sin validar, la
        // descripción del archivo se guardaría como nombre y al revés
        $keys = ImportColumnCatalog::defaultKeysForScopes(self::PRODUCTS, [ImportColumnCatalog::SCOPE_PRODUCT]);
        $error = $this->importError(
            new ProductsImport(ImportColumnMap::make(self::PRODUCTS, $this->swapKeys($keys, 'description', 'name'), [ImportColumnCatalog::SCOPE_PRODUCT]), $this->warehouse->id),
            $file
        );

        $this->assertNotNull($error);
        $this->assertNull(Item::where('internal_id', $code)->first());
    }

    // ---------------------------------------------------------------- formatos sueltos

    public function test_actualizar_precios_con_venta_y_compra_intercambiados_se_rechaza(): void
    {
        $code = $this->uniqueCode();
        $item = $this->createProduct($code, ['sale_unit_price' => 10, 'purchase_unit_price' => 5]);

        $format = ImportColumnCatalog::FORMAT_ITEMS_UPDATE_PRICES;
        $file = $this->rawFile(
            $this->labelsFor($format, ['internal_id', 'sale_unit_price', 'purchase_unit_price']),
            [[$code, 99, 1]]
        );

        $error = $this->importError(
            new ItemUpdatePriceImport(ImportColumnMap::make($format, ['internal_id', 'purchase_unit_price', 'sale_unit_price'])),
            $file
        );

        $this->assertNotNull($error);
        $item->refresh();
        $this->assertEquals(10, (float) $item->sale_unit_price, 'Cambió el precio de venta pese al error');
        $this->assertEquals(5, (float) $item->purchase_unit_price, 'Cambió el precio de compra pese al error');
    }

    public function test_lista_de_precios_suelta_con_columnas_cruzadas_se_rechaza(): void
    {
        $this->setEnableListProduct(true);
        $format = ImportColumnCatalog::FORMAT_ITEM_PRICE_LISTS;
        $code = $this->uniqueCode();
        $item = $this->createProduct($code);

        $file_keys = ['internal_id', 'unit_type_id', 'factor', 'presentation_description'];
        $file = $this->rawFile($this->labelsFor($format, $file_keys), [[$code, 'BX', 12, 'Caja']]);

        $error = $this->importError(
            new ItemListPriceImport(ImportColumnMap::make($format, $this->swapKeys($file_keys, 'factor', 'presentation_description'))),
            $file
        );

        $this->assertNotNull($error);
        $this->assertSame(0, $item->item_unit_types()->count());
    }

    public function test_variaciones_sueltas_con_columnas_cruzadas_se_rechazan(): void
    {
        $format = ImportColumnCatalog::FORMAT_ITEM_VARIATIONS;
        $code = $this->uniqueCode();
        $parent = $this->createProduct($code);

        $file_keys = ['internal_id', 'variations', 'sale_unit_price', 'stock'];
        $file = $this->rawFile($this->labelsFor($format, $file_keys), [[$code, 'Talla: S, M', 30, 4]]);

        $error = $this->importError(
            new ItemVariationsImport(ImportColumnMap::make($format, $this->swapKeys($file_keys, 'sale_unit_price', 'stock')), $this->warehouse->id),
            $file
        );

        $this->assertNotNull($error);
        $this->assertSame(0, $parent->variations()->count());
    }

    public function test_formato_clasico_de_productos_con_columnas_cruzadas_se_rechaza(): void
    {
        $format = ImportColumnCatalog::FORMAT_ITEMS;
        $keys = ['description', 'internal_id', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'purchase_unit_price', 'sale_affectation_igv_type_id'];
        $code = $this->uniqueCode();

        $file = $this->rawFile($this->labelsFor($format, $keys), [['Clásico', $code, 'NIU', 'PEN', 20, 8, '10']]);

        $error = $this->importError(
            new ItemsImport(ImportColumnMap::make($format, $this->swapKeys($keys, 'sale_unit_price', 'purchase_unit_price')), $this->warehouse->id),
            $file
        );

        $this->assertNotNull($error);
        $this->assertNull(Item::where('internal_id', $code)->first());
    }

    // ---------------------------------------------------------------- se acepta

    public function test_encabezados_con_otras_mayusculas_tildes_y_espacios_se_aceptan(): void
    {
        $code = $this->uniqueCode();
        $keys = ['internal_id', 'description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id', 'purchase_affectation_igv_type_id'];
        $headings = ['  CODIGO interno ', 'descripcion', 'Unidad  de medida', 'MONEDA', 'precio de venta unitario', 'Tipo de afectacion IGV (VENTA)', 'tipo de afectación igv (compra)'];

        $data = $this->runImport(
            new ProductsImport(ImportColumnMap::make(self::PRODUCTS, $keys, [ImportColumnCatalog::SCOPE_PRODUCT]), $this->warehouse->id),
            $this->rawFile($headings, [[$code, 'Encabezados flexibles', 'NIU', 'PEN', 14, '10', '20']])
        );

        $this->assertSame([], $data['errors']);
        $item = Item::where('internal_id', $code)->firstOrFail();
        $this->assertSame('Encabezados flexibles', $item->description);
        $this->assertSame('10', (string) $item->sale_affectation_igv_type_id);
        $this->assertSame('20', (string) $item->purchase_affectation_igv_type_id);
    }

    public function test_archivo_con_columnas_de_menos_al_final_se_acepta(): void
    {
        $code = $this->uniqueCode();
        $file_keys = ['internal_id', 'description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id'];

        // La pantalla tiene además modelo e imagen al final; el archivo no las trae
        $config_keys = array_merge($file_keys, ['model', 'image_url']);

        $data = $this->runImport(
            new ProductsImport(ImportColumnMap::make(self::PRODUCTS, $config_keys, [ImportColumnCatalog::SCOPE_PRODUCT]), $this->warehouse->id),
            $this->productFile($file_keys, [$this->productRow($code)])
        );

        $this->assertSame([], $data['errors']);
        $item = Item::where('internal_id', $code)->firstOrFail();
        $this->assertSame('Producto ' . $code, $item->description);
        $this->assertNull($item->model);
    }

    /**
     * La plantilla antigua de productos (public/formats/items.xlsx) sigue
     * sirviendo con la selección por defecto. En ella "Nombre" es la
     * descripción y "Descripcion" el nombre: cada dato debe ir a su campo.
     */
    public function test_plantilla_antigua_de_productos_se_acepta_y_cada_dato_va_a_su_campo(): void
    {
        $code = $this->uniqueCode();
        $file = $this->fillExistingFile(public_path('formats/items.xlsx'), [$this->legacyItemsRow($code)]);

        // Lo que manda la pantalla sin elegir columnas
        $data = $this->runImport(new ProductsImport(ImportColumnMap::make(self::PRODUCTS), $this->warehouse->id), $file);
        $this->assertSame([], $data['errors']);

        $this->assertLegacyItemSaved($code);
    }

    /**
     * Combos, Ecommerce y Producción usan ItemsImport sin mapa con la
     * plantilla antigua.
     */
    public function test_plantilla_antigua_con_importador_clasico_sin_mapa_se_acepta(): void
    {
        $code = $this->uniqueCode();
        $file = $this->fillExistingFile(public_path('formats/items.xlsx'), [$this->legacyItemsRow($code)]);

        $this->runImport(new ItemsImport(null, $this->warehouse->id), $file);

        $this->assertLegacyItemSaved($code);
    }

    public function test_plantilla_antigua_de_actualizar_precios_se_acepta(): void
    {
        $code = $this->uniqueCode();
        $item = $this->createProduct($code, ['sale_unit_price' => 10, 'purchase_unit_price' => 5]);

        $file = $this->fillExistingFile(public_path('formats/items_update_prices.xlsx'), [[$code, 25.5, 12.25]]);
        $data = $this->runImport(new ItemUpdatePriceImport(), $file);

        $this->assertSame(1, $data['registered']);
        $item->refresh();
        $this->assertEquals(25.5, (float) $item->sale_unit_price);
        $this->assertEquals(12.25, (float) $item->purchase_unit_price);
    }

    public function test_plantilla_antigua_de_variaciones_se_acepta(): void
    {
        $code = $this->uniqueCode();
        $parent = $this->createProduct($code, ['sale_unit_price' => 20]);

        $file = $this->fillExistingFile(public_path('formats/item_variations.xlsx'), [[$code, 'Talla: S, M, L']]);
        $data = $this->runImport(new ItemVariationsImport(null, $this->warehouse->id), $file);

        $this->assertSame([], $data['errors']);
        $this->assertSame(3, $parent->variations()->count());
    }

    public function test_formato_de_variaciones_acepta_grupos_separados_por_barra(): void
    {
        $code = $this->uniqueCode();
        $parent = $this->createProduct($code, ['sale_unit_price' => 20]);

        $file = $this->fillExistingFile(public_path('formats/item_variations.xlsx'), [[$code, 'Talla: S, M; Acabado: Mate | Talla: L']]);
        $data = $this->runImport(new ItemVariationsImport(null, $this->warehouse->id), $file);

        $this->assertSame([], $data['errors']);
        $this->assertSame(3, $data['created']);
        $this->assertSame(3, $parent->variations()->count());
    }

    /**
     * Encabezados de la descarga dinámica anterior de listas de precios
     * (/items/import/download/item-price-lists).
     */
    public function test_formato_antiguo_de_lista_de_precios_se_acepta(): void
    {
        $this->setEnableListProduct(true);
        $labels = PriceLabel::active()->ordered()->get()->values();
        if ($labels->isEmpty()) {
            $this->markTestSkipped('El tenant no tiene listas de precios activas');
        }

        $code = $this->uniqueCode();
        $item = $this->createProduct($code);

        $headings = ['Codigo interno', 'Unidad', 'Factor', 'Descripción'];
        $row = [$code, 'BX', 10, 'Caja x10'];
        $expected = [];
        foreach ($labels as $position => $label) {
            $headings[] = $label->label;
            $row[] = $expected[$label->id] = 50 + $position;
        }

        $data = $this->runImport(new ItemListPriceImport(), $this->rawFile($headings, [$row]));
        $this->assertSame(1, $data['registered']);

        $presentation = $item->item_unit_types()->where('description', 'Caja x10')->firstOrFail();
        $this->assertSame('BX', $presentation->unit_type_id);
        $this->assertEquals(10, (float) $presentation->quantity_unit);
        foreach ($expected as $label_id => $price) {
            $saved = ItemUnitTypePrice::where('item_unit_type_id', $presentation->id)->where('price_label_id', $label_id)->value('price');
            $this->assertEquals($price, (float) $saved, "Lista {$label_id}");
        }
    }

    /**
     * Exportar productos con columnas elegidas, editar el Excel y volver a
     * importarlo con las mismas columnas.
     */
    public function test_excel_exportado_se_puede_editar_y_volver_a_importar(): void
    {
        $code = $this->uniqueCode();
        $this->createProduct($code, [
            'model' => 'MOD-EXP',
            'category_name' => 'Categoría exp ' . $code,
            'brand_name' => 'Marca exp ' . $code,
        ]);

        $keys = ['internal_id', 'description', 'model', 'sale_unit_price', 'category_name', 'brand_name'];
        $export = new ItemColumnsExport(Item::where('internal_id', $code), ItemExportColumnCatalog::FORMAT_EXCEL, $keys);

        $path = $this->tempPath();
        file_put_contents($path, Excel::raw($export, ExcelType::XLSX));

        // El usuario cambia la descripción y el precio en el Excel exportado
        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($path);
        $sheet = $spreadsheet->getActiveSheet();
        $this->assertSame($code, (string) $sheet->getCell('A2')->getValue());
        $sheet->setCellValue('B2', 'Descripción editada');
        $sheet->setCellValue('D2', 77.7);
        \PhpOffice\PhpSpreadsheet\IOFactory::createWriter($spreadsheet, 'Xlsx')->save($path);

        $file = new UploadedFile($path, 'exportado.xlsx', null, null, true);
        $data = $this->runImport(
            new ProductsImport(ImportColumnMap::make(self::PRODUCTS, $keys, [ImportColumnCatalog::SCOPE_PRODUCT])),
            $file
        );

        $this->assertSame([], $data['errors']);
        $this->assertSame(1, $data['updated']);

        $item = Item::where('internal_id', $code)->firstOrFail();
        $this->assertSame('Descripción editada', $item->description);
        $this->assertEquals(77.7, (float) $item->sale_unit_price);
        $this->assertSame('MOD-EXP', $item->model);
    }

    // ---------------------------------------------------------------- helpers

    private function swapKeys(array $keys, string $a, string $b): array
    {
        $i = array_search($a, $keys, true);
        $j = array_search($b, $keys, true);
        [$keys[$i], $keys[$j]] = [$keys[$j], $keys[$i]];

        return $keys;
    }

    private function labelsFor(string $format, array $keys): array
    {
        $labels = ImportColumnCatalog::labels($format);

        return array_map(function ($key) use ($labels) {
            return $labels[$key];
        }, $keys);
    }

    private function productRow(string $code): array
    {
        return [
            'internal_id' => $code,
            'description' => 'Producto ' . $code,
            'model' => 'MOD-' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 20,
            'sale_affectation_igv_type_id' => '10',
            'purchase_unit_price' => 8,
            'purchase_affectation_igv_type_id' => '20',
            'name' => 'Nombre ' . $code,
            'barcode' => '775' . random_int(1000000000, 9999999999),
        ];
    }

    private function rowFor(array $keys, array $values): array
    {
        return array_map(function ($key) use ($values) {
            return $values[$key] ?? null;
        }, $keys);
    }

    /**
     * Excel con los encabezados de la plantilla nueva en el orden dado.
     */
    private function productFile(array $keys, array $rows): UploadedFile
    {
        return $this->rawFile(
            $this->labelsFor(self::PRODUCTS, $keys),
            array_map(function ($values) use ($keys) {
                return $this->rowFor($keys, $values);
            }, $rows)
        );
    }

    /**
     * Fila con las 20 columnas de la plantilla antigua (A…T).
     */
    private function legacyItemsRow(string $code): array
    {
        return [
            'Descripción antigua ' . $code, // A "Nombre" = descripción
            $code,                           // B Código Interno
            'MOD-ANT',                       // C Modelo
            '51121703',                      // D Código Sunat
            'NIU',                           // E Unidad
            'PEN',                           // F Moneda
            90,                              // G Precio venta
            '10',                            // H Afectación venta
            'NO',                            // I Tiene IGV
            70,                              // J Precio compra
            '20',                            // K Afectación compra
            12,                              // L Stock
            3,                               // M Stock mínimo
            'Categoría ant ' . $code,        // N Categoría
            'Marca ant ' . $code,            // O Marca
            'Nombre antiguo',                // P "Descripcion" = nombre
            'Segundo antiguo',               // Q Nombre secundario
            null,                            // R Lote
            null,                            // S Vencimiento
            '7751112223334',                 // T Código de barras
        ];
    }

    private function assertLegacyItemSaved(string $code): void
    {
        $item = Item::where('internal_id', $code)->with(['category', 'brand'])->firstOrFail();

        $this->assertSame('Descripción antigua ' . $code, $item->description);
        $this->assertSame('Nombre antiguo', $item->name);
        $this->assertSame('Segundo antiguo', $item->second_name);
        $this->assertSame('MOD-ANT', $item->model);
        $this->assertSame('51121703', (string) $item->item_code);
        $this->assertEquals(90, (float) $item->sale_unit_price);
        $this->assertEquals(70, (float) $item->purchase_unit_price);
        $this->assertSame('10', (string) $item->sale_affectation_igv_type_id);
        $this->assertSame('20', (string) $item->purchase_affectation_igv_type_id);
        $this->assertFalse((bool) $item->has_igv);
        $this->assertEquals(3, (float) $item->stock_min);
        $this->assertSame('Categoría ant ' . $code, optional($item->category)->name);
        $this->assertSame('Marca ant ' . $code, optional($item->brand)->name);
        $this->assertSame('7751112223334', $item->barcode);
        $this->assertEquals(12, $this->stock($item->id));
    }

    private function createProduct(string $code, array $extra = []): Item
    {
        $values = array_merge([
            'internal_id' => $code,
            'description' => 'Producto base ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
        ], $extra);

        $map = ImportColumnMap::make(self::PRODUCTS, array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT]);
        $data = $this->runImport(new ProductsImport($map, $this->warehouse->id), $this->buildFile(self::PRODUCTS, $map, [$values]));
        $this->assertSame([], $data['errors'], 'No se pudo crear el producto base');

        return Item::where('internal_id', $code)->firstOrFail();
    }

    /**
     * Mensaje del rechazo, o null si el archivo se importó.
     */
    private function importError($import, UploadedFile $file): ?string
    {
        try {
            $this->runImport($import, $file);
        } catch (Exception $e) {
            return $e->getMessage();
        }

        return null;
    }
}
