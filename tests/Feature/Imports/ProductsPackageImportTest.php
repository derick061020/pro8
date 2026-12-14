<?php

namespace Tests\Feature\Imports;

use App\Http\Controllers\Tenant\ItemController;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Imports\Support\ItemSeriesSheet;
use App\Models\Tenant\Item;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Modules\Item\Models\ItemLot;
use PhpOffice\PhpSpreadsheet\IOFactory;
use ZipArchive;

/**
 * Funciones que main tenía en la ventana antigua de importación, portadas a la
 * ventana nueva (/items/import/products):
 * - plantilla con la hoja "Series"
 * - Excel con hoja "Series" subido por el controlador
 * - comprimido .zip con Excel + fotos, o solo fotos
 */
class ProductsPackageImportTest extends ImportTestCase
{
    private const FORMAT = ImportColumnCatalog::FORMAT_PRODUCTS;

    private const KEYS = [
        'internal_id', 'description', 'unit_type_id', 'currency_type_id',
        'sale_unit_price', 'sale_affectation_igv_type_id', 'stock',
    ];

    protected function setUp(): void
    {
        parent::setUp();

        // Las fotos del .zip se guardan en el disco por defecto
        Storage::fake(config('filesystems.default'));
    }

    public function test_plantilla_con_series_trae_la_hoja_series(): void
    {
        $response = app(ItemController::class)->importFormat(new Request([
            'columns' => implode(',', self::KEYS),
            'scopes' => ImportColumnCatalog::SCOPE_PRODUCT,
            'series' => 1,
        ]), self::FORMAT);

        $spreadsheet = IOFactory::load($response->getFile()->getPathname());

        $this->assertSame(['Worksheet', ItemSeriesSheet::NAME], $spreadsheet->getSheetNames());
        $this->assertSame(ItemSeriesSheet::HEADINGS, $spreadsheet->getSheet(1)->rangeToArray('A1:D1')[0]);

        $labels = ImportColumnCatalog::labels(self::FORMAT);
        $this->assertSame($labels['internal_id'], $spreadsheet->getSheet(0)->getCell('A1')->getValue());
    }

    public function test_plantilla_sin_series_trae_una_sola_hoja(): void
    {
        $response = app(ItemController::class)->importFormat(new Request([
            'columns' => implode(',', self::KEYS),
            'scopes' => ImportColumnCatalog::SCOPE_PRODUCT,
        ]), self::FORMAT);

        $this->assertSame(1, IOFactory::load($response->getFile()->getPathname())->getSheetCount());
    }

    public function test_excel_con_hoja_series_por_el_controlador_registra_las_series(): void
    {
        $code = $this->uniqueCode('TST-SER');
        $file = $this->withSeriesSheet($this->productFile($code, 2), [
            [$code, 'S-' . $code . '-1', 'Activo', '2026-10-27'],
            [$code, 'S-' . $code . '-2', 'Activo', '2026-10-27'],
        ]);

        $result = $this->upload($file);

        $this->assertTrue($result['success'], $result['message']);
        $item = Item::where('internal_id', $code)->firstOrFail();
        $this->assertTrue((bool) $item->series_enabled);
        $this->assertSame(2, ItemLot::where('item_id', $item->id)->count());
        $this->assertEquals(2, $this->stock($item->id));
        $this->assertLedgerMatchesStock($item->id);
    }

    public function test_series_sin_establecimiento_se_rechazan(): void
    {
        $code = $this->uniqueCode('TST-SER');
        $file = $this->withSeriesSheet($this->productFile($code, 1, ['stock']), [
            [$code, 'S-' . $code . '-1', 'Activo', '2026-10-27'],
        ]);

        $result = $this->upload($file, null, array_values(array_diff(self::KEYS, ['stock'])));

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('establecimiento', $result['message']);
        $this->assertNull(Item::where('internal_id', $code)->first());
    }

    public function test_zip_con_excel_y_foto_crea_el_producto_y_asigna_la_foto(): void
    {
        $code = $this->uniqueCode('TST-ZIP');
        $zip = $this->zip([
            'productos.xlsx' => file_get_contents($this->productFile($code, 3)->getPathname()),
            $code . '.png' => $this->png(),
        ]);

        $result = $this->upload($zip);

        $this->assertTrue($result['success'], $result['message']);
        $this->assertStringContainsString('Se asignaron 1 imágenes', $result['message']);
        $this->assertStringContainsString('Se asignaron 1 imágenes', $result['data']['message'], 'La ventana muestra data.message');

        $item = Item::where('internal_id', $code)->firstOrFail();
        $this->assertEquals(3, $this->stock($item->id));
        $this->assertNotSame('imagen-no-disponible.jpg', $item->image);
    }

    public function test_zip_solo_con_fotos_actualiza_la_imagen_del_producto_existente(): void
    {
        $code = $this->uniqueCode('TST-ZIP');
        $this->upload($this->productFile($code, 1));
        $item = Item::where('internal_id', $code)->firstOrFail();
        $this->assertSame('imagen-no-disponible.jpg', $item->image);

        $result = $this->upload($this->zip([$code . '.png' => $this->png()]), null);

        $this->assertTrue($result['success'], $result['message']);
        $this->assertNotSame('imagen-no-disponible.jpg', $item->fresh()->image);
        $this->assertEquals(1, $this->stock($item->id), 'Un zip solo con fotos no debe tocar el stock');
    }

    public function test_archivo_que_no_es_xlsx_ni_zip_se_rechaza(): void
    {
        $path = $this->tempPath();
        file_put_contents($path, "a,b\n");

        $result = $this->upload(new UploadedFile($path, 'productos.csv', 'text/csv', null, true));

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('.zip', $result['message']);
    }

    // ---------------------------------------------------------------- helpers

    private function productFile(string $code, int $stock, array $without = []): UploadedFile
    {
        $keys = array_values(array_diff(self::KEYS, $without));
        $values = array_intersect_key([
            'internal_id' => $code,
            'description' => 'Producto ' . $code,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 10,
            'sale_affectation_igv_type_id' => '10',
            'stock' => $stock,
        ], array_flip($keys));

        return $this->buildFile(self::FORMAT, ImportColumnMap::make(self::FORMAT, $keys, [ImportColumnCatalog::SCOPE_PRODUCT]), [$values]);
    }

    private function withSeriesSheet(UploadedFile $file, array $series): UploadedFile
    {
        $spreadsheet = IOFactory::load($file->getPathname());
        $sheet = $spreadsheet->createSheet();
        $sheet->setTitle(ItemSeriesSheet::NAME);
        $sheet->fromArray(array_merge([ItemSeriesSheet::HEADINGS], $series));

        $path = $this->tempPath();
        IOFactory::createWriter($spreadsheet, 'Xlsx')->save($path);

        return new UploadedFile($path, 'productos.xlsx', null, null, true);
    }

    /**
     * @param int|null|false $establishment false = el del usuario
     */
    private function upload(UploadedFile $file, $establishment = false, ?array $keys = null): array
    {
        $request = Request::create('/items/import/products', 'POST', [
            'columns' => json_encode($keys ?? self::KEYS),
            'scopes' => json_encode([ImportColumnCatalog::SCOPE_PRODUCT]),
            'establishment_id' => $establishment === false ? $this->user->establishment_id : $establishment,
        ], [], ['file' => $file]);

        return app(ItemController::class)->importProducts($request);
    }

    private function zip(array $entries): UploadedFile
    {
        // La extensión la decide el nombre original del archivo subido
        $path = $this->tempPath();
        $zip = new ZipArchive();
        $zip->open($path, ZipArchive::CREATE | ZipArchive::OVERWRITE);
        foreach ($entries as $name => $content) {
            $zip->addFromString($name, $content);
        }
        $zip->close();

        return new UploadedFile($path, 'productos.zip', 'application/zip', null, true);
    }

    private function png(): string
    {
        $image = imagecreatetruecolor(40, 40);
        imagefill($image, 0, 0, imagecolorallocate($image, 200, 30, 30));
        ob_start();
        imagepng($image);
        imagedestroy($image);

        return ob_get_clean();
    }
}
