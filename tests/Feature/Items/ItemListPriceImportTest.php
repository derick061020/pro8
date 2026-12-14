<?php

namespace Tests\Feature\Items;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemUnitType;
use App\Models\Tenant\ItemUnitTypePrice;
use App\Models\Tenant\PriceLabel;
use Illuminate\Http\UploadedFile;
use Maatwebsite\Excel\Excel;
use Modules\Item\Imports\ItemListPriceImport;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Tests\Feature\Inventory\TenantTestCase;

/**
 * Importar listado de precios (/items/import/item-price-lists) sobre productos
 * que ya tienen presentación: debe editar sus precios, no crear otra.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Items/ItemListPriceImportTest.php
 */
class ItemListPriceImportTest extends TenantTestCase
{
    /** @var array<string> */
    private $files = [];

    protected function tearDown(): void
    {
        foreach ($this->files as $file) {
            @unlink($file);
        }

        parent::tearDown();
    }

    public function test_con_presentaciones_edita_la_presentacion_del_formulario(): void
    {
        $this->setEnableListProduct(true);
        $item = $this->makeItem();
        $presentation = $this->makePresentation($item, 'BX', 12, 'Caja x12');

        $this->importPrices([[$item->internal_id, 'BX', 12, 'Caja x12', 40, 41, 42]]);

        $this->assertSame(1, $item->item_unit_types()->count(), 'Se creó otra presentación');
        $this->assertPrices($presentation, [40, 41, 42]);
    }

    public function test_con_presentaciones_reimportar_no_duplica(): void
    {
        $this->setEnableListProduct(true);
        $item = $this->makeItem();

        $this->importPrices([[$item->internal_id, 'BX', 12, 'Caja x12', 10, 11, 12]]);
        $this->importPrices([[$item->internal_id, 'BX', 12, 'Caja x12', 20, 21, 22]]);

        $this->assertSame(1, $item->item_unit_types()->count(), 'Se creó otra presentación');
        $this->assertPrices($item->item_unit_types()->first(), [20, 21, 22]);
    }

    public function test_con_presentaciones_descripcion_con_espacios_o_mayusculas_distintas(): void
    {
        $this->setEnableListProduct(true);
        $item = $this->makeItem();
        $presentation = $this->makePresentation($item, 'BX', 12, 'Caja x12');

        $this->importPrices([[$item->internal_id, 'bx', 12, '  CAJA X12 ', 40, 41, 42]]);

        $this->assertSame(1, $item->item_unit_types()->count(), 'Se creó otra presentación');
        $this->assertPrices($presentation, [40, 41, 42]);
    }

    public function test_con_presentaciones_espacios_dobles_dentro_de_la_descripcion(): void
    {
        $this->setEnableListProduct(true);
        $item = $this->makeItem();
        $presentation = $this->makePresentation($item, 'BX', 12, 'Caja x12');

        $this->importPrices([[$item->internal_id, 'BX', 12, 'Caja   x12', 40, 41, 42]]);

        $this->assertSame(1, $item->item_unit_types()->count(), 'Se creó otra presentación');
        $this->assertPrices($presentation, [40, 41, 42]);
    }

    public function test_con_presentaciones_el_factor_del_excel_edita_la_existente(): void
    {
        $this->setEnableListProduct(true);
        $item = $this->makeItem();
        $presentation = $this->makePresentation($item, 'BX', 12, 'Caja x12');

        $this->importPrices([[$item->internal_id, 'BX', 24, 'Caja x12', 40, 41, 42]]);

        $this->assertSame(1, $item->item_unit_types()->count(), 'Se creó otra presentación');
        $this->assertEquals(24, (float) $presentation->fresh()->quantity_unit);
        $this->assertPrices($presentation, [40, 41, 42]);
    }

    public function test_con_presentaciones_otra_descripcion_crea_una_nueva(): void
    {
        $this->setEnableListProduct(true);
        $item = $this->makeItem();
        $this->makePresentation($item, 'NIU', 1, 'rappi');

        $this->importPrices([[$item->internal_id, 'NIU', 1, 'mayor', 40, 41, 42]]);

        $this->assertSame(2, $item->item_unit_types()->count());
        $this->assertPrices($item->item_unit_types()->where('description', 'mayor')->first(), [40, 41, 42]);
    }

    public function test_sin_presentaciones_edita_la_existente(): void
    {
        $this->setEnableListProduct(false);
        $item = $this->makeItem();
        $presentation = $this->makePresentation($item, 'NIU', 1, 'Unidad');

        $this->importPrices([[$item->internal_id, 40, 41, 42]]);

        $this->assertSame(1, $item->item_unit_types()->count(), 'Se creó otra presentación');
        $this->assertPrices($presentation, [40, 41, 42]);
    }

    public function test_sin_presentaciones_reimportar_no_duplica(): void
    {
        $this->setEnableListProduct(false);
        $item = $this->makeItem();

        $this->importPrices([[$item->internal_id, 10, 11, 12]]);
        $this->importPrices([[$item->internal_id, 20, 21, 22]]);

        $this->assertSame(1, $item->item_unit_types()->count(), 'Se creó otra presentación');
        $this->assertPrices($item->item_unit_types()->first(), [20, 21, 22]);
    }

    // ---------------------------------------------------------------- helpers

    private function setEnableListProduct(bool $enabled): void
    {
        Configuration::first()->update(['enable_list_product' => $enabled]);

        // El catálogo de columnas guarda la configuración en estáticos
        $reflection = new \ReflectionClass(\App\Imports\Support\ImportColumnCatalog::class);
        foreach (['enable_list_product', 'active_price_labels'] as $property) {
            $prop = $reflection->getProperty($property);
            $prop->setAccessible(true);
            $prop->setValue(null, null);
        }
    }

    private function labels()
    {
        $labels = PriceLabel::active()->ordered()->get()->values();

        if ($labels->count() < 3) {
            $this->markTestSkipped('El tenant necesita al menos 3 listas de precios activas');
        }

        return $labels->take(3);
    }

    private function makePresentation(Item $item, string $unit, float $factor, string $description): ItemUnitType
    {
        $presentation = $item->item_unit_types()->create([
            'description' => $description,
            'unit_type_id' => $unit,
            'quantity_unit' => $factor,
            'price1' => 1, 'price2' => 1, 'price3' => 1,
            'price_default' => 2,
        ]);

        foreach ($this->labels() as $label) {
            ItemUnitTypePrice::create([
                'item_unit_type_id' => $presentation->id,
                'price_label_id' => $label->id,
                'price' => 1,
                'is_active' => true,
            ]);
        }

        return $presentation;
    }

    /**
     * Mismo encabezado que "Descargar formato" (ItemController::excelImportItemPriceList).
     */
    private function importPrices(array $rows): array
    {
        $heading = ['Codigo interno'];
        if (Configuration::first()->enable_list_product) {
            array_push($heading, 'Unidad', 'Factor', 'Descripción');
        }
        foreach ($this->labels() as $label) {
            $heading[] = $label->label;
        }

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->fromArray($heading, null, 'A1');
        foreach ($rows as $index => $row) {
            $sheet->fromArray($row, null, 'A' . ($index + 2));
        }

        $path = tempnam(sys_get_temp_dir(), 'lp') . '.xlsx';
        (new Xlsx($spreadsheet))->save($path);
        $this->files[] = $path;

        $import = new ItemListPriceImport();
        $import->import(new UploadedFile($path, 'item_price_lists.xlsx', null, null, true), null, Excel::XLSX);

        return $import->getData();
    }

    private function assertPrices(ItemUnitType $presentation, array $expected): void
    {
        foreach ($this->labels()->values() as $position => $label) {
            $prices = ItemUnitTypePrice::where('item_unit_type_id', $presentation->id)
                ->where('price_label_id', $label->id)
                ->get();

            $this->assertCount(1, $prices, "Lista {$label->label}: se esperaba un solo precio");
            $this->assertEquals($expected[$position], (float) $prices->first()->price, "Precio de {$label->label}");
        }
    }
}
