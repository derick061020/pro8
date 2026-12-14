<?php

namespace Tests\Feature\Imports;

use App\Imports\ProductsImport;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemUnitTypePrice;
use App\Models\Tenant\ItemWarehousePrice;
use App\Models\Tenant\PriceLabel;
use DateTime;
use Illuminate\Support\Facades\Storage;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Models\Warehouse;
use Modules\Item\Models\ItemLotsGroup;

/**
 * Importación unificada de productos (/items/import/products): cada columna
 * que el usuario elige debe terminar guardada en el producto, sin importar el
 * orden en que la puso en el Excel.
 */
class ProductsImportTest extends ImportTestCase
{
    private const FORMAT = ImportColumnCatalog::FORMAT_PRODUCTS;

    /** @var resource|null servidor local que sirve la imagen de prueba */
    private $image_server;

    /** @var string|null */
    private $image_dir;

    protected function tearDown(): void
    {
        if ($this->image_server) {
            proc_terminate($this->image_server);
            proc_close($this->image_server);
        }

        if ($this->image_dir) {
            foreach (glob($this->image_dir . '/*') ?: [] as $file) {
                @unlink($file);
            }
            @rmdir($this->image_dir);
        }

        parent::tearDown();
    }

    // ---------------------------------------------------------------- ámbito Productos

    public function columnOrders(): array
    {
        return [
            'orden del catálogo' => ['catalog'],
            'orden invertido' => ['reversed'],
            'orden mezclado' => ['shuffled'],
        ];
    }

    /**
     * @dataProvider columnOrders
     */
    public function test_crear_producto_rellena_todas_las_columnas_elegidas(string $order): void
    {
        $code = $this->uniqueCode();
        $values = $this->fullProductValues($code);

        $keys = $this->orderKeys(array_keys($values), $order);
        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);

        $this->assertSame([], $data['errors'], 'La importación reportó errores');
        $this->assertSame(1, $data['created']);

        $item = $this->findItem($code);
        $this->assertProductMatches($item, $values);

        // Stock inicial en el almacén elegido, con su kardex y su lote
        $this->assertEquals(15, $this->stock($item->id));
        $this->assertEquals(15, $this->kardexBalance($item->id));
        $this->assertTrue((bool) $item->lots_enabled);
        $this->assertSame($values['lot_code'], $item->lot_code);

        $lot = ItemLotsGroup::where('item_id', $item->id)->where('code', $values['lot_code'])->first();
        $this->assertNotNull($lot, 'No se creó el lote');
        $this->assertEquals(15, (float) $lot->quantity);
        $this->assertSame('2027-03-31', substr((string) $lot->date_of_due, 0, 10));

        $this->assertEquals(27.9, $this->warehousePrice($item->id));
    }

    /**
     * El catálogo avisa que para crear bastan las columnas PRODUCT_CREATE_KEYS;
     * con solo esas el producto debe crearse.
     */
    public function test_crear_solo_con_las_columnas_minimas_para_crear(): void
    {
        $code = $this->uniqueCode();
        $values = [
            'internal_id' => $code,
            'description' => 'Producto mínimo ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 12,
            'sale_affectation_igv_type_id' => '10',
        ];
        $this->assertEqualsCanonicalizing(
            ImportColumnCatalog::PRODUCT_CREATE_KEYS,
            array_diff(array_keys($values), ['internal_id'])
        );

        $data = $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);

        $this->assertSame([], $data['errors'], 'No se pudo crear el producto con las columnas mínimas');

        $item = $this->findItem($code);
        $this->assertProductMatches($item, $values);

        // Sin columna de compra se usa la afectación de venta
        $this->assertSame('10', (string) $item->purchase_affectation_igv_type_id);
    }

    /**
     * Fila sin código interno: siempre es un producto nuevo y el código se
     * autogenera con el id (5 dígitos), como el formulario de productos.
     */
    public function test_fila_sin_codigo_interno_crea_producto_con_codigo_autogenerado(): void
    {
        $tag = $this->uniqueCode('SINCOD');
        $code = $this->uniqueCode();
        $row = function (?string $internal_id, string $description) {
            return [
                'internal_id' => $internal_id,
                'description' => $description,
                'unit_type_id' => 'NIU',
                'currency_type_id' => 'PEN',
                'sale_unit_price' => 10,
                'sale_affectation_igv_type_id' => '10',
            ];
        };

        $data = $this->importProducts(
            ['internal_id', 'description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id'],
            [ImportColumnCatalog::SCOPE_PRODUCT],
            [$row(null, "{$tag} A"), $row(null, "{$tag} B"), $row($code, "{$tag} C")]
        );

        $this->assertSame([], $data['errors']);
        $this->assertSame(3, $data['created']);

        foreach (["{$tag} A", "{$tag} B"] as $description) {
            $item = Item::where('description', $description)->firstOrFail();
            $this->assertSame(str_pad((string) $item->id, 5, '0', STR_PAD_LEFT), $item->internal_id);
        }

        $this->assertSame($code, Item::where('description', "{$tag} C")->value('internal_id'));
    }

    /**
     * La exportación incluye productos sin código: volver a subirla (o subir
     * dos veces el mismo archivo) no debe duplicarlos.
     */
    public function test_fila_sin_codigo_con_descripcion_existente_no_duplica(): void
    {
        $code = $this->uniqueCode();
        $existing = $this->createBasicProduct($code);
        $existing->update(['internal_id' => null]);
        $other = $this->createBasicProduct($this->uniqueCode());
        $before = Item::count();

        $keys = ['internal_id', 'description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id'];
        $row = function (?string $internal_id, string $description) {
            return [
                'internal_id' => $internal_id,
                'description' => $description,
                'unit_type_id' => 'NIU',
                'currency_type_id' => 'PEN',
                'sale_unit_price' => 50,
                'sale_affectation_igv_type_id' => '10',
            ];
        };

        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [
            $row(null, 'Producto base ' . $code),
            $row(null, ' Producto base ' . $other->internal_id . ' '),
            $row($other->internal_id, 'Producto base ' . $other->internal_id),
        ]);

        $this->assertCount(2, $data['errors']);
        $this->assertStringContainsString('sin código interno', $data['errors'][0]);
        $this->assertStringContainsString("código interno {$other->internal_id}", $data['errors'][1]);
        $this->assertSame(0, $data['created']);
        $this->assertSame($before, Item::count(), 'Se duplicaron productos');
        $this->assertEquals(50, (float) $other->fresh()->sale_unit_price, 'La fila con código igual debe actualizar');
    }

    public function test_producto_sin_codigo_con_variaciones_usa_el_codigo_generado(): void
    {
        $description = $this->uniqueCode('SINCOD');
        $keys = ['internal_id', 'description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id', 'variations'];

        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT, ImportColumnCatalog::SCOPE_VARIATIONS], [[
            'internal_id' => null,
            'description' => $description,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 20,
            'sale_affectation_igv_type_id' => '10',
            'variations' => 'Talla: S, M',
        ]]);

        $this->assertSame([], $data['errors']);
        $this->assertSame(2, $data['variations_created']);

        $parent = Item::where('description', $description)->firstOrFail();
        $this->assertSame(str_pad((string) $parent->id, 5, '0', STR_PAD_LEFT), $parent->internal_id);

        $variations = $parent->variations()->get();
        $this->assertCount(2, $variations);
        foreach ($variations as $variation) {
            $this->assertStringStartsWith($parent->internal_id, (string) $variation->internal_id);
        }
    }

    /**
     * Códigos y descripciones guardados con espacios o saltos de línea (pegados
     * desde Excel) se siguen reconociendo aunque la búsqueda ya use el índice.
     */
    public function test_codigo_y_descripcion_guardados_con_espacios_se_reconocen(): void
    {
        $code = $this->uniqueCode();
        $item = $this->createBasicProduct($code);
        $description = 'Producto sucio ' . $code;
        Item::whereKey($item->id)->update([
            'internal_id' => "  {$code}\r\n",
            'description' => "  {$description}",
        ]);

        $other = $this->createBasicProduct($this->uniqueCode());
        $other_description = 'Otro sucio ' . $other->internal_id;
        Item::whereKey($other->id)->update(['description' => "\t{$other_description} "]);
        $before = Item::count();

        $keys = ['internal_id', 'description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id'];
        $base = ['unit_type_id' => 'NIU', 'currency_type_id' => 'PEN', 'sale_affectation_igv_type_id' => '10'];

        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [
            // El código limpio encuentra al producto guardado con espacios: se actualiza
            $base + ['internal_id' => strtolower($code), 'description' => $description, 'sale_unit_price' => 77],
            // Sin código y con la descripción de un producto guardado con espacios: no se duplica
            $base + ['internal_id' => null, 'description' => $other_description, 'sale_unit_price' => 5],
        ]);

        $this->assertSame(0, $data['created']);
        $this->assertSame(1, $data['updated']);
        $this->assertCount(1, $data['errors']);
        $this->assertStringContainsString('ya existe un producto con la descripción', $data['errors'][0]);
        $this->assertEquals(77, (float) $item->fresh()->sale_unit_price);
        $this->assertSame($before, Item::count());
    }

    public function test_codigo_autogenerado_no_choca_con_un_codigo_manual(): void
    {
        $first = $this->createBasicProduct($this->uniqueCode());
        $second = $this->createBasicProduct($this->uniqueCode());

        // Alguien ya usa a mano el código que le tocaría al segundo producto
        $taken = str_pad((string) $second->id, 5, '0', STR_PAD_LEFT);
        $first->update(['internal_id' => $taken]);
        $second->update(['internal_id' => null]);

        $generator = new class {
            use \App\Imports\Concerns\ResolvesItemByInternalId;

            public function assign(Item $item): void
            {
                $this->assignGeneratedInternalId($item);
            }
        };
        $generator->assign($second);

        $this->assertSame($taken . '-1', $second->fresh()->internal_id);
        $this->assertSame($taken, $first->fresh()->internal_id);
    }

    public function test_fila_sin_codigo_interno_sin_ambito_productos_es_error(): void
    {
        $label = PriceLabel::active()->ordered()->first();
        if (!$label) {
            $this->markTestSkipped('El tenant no tiene listas de precios activas');
        }
        $this->setEnableListProduct(false);
        $key = ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id;

        // Única fila con error: el archivo completo se rechaza con ese mensaje
        $this->expectExceptionMessage('Sin código interno no se puede identificar el producto');

        $this->importProducts(
            ['internal_id', $key],
            [ImportColumnCatalog::SCOPE_PRICE_LISTS],
            [['internal_id' => null, $key => 12]]
        );
    }

    public function test_celda_vacia_de_afectacion_de_compra_usa_la_de_venta(): void
    {
        $code = $this->uniqueCode();
        $values = [
            'internal_id' => $code,
            'description' => 'Producto exonerado ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 12,
            'sale_affectation_igv_type_id' => '20',
            'purchase_affectation_igv_type_id' => null,
        ];

        $data = $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
        $this->assertSame([], $data['errors']);

        $this->assertSame('20', (string) $this->findItem($code)->purchase_affectation_igv_type_id);
    }

    public function test_fecha_de_vencimiento_invalida_se_reporta_y_no_se_guarda(): void
    {
        $code = $this->uniqueCode();

        $data = $this->importProducts(
            ['internal_id', 'description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id', 'stock', 'lot_code', 'date_of_due'],
            [ImportColumnCatalog::SCOPE_PRODUCT],
            [
                [
                    'internal_id' => $code,
                    'description' => 'Lote con fecha imposible',
                    'unit_type_id' => 'NIU',
                    'currency_type_id' => 'PEN',
                    'sale_unit_price' => 10,
                    'sale_affectation_igv_type_id' => '10',
                    'stock' => 5,
                    'lot_code' => 'L-' . $code,
                    'date_of_due' => '31/02/2027',
                ],
                [
                    // Otra fila válida para que el archivo no falle completo
                    'internal_id' => $code . '-OK',
                    'description' => 'Fila válida',
                    'unit_type_id' => 'NIU',
                    'currency_type_id' => 'PEN',
                    'sale_unit_price' => 10,
                    'sale_affectation_igv_type_id' => '10',
                ],
            ]
        );

        $this->assertCount(1, $data['errors']);
        $this->assertStringContainsString('Fila 2', $data['errors'][0]);
        $this->assertStringContainsString('fecha de vencimiento', $data['errors'][0]);
        $this->assertNull(Item::where('internal_id', $code)->first(), 'Se creó el producto con una fecha inválida');
        $this->assertNotNull(Item::where('internal_id', $code . '-OK')->first());
    }

    public function internalIdPositions(): array
    {
        return [
            'código interno al final' => ['last'],
            'código interno al principio' => ['first'],
            'código interno en medio' => ['middle'],
        ];
    }

    /**
     * Como al arrastrar en el selector: mover el código interno a cualquier
     * posición debe seguir creando y actualizando el mismo producto.
     *
     * @dataProvider internalIdPositions
     */
    public function test_mover_el_codigo_interno_de_posicion_crea_y_actualiza(string $position): void
    {
        $code = $this->uniqueCode();
        $values = $this->fullProductValues($code);

        $keys = array_values(array_diff(array_keys($values), ['internal_id']));
        if ($position === 'last') {
            $keys[] = 'internal_id';
        } elseif ($position === 'first') {
            array_unshift($keys, 'internal_id');
        } else {
            array_splice($keys, intdiv(count($keys), 2), 0, ['internal_id']);
        }

        // Crear
        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
        $this->assertSame([], $data['errors']);
        $this->assertSame(1, $data['created']);
        $this->assertProductMatches($this->findItem($code), $values);

        // Actualizar con el mismo orden: no debe crear otro producto
        $values['description'] = 'Actualizado con código al ' . $position;
        $values['sale_unit_price'] = 31.4;
        $values['stock'] = 9;
        unset($values['lot_code'], $values['date_of_due']);
        $values['lot_code'] = 'L-' . $code;

        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
        $this->assertSame([], $data['errors']);
        $this->assertSame(0, $data['created']);
        $this->assertSame(1, $data['updated']);

        $item = $this->findItem($code);
        $this->assertSame(1, Item::where('internal_id', $code)->count());
        $this->assertSame($values['description'], $item->description);
        $this->assertEquals(31.4, (float) $item->sale_unit_price);
        $this->assertEquals(9, $this->stock($item->id));
    }

    /**
     * Caso concreto: en la pantalla el precio se pasa a la primera columna y
     * la descripción a la última; se descarga la plantilla y se llena.
     */
    public function test_precio_primero_y_descripcion_al_final(): void
    {
        $code = $this->uniqueCode();
        $keys = ['sale_unit_price', 'internal_id', 'unit_type_id', 'currency_type_id', 'sale_affectation_igv_type_id', 'model', 'description'];
        $values = [
            'sale_unit_price' => 45.9,
            'internal_id' => $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_affectation_igv_type_id' => '10',
            'model' => 'MOD-ORDEN',
            'description' => 'Descripción en la última columna',
        ];

        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
        $this->assertSame([], $data['errors']);

        $item = $this->findItem($code);
        $this->assertEquals(45.9, (float) $item->sale_unit_price, 'El precio (columna A) no llegó al precio');
        $this->assertSame('Descripción en la última columna', $item->description, 'La descripción (columna G) no llegó a la descripción');
        $this->assertSame('MOD-ORDEN', $item->model);

        // Actualizar con el mismo orden cambia esos mismos campos
        $values['sale_unit_price'] = 50;
        $values['description'] = 'Descripción actualizada al final';
        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
        $this->assertSame([], $data['errors']);

        $item = $this->findItem($code);
        $this->assertEquals(50, (float) $item->sale_unit_price);
        $this->assertSame('Descripción actualizada al final', $item->description);
    }

    public function test_imagen_por_url_se_descarga_y_queda_asociada(): void
    {
        $code = $this->uniqueCode();
        $url = $this->serveTestImage();

        $data = $this->importProducts(
            ['internal_id', 'description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id', 'purchase_affectation_igv_type_id', 'image_url'],
            [ImportColumnCatalog::SCOPE_PRODUCT],
            [[
                'internal_id' => $code,
                'description' => 'Producto con imagen',
                'unit_type_id' => 'NIU',
                'currency_type_id' => 'PEN',
                'sale_unit_price' => 10,
                'sale_affectation_igv_type_id' => '10',
                'purchase_affectation_igv_type_id' => '10',
                'image_url' => $url,
            ]]
        );

        $this->assertSame([], $data['errors']);

        $item = $this->findItem($code);
        $directory = 'public/uploads/items/';

        try {
            $this->assertNotSame('imagen-no-disponible.jpg', $item->image, 'No se asoció la imagen');
            foreach (['image', 'image_medium', 'image_small'] as $field) {
                $this->assertTrue(Storage::exists($directory . $item->{$field}), "No se guardó el archivo de {$field}");
            }
        } finally {
            foreach (['image', 'image_medium', 'image_small'] as $field) {
                if ($item->{$field} && $item->{$field} !== 'imagen-no-disponible.jpg') {
                    Storage::delete($directory . $item->{$field});
                }
            }
        }
    }

    public function test_actualizar_producto_existente_cambia_todas_las_columnas_elegidas(): void
    {
        $code = $this->uniqueCode();
        $this->createBasicProduct($code, ['stock' => 5]);

        $values = [
            'internal_id' => $code,
            'description' => 'Descripción actualizada',
            'model' => 'MOD-NUEVO',
            'item_code' => '10101501',
            'unit_type_id' => 'KGM',
            'currency_type_id' => 'USD',
            'sale_unit_price' => 40.5,
            'sale_affectation_igv_type_id' => '10',
            'has_igv' => 'SI',
            'purchase_unit_price' => 22.25,
            'purchase_affectation_igv_type_id' => '30',
            'stock' => 20,
            'stock_min' => 4,
            'category_name' => 'Categoría nueva ' . $code,
            'brand_name' => 'Marca nueva ' . $code,
            'name' => 'Nombre nuevo',
            'second_name' => 'Segundo nombre nuevo',
            'barcode' => '7759999000111',
            'warehouse_price' => 41.5,
        ];

        $data = $this->importProducts(
            $this->orderKeys(array_keys($values), 'shuffled'),
            [ImportColumnCatalog::SCOPE_PRODUCT],
            [$values]
        );

        $this->assertSame([], $data['errors']);
        $this->assertSame(0, $data['created']);
        $this->assertSame(1, $data['updated']);
        $this->assertSame(1, $data['stock_adjusted']);

        $item = $this->findItem($code);
        $this->assertProductMatches($item, $values);

        // El stock se ajusta al valor del Excel con un movimiento por la diferencia
        $this->assertEquals(20, $this->stock($item->id));
        $this->assertEquals(20, $this->kardexBalance($item->id));
        $this->assertEquals(41.5, $this->warehousePrice($item->id));
    }

    public function test_actualizar_stock_de_un_lote_existente(): void
    {
        $code = $this->uniqueCode();
        $lot_code = 'L-' . $code;

        $this->createBasicProduct($code, [
            'stock' => 8,
            'lot_code' => $lot_code,
            'date_of_due' => new DateTime('2027-01-15'),
        ]);

        $data = $this->importProducts(
            ['lot_code', 'stock', 'internal_id'],
            [ImportColumnCatalog::SCOPE_PRODUCT],
            [['internal_id' => $code, 'lot_code' => $lot_code, 'stock' => 3]]
        );

        $this->assertSame([], $data['errors']);

        $item = $this->findItem($code);
        $lot = ItemLotsGroup::where('item_id', $item->id)->where('code', $lot_code)->first();

        $this->assertEquals(3, (float) $lot->quantity);
        $this->assertEquals(3, $this->stock($item->id));
        $this->assertEquals(3, $this->kardexBalance($item->id));
    }

    /**
     * Un producto vendido sin stock queda en negativo. Al exportarlo y
     * reimportarlo sin cambios, ese mismo valor no es un error.
     */
    public function test_stock_negativo_igual_al_actual_no_es_error(): void
    {
        $code = $this->uniqueCode();
        $item = $this->createBasicProduct($code, ['stock' => 2]);
        \Modules\Inventory\Models\ItemWarehouse::where('item_id', $item->id)
            ->where('warehouse_id', $this->warehouse->id)
            ->update(['stock' => -5]);

        $data = $this->importProducts(['internal_id', 'stock'], [ImportColumnCatalog::SCOPE_PRODUCT], [['internal_id' => $code, 'stock' => -5]]);

        $this->assertSame([], $data['errors']);
        $this->assertSame(0, $data['stock_adjusted']);
        $this->assertEquals(-5, $this->stock($item->id));
    }

    public function test_stock_negativo_distinto_al_actual_se_rechaza(): void
    {
        $code = $this->uniqueCode();
        $item = $this->createBasicProduct($code, ['stock' => 2]);
        $other = $this->createBasicProduct($this->uniqueCode(), ['stock' => 2]);

        // La segunda fila es válida para que el archivo no falle completo
        $data = $this->importProducts(
            ['internal_id', 'stock'],
            [ImportColumnCatalog::SCOPE_PRODUCT],
            [['internal_id' => $code, 'stock' => -3], ['internal_id' => $other->internal_id, 'stock' => 1]]
        );

        $this->assertCount(1, array_filter($data['errors'], function ($error) {
            return strpos($error, 'Fila 2: El stock no puede ser negativo') === 0;
        }));
        $this->assertEquals(2, $this->stock($item->id), 'Se cambió el stock pese al error');
    }

    public function test_no_se_crea_un_producto_con_stock_negativo(): void
    {
        $code = $this->uniqueCode();
        $values = [
            'internal_id' => $code,
            'description' => 'Stock negativo',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
            'stock' => -4,
        ];
        $other = array_merge($values, ['internal_id' => $code . '-OK', 'stock' => 1]);

        $data = $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values, $other]);

        $this->assertCount(1, $data['errors']);
        $this->assertStringContainsString('no puede ser negativo', $data['errors'][0]);
        $this->assertNull(Item::where('internal_id', $code)->first());
    }

    public function test_producto_con_lotes_sin_codigo_de_lote_y_mismo_stock_no_es_error(): void
    {
        $code = $this->uniqueCode();
        $item = $this->createBasicProduct($code, ['stock' => 8, 'lot_code' => 'L-' . $code, 'date_of_due' => new DateTime('2027-01-15')]);

        $same = $this->importProducts(['internal_id', 'stock'], [ImportColumnCatalog::SCOPE_PRODUCT], [['internal_id' => $code, 'stock' => 8]]);
        $this->assertSame([], $same['errors']);
        $this->assertEquals(8, $this->stock($item->id));

        $other = $this->createBasicProduct($this->uniqueCode());
        $changed = $this->importProducts(
            ['internal_id', 'stock'],
            [ImportColumnCatalog::SCOPE_PRODUCT],
            [['internal_id' => $code, 'stock' => 9], ['internal_id' => $other->internal_id, 'stock' => 1]]
        );
        $this->assertCount(1, $changed['errors']);
        $this->assertStringContainsString('maneja lotes', $changed['errors'][0]);
        $this->assertEquals(8, $this->stock($item->id));
    }

    public function test_celdas_vacias_no_borran_datos_al_actualizar(): void
    {
        $code = $this->uniqueCode();
        $values = $this->fullProductValues($code);
        $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);

        $before = $this->findItem($code)->getAttributes();

        // Todas las columnas en el archivo, pero solo la descripción trae valor
        $blank = array_fill_keys(array_keys($values), null);
        $blank['internal_id'] = $code;
        $blank['description'] = 'Solo cambia la descripción';

        $data = $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$blank]);
        $this->assertSame([], $data['errors']);

        $after = $this->findItem($code)->getAttributes();
        $this->assertSame('Solo cambia la descripción', $after['description']);

        // text_filter es el texto de búsqueda derivado de la descripción
        unset($before['description'], $before['updated_at'], $before['text_filter'], $after['description'], $after['updated_at'], $after['text_filter']);
        $this->assertEquals($before, $after, 'Una celda vacía modificó datos del producto');
        $this->assertEquals(15, $this->stock($after['id']));
    }

    public function test_solo_se_modifican_las_columnas_elegidas(): void
    {
        $code = $this->uniqueCode();
        $values = $this->fullProductValues($code);
        $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);

        $before = $this->findItem($code)->getAttributes();

        $data = $this->importProducts(
            ['model', 'internal_id'],
            [ImportColumnCatalog::SCOPE_PRODUCT],
            [['internal_id' => $code, 'model' => 'SOLO-MODELO']]
        );
        $this->assertSame([], $data['errors']);

        $after = $this->findItem($code)->getAttributes();
        $this->assertSame('SOLO-MODELO', $after['model']);

        // text_filter es el texto de búsqueda derivado del modelo
        unset($before['model'], $before['updated_at'], $before['text_filter'], $after['model'], $after['updated_at'], $after['text_filter']);
        $this->assertEquals($before, $after, 'Se modificaron columnas que no se eligieron');
    }

    public function test_fecha_de_vencimiento_escrita_como_texto_dd_mm_yyyy(): void
    {
        $code = $this->uniqueCode();
        $lot_code = 'L-' . $code;

        $data = $this->importProducts(
            ['internal_id', 'description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id', 'purchase_affectation_igv_type_id', 'stock', 'lot_code', 'date_of_due'],
            [ImportColumnCatalog::SCOPE_PRODUCT],
            [[
                'internal_id' => $code,
                'description' => 'Lote con fecha en texto',
                'unit_type_id' => 'NIU',
                'currency_type_id' => 'PEN',
                'sale_unit_price' => 10,
                'sale_affectation_igv_type_id' => '10',
                'purchase_affectation_igv_type_id' => '10',
                'stock' => 5,
                'lot_code' => $lot_code,
                // Celda de texto, como queda al escribir la fecha en una celda sin formato
                'date_of_due' => '05/03/2027',
            ]]
        );

        $this->assertSame([], $data['errors'], 'La fecha en texto dd/mm/yyyy no se aceptó');

        $item = $this->findItem($code);
        $lot = ItemLotsGroup::where('item_id', $item->id)->where('code', $lot_code)->first();

        $this->assertSame('2027-03-05', substr((string) $item->date_of_due, 0, 10), 'Fecha de vencimiento del producto');
        $this->assertSame('2027-03-05', substr((string) $lot->date_of_due, 0, 10), 'Fecha de vencimiento del lote');
    }

    // ---------------------------------------------------------------- ámbito Listas de precios

    public function test_listas_de_precios_con_presentaciones_rellenan_presentacion_y_cada_lista(): void
    {
        $this->setEnableListProduct(true);
        $labels = $this->activeLabels();

        $code = $this->uniqueCode();
        $this->createBasicProduct($code);

        $values = [
            'internal_id' => $code,
            'presentation_unit_type_id' => 'BX',
            'presentation_factor' => 12,
            'presentation_description' => 'Caja x12 ' . $code,
        ];
        $expected = [];
        foreach ($labels as $position => $label) {
            $expected[$label->id] = 100 - $position * 5.5;
            $values[ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id] = $expected[$label->id];
        }

        $data = $this->importProducts(
            $this->orderKeys(array_keys($values), 'reversed'),
            [ImportColumnCatalog::SCOPE_PRICE_LISTS],
            [$values],
            false
        );

        $this->assertSame([], $data['errors']);
        $this->assertSame(1, $data['price_lists']);

        $presentation = $this->findItem($code)->item_unit_types()
            ->where('description', $values['presentation_description'])
            ->first();

        $this->assertNotNull($presentation, 'No se creó la presentación');
        $this->assertSame('BX', $presentation->unit_type_id);
        $this->assertEquals(12, (float) $presentation->quantity_unit);

        $this->assertLabelPrices($presentation->id, $expected);
        $this->assertLegacyPrices($presentation->fresh(), $expected);
    }

    public function test_listas_de_precios_sin_presentaciones_rellenan_las_listas_elegidas(): void
    {
        $this->setEnableListProduct(false);
        $labels = $this->activeLabels();
        $chosen = $labels->last();

        $code = $this->uniqueCode();
        $this->createBasicProduct($code, ['sale_unit_price' => 18]);

        $key = ImportColumnCatalog::PRICE_LABEL_PREFIX . $chosen->id;
        $data = $this->importProducts(
            [$key, 'internal_id'],
            [ImportColumnCatalog::SCOPE_PRICE_LISTS],
            [['internal_id' => $code, $key => 33.3]],
            false
        );

        $this->assertSame([], $data['errors']);

        $presentation = $this->findItem($code)->item_unit_types()->first();
        $this->assertNotNull($presentation, 'No se creó la presentación por defecto');
        $this->assertEquals(1, (float) $presentation->quantity_unit);

        // La lista elegida toma el valor del Excel; las demás, el precio de venta
        $expected = [];
        foreach ($labels as $label) {
            $expected[$label->id] = $label->id === $chosen->id ? 33.3 : 18.0;
        }
        $this->assertLabelPrices($presentation->id, $expected);
    }

    // ---------------------------------------------------------------- ámbito Variaciones

    public function test_variaciones_se_crean_con_precio_y_stock_y_luego_se_actualizan(): void
    {
        $code = $this->uniqueCode();
        $parent = $this->createBasicProduct($code, ['sale_unit_price' => 20]);

        $keys = ['variation_stock', 'internal_id', 'variation_sale_unit_price', 'variations'];
        $row = [
            'internal_id' => $code,
            'variations' => 'Talla: S, M; Color: Rojo#FF0000',
            'variation_sale_unit_price' => 30,
            'variation_stock' => 4,
        ];

        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_VARIATIONS], [$row]);
        $this->assertSame([], $data['errors']);
        $this->assertSame(2, $data['variations_created']);

        $variations = $parent->variations()->get();
        $this->assertCount(2, $variations);
        foreach ($variations as $variation) {
            $this->assertEquals(30, (float) $variation->sale_unit_price, "Precio de {$variation->internal_id}");
            $this->assertEquals(4, $this->stock($variation->id), "Stock de {$variation->internal_id}");
            $this->assertCount(2, $variation->variationValues, "Valores de {$variation->internal_id}");
        }

        // Segunda importación: mismas combinaciones, nuevo precio y stock
        $row['variation_sale_unit_price'] = 35;
        $row['variation_stock'] = 6;

        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_VARIATIONS], [$row]);
        $this->assertSame([], $data['errors']);
        $this->assertSame(0, $data['variations_created']);
        $this->assertSame(2, $data['variations_updated']);

        $variations = $parent->variations()->get();
        $this->assertCount(2, $variations, 'Se duplicaron variaciones');
        foreach ($variations as $variation) {
            $this->assertEquals(35, (float) $variation->sale_unit_price);
            $this->assertEquals(6, $this->stock($variation->id));
            $this->assertEquals(6, $this->kardexBalance($variation->id));
        }
    }

    public function test_variaciones_con_grupos_separados_por_barra_crean_solo_lo_indicado(): void
    {
        $code = $this->uniqueCode();
        $parent = $this->createBasicProduct($code, ['sale_unit_price' => 20]);

        $data = $this->importProducts(
            ['internal_id', 'variations'],
            [ImportColumnCatalog::SCOPE_VARIATIONS],
            [['internal_id' => $code, 'variations' => 'Acabado: Mate; Talla: S, M | Talla: L | | Acabado: Mate; Talla: S']]
        );

        $this->assertSame([], $data['errors']);
        // Mate-S, Mate-M y L (Mate-S repetida en el último grupo no se duplica; el grupo vacío se ignora)
        $this->assertSame(3, $data['variations_created']);

        $combos = $parent->variations()->with('variationValues.value')->get()->map(function ($variation) {
            return $variation->variationValues->pluck('value.value')->sort()->implode('-');
        })->sort()->values()->all();
        $this->assertSame(['L', 'M-Mate', 'Mate-S'], $combos);
    }

    // ---------------------------------------------------------------- todos los ámbitos

    public function test_los_tres_ambitos_en_un_mismo_archivo_rellenan_todo(): void
    {
        $this->setEnableListProduct(true);
        $labels = $this->activeLabels();

        $code = $this->uniqueCode();
        $values = $this->fullProductValues($code);
        unset($values['lot_code'], $values['date_of_due']);

        $values['presentation_unit_type_id'] = 'BX';
        $values['presentation_factor'] = 6;
        $values['presentation_description'] = 'Caja x6 ' . $code;

        $expected = [];
        foreach ($labels as $position => $label) {
            $expected[$label->id] = 60 + $position;
            $values[ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id] = $expected[$label->id];
        }

        $values['variations'] = 'Acabado: Mate, Brillante';
        $values['variation_sale_unit_price'] = 26;
        $values['variation_stock'] = 2;

        $data = $this->importProducts(
            $this->orderKeys(array_keys($values), 'shuffled'),
            [ImportColumnCatalog::SCOPE_PRODUCT, ImportColumnCatalog::SCOPE_PRICE_LISTS, ImportColumnCatalog::SCOPE_VARIATIONS],
            [$values]
        );

        $this->assertSame([], $data['errors']);
        $this->assertSame(1, $data['created']);
        $this->assertSame(1, $data['price_lists']);
        $this->assertSame(2, $data['variations_created']);

        $item = $this->findItem($code);
        $this->assertProductMatches($item, $values);
        $this->assertEquals(15, $this->stock($item->id));
        $this->assertEquals(27.9, $this->warehousePrice($item->id));

        $presentation = $item->item_unit_types()->where('description', $values['presentation_description'])->first();
        $this->assertNotNull($presentation);
        $this->assertSame('BX', $presentation->unit_type_id);
        $this->assertEquals(6, (float) $presentation->quantity_unit);
        $this->assertLabelPrices($presentation->id, $expected);

        $variations = $item->variations()->get();
        $this->assertCount(2, $variations);
        foreach ($variations as $variation) {
            $this->assertEquals(26, (float) $variation->sale_unit_price);
            $this->assertEquals(2, $this->stock($variation->id));
        }
    }

    // ---------------------------------------------------------------- casos de error (auditoría)

    /**
     * Si una fila crea el producto y luego falla otro ámbito, la fila se
     * revierte y el resumen no debe contarla como creada.
     */
    public function test_fila_revertida_no_suma_en_el_resumen(): void
    {
        $ok = $this->uniqueCode();
        $bad = $this->uniqueCode();
        $base = [
            'description' => 'Producto resumen',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
        ];

        $data = $this->importProducts(
            array_merge(['internal_id'], array_keys($base), ['variations']),
            [ImportColumnCatalog::SCOPE_PRODUCT, ImportColumnCatalog::SCOPE_VARIATIONS],
            [
                array_merge(['internal_id' => $ok], $base),
                array_merge(['internal_id' => $bad], $base, ['variations' => 'sin formato de variaciones']),
            ]
        );

        $this->assertCount(1, $data['errors']);
        $this->assertSame(1, $data['created'], 'El resumen contó la fila revertida como creada');
        $this->assertStringContainsString('Creados: 1', $data['message']);
        $this->assertFalse(Item::where('internal_id', $bad)->exists());
    }

    public function yesNoValues(): array
    {
        return [
            'SI' => ['SI', true],
            'Sí con tilde' => ['Sí', true],
            'si minúscula' => ['si', true],
            'S' => ['S', true],
            '1' => [1, true],
            'VERDADERO' => ['VERDADERO', true],
            'NO' => ['NO', false],
            'no minúscula' => ['no', false],
            '0' => [0, false],
            'FALSO' => ['FALSO', false],
        ];
    }

    /**
     * @dataProvider yesNoValues
     */
    public function test_precio_incluye_igv_acepta_las_formas_habituales($value, bool $expected): void
    {
        $code = $this->uniqueCode();
        $this->createBasicProduct($code, ['has_igv' => $value]);

        $this->assertSame($expected, (bool) $this->findItem($code)->has_igv);
    }

    public function test_precio_incluye_igv_desconocido_es_error(): void
    {
        $code = $this->uniqueCode();
        $values = [
            'internal_id' => $code,
            'description' => 'Producto IGV',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
            'has_igv' => 'tal vez',
        ];

        try {
            $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
            $this->fail('Se aceptó "tal vez" como valor de Precio incluye IGV');
        } catch (\Exception $e) {
            $this->assertStringContainsString('debe ser SI o NO', $e->getMessage());
            $this->assertStringContainsString('tal vez', $e->getMessage());
        }

        $this->assertFalse(Item::where('internal_id', $code)->exists());
    }

    public function invalidDueDates(): array
    {
        return [
            'año suelto como número' => [2027],
            'año suelto como texto' => ['2027'],
            'mes 13' => ['05/13/2027'],
        ];
    }

    /**
     * Una fecha que no se entiende se reporta; antes un año suelto se
     * guardaba como 1905 o se tomaba como celda vacía.
     *
     * @dataProvider invalidDueDates
     */
    public function test_fecha_de_vencimiento_invalida_se_reporta($value): void
    {
        $code = $this->uniqueCode();
        $values = [
            'internal_id' => $code,
            'description' => 'Producto fecha',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
            'stock' => 5,
            'date_of_due' => $value,
        ];

        try {
            $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
            $this->fail('Se aceptó una fecha de vencimiento inválida');
        } catch (\Exception $e) {
            $this->assertStringContainsString('no es válida', $e->getMessage());
        }

        $this->assertFalse(Item::where('internal_id', $code)->exists());
    }

    /**
     * Los lotes no tienen almacén: si el producto tiene stock en otro almacén
     * no se puede saber cuánto del lote está en este, así que no se ajusta.
     */
    public function test_lote_no_se_ajusta_si_el_producto_tiene_stock_en_otro_almacen(): void
    {
        $code = $this->uniqueCode();
        $lot = 'L-' . $code;
        $item = $this->createBasicProduct($code, ['stock' => 10, 'lot_code' => $lot, 'date_of_due' => new DateTime('2027-06-30')]);

        $other = Warehouse::where('id', '!=', $this->warehouse->id)->first()
            ?: Warehouse::create(['establishment_id' => $this->warehouse->establishment_id, 'description' => 'Almacén prueba ' . $code]);
        ItemWarehouse::updateOrCreate(['item_id' => $item->id, 'warehouse_id' => $other->id], ['stock' => 3]);

        $keys = ['internal_id', 'stock', 'lot_code'];

        // Sin cambio no hay nada que descuadrar
        $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [['internal_id' => $code, 'stock' => 10, 'lot_code' => $lot]]);
        $this->assertSame([], $data['errors']);

        try {
            $this->importProducts($keys, [ImportColumnCatalog::SCOPE_PRODUCT], [['internal_id' => $code, 'stock' => 7, 'lot_code' => $lot]]);
            $this->fail('Se ajustó un lote de un producto con stock en otro almacén');
        } catch (\Exception $e) {
            $this->assertStringContainsString('otros almacenes', $e->getMessage());
        }

        $this->assertEquals(10, (float) ItemLotsGroup::where('item_id', $item->id)->where('code', $lot)->value('quantity'));
        $this->assertEquals(10, $this->stock($item->id));
    }

    public function test_imagen_de_un_servidor_inexistente_es_error_claro(): void
    {
        $message = $this->importWithImage($this->uniqueCode(), 'http://host-que-no-existe.invalid/foto.jpg');

        $this->assertStringContainsString('No se pudo descargar la imagen', $message);
        $this->assertStringNotContainsString('get_headers', $message);
    }

    public function test_imagen_de_red_interna_no_se_descarga(): void
    {
        $url = $this->serveTestImage();
        config(['excel.imports.image_url_allow_private' => false]);

        $message = $this->importWithImage($this->uniqueCode(), $url);

        $this->assertStringContainsString('red interna', $message);
    }

    public function test_url_que_no_es_imagen_es_error(): void
    {
        $url = $this->serveTestImage();
        file_put_contents($this->image_dir . '/archivo.txt', 'esto no es una imagen');

        $message = $this->importWithImage($this->uniqueCode(), str_replace('producto.png', 'archivo.txt', $url));

        $this->assertStringContainsString('no devuelve una imagen', $message);
    }

    public function test_imagen_inexistente_en_el_servidor_es_error(): void
    {
        $url = $this->serveTestImage();

        $message = $this->importWithImage($this->uniqueCode(), str_replace('producto.png', 'no-existe.png', $url));

        $this->assertStringContainsString('código 404', $message);
    }

    /**
     * La imagen se descarga y luego la fila falla: los archivos no deben
     * quedar huérfanos en el disco.
     */
    public function test_imagen_de_una_fila_revertida_se_borra(): void
    {
        $url = $this->serveTestImage();
        $code = $this->uniqueCode();
        $description = 'Imagen revertida ' . $code;
        $values = [
            'internal_id' => $code,
            'description' => $description,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
            'image_url' => $url,
            'variations' => 'sin formato de variaciones',
        ];
        $pattern = Storage::path('public/uploads/items/') . \Illuminate\Support\Str::slug($description) . '-*';

        try {
            $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT, ImportColumnCatalog::SCOPE_VARIATIONS], [$values]);
            $this->fail('La fila con variaciones inválidas no falló');
        } catch (\Exception $e) {
            $this->assertStringContainsString('Formato inválido', $e->getMessage());
        }

        $orphans = glob($pattern) ?: [];
        array_map('unlink', $orphans);
        $this->assertSame([], $orphans, 'Quedaron imágenes de una fila revertida');
    }

    /**
     * Alta, subida y bajada de stock, lotes y variaciones dejan el stock igual al
     * saldo del ledger (kardex con affects_stock) en cada paso.
     */
    public function test_stock_importado_cuadra_con_el_ledger_de_stock(): void
    {
        $code = $this->uniqueCode();
        $item = $this->createBasicProduct($code, ['stock' => 8]);
        $this->assertEquals(8, $this->stock($item->id));
        $this->assertLedgerMatchesStock($item->id);

        foreach ([12, 5, 0] as $target) {
            $data = $this->importProducts(['internal_id', 'stock'], [ImportColumnCatalog::SCOPE_PRODUCT], [['internal_id' => $code, 'stock' => $target]]);
            $this->assertSame([], $data['errors']);
            $this->assertEquals($target, $this->stock($item->id));
            $this->assertLedgerMatchesStock($item->id);
        }

        // Mismo valor: no deja movimiento
        $rows = $item->inventory_kardex()->count();
        $this->importProducts(['internal_id', 'stock'], [ImportColumnCatalog::SCOPE_PRODUCT], [['internal_id' => $code, 'stock' => 0]]);
        $this->assertSame($rows, $item->inventory_kardex()->count());

        $lot_code = 'L-' . $code;
        $lot_item_code = $this->uniqueCode();
        $lot_item = $this->createBasicProduct($lot_item_code, ['stock' => 6, 'lot_code' => $lot_code, 'date_of_due' => new DateTime('2027-01-15')]);
        $this->importProducts(['internal_id', 'lot_code', 'stock'], [ImportColumnCatalog::SCOPE_PRODUCT], [['internal_id' => $lot_item_code, 'lot_code' => $lot_code, 'stock' => 2]]);
        $this->assertEquals(2, $this->stock($lot_item->id));
        $this->assertLedgerMatchesStock($lot_item->id);

        $keys = ['internal_id', 'variations', 'variation_stock'];
        foreach ([4, 1] as $variation_stock) {
            $data = $this->importProducts($keys, [ImportColumnCatalog::SCOPE_VARIATIONS], [['internal_id' => $code, 'variations' => 'Talla: S, M', 'variation_stock' => $variation_stock]]);
            $this->assertSame([], $data['errors']);
            foreach ($item->variations()->get() as $variation) {
                $this->assertEquals($variation_stock, $this->stock($variation->id));
                $this->assertLedgerMatchesStock($variation->id);
            }
        }
    }

    /**
     * Importa un producto nuevo con la URL de imagen dada y devuelve el
     * mensaje de error (la fila debe fallar).
     */
    private function importWithImage(string $code, string $url): string
    {
        $values = [
            'internal_id' => $code,
            'description' => 'Producto imagen ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
            'image_url' => $url,
        ];

        try {
            $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
        } catch (\Exception $e) {
            $this->assertFalse(Item::where('internal_id', $code)->exists());

            return $e->getMessage();
        }

        $this->fail("La URL de imagen {$url} no produjo error");
    }

    // ---------------------------------------------------------------- helpers

    /**
     * Valores para todas las columnas del ámbito Producto (salvo la imagen,
     * que tiene su propia prueba).
     */
    private function fullProductValues(string $code): array
    {
        return [
            'description' => 'Producto importado ' . $code,
            'internal_id' => $code,
            'model' => 'MOD-X1',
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
            'category_name' => 'Categoría import ' . $code,
            'brand_name' => 'Marca import ' . $code,
            'name' => 'Nombre corto',
            'second_name' => 'Segundo nombre',
            'lot_code' => 'L-' . $code,
            'date_of_due' => new DateTime('2027-03-31'),
            'barcode' => '7750000000123',
            'warehouse_price' => 27.9,
        ];
    }

    /**
     * Compara la ficha guardada con cada columna del ámbito Producto presente.
     */
    private function assertProductMatches(Item $item, array $values): void
    {
        $item = $item->fresh(['category', 'brand']);

        $text = ['description', 'internal_id', 'model', 'item_code', 'unit_type_id', 'currency_type_id',
            'sale_affectation_igv_type_id', 'purchase_affectation_igv_type_id', 'name', 'second_name', 'barcode'];
        foreach ($text as $key) {
            if (array_key_exists($key, $values)) {
                $this->assertSame((string) $values[$key], (string) $item->{$key}, "Columna {$key}");
            }
        }

        foreach (['sale_unit_price', 'purchase_unit_price', 'stock_min'] as $key) {
            if (array_key_exists($key, $values)) {
                $this->assertEquals((float) $values[$key], (float) $item->{$key}, "Columna {$key}");
            }
        }

        if (array_key_exists('has_igv', $values)) {
            $this->assertSame(strtoupper($values['has_igv']) === 'SI', (bool) $item->has_igv, 'Columna has_igv');
        }

        if (array_key_exists('category_name', $values)) {
            $this->assertSame($values['category_name'], optional($item->category)->name, 'Columna category_name');
        }

        if (array_key_exists('brand_name', $values)) {
            $this->assertSame($values['brand_name'], optional($item->brand)->name, 'Columna brand_name');
        }

        if (array_key_exists('date_of_due', $values) && $values['date_of_due'] instanceof DateTime) {
            $this->assertSame($values['date_of_due']->format('Y-m-d'), substr((string) $item->date_of_due, 0, 10), 'Columna date_of_due');
        }
    }

    private function assertLabelPrices(int $item_unit_type_id, array $expected): void
    {
        foreach ($expected as $label_id => $price) {
            $saved = ItemUnitTypePrice::where('item_unit_type_id', $item_unit_type_id)
                ->where('price_label_id', $label_id)
                ->first();

            $this->assertNotNull($saved, "No se guardó la lista de precios {$label_id}");
            $this->assertEquals($price, (float) $saved->price, "Precio de la lista {$label_id}");
            $this->assertTrue((bool) $saved->is_active, "La lista {$label_id} quedó inactiva");
        }
    }

    /**
     * Compatibilidad: price1/2/3 reflejan las listas 1, 2 y 3.
     */
    private function assertLegacyPrices($presentation, array $expected): void
    {
        foreach ([1, 2, 3] as $label_id) {
            if (array_key_exists($label_id, $expected)) {
                $this->assertEquals($expected[$label_id], (float) $presentation->{'price' . $label_id}, "price{$label_id}");
            }
        }
    }

    private function activeLabels()
    {
        $labels = PriceLabel::active()->ordered()->get()->values();

        if ($labels->isEmpty()) {
            $this->markTestSkipped('El tenant no tiene listas de precios activas');
        }

        return $labels;
    }

    private function importProducts(array $keys, array $scopes, array $rows, bool $with_warehouse = true): array
    {
        $map = ImportColumnMap::make(self::FORMAT, $keys, $scopes);
        $file = $this->buildFile(self::FORMAT, $map, $rows);

        // Subclase que conserva el error SQL original en el mensaje, para diagnosticar
        $import = new class($map, $with_warehouse ? $this->warehouse->id : null) extends ProductsImport {
            protected function friendlyMessage(\Throwable $e): string
            {
                $friendly = parent::friendlyMessage($e);

                return $friendly === $e->getMessage() ? $friendly : $friendly . ' [' . $e->getMessage() . ']';
            }
        };

        return $this->runImport($import, $file);
    }

    private function createBasicProduct(string $code, array $extra = []): Item
    {
        $values = array_merge([
            'internal_id' => $code,
            'description' => 'Producto base ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
        ], $extra);

        $data = $this->importProducts(array_keys($values), [ImportColumnCatalog::SCOPE_PRODUCT], [$values]);
        $this->assertSame([], $data['errors'], 'No se pudo crear el producto base');

        return $this->findItem($code);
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

    private function orderKeys(array $keys, string $order): array
    {
        switch ($order) {
            case 'reversed':
                return array_reverse($keys);
            case 'shuffled':
                // Mezcla fija para que un fallo se pueda reproducir
                mt_srand(20261012);
                shuffle($keys);
                mt_srand();
                return $keys;
            default:
                return $keys;
        }
    }

    /**
     * Sirve un PNG desde un servidor PHP local, para probar la descarga por URL.
     */
    private function serveTestImage(): string
    {
        $this->image_dir = sys_get_temp_dir() . '/imp-img-' . uniqid();
        mkdir($this->image_dir);

        $image = imagecreatetruecolor(600, 400);
        imagefill($image, 0, 0, imagecolorallocate($image, 30, 120, 200));
        imagepng($image, $this->image_dir . '/producto.png');
        imagedestroy($image);

        $socket = stream_socket_server('tcp://127.0.0.1:0');
        $port = (int) substr(strrchr(stream_socket_get_name($socket, false), ':'), 1);
        fclose($socket);

        $this->image_server = proc_open(
            [PHP_BINARY, '-S', "127.0.0.1:{$port}", '-t', $this->image_dir],
            [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']],
            $pipes
        );

        $url = "http://127.0.0.1:{$port}/producto.png";
        // El servidor de pruebas es local: la descarga bloquea redes internas por defecto
        config(['excel.imports.image_url_allow_private' => true]);
        for ($i = 0; $i < 50; $i++) {
            if (@file_get_contents($url, false, null, 0, 1) !== false) {
                return $url;
            }
            usleep(100000);
        }

        $this->markTestSkipped('No se pudo iniciar el servidor local de imágenes');
    }
}
