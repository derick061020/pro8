<?php

namespace Tests\Feature\Imports;

use App\Exports\ImportFormatExport;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\User;
use DateTimeInterface;
use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Maatwebsite\Excel\Excel as ExcelType;
use Maatwebsite\Excel\Facades\Excel;
use Modules\Inventory\Models\InventoryKardex;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Models\Warehouse;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date as ExcelDate;
use ReflectionClass;
use Tests\TestCase;

/**
 * Base para las pruebas de importación de productos contra un tenant real.
 *
 * Cada test corre dentro de una transacción de la conexión `tenant` que se
 * revierte al final, así que se puede ejecutar N veces sin dejar datos.
 *
 * El archivo que se importa se arma igual que lo haría el usuario: se descarga
 * la plantilla con las columnas elegidas (ImportFormatExport), se llenan las
 * filas debajo de sus encabezados y se sube con el importador del endpoint.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Imports
 */
abstract class ImportTestCase extends TestCase
{
    /** @var Warehouse */
    protected $warehouse;

    /** @var User */
    protected $user;

    /** @var array<int, string> archivos temporales a borrar */
    private $temp_files = [];

    protected function setUp(): void
    {
        parent::setUp();

        // phpunit.xml fija DB_DATABASE=multifacturalo_dusk (Dusk); aquí se usa la base del sistema real
        if ($system_db = env('TEST_SYSTEM_DATABASE')) {
            config(['database.connections.system.database' => $system_db]);
            DB::purge('system');
        }

        $uuid = env('TEST_TENANT_UUID');
        $website = $uuid ? Website::where('uuid', $uuid)->first() : Website::orderBy('id')->first();
        if (!$website) {
            $this->markTestSkipped('No hay tenants disponibles para pruebas');
        }
        app(Environment::class)->tenant($website);

        DB::connection('tenant')->beginTransaction();

        $this->user = User::whereNotNull('establishment_id')->orderBy('id')->first();
        if (!$this->user) {
            $this->markTestSkipped('El tenant no tiene usuarios con establecimiento');
        }
        Auth::login($this->user);

        $this->warehouse = Warehouse::where('establishment_id', $this->user->establishment_id)->orderBy('id')->firstOrFail();

        $this->resetCatalogCache();
    }

    protected function tearDown(): void
    {
        DB::connection('tenant')->rollBack();
        Auth::logout();
        $this->resetCatalogCache();

        foreach ($this->temp_files as $file) {
            @unlink($file);
        }

        parent::tearDown();
    }

    /**
     * El catálogo guarda en estáticos la configuración y las listas de precios;
     * entre tests (o tras cambiar la configuración) hay que olvidarlos.
     */
    protected function resetCatalogCache(): void
    {
        $reflection = new ReflectionClass(ImportColumnCatalog::class);

        foreach (['enable_list_product', 'active_price_labels'] as $property) {
            $prop = $reflection->getProperty($property);
            $prop->setAccessible(true);
            $prop->setValue(null, null);
        }
    }

    protected function setEnableListProduct(bool $enabled): void
    {
        Configuration::query()->update(['enable_list_product' => $enabled]);
        $this->resetCatalogCache();
    }

    protected function uniqueCode(string $prefix = 'TST-IMP'): string
    {
        return $prefix . '-' . strtoupper(substr(uniqid('', true), -8)) . random_int(10, 99);
    }

    // ---------------------------------------------------------------- archivo

    /**
     * Descarga la plantilla con las columnas elegidas, verifica sus encabezados
     * y escribe las filas debajo. Devuelve el archivo listo para subir.
     *
     * @param array<int, string>              $keys  columnas en el orden elegido
     * @param array<int, array<string, mixed>> $rows  valores por clave de columna
     */
    protected function buildFile(string $format, ImportColumnMap $map, array $rows): UploadedFile
    {
        $template = tempnam(sys_get_temp_dir(), 'imp') . '.xlsx';
        $this->temp_files[] = $template;
        file_put_contents($template, Excel::raw(new ImportFormatExport($format, $map), ExcelType::XLSX));

        $spreadsheet = IOFactory::load($template);
        $sheet = $spreadsheet->getActiveSheet();

        // La plantilla debe traer exactamente las columnas elegidas, en ese orden
        $labels = ImportColumnCatalog::labels($format);
        foreach ($map->keys() as $position => $key) {
            $this->assertSame(
                $labels[$key],
                $sheet->getCell(Coordinate::stringFromColumnIndex($position + 1) . '1')->getValue(),
                "La plantilla no trae la columna \"{$key}\" en la posición " . ($position + 1)
            );
        }
        $this->assertNull(
            $sheet->getCell(Coordinate::stringFromColumnIndex($map->count() + 1) . '1')->getValue(),
            'La plantilla trae columnas de más'
        );

        foreach (array_values($rows) as $offset => $values) {
            $line = $offset + 2;

            foreach ($values as $key => $value) {
                $this->assertTrue($map->has($key), "La fila trae \"{$key}\", que no está entre las columnas elegidas");

                $cell = Coordinate::stringFromColumnIndex($map->index($key) + 1) . $line;

                if (is_null($value)) {
                    continue;
                }

                if ($value instanceof DateTimeInterface) {
                    // Celda con formato fecha, como la escribe Excel
                    $sheet->setCellValue($cell, ExcelDate::PHPToExcel($value));
                    $sheet->getStyle($cell)->getNumberFormat()->setFormatCode('dd/mm/yyyy');
                } elseif (is_string($value)) {
                    $sheet->setCellValueExplicit($cell, $value, DataType::TYPE_STRING);
                } else {
                    $sheet->setCellValue($cell, $value);
                }
            }
        }

        $path = tempnam(sys_get_temp_dir(), 'imp') . '.xlsx';
        $this->temp_files[] = $path;
        IOFactory::createWriter($spreadsheet, 'Xlsx')->save($path);

        return new UploadedFile(
            $path,
            'importacion.xlsx',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            null,
            true
        );
    }

    /**
     * Excel armado a mano: encabezados y filas por posición, sin plantilla.
     *
     * @param array<int, string|null>       $headings
     * @param array<int, array<int, mixed>> $rows
     */
    protected function rawFile(array $headings, array $rows): UploadedFile
    {
        $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        foreach (array_merge([$headings], $rows) as $offset => $values) {
            $this->writeRow($sheet, $offset + 1, array_values($values));
        }

        return $this->saveSpreadsheet($spreadsheet);
    }

    /**
     * Rellena un Excel existente (plantilla antigua o archivo exportado)
     * escribiendo las filas por posición desde la línea indicada.
     *
     * @param array<int, array<int, mixed>> $rows
     */
    protected function fillExistingFile(string $path, array $rows, int $first_line = 2): UploadedFile
    {
        $spreadsheet = IOFactory::load($path);
        $sheet = $spreadsheet->getActiveSheet();

        // Quita las filas de ejemplo que traen las plantillas
        $highest = $sheet->getHighestDataRow();
        if ($highest >= $first_line) {
            $sheet->removeRow($first_line, $highest - $first_line + 1);
        }

        foreach ($rows as $offset => $values) {
            $this->writeRow($sheet, $first_line + $offset, array_values($values));
        }

        return $this->saveSpreadsheet($spreadsheet);
    }

    protected function tempPath(): string
    {
        $path = tempnam(sys_get_temp_dir(), 'imp') . '.xlsx';
        $this->temp_files[] = $path;

        return $path;
    }

    private function writeRow($sheet, int $line, array $values): void
    {
        foreach ($values as $position => $value) {
            if (is_null($value)) {
                continue;
            }

            $cell = Coordinate::stringFromColumnIndex($position + 1) . $line;

            if (is_string($value)) {
                $sheet->setCellValueExplicit($cell, $value, DataType::TYPE_STRING);
            } else {
                $sheet->setCellValue($cell, $value);
            }
        }
    }

    private function saveSpreadsheet($spreadsheet): UploadedFile
    {
        $path = $this->tempPath();
        IOFactory::createWriter($spreadsheet, 'Xlsx')->save($path);

        return new UploadedFile(
            $path,
            'importacion.xlsx',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            null,
            true
        );
    }

    /**
     * Ejecuta un importador como lo hace el controlador y devuelve su resumen.
     */
    protected function runImport($import, UploadedFile $file): array
    {
        $import->import($file, null, ExcelType::XLSX);

        return $import->getData();
    }

    // ---------------------------------------------------------------- lectura

    protected function stock(int $item_id, ?int $warehouse_id = null): float
    {
        return (float) ItemWarehouse::where('item_id', $item_id)
            ->where('warehouse_id', $warehouse_id ?: $this->warehouse->id)
            ->value('stock');
    }

    protected function kardexBalance(int $item_id, ?int $warehouse_id = null): float
    {
        return (float) DB::connection('tenant')->table('inventory_kardex')
            ->where('item_id', $item_id)
            ->where('warehouse_id', $warehouse_id ?: $this->warehouse->id)
            ->sum('quantity');
    }

    /**
     * Regla del ledger de stock (rama fix/stock-ledger): el stock del almacén es la
     * suma del kardex que movió stock, y toda fila que deja la importación mueve stock.
     * Sin el ledger (código o tenant sin affects_stock) basta con el saldo del kardex.
     */
    protected function assertLedgerMatchesStock(int $item_id, ?int $warehouse_id = null): void
    {
        $warehouse_id = $warehouse_id ?: $this->warehouse->id;
        $rows = DB::connection('tenant')->table('inventory_kardex')
            ->where('item_id', $item_id)
            ->where('warehouse_id', $warehouse_id);

        $ledger = in_array('affects_stock', (new InventoryKardex())->getFillable(), true)
            && Schema::connection('tenant')->hasColumn('inventory_kardex', 'affects_stock');

        if (!$ledger) {
            $this->assertEquals($this->stock($item_id, $warehouse_id), (float) $rows->sum('quantity'), 'Stock distinto al saldo del kardex');
            return;
        }

        $this->assertSame(0, (clone $rows)->where(function ($query) {
            $query->whereNull('affects_stock')->orWhere('affects_stock', 0);
        })->count(), 'La importación dejó filas de kardex que no mueven stock');

        $this->assertEquals(
            $this->stock($item_id, $warehouse_id),
            (float) (clone $rows)->where('affects_stock', 1)->sum('quantity'),
            'Stock distinto al saldo del ledger'
        );
    }
}
