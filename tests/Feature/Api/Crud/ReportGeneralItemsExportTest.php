<?php

namespace Tests\Feature\Api\Crud;

use App\Models\System\JobBatchingTray;
use App\Models\Tenant\Document;
use App\Models\Tenant\DownloadTray;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemSet;
use Hyn\Tenancy\Contracts\CurrentHostname;
use Hyn\Tenancy\Environment;
use Illuminate\Bus\PendingBatch;
use Illuminate\Contracts\View\View;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\SerializableClosure\SerializableClosure;
use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Facades\Excel;
use Modules\Report\Exports\GeneralItemExport;
use Modules\Report\Exports\Rows\GeneralItemRowBuilder;
use Modules\Report\Helpers\ReportPreloadHelper;
use Modules\Report\Http\Controllers\ReportGeneralItemController;
use Modules\Report\Jobs\ProcessReportGeneralItems;
use PhpOffice\PhpSpreadsheet\IOFactory;
use ZipArchive;

/**
 * Reporte general de productos: PDF en lotes de hasta 3000 lineas, Excel
 * generado por filas (sin Blade) y paridad con la vista anterior.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Crud/ReportGeneralItemsExportTest.php
 */
class ReportGeneralItemsExportTest extends CrudApiTestCase
{
    private $dirs = ['download_tray_xlsx', 'download_tray_pdf', 'download_tray_zip'];

    /** Archivos que ya existian en las carpetas de la bandeja */
    private $before = [];

    /** Lotes de prueba creados en la base system */
    private $batch_ids = [];

    protected function setUp(): void
    {
        parent::setUp();

        foreach ($this->dirs as $dir) {
            $this->before[$dir] = Storage::disk('tenant')->files($dir);
        }
    }

    protected function tearDown(): void
    {
        foreach ($this->batch_ids as $id) {
            DB::connection('system')->table('job_batching_trays')->where('job_batch_id', $id)->delete();
            DB::connection('system')->table('job_batches')->where('id', $id)->delete();
        }

        foreach ($this->dirs as $dir) {
            foreach (array_diff(Storage::disk('tenant')->files($dir), $this->before[$dir] ?? []) as $file) {
                Storage::disk('tenant')->delete($file);
            }
        }

        parent::tearDown();
    }

    // ------------------------------------------------------------------ fixtures

    private function request(string $type, array $document_types, string $format = 'xlsx', array $extra = []): array
    {
        return [
            'type' => $type,
            'format' => $format,
            'document_type_id' => $document_types,
            'date_start' => date('Y-m-d'),
            'date_end' => date('Y-m-d'),
            'person_id' => null,
            'type_person' => $type === 'sale' ? 'customers' : 'suppliers',
            'item_id' => null,
            'brand_id' => null,
            'category_id' => null,
            'web_platform_id' => null,
            'user_type' => null,
            'user_id' => null,
            'apply_conversion_to_pen' => 'false',
        ] + $extra;
    }

    private function newPack(): array
    {
        $pack = $this->newItem(50);
        $pack->forceFill(['is_set' => true, 'description' => 'TEST PACK ' . Str::random(4)])->save();
        $pieces = [$this->newItem(50), $this->newItem(50)];
        foreach ($pieces as $i => $piece) {
            ItemSet::create(['item_id' => $pack->id, 'individual_item_id' => $piece->id, 'quantity' => $i + 2]);
        }

        return [$pack->fresh(), $pieces];
    }

    /**
     * Boleta (03) o factura (01) con una linea y un pago en efectivo.
     */
    private function newInvoice(string $document_type_id, Item $item, float $quantity = 2, float $price = 10): Document
    {
        $total = $quantity * $price;
        $document = $this->documentWithPayments($total, [$this->pay('01', $total)]);

        $series = $document_type_id === '01' ? 'F999' : 'B999';
        $document->forceFill([
            'document_type_id' => $document_type_id,
            'group_id' => $document_type_id === '01' ? '01' : '02',
            'series' => $series,
            'state_type_id' => '05',
            'filename' => 'TEST-' . $document_type_id . '-' . random_int(1000, 9999),
            'additional_information' => 'INFO ' . Str::random(3),
            'reference_data' => 'REF-1',
            'purchase_order' => 'OC-' . random_int(10, 99),
        ])->save();

        $customer = $document->customer;
        $document->forceFill(['customer' => [
            'id' => $customer->id,
            'name' => $customer->name,
            'number' => $customer->number,
            'identity_document_type_id' => $customer->identity_document_type_id,
            'identity_document_type' => ['id' => $customer->identity_document_type_id, 'description' => 'DOC'],
        ]])->save();

        $line = $this->itemLine($item, $quantity, $price, $this->userWarehouseId());
        $line['item'] = array_merge($line['item'], [
            'lots' => [], 'IdLoteSelected' => null, 'model' => null, 'item_code' => '', 'has_igv' => true,
            'item_type_id' => '01', 'currency_type_id' => 'PEN', 'presentation' => [], 'purchase_unit_price' => 0,
        ]);
        $document->items()->create($line);

        return $document->fresh();
    }

    /**
     * Los fixtures guardan el cliente/proveedor sin el tipo de documento que
     * leen las vistas (en datos reales siempre viene).
     */
    private function withIdentityType($record, string $attribute)
    {
        $data = json_decode(json_encode($record->{$attribute}), true);
        $data['identity_document_type'] = ['id' => $data['identity_document_type_id'] ?? '1', 'description' => 'DOC'];
        $record->forceFill([$attribute => $data])->save();

        return $record->fresh();
    }

    private function runJobNow($job): void
    {
        $this->app['auth']->shouldUse('web');
        $job->handle();
    }

    private function openSheet(string $relative_path): array
    {
        $path = Storage::disk('tenant')->path($relative_path);
        $this->assertFileExists($path);

        return IOFactory::load($path)->getActiveSheet()->toArray(null, false, false, false);
    }

    private function tray(string $format): DownloadTray
    {
        return DownloadTray::create([
            'user_id' => $this->user->id,
            'module' => 'REPORT',
            'format' => $format,
            'date_init' => date('Y-m-d H:i:s'),
            'type' => 'TEST',
        ]);
    }

    private function websiteId(): int
    {
        return (int) app(Environment::class)->tenant()->id;
    }

    // ------------------------------------------------------------------ a) PDF por lotes

    public function test_pdf_se_parte_en_lotes_automaticamente_y_el_zip_queda_en_la_bandeja()
    {
        Bus::fake();
        config(['tenant.report_general_items_pdf_chunk' => 1]);
        $this->openCash();
        $item = $this->newItem(100);
        foreach ([1, 2, 3] as $n) {
            $this->newSaleNote(10 * $n, $item, 1);
        }

        $response = $this->api('POST', 'reports/general-items/export', [
            'format' => 'pdf', 'type' => 'sale', 'document_type_id' => ['80'],
            'date_start' => date('Y-m-d'), 'date_end' => date('Y-m-d'),
        ], $this->user);
        $response->assertStatus(202);

        $tray = DownloadTray::findOrFail($response->json('data.id'));
        $this->assertSame('zip', $tray->format);

        Bus::assertBatched(function (PendingBatch $batch) {
            $this->assertCount(3, $batch->jobs);
            $this->assertSame([1, 2, 3], $batch->jobs->map->part->all());
            $this->assertSame([3, 3, 3], $batch->jobs->map->parts->all());
            // rangos de ids disjuntos, en id descendente
            $ranges = $batch->jobs->map(function ($job) {
                return [$job->id_min, $job->id_max];
            })->all();
            $this->assertGreaterThan($ranges[1][1], $ranges[0][0]);
            $this->assertGreaterThan($ranges[2][1], $ranges[1][0]);

            return true;
        });
    }

    public function test_pdf_con_record_chunk_de_5000_se_recorta_al_umbral()
    {
        Bus::fake();
        config(['tenant.report_general_items_pdf_chunk' => 2]);
        $this->openCash();
        $item = $this->newItem(100);
        foreach ([1, 2, 3] as $n) {
            $this->newSaleNote(10 * $n, $item, 1);
        }

        $this->api('POST', 'reports/general-items/export', [
            'format' => 'pdf', 'type' => 'sale', 'document_type_id' => ['80'], 'record_chunk' => 5000,
            'date_start' => date('Y-m-d'), 'date_end' => date('Y-m-d'),
        ], $this->user)->assertStatus(202);

        Bus::assertBatched(function (PendingBatch $batch) {
            return $batch->jobs->count() === 2 && $batch->jobs->first()->limit === 2;
        });
    }

    public function test_excel_sobre_el_tope_de_filas_se_parte_en_lotes_en_zip()
    {
        Bus::fake();
        config(['tenant.report_general_items_xlsx_chunk' => 2]);
        $this->openCash();
        $item = $this->newItem(100);
        foreach ([1, 2, 3] as $n) {
            $this->newSaleNote(10 * $n, $item, 1);
        }

        $response = $this->api('POST', 'reports/general-items/export', [
            'format' => 'xlsx', 'type' => 'sale', 'document_type_id' => ['80'],
            'date_start' => date('Y-m-d'), 'date_end' => date('Y-m-d'),
        ], $this->user);
        $response->assertStatus(202);
        $this->assertSame('zip', DownloadTray::findOrFail($response->json('data.id'))->format);

        Bus::assertBatched(function (PendingBatch $batch) {
            return $batch->jobs->count() === 2 && $batch->jobs->first()->limit === 2;
        });
    }

    public function test_excel_no_manda_las_celdas_a_redis()
    {
        $this->openCash();
        $this->newSaleNote(10, $this->newItem(100), 1);

        $request = $this->request('sale', ['80'], 'xlsx');
        $tray = $this->tray('xlsx');
        $driver_before = config('excel.cache.driver');
        $job = new ProcessReportGeneralItems($tray->id, $this->websiteId(), $request, $this->user->id, 0, 1, false);
        $this->runJobNow($job);

        $this->assertSame('FINISHED', $tray->refresh()->status);
        // El driver 'batch' vuelca las celdas al cache por defecto (Redis) y lo llena
        $this->assertNotSame('batch', config('excel.cache.driver'));
        $this->assertSame($driver_before, config('excel.cache.driver'));
    }

    public function test_pdf_dentro_del_umbral_y_excel_sin_record_chunk_van_en_un_solo_job()
    {
        Queue::fake();
        $this->openCash();
        $this->newSaleNote(10, $this->newItem(100), 1);

        foreach (['pdf', 'xlsx'] as $format) {
            $this->api('POST', 'reports/general-items/export', [
                'format' => $format, 'type' => 'sale', 'document_type_id' => ['80'],
                'date_start' => date('Y-m-d'), 'date_end' => date('Y-m-d'),
            ], $this->user)->assertStatus(202)->assertJsonPath('data.format', $format);
        }

        $this->assertCount(2, Queue::pushed(ProcessReportGeneralItems::class));
    }

    public function test_pdf_real_se_genera_con_piezas_de_pack_y_ubicacion_del_comprobante()
    {
        Queue::fake();
        $this->openCash();
        [$pack] = $this->newPack();
        $this->newInvoice('03', $pack);

        $request = $this->request('sale', ['01', '03'], 'pdf');
        $tray = $this->tray('pdf');
        $job = new ProcessReportGeneralItems($tray->id, $this->websiteId(), $request, $this->user->id, 0, 1, false);
        $this->runJobNow($job);

        $tray->refresh();
        $this->assertSame('FINISHED', $tray->status);
        $content = Storage::disk('tenant')->get($tray->fileRelativePath());
        $this->assertStringStartsWith('%PDF', $content);
    }

    // ------------------------------------------------------------------ b) Excel real

    public function test_excel_real_encabezados_filas_y_piezas_de_pack()
    {
        $this->openCash();
        [$pack, $pieces] = $this->newPack();
        $plain = $this->newItem(100);
        $this->newInvoice('03', $pack, 2, 10);
        $this->newInvoice('01', $plain, 3, 5);

        $request = $this->request('sale', ['01', '03']);
        $tray = $this->tray('xlsx');
        $job = new ProcessReportGeneralItems($tray->id, $this->websiteId(), $request, $this->user->id, 0, 2, false);
        $this->runJobNow($job);

        $tray->refresh();
        $this->assertSame('FINISHED', $tray->status, 'El job no termino (ver el log)');
        $rows = $this->openSheet($tray->fileRelativePath());

        $headings = (new GeneralItemRowBuilder('sale', null, 'false'))->headings();
        $this->assertSame($headings, array_slice($rows[0], 0, count($headings)));
        $this->assertContains('DIST', $headings);

        // 2 lineas + 2 piezas del pack
        $this->assertCount(1 + 4, $rows);

        $col = array_flip($headings);
        $body = array_slice($rows, 1);
        // id descendente: la factura (creada despues) primero
        $this->assertSame('01', (string) $body[0][$col['ID TIPO']]);
        $this->assertSame('1', (string) $body[0][$col['#']]);
        $this->assertSame('B999', $body[1][$col['SERIE']]);
        $this->assertSame('OC-' . substr($body[1][$col['ORDEN DE COMPRA']], 3), $body[1][$col['ORDEN DE COMPRA']]);
        // piezas del pack: numeracion 1..n del bucle interno y prefijos
        $this->assertSame('1', (string) $body[2][$col['#']]);
        $this->assertSame('2', (string) $body[3][$col['#']]);
        $this->assertSame('(Item de pack) - ' . $pieces[0]->description, $body[2][$col['DESCRIPCIÓN']]);
        $this->assertSame('(Item de pack) - ' . $pieces[1]->description, $body[3][$col['DESCRIPCIÓN']]);
        $this->assertSame('2', (string) $body[2][$col['CANTIDAD']]);
        $this->assertSame('3', (string) $body[3][$col['CANTIDAD']]);
        $this->assertStringStartsWith('(pck) ', (string) $body[2][$col['TOTAL']]);
        // los pagos salen en su columna
        $this->assertNotEmpty($body[0][$col['MÉTODO DE PAGO']]);
        $this->assertSame('PEN', trim($body[0][$col['MONEDA']]));
    }

    public function test_excel_de_compras_y_notas_de_venta_corre_el_job_y_cierra_la_bandeja()
    {
        $this->openCash();
        $item = $this->newItem(100);
        $this->withIdentityType($this->newSaleNote(40, $item, 4), 'customer');
        $this->withIdentityType($this->newPurchase(50, $item, 5), 'supplier');

        foreach ([['sale', ['80']], ['purchase', ['01']]] as [$type, $types]) {
            $tray = $this->tray('xlsx');
            $job = new ProcessReportGeneralItems($tray->id, $this->websiteId(), $this->request($type, $types), $this->user->id, 0, 1, false);
            $this->runJobNow($job);
            $tray->refresh();
            $this->assertSame('FINISHED', $tray->status, $type);
            $rows = $this->openSheet($tray->fileRelativePath());
            $this->assertCount(2, $rows, $type);
            $this->assertSame('#', $rows[0][0]);
        }
    }

    // ------------------------------------------------------------------ c) paridad con la vista anterior

    /**
     * @dataProvider parityCases
     */
    public function test_el_excel_nuevo_es_igual_celda_a_celda_al_de_la_vista_anterior(string $type, array $types, string $apply_conversion = 'false')
    {
        $this->openCash();
        [$pack] = $this->newPack();
        $plain = $this->newItem(100);

        if ($type === 'purchase') {
            $this->withIdentityType($this->newPurchase(50, $plain, 5), 'supplier');
            $this->withIdentityType($this->newPurchase(30, $pack, 3), 'supplier');
        } elseif ($types === ['80']) {
            $this->withIdentityType($this->newSaleNote(40, $plain, 4), 'customer');
            $this->withIdentityType($this->newSaleNote(20, $pack, 2), 'customer');
        } else {
            $this->newInvoice('03', $pack, 2, 10);
            $this->newInvoice('01', $plain, 3, 5);
            $this->newInvoice('03', $plain, 1, 7);
        }

        $request = $this->request($type, $types, 'xlsx', ['apply_conversion_to_pen' => $apply_conversion]);
        $document_type_id = $types === ['80'] ? '80' : null;
        $controller = new ReportGeneralItemController();

        // Vista anterior (FromView con Blade)
        $records = $controller->getRecordsItems($request)->latest('id')->get();
        ReportPreloadHelper::preloadGeneralItems($records);
        $old = new class($records, $type, $document_type_id, $apply_conversion) implements FromView {
            use Exportable;

            public function __construct($records, $type, $document_type_id, $apply)
            {
                $this->records = $records;
                $this->type = $type;
                $this->document_type_id = $document_type_id;
                $this->apply = $apply;
            }

            public function view(): View
            {
                return view('report::general_items.report_excel', [
                    'records' => $this->records,
                    'type' => $this->type,
                    'document_type_id' => $this->document_type_id,
                    'request_apply_conversion_to_pen' => $this->apply,
                ]);
            }
        };
        Excel::store($old, 'download_tray_xlsx/parity_old_' . Str::random(6) . '.xlsx', 'tenant');

        // Exportacion nueva
        $query = $controller->getRecordsItems($request);
        ReportPreloadHelper::lightenGeneralItemsQuery($query);
        $new = (new GeneralItemExport())
            ->query($query)
            ->type($type)
            ->document_type_id($document_type_id)
            ->request_apply_conversion_to_pen($apply_conversion);
        Excel::store($new, 'download_tray_xlsx/parity_new_' . Str::random(6) . '.xlsx', 'tenant');

        $files = array_values(array_filter(
            array_diff(Storage::disk('tenant')->files('download_tray_xlsx'), $this->before['download_tray_xlsx']),
            function ($f) {
                return str_contains($f, 'parity_');
            }
        ));
        $this->assertCount(2, $files);
        usort($files, function ($a, $b) {
            return str_contains($a, 'parity_old') ? -1 : 1;
        });

        $old_rows = $this->openSheet($files[0]);
        $new_rows = $this->openSheet($files[1]);

        $this->assertGreaterThan(1, count($new_rows));
        $this->assertSame(count($old_rows), count($new_rows), 'Distinta cantidad de filas');

        $norm = function ($v) {
            if ($v === null) return '';
            $v = trim((string) $v);

            return $v;
        };
        $diffs = [];
        foreach ($old_rows as $r => $old_row) {
            $width = max(count($old_row), count($new_rows[$r]));
            for ($c = 0; $c < $width; $c++) {
                $a = $norm($old_row[$c] ?? null);
                $b = $norm($new_rows[$r][$c] ?? null);
                if ($a === $b) continue;
                if (is_numeric($a) && is_numeric($b) && abs((float) $a - (float) $b) < 0.000001) continue;
                // El lector HTML colapsaba espacios y saltos
                if (preg_replace('/\s+/', ' ', $a) === preg_replace('/\s+/', ' ', $b)) continue;
                $diffs[] = "fila " . ($r + 1) . " col " . ($c + 1) . " ({$old_rows[0][$c]}): vista='" . $a . "' nuevo='" . $b . "'";
            }
        }

        $this->assertSame([], $diffs, implode("\n", $diffs));
    }

    public function parityCases(): array
    {
        return [
            'ventas 01/03' => ['sale', ['01', '03']],
            'nota de venta 80' => ['sale', ['80']],
            'compras' => ['purchase', ['01']],
            'ventas con conversion' => ['sale', ['01', '03'], 'true'],
        ];
    }

    // ------------------------------------------------------------------ d) web: lotes con nombre y formato reales

    public function test_web_xlsx_por_lotes_arma_un_zip_con_nombre_y_los_archivos()
    {
        Bus::fake();
        $this->openCash();
        $item = $this->newItem(100);
        foreach ([1, 2, 3] as $n) {
            $this->newSaleNote(10 * $n, $item, 1);
        }

        $fqdn = app(CurrentHostname::class)->fqdn;
        $request = Request::create('http://' . $fqdn . '/reports/general-items/report', 'POST', $this->request('sale', ['80'], 'xlsx', ['record_chunk' => 2]));

        $response = (new ReportGeneralItemController())->report($request);
        $this->assertTrue($response['success']);

        $tray = DownloadTray::where('user_id', $this->user->id)->latest('id')->first();
        $this->assertSame('zip', $tray->format);
        $this->assertSame('IN_PROCESS', $tray->status);

        $pending = null;
        Bus::assertBatched(function (PendingBatch $batch) use (&$pending) {
            $pending = $batch;

            return $batch->jobs->count() === 2;
        });

        $this->app['auth']->shouldUse('web');
        // job_batching_trays tiene FK a job_batches (base system, fuera de la transaccion del test)
        $batch_id = 'test-batch-' . Str::random(8);
        $this->batch_ids[] = $batch_id;
        DB::connection('system')->table('job_batches')->insert([
            'id' => $batch_id, 'name' => 'test', 'total_jobs' => 2, 'pending_jobs' => 2, 'failed_jobs' => 0,
            'failed_job_ids' => '[]', 'options' => serialize([]), 'created_at' => time(),
        ]);
        foreach ($pending->jobs as $job) {
            $job->withBatchId($batch_id);
            $job->handle();
        }
        $this->assertSame(2, JobBatchingTray::where('job_batch_id', $batch_id)->count());

        $batch = \Mockery::mock(\Illuminate\Bus\Batch::class);
        $batch->id = $batch_id;
        $callbacks = $pending->thenCallbacks();
        $this->assertNotEmpty($callbacks);
        foreach ($callbacks as $callback) {
            $callback = $callback instanceof SerializableClosure ? $callback->getClosure() : $callback;
            $callback($batch);
        }

        $tray->refresh();
        $this->assertSame('FINISHED', $tray->status);
        $this->assertSame('zip', $tray->format);
        $this->assertMatchesRegularExpression('/^ventas_report_general_items_\d{14}-' . $this->user->id . '$/', $tray->file_name);

        $zip_path = Storage::disk('tenant')->path($tray->fileRelativePath());
        $this->assertFileExists($zip_path);
        $zip = new ZipArchive();
        $this->assertTrue($zip->open($zip_path));
        $this->assertSame(2, $zip->numFiles);
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $this->assertMatchesRegularExpression('/_parte_\d_de_2-' . $this->user->id . '\.xlsx$/', $zip->getNameIndex($i));
        }
        $zip->close();
        $this->assertSame(0, JobBatchingTray::where('job_batch_id', $batch_id)->count());
    }
}
