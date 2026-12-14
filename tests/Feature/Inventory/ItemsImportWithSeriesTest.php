<?php

namespace Tests\Feature\Inventory;

use App\Imports\ProductsImport;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use Maatwebsite\Excel\Excel;
use Modules\Item\Models\ItemLot;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

/**
 * Hoja "Series" en la importación de productos por columnas (/items/import/products).
 */
class ItemsImportWithSeriesTest extends TenantTestCase
{
    /** Columnas en el orden en que productRow() trae los valores */
    private const KEYS = [
        'description', 'internal_id', 'model', 'item_code', 'unit_type_id', 'currency_type_id',
        'sale_unit_price', 'sale_affectation_igv_type_id', 'has_igv', 'purchase_unit_price',
        'purchase_affectation_igv_type_id', 'stock', 'stock_min',
    ];

    public function test_imports_a_new_product_with_its_initial_series_and_stock(): void
    {
        $internalId = 'SER-' . strtoupper(str()->random(8));

        $this->importProducts([
            $this->productRow($internalId, 3),
        ], [
            [$internalId, 'SERIE-001', 'Activo', 45211],
            [$internalId, 'SERIE-002', 'Activo', 45211],
            [$internalId, 'SERIE-003', 'Activo', 45211],
        ]);

        $item = Item::where('internal_id', $internalId)->firstOrFail();
        $this->assertTrue((bool) $item->series_enabled);
        $this->assertSame(3, ItemLot::where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)->count());
        $this->assertEquals(3, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);
    }

    public function test_imports_only_the_product_sheet_when_the_workbook_has_a_series_sheet(): void
    {
        $internalId = 'SER-' . strtoupper(str()->random(8));

        $spreadsheet = new Spreadsheet();
        $spreadsheet->getActiveSheet()->fromArray([
            $this->headings(),
            $this->productRow($internalId, 1),
        ]);
        $seriesSheet = $spreadsheet->createSheet();
        $seriesSheet->setTitle('Series');
        $seriesRows = [
            ['CÃ³digo interno', 'Serie', 'Estado', 'Fecha'],
            [$internalId, 'SERIE-LIBRO-001', 'Activo', '2026-10-27'],
        ];
        $seriesSheet->fromArray($seriesRows);

        $path = tempnam(sys_get_temp_dir(), 'items-series-');

        try {
            (new Xlsx($spreadsheet))->save($path);

            // La hoja Series no debe leerse como otra hoja de productos
            (new ProductsImport($this->map(), $this->warehouse->id, $seriesRows))
                ->import($path, null, Excel::XLSX);
        } finally {
            $spreadsheet->disconnectWorksheets();
            @unlink($path);
        }

        $item = Item::where('internal_id', $internalId)->firstOrFail();
        $this->assertTrue((bool) $item->series_enabled);
        $this->assertSame(1, ItemLot::where('item_id', $item->id)->count());
        $this->assertEquals(1, $this->stock($item->id));
    }

    public function test_imports_a_product_when_purchase_igv_affectation_is_blank(): void
    {
        $internalId = 'SER-' . strtoupper(str()->random(8));

        $this->importProducts([
            $this->productRow($internalId, 1, null, null),
        ], [
            [$internalId, 'SERIE-IGV-001', 'Activo', '2026-10-27'],
        ]);

        $item = Item::where('internal_id', $internalId)->firstOrFail();
        $this->assertSame('10', $item->purchase_affectation_igv_type_id);
        $this->assertEquals(0, $item->stock_min);
    }

    public function test_rejects_series_when_their_count_does_not_match_the_product_stock(): void
    {
        $internalId = 'SER-' . strtoupper(str()->random(8));

        try {
            $this->importProducts([
                $this->productRow($internalId, 3),
            ], [
                [$internalId, 'SERIE-001', 'Activo', 45211],
                [$internalId, 'SERIE-002', 'Activo', 45211],
            ]);
            $this->fail('La importación debió rechazar la diferencia entre stock y series.');
        } catch (\Exception $e) {
            $this->assertStringContainsString($internalId, $e->getMessage());
        }

        $this->assertNull(Item::where('internal_id', $internalId)->first());
    }

    public function test_imports_new_series_for_an_existing_product(): void
    {
        $item = $this->makeItem(0);

        $this->importProducts([
            $this->productRow($item->internal_id, 2),
        ], [
            [$item->internal_id, 'SERIE-EXISTENTE-001', 'Activo', 45211],
            [$item->internal_id, 'SERIE-EXISTENTE-002', 'Activo', 45211],
        ]);

        $item->refresh();
        $this->assertTrue((bool) $item->series_enabled);
        $this->assertSame(2, ItemLot::where('item_id', $item->id)->count());
        $this->assertEquals(2, $this->stock($item->id));
    }

    public function test_adds_series_to_an_existing_product_listed_only_in_the_series_sheet(): void
    {
        $item = $this->makeItem(0);
        $otherId = 'OTRO-' . strtoupper(str()->random(8));

        $this->importProducts([
            $this->productRow($otherId, 1),
        ], [
            [$item->internal_id, 'SERIE-SOLA-001', 'Activo', 45211],
        ]);

        $item->refresh();
        $this->assertTrue((bool) $item->series_enabled);
        $this->assertSame(1, ItemLot::where('item_id', $item->id)->count());
        $this->assertEquals(1, $this->stock($item->id));
        $this->assertNotNull(\App\Models\Tenant\Item::where('internal_id', $otherId)->first());
    }

    public function test_rejects_a_series_that_already_exists_without_adding_stock(): void
    {
        $item = $this->makeItem(0, ['series_enabled' => true]);
        ItemLot::create([
            'item_id' => $item->id,
            'warehouse_id' => $this->warehouse->id,
            'series' => 'SERIE-DUPLICADA',
            'state' => 'Activo',
            'date' => '2026-01-01',
            'has_sale' => false,
            'item_loteable_type' => 'Modules\\Inventory\\Models\\Inventory',
            'item_loteable_id' => 0,
        ]);

        try {
            $this->importProducts([
                $this->productRow($item->internal_id, 1),
            ], [
                [$item->internal_id, 'SERIE-DUPLICADA', 'Activo', 45211],
            ]);
            $this->fail('La importación debió rechazar una serie existente.');
        } catch (\Exception $e) {
            $this->assertStringContainsString('ya existe', $e->getMessage());
        }

        $this->assertSame(1, ItemLot::where('item_id', $item->id)->count());
        $this->assertEquals(0, $this->stock($item->id));
    }

    public function test_rejects_repeated_series_in_the_same_file_without_creating_the_product(): void
    {
        $internalId = 'SER-' . strtoupper(str()->random(8));

        try {
            $this->importProducts([
                $this->productRow($internalId, 2),
            ], [
                [$internalId, 'SERIE-REPETIDA', 'Activo', 45211],
                [$internalId, 'serie-repetida', 'Activo', 45211],
            ]);
            $this->fail('La importación debió rechazar una serie repetida en el archivo.');
        } catch (\Exception $e) {
            $this->assertStringContainsString('repetida', $e->getMessage());
        }

        $this->assertNull(Item::where('internal_id', $internalId)->first());
    }

    public function test_imports_normally_when_the_series_sheet_is_absent(): void
    {
        $internalId = 'NORMAL-' . strtoupper(str()->random(8));

        $this->importProducts([
            $this->productRow($internalId, 2),
        ], []);

        $item = Item::where('internal_id', $internalId)->firstOrFail();
        $this->assertFalse((bool) $item->series_enabled);
        $this->assertSame(0, ItemLot::where('item_id', $item->id)->count());
        $this->assertEquals(2, $this->stock($item->id));
    }

    public function test_imported_series_is_available_for_a_sale(): void
    {
        $internalId = 'VENTA-' . strtoupper(str()->random(8));

        $this->importProducts([
            $this->productRow($internalId, 1),
        ], [
            [$internalId, 'SERIE-VENTA-001', 'Activo', 45211],
        ]);

        $item = Item::where('internal_id', $internalId)->firstOrFail();
        $lot = ItemLot::where('item_id', $item->id)->firstOrFail();
        $customer = $this->person('customers');
        $sale = new \App\Models\Tenant\SaleNote();
        $sale->forceFill(array_merge($this->headerFields(), [
            'prefix' => 'NV',
            'series' => 'NV01',
            'number' => random_int(100000, 999999),
            'customer_id' => $customer->id,
            'customer' => ['id' => $customer->id, 'name' => $customer->name],
        ]))->save();
        $sale->items()->create(array_merge($this->lineFields($item, 1), [
            'item' => array_merge($this->itemJson($item), [
                'lots' => [[
                    'id' => $lot->id,
                    'has_sale' => true,
                ]],
            ]),
        ]));

        $this->assertTrue((bool) $lot->fresh()->has_sale);
    }

    public function test_imports_series_with_iso_date_format(): void
    {
        $internalId = 'SER-' . strtoupper(str()->random(8));

        $this->importProducts([
            $this->productRow($internalId, 3),
        ], [
            [$internalId, 'SERIE-ISO-001', 'Activo', '2026-10-27'],
            [$internalId, 'SERIE-ISO-002', 'Activo', '2026-10-27'],
            [$internalId, 'SERIE-ISO-003', 'Activo', '2026-10-27'],
        ]);

        $item = Item::where('internal_id', $internalId)->firstOrFail();
        $this->assertTrue((bool) $item->series_enabled);
        $this->assertSame(3, ItemLot::where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)->count());
        $this->assertEquals(3, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);

        $lots = ItemLot::where('item_id', $item->id)->get()->keyBy('series');
        $this->assertEquals('2026-10-27', $lots['SERIE-ISO-001']->date);
        $this->assertEquals('2026-10-27', $lots['SERIE-ISO-002']->date);
        $this->assertEquals('2026-10-27', $lots['SERIE-ISO-003']->date);
    }

    public function test_rejects_invalid_date_with_helpful_message(): void
    {
        $internalId = 'SER-' . strtoupper(str()->random(8));

        try {
            $this->importProducts([
                $this->productRow($internalId, 1),
            ], [
                [$internalId, 'SERIE-ERR-001', 'Activo', 'fecha-no-valida'],
            ]);
            $this->fail('Debió fallar con fecha inválida');
        } catch (\Exception $e) {
            $this->assertStringContainsString('Hoja Series, fila 1, columna Fecha', $e->getMessage());
            $this->assertStringContainsString('fecha-no-valida', $e->getMessage());
        }

        $this->assertNull(Item::where('internal_id', $internalId)->first());
    }

    private function importProducts(array $products, array $series): void
    {
        $rows = collect(array_merge([
            collect($this->headings()),
        ], array_map(fn (array $row) => collect($row), $products)));
        $seriesRows = $series ? array_merge([
            ['Código interno', 'Serie', 'Estado', 'Fecha'],
        ], $series) : [];

        (new ProductsImport($this->map(), $this->warehouse->id, $seriesRows))->collection($rows);
    }

    private function map(): ImportColumnMap
    {
        return ImportColumnMap::make(ImportColumnCatalog::FORMAT_PRODUCTS, self::KEYS, [ImportColumnCatalog::SCOPE_PRODUCT]);
    }

    private function headings(): array
    {
        $labels = ImportColumnCatalog::labels(ImportColumnCatalog::FORMAT_PRODUCTS);

        return array_map(fn ($key) => $labels[$key], self::KEYS);
    }

    private function productRow(string $internalId, int $stock, ?string $purchaseAffectationIgvTypeId = '10', ?int $stockMin = 0): array
    {
        return [
            'Producto con serie', $internalId, null, null, 'NIU', 'PEN', 10, '10', 'SI', 5, $purchaseAffectationIgvTypeId, $stock, $stockMin,
        ];
    }
}
