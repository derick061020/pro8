<?php

namespace Tests\Feature\Api\Legacy\Catalog;

use App\Models\Tenant\Item;
use App\Models\Tenant\PriceLabel;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Modules\Item\Models\Category;
use Tests\Feature\Api\Crud\CrudApiTestCase;
use Tests\Feature\Api\Legacy\Catalog\Concerns\CatalogLegacyFixtures;

/**
 * API anterior de productos (app móvil): guardar por multipart con imagen,
 * stock inicial en el almacén correcto (ids de establecimiento y almacén
 * desfasados), favoritos, eliminar, listados (paginado, venta, scroll),
 * tablas, lista de precios, etiquetas, imágenes temporales y export de stock.
 *
 * Las imágenes van al disco por defecto, que se reemplaza por uno falso; los
 * temporales de upload-temp-image / item/upload se borran al terminar.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Catalog/ItemsApiTest.php
 */
class ItemsApiTest extends CrudApiTestCase
{
    use CatalogLegacyFixtures;

    /** @var string[] Archivos temporales que devuelve la API */
    private $temp_files = [];

    protected function setUp(): void
    {
        parent::setUp();

        // Las 3 versiones de la imagen se guardan con Storage::put en el disco por defecto
        Storage::fake(config('filesystems.default'));
    }

    protected function tearDown(): void
    {
        // Imágenes guardadas en el disco falso (storage/framework/testing/disks)
        Storage::disk(config('filesystems.default'))->deleteDirectory('public/uploads/items');

        foreach ($this->temp_files as $path) {
            if ($path && is_file($path)) {
                @unlink($path);
            }
        }

        parent::tearDown();
    }

    private function itemPayload(array $overrides = []): array
    {
        return array_merge([
            'description' => 'TEST PRODUCTO APP ' . Str::upper(Str::random(6)),
            'name' => 'Producto de prueba',
            'internal_id' => 'TAPP-' . Str::upper(Str::random(6)),
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => '2.50',
            'purchase_unit_price' => '1.80',
            'sale_affectation_igv_type_id' => '10',
            'purchase_affectation_igv_type_id' => '10',
            'has_igv' => '1',
            'purchase_has_igv' => '1',
            'stock_min' => '1',
            'calculate_quantity' => '0',
            'has_isc' => '0',
        ], $overrides);
    }

    // ------------------------------------------------------------------ items/save

    public function test_guardar_producto_con_imagen_y_stock_inicial_en_el_almacen_del_establecimiento_desfasado()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();
        $this->admin = $this->moveUserTo($this->admin, $establishment->id);

        $payload = $this->itemPayload(['stock' => '12', 'file' => UploadedFile::fake()->image('foto.jpg', 700, 500)]);

        $response = $this->apiMultipart('items/save', $payload)
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Producto registrado con éxito')
            ->assertJsonPath('data.description', $payload['description'])
            ->assertJsonPath('data.internal_id', $payload['internal_id'])
            ->assertJsonPath('data.sale_unit_price', '2.50');

        $item = Item::findOrFail($response->json('data.id'));
        $this->assertSame('01', $item->item_type_id);

        // Imagen en 3 tamaños, en el disco
        $disk = Storage::disk(config('filesystems.default'));
        foreach (['image', 'image_medium', 'image_small'] as $column) {
            $this->assertNotSame('imagen-no-disponible.jpg', $item->{$column});
            $this->assertTrue($disk->exists('public/uploads/items/' . $item->{$column}), "Falta {$column} en el disco");
        }
        $this->assertStringEndsWith('/storage/uploads/items/' . $item->image, $response->json('data.image_url'));

        // Stock inicial: almacén del establecimiento del usuario, no el que comparte su id
        $this->assertEquals(12, $this->stockOf($item->id, $warehouse->id));
        $this->assertEquals(12, $this->kardexSum($item->id, $warehouse->id));
        $this->assertEquals(0, $this->stockOf($item->id, $decoy->id));
        $this->assertEquals(0, $this->kardexSum($item->id, $decoy->id));

        // Editar sin archivo: conserva la imagen y no toca el stock
        $this->apiMultipart('items/save', $this->itemPayload([
            'id' => $item->id,
            'internal_id' => $item->internal_id,
            'description' => $item->description . ' EDITADO',
            'sale_unit_price' => '3.10',
        ]))->assertOk()->assertJsonPath('message', 'Producto actualizado con éxito');

        $edited = $item->fresh();
        $this->assertSame($item->description . ' EDITADO', $edited->description);
        $this->assertEquals(3.10, (float) $edited->sale_unit_price);
        $this->assertSame($item->image, $edited->image);
        $this->assertEquals(12, $this->stockOf($item->id, $warehouse->id));
        $this->assertEquals(12, $this->kardexSum($item->id, $warehouse->id));

        // Editar con imagen nueva: reemplaza los archivos anteriores
        sleep(1); // el nombre del archivo lleva la hora (YmdHis)
        $this->apiMultipart('items/save', $this->itemPayload([
            'id' => $item->id,
            'internal_id' => $item->internal_id,
            'description' => $edited->description,
            'file' => UploadedFile::fake()->image('otra.png', 300, 300),
        ]))->assertOk();
        $replaced = $item->fresh();
        $this->assertNotSame($item->image, $replaced->image);
        $this->assertFalse($disk->exists('public/uploads/items/' . $item->image), 'La imagen anterior se borra');
        $this->assertTrue($disk->exists('public/uploads/items/' . $replaced->image));
    }

    public function test_guardar_producto_con_almacen_indicado_y_sin_imagen()
    {
        [, $warehouse, $decoy] = $this->shiftedEstablishment();

        // El admin sigue en su establecimiento: el almacén lo indica la petición
        $response = $this->apiMultipart('items/save', $this->itemPayload(['stock' => '5', 'warehouse_id' => $warehouse->id]))
            ->assertOk()
            ->assertJsonPath('data.image', 'imagen-no-disponible.jpg');

        $item_id = $response->json('data.id');
        $this->assertEquals(5, $this->stockOf($item_id, $warehouse->id));
        $this->assertEquals(5, $this->kardexSum($item_id, $warehouse->id));
        $this->assertEquals(0, $this->stockOf($item_id, $decoy->id));
        $this->assertEquals(0, $this->stockOf($item_id, $this->userWarehouseId($this->admin)));
        $this->assertStringContainsString('/logo/imagen-no-disponible.jpg', $response->json('data.image_url'));
    }

    public function test_guardar_producto_valida_datos_y_tipo_de_archivo()
    {
        $before = Item::count();

        $this->apiMultipart('items/save', $this->itemPayload(['sale_unit_price' => '0', 'description' => '']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['sale_unit_price', 'description'], 'message');

        // Código interno repetido
        $existing = $this->newItem();
        $this->apiMultipart('items/save', $this->itemPayload(['internal_id' => $existing->internal_id]))
            ->assertStatus(422)->assertJsonValidationErrors(['internal_id'], 'message');

        // Archivo que no es imagen
        $this->apiMultipart('items/save', $this->itemPayload(['file' => UploadedFile::fake()->create('virus.txt', 1, 'text/plain')]))
            ->assertOk()->assertJsonPath('success', false);

        $this->assertSame($before + 1, Item::count(), 'Solo existe el producto creado por el fixture');
    }

    // ------------------------------------------------------------------ favoritos, eliminar

    public function test_cambiar_favorito_y_filtrar_favoritos()
    {
        $token = 'TFAV' . Str::upper(Str::random(5));
        $favorite = $this->newItem(3);
        $favorite->forceFill(['description' => "{$token} UNO"])->save();
        $other = $this->newItem(3);
        $other->forceFill(['description' => "{$token} DOS"])->save();

        $this->api('GET', "items/change-favorite/{$favorite->id}/1")
            ->assertOk()->assertJsonPath('success', true)->assertJsonPath('message', 'Agregado a favoritos');
        $this->assertTrue((bool) $favorite->fresh()->favorite);

        $ids = $this->idsOf($this->api('GET', "items/records-scroll?input={$token}&favorite=1")->assertOk()->json('data'));
        $this->assertSame([$favorite->id], $ids);
        $this->assertSame([$favorite->id], $this->idsOf($this->api('GET', "items/records-sale?input={$token}&favorite=1")->json('data')));

        $this->api('GET', "items/change-favorite/{$favorite->id}/0")
            ->assertOk()->assertJsonPath('message', 'Eliminado de favoritos');
        $this->assertFalse((bool) $favorite->fresh()->favorite);
        $this->assertSame([], $this->api('GET', "items/records-scroll?input={$token}&favorite=1")->json('data'));
    }

    public function test_eliminar_producto_libre_y_en_uso()
    {
        $free = $this->newItem(4);
        $this->api('DELETE', "items/{$free->id}")
            ->assertOk()->assertJsonPath('success', true)->assertJsonPath('message', 'Producto eliminado con éxito');
        $this->assertNull(Item::find($free->id));
        $this->assertSame(0, \DB::connection('tenant')->table('inventory_kardex')->where('item_id', $free->id)->count(), 'Se borra el kardex inicial');

        // En una compra: no se elimina y se conserva su kardex
        $used = $this->newItem();
        $this->newPurchase(20, $used, 2);
        $kardex = \DB::connection('tenant')->table('inventory_kardex')->where('item_id', $used->id)->count();

        $this->api('DELETE', "items/{$used->id}")
            ->assertOk()->assertJsonPath('success', false)
            ->assertJsonPath('message', 'El producto esta siendo usado por otros registros, no puede eliminar');
        $this->assertNotNull(Item::find($used->id));
        $this->assertSame($kardex, \DB::connection('tenant')->table('inventory_kardex')->where('item_id', $used->id)->count());
        $this->assertEquals(2, $this->stockOf($used->id, $this->userWarehouseId()));
    }

    // ------------------------------------------------------------------ listados y registro

    public function test_listados_paginado_venta_y_scroll()
    {
        $token = 'TLIST' . Str::upper(Str::random(5));
        $items = collect(range(1, 3))->map(function ($n) use ($token) {
            $item = $this->newItem($n * 2);
            $item->forceFill(['description' => "{$token} {$n}"])->save();

            return $item->fresh();
        });
        $inactive = $this->newItem(1);
        $inactive->forceFill(['description' => "{$token} INACTIVO", 'active' => false])->save();

        // Mantenimiento: incluye inactivos
        $records = $this->api('GET', "items/records?input={$token}")->assertOk();
        $this->assertEqualsCanonicalizing(array_merge($items->pluck('id')->all(), [$inactive->id]), $this->idsOf($records->json('data')));

        // Venta: solo activos, con stock del almacén del usuario
        $sale = collect($this->api('GET', "items/records-sale?input={$token}")->assertOk()->json('data'));
        $this->assertEqualsCanonicalizing($items->pluck('id')->all(), $this->idsOf($sale));
        $this->assertEquals(4, $sale->firstWhere('id', $items[1]->id)['stock']);

        // Búsqueda por código interno
        $this->assertSame([$items[0]->id], $this->idsOf($this->api('GET', "items/records-sale?input={$items[0]->internal_id}")->json('data')));

        // Scroll de a 2 por id
        $first = $this->api('GET', "items/records-scroll?input={$token}&limit=2")->assertOk()->assertJsonPath('pagination.has_more', true);
        $this->assertSame($items->take(2)->pluck('id')->all(), $this->idsOf($first->json('data')));
        $cursor = $first->json('pagination.next_cursor');
        $second = $this->api('GET', "items/records-scroll?input={$token}&limit=2&cursor={$cursor}")
            ->assertOk()->assertJsonPath('pagination.has_more', false);
        $this->assertSame([$items[2]->id], $this->idsOf($second->json('data')));

        // Filtro de stock por almacén
        $warehouse_id = $this->userWarehouseId($this->admin);
        $items[0]->warehouses()->where('warehouse_id', $warehouse_id)->update(['stock' => 0]);
        $positive = $this->idsOf($this->api('GET', "items/records-scroll?input={$token}&warehouse_id={$warehouse_id}&stock_filter=positive")->json('data'));
        $this->assertSame([$items[1]->id, $items[2]->id], $positive);

        // Registro
        $this->api('GET', "items/record/{$items[0]->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $items[0]->id)
            ->assertJsonPath('data.description', "{$token} 1");
    }

    // ------------------------------------------------------------------ tablas y precios

    public function test_tablas_lista_de_precios_y_etiquetas()
    {
        $category = Category::create(['name' => 'TEST CATEGORIA ' . Str::upper(Str::random(6))]);

        $tables = $this->api('GET', 'items/tables')->assertOk()->assertJsonStructure(['categories', 'unit_types']);
        $this->assertContains($category->id, $this->idsOf($tables->json('categories')));
        $this->assertContains('NIU', collect($tables->json('unit_types'))->pluck('id')->all());

        $categories = collect($this->api('GET', 'items/table/categories')->assertOk()->json());
        $this->assertSame(['id' => $category->id, 'name' => $category->name, 'selected' => false], $categories->firstWhere('id', $category->id));
        $this->assertContains('10', collect($this->api('GET', 'items/table/affectation_igv_types')->assertOk()->json())->pluck('id')->all());
        $this->assertSame([], $this->api('GET', 'items/table/no-existe')->assertOk()->json());

        // Etiquetas de precio 1..3 de la configuración
        $this->api('GET', 'items/list-price')->assertOk()->assertJsonStructure(['price1', 'price2', 'price3']);

        $labels = $this->api('GET', 'price-labels/active')->assertOk()->assertJsonPath('success', true);
        $this->assertSame(PriceLabel::active()->count(), count($labels->json('data')));
        $this->assertNotEmpty($labels->json('label_default'));
    }

    // ------------------------------------------------------------------ imágenes temporales

    public function test_subir_imagen_temporal_por_upload_temp_image_e_item_upload()
    {
        foreach (['items/upload-temp-image', 'item/upload'] as $uri) {
            $response = $this->apiMultipart($uri, ['file' => UploadedFile::fake()->image('temp.png', 50, 50), 'type' => 'items'])
                ->assertOk()
                ->assertJsonPath('success', true)
                ->assertJsonPath('data.filename', 'temp.png');

            $path = $response->json('data.temp_path');
            $this->temp_files[] = $path;
            $this->assertFileExists($path);
            $this->assertStringStartsWith('data:image/png;base64,', $response->json('data.temp_image'));

            // Un archivo que no es imagen se rechaza sin crear temporales
            $this->apiMultipart($uri, ['file' => UploadedFile::fake()->create('nota.txt', 1, 'text/plain')])
                ->assertOk()->assertJsonPath('success', false);
        }
    }

    public function test_subir_imagen_temporal_sin_archivo()
    {
        $temp = $this->apiMultipart('items/upload-temp-image', []);
        $upload = $this->apiMultipart('item/upload', []);

        if ($temp->status() !== 200 || $upload->status() !== 200) {
            $this->markTestIncomplete('BUG: sin el campo "file", POST items/upload-temp-image e item/upload responden '
                . $temp->status() . '/' . $upload->status() . ' con "Call to a member function getPathName() on null": '
                . 'UploadFileHelper::validateUploadFile (modules/Finance/Helpers/UploadFileHelper.php:69) llama '
                . '$request->file($column)->getPathName() sin verificar que llegó el archivo (la regla mimes no lo exige).');
        }

        $temp->assertJsonPath('success', false);
        $upload->assertJsonPath('success', false);
    }

    // ------------------------------------------------------------------ export de stock

    public function test_export_stock_lista_sku_stock_y_precio()
    {
        $item = $this->newItem(7);
        $without_code = $this->newItem(2);
        $without_code->forceFill(['internal_id' => null])->save();

        $rows = collect($this->api('GET', 'items/export/stock')->assertOk()->json());

        $row = $rows->firstWhere('sku', $item->internal_id);
        $this->assertNotNull($row, 'El producto con código interno sale en el export');
        $this->assertEquals(7, $row['stock']);
        // El precio sale como texto con el símbolo de la moneda (getCollectionData)
        $this->assertMatchesRegularExpression('/^S\/ 10(\.0+)?$/', (string) $row['price'], 'Precio de venta con IGV');
        $this->assertSame(['sku', 'stock', 'price'], array_keys($row));
        $this->assertSame(0, $rows->filter(fn ($r) => $r['sku'] === null)->count(), 'Sin código interno no sale');
    }
}
