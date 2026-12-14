<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\DocumentPayment;
use App\Models\Tenant\DownloadTray;
use App\Models\Tenant\Module;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\User;
use Hyn\Tenancy\Environment;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Modules\Finance\Jobs\ProcessGlobalPaymentReport;
use Modules\Finance\Jobs\ProcessMovementsReport;
use Modules\Inventory\Jobs\ProcessInventoryReport;
use Modules\Inventory\Jobs\ProcessReportKardex;
use Modules\Report\Jobs\ProcessDocumentReport;
use Modules\Report\Jobs\ProcessPurchaseReport;
use Modules\Report\Jobs\ProcessReportGeneralItems;
use Modules\Report\Jobs\ProcessReportMassiveDocuments;
use Modules\Report\Jobs\ProcessReportSalesConsolidated;

/**
 * Reportes en cola (POST /api/reports/{tipo}/export) y bandeja de descargas
 * (/api/download-tray), más el control de dueño de la bandeja web.
 */
class ReportExportTest extends CrudApiTestCase
{
    /** Archivos generados por los jobs que se corren de verdad (se borran al final) */
    private $generated = [];

    /** Rango sin movimientos: los conteos previos al despacho no arman batches */
    private const EMPTY_RANGE = ['date_start' => '2001-01-01', 'date_end' => '2001-01-31'];

    protected function tearDown(): void
    {
        foreach ($this->generated as $path) {
            Storage::disk('tenant')->delete($path);
        }

        parent::tearDown();
    }

    private function websiteId(): int
    {
        return (int) app(Environment::class)->tenant()->id;
    }

    /**
     * 202 con la fila IN_PROCESS del usuario; devuelve la fila.
     */
    private function assertQueued($response, User $user, string $report, string $module, string $format): DownloadTray
    {
        $response->assertStatus(202)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'IN_PROCESS')
            ->assertJsonPath('data.ready', false)
            ->assertJsonPath('data.report', $report)
            ->assertJsonPath('data.module', $module)
            ->assertJsonPath('data.format', $format)
            ->assertJsonPath('data.user_id', $user->id)
            ->assertJsonPath('data.download_url', null);

        $tray = DownloadTray::findOrFail($response->json('data.id'));
        $this->assertSame('IN_PROCESS', $tray->status);
        $this->assertSame($user->id, $tray->user_id);

        return $tray;
    }

    private function pushedJob(string $class)
    {
        $jobs = Queue::pushed($class);
        $this->assertCount(1, $jobs, "Se esperaba un {$class} en la cola");

        return $jobs->first();
    }

    /**
     * Corre el job como el worker: con el guard web por defecto (los jobs
     * llaman Auth::loginUsingId, que el TokenGuard de la petición no tiene).
     */
    private function runJob($job): void
    {
        $this->app['auth']->shouldUse('web');
        $job->handle();
    }

    private function tray(User $user, array $attributes = []): DownloadTray
    {
        return DownloadTray::create(array_merge([
            'user_id' => $user->id,
            'module' => 'REPORT',
            'format' => 'pdf',
            'date_init' => date('Y-m-d H:i:s'),
            'type' => 'TEST BANDEJA',
        ], $attributes));
    }

    // ------------------------------------------------------------------ despacho por tipo

    public function test_ventas_despacha_el_job_con_el_alcance_del_vendedor()
    {
        Queue::fake();

        $response = $this->api('POST', 'reports/documents/export', [
            'format' => 'pdf',
            'date_start' => '2026-01-01',
            'date_end' => '2026-01-31',
            'document_type_id' => '01',
            'columns' => ['total', 'user_seller'],
        ], $this->user);

        $tray = $this->assertQueued($response, $this->user, 'documents', 'REPORT', 'pdf');

        Queue::assertPushed(ProcessDocumentReport::class, function ($job) use ($tray) {
            return $job->tray_id === $tray->id
                && $job->website_id === $this->websiteId()
                && $job->filters['session_user_id'] === $this->user->id
                && $job->filters['period'] === 'between_dates'
                && $job->filters['date_start'] === '2026-01-01'
                && $job->filters['date_end'] === '2026-01-31'
                && $job->filters['document_type_id'] === '01'
                && $job->filters['class_type_records'] === \App\Models\Tenant\Document::class
                && (int) $job->filters['establishment_id_for_format'] === (int) $this->user->establishment_id
                && $job->columns->total->visible === true
                && $job->columns->quote->visible === false;
        });
    }

    public function test_notas_de_venta_usan_el_reporte_de_ventas_con_tipo_80()
    {
        Queue::fake();

        $response = $this->api('POST', 'reports/sale-notes/export', ['format' => 'xlsx'] + self::EMPTY_RANGE, $this->user);
        $tray = $this->assertQueued($response, $this->user, 'sale-notes', 'REPORT', 'xlsx');

        $job = $this->pushedJob(ProcessDocumentReport::class);
        $this->assertSame($tray->id, $job->tray_id);
        $this->assertSame('80', $job->filters['document_type_id']);
        $this->assertSame(SaleNote::class, $job->filters['class_type_records']);
        $this->assertSame($this->user->id, $job->filters['session_user_id']);
        // Columnas por defecto del web
        $this->assertTrue($job->columns->total->visible);
        $this->assertFalse($job->columns->guides->visible);
    }

    public function test_compras_despacha_su_job()
    {
        Queue::fake();

        $response = $this->api('POST', 'reports/purchases/export', [
            'format' => 'pdf',
            'document_type_id' => '01',
        ] + self::EMPTY_RANGE, $this->user);
        $tray = $this->assertQueued($response, $this->user, 'purchases', 'REPORT', 'pdf');

        Queue::assertPushed(ProcessPurchaseReport::class, function ($job) use ($tray) {
            return $job->tray_id === $tray->id
                && $job->website_id === $this->websiteId()
                && $job->filters['session_user_id'] === $this->user->id
                && $job->filters['type_person'] === 'suppliers'
                && $job->filters['document_type_id'] === '01'
                && $job->filters['date_start'] === self::EMPTY_RANGE['date_start'];
        });
    }

    public function test_items_generales_despacha_con_el_usuario_de_la_peticion_no_el_del_filtro()
    {
        Queue::fake();

        $response = $this->api('POST', 'reports/general-items/export', [
            'format' => 'xlsx',
            'type' => 'sale',
            'document_type_id' => ['01', '03'],
            'user_type' => 'CREADOR',
            'user_id' => $this->admin->id,
        ] + self::EMPTY_RANGE, $this->user);
        $tray = $this->assertQueued($response, $this->user, 'general-items', 'REPORT', 'xlsx');

        $job = $this->pushedJob(ProcessReportGeneralItems::class);
        $this->assertSame($tray->id, $job->tray_id);
        $this->assertSame($this->websiteId(), $job->website_id);
        // El job inicia sesión con este usuario (alcance whereTypeUser)
        $this->assertSame($this->user->id, $job->user_id);
        $this->assertFalse($job->is_batching);
        $this->assertSame(['01', '03'], $job->request['document_type_id']);
        $this->assertSame($this->admin->id, $job->request['user_id']);
        $this->assertSame('sale', $job->request['type']);
        $this->assertSame('xlsx', $job->request['format']);
    }

    public function test_consolidado_despacha_siempre_a_la_cola()
    {
        Queue::fake();

        $response = $this->api('POST', 'reports/sales-consolidated/export', [
            'format' => 'pdf',
            'export_mode' => 'totals',
            'document_type_id' => ['01', '80'],
            'user_id' => [$this->user->id],
        ] + self::EMPTY_RANGE, $this->user);
        $tray = $this->assertQueued($response, $this->user, 'sales-consolidated', 'REPORT', 'pdf');

        Queue::assertPushed(ProcessReportSalesConsolidated::class, function ($job) use ($tray) {
            return $job->tray_id === $tray->id
                && $job->website_id === $this->websiteId()
                && $job->user_id === $this->user->id
                && $job->export_mode === 'totals'
                && $job->format === 'pdf'
                && $job->report_source === 'sales'
                && $job->request['date_range_type_id'] === 'date_of_issue'
                && $job->request['user_id'] === json_encode([$this->user->id])
                && $job->request['user_type'] === 'CREADOR';
        });
    }

    public function test_descarga_masiva_despacha_con_el_usuario_de_la_peticion()
    {
        Queue::fake();

        $response = $this->api('POST', 'reports/massive-documents/export', [
            'document_types' => ['01', '80'],
            'paper' => 'ticket',
            'number_from' => 1,
            'number_to' => 50,
        ] + self::EMPTY_RANGE, $this->user);
        $tray = $this->assertQueued($response, $this->user, 'massive-documents', 'REPORT', 'pdf');

        $job = $this->pushedJob(ProcessReportMassiveDocuments::class);
        $this->assertSame($tray->id, $job->tray_id);
        $this->assertSame($this->websiteId(), $job->website_id);
        $this->assertSame(['01', '80'], $job->document_types);
        $this->assertSame($this->user->id, $job->params->user_id);
        $this->assertSame('ticket', $job->params->height);
        $this->assertSame(1, $job->params->min);
        $this->assertSame(50, $job->params->max);
        $this->assertFalse($job->is_batching);
    }

    public function test_kardex_despacha_con_el_saldo_inicial_y_el_almacen_del_usuario()
    {
        Queue::fake();
        $item = $this->newItem(7);
        $warehouse_id = $this->userWarehouseId();

        $response = $this->api('POST', 'reports/kardex/export', [
            'item_id' => $item->id,
            'date_start' => date('Y-m-d', strtotime('+1 day')),
            'date_end' => date('Y-m-d', strtotime('+2 days')),
        ], $this->user);
        $tray = $this->assertQueued($response, $this->user, 'kardex', 'INVENTORY', 'pdf');

        $job = $this->pushedJob(ProcessReportKardex::class);
        $this->assertSame($tray->id, $job->tray_id);
        $this->assertSame($this->websiteId(), $job->website_id);
        $this->assertSame($this->user->id, $job->user_id);
        $this->assertSame($warehouse_id, (int) $job->warehouse_id);
        $this->assertSame($item->id, $job->request['item_id']);
        $this->assertFalse($job->is_batching);
        $this->assertGreaterThanOrEqual(1, $job->limit);
        // Todo el stock inicial queda antes del rango: es el saldo de arranque
        $this->assertEquals(7, $job->request['initial_balance']);
    }

    public function test_kardex_de_almacen_de_otro_establecimiento_403_para_vendedor()
    {
        Queue::fake();
        [, $warehouse] = $this->shiftedEstablishment();
        $item = $this->newItem(0);

        $this->api('POST', 'reports/kardex/export', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
        ], $this->user)->assertStatus(403);

        // El administrador sí puede
        $this->api('POST', 'reports/kardex/export', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
        ])->assertStatus(202);

        Queue::assertPushed(ProcessReportKardex::class, 1);
    }

    public function test_inventario_despacha_su_job()
    {
        Queue::fake();
        $warehouse_id = $this->userWarehouseId();

        $response = $this->api('POST', 'reports/inventory/export', [
            'format' => 'xlsx',
            'warehouse_id' => $warehouse_id,
            'filter' => '02',
        ]);
        $tray = $this->assertQueued($response, $this->admin, 'inventory', 'INVENTORY', 'xlsx');

        Queue::assertPushed(ProcessInventoryReport::class, function ($job) use ($tray, $warehouse_id) {
            return $job->tray_id === $tray->id
                && $job->website_id === $this->websiteId()
                && $job->warehouse_id === $warehouse_id
                && $job->filter === '02';
        });
    }

    public function test_movimientos_financieros_despacha_con_modulo_finance()
    {
        Queue::fake();

        $response = $this->api('POST', 'reports/finance-movements/export', [
            'last_cash_opening' => true,
        ] + self::EMPTY_RANGE, $this->user);
        // Solo Excel: el formato es opcional
        $tray = $this->assertQueued($response, $this->user, 'finance-movements', 'FINANCE', 'xlsx');

        Queue::assertPushed(ProcessMovementsReport::class, function ($job) use ($tray) {
            return $job->tray_id === $tray->id
                && $job->website_id === $this->websiteId()
                && $job->params->user_id === $this->user->id
                && $job->params->type === 'seller'
                && $job->params->last_cash_opening === 'true'
                && $job->params->period === 'between_dates';
        });
    }

    public function test_pagos_despacha_con_tipo_y_destino_traducidos()
    {
        Queue::fake();

        $response = $this->api('POST', 'reports/global-payments/export', [
            'format' => 'xlsx',
            'payment_type' => 'document',
            'bank_account_id' => $this->bank->id,
        ] + self::EMPTY_RANGE, $this->user);
        $tray = $this->assertQueued($response, $this->user, 'global-payments', 'FINANCE', 'xlsx');

        Queue::assertPushed(ProcessGlobalPaymentReport::class, function ($job) use ($tray) {
            return $job->tray_id === $tray->id
                && $job->website_id === $this->websiteId()
                && $job->params['user_id'] === $this->user->id
                && $job->params['payment_type'] === DocumentPayment::class
                && $job->params['destination_type'] === BankAccount::class . '::' . $this->bank->id;
        });

        // El PDF de pagos no existe en el job: se rechaza
        $this->api('POST', 'reports/global-payments/export', ['format' => 'pdf'] + self::EMPTY_RANGE, $this->user)
            ->assertStatus(422)->assertJsonValidationErrors(['format'], 'message');
    }

    // ------------------------------------------------------------------ validación y permisos

    public function test_filtros_invalidos_422_sin_crear_fila()
    {
        Queue::fake();
        $before = DownloadTray::count();

        $this->api('POST', 'reports/documents/export', ['format' => 'docx', 'date_start' => '2026-02-10', 'date_end' => '2026-02-01'], $this->user)
            ->assertStatus(422)->assertJsonValidationErrors(['format', 'date_end'], 'message');
        $this->api('POST', 'reports/general-items/export', ['format' => 'pdf'] + self::EMPTY_RANGE, $this->user)
            ->assertStatus(422)->assertJsonValidationErrors(['type'], 'message');
        $this->api('POST', 'reports/kardex/export', [], $this->user)
            ->assertStatus(422)->assertJsonValidationErrors(['item_id'], 'message');
        $this->api('POST', 'reports/sales-consolidated/export', ['format' => 'xlsx', 'export_mode' => 'ticket'] + self::EMPTY_RANGE, $this->user)
            ->assertStatus(422)->assertJsonValidationErrors(['export_mode'], 'message');
        $this->api('POST', 'reports/massive-documents/export', ['number_from' => 9, 'number_to' => 3] + self::EMPTY_RANGE, $this->user)
            ->assertStatus(422)->assertJsonValidationErrors(['number_to'], 'message');
        $this->api('POST', 'reports/documents/export', ['format' => 'pdf', 'columns' => ['no_existe']] + self::EMPTY_RANGE, $this->user)
            ->assertStatus(422)->assertJsonValidationErrors(['columns.0'], 'message');

        $this->assertSame($before, DownloadTray::count());
        Queue::assertNothingPushed();
    }

    public function test_usuario_sin_el_modulo_del_reporte_403()
    {
        Queue::fake();
        // Con módulos asignados debe tener el del reporte (RedirectModule del web)
        $this->user->modules()->attach(Module::where('value', 'documents')->value('id'));

        $this->api('POST', 'reports/documents/export', ['format' => 'pdf'] + self::EMPTY_RANGE, $this->user)
            ->assertStatus(403);

        $this->user->modules()->attach(Module::where('value', 'reports')->value('id'));
        $this->api('POST', 'reports/documents/export', ['format' => 'pdf'] + self::EMPTY_RANGE, $this->user)
            ->assertStatus(202);
        // Inventario sigue cerrado para él
        $this->api('POST', 'reports/inventory/export', ['format' => 'pdf'], $this->user)
            ->assertStatus(403);
    }

    // ------------------------------------------------------------------ jobs reales

    public function test_notas_de_venta_excel_generado_y_descargado()
    {
        Queue::fake();
        $this->openCash();
        $sale_note = $this->newSaleNote(30);

        $response = $this->api('POST', 'reports/sale-notes/export', [
            'format' => 'xlsx',
            'date_start' => date('Y-m-d'),
            'date_end' => date('Y-m-d'),
        ], $this->user);
        $tray = $this->assertQueued($response, $this->user, 'sale-notes', 'REPORT', 'xlsx');

        // Antes de que el worker lo procese: 409
        $this->api('GET', "download-tray/{$tray->id}/download", [], $this->user)
            ->assertStatus(409)->assertJsonPath('status', 'IN_PROCESS');

        $this->runJob($this->pushedJob(ProcessDocumentReport::class));

        $tray->refresh();
        $this->assertSame('FINISHED', $tray->status, 'El job no terminó (ver el log)');
        $this->generated[] = $tray->fileRelativePath();
        $this->assertTrue(Storage::disk('tenant')->exists($tray->fileRelativePath()));

        $this->api('GET', "download-tray/{$tray->id}", [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.status', 'FINISHED')
            ->assertJsonPath('data.ready', true)
            ->assertJsonPath('data.file_name', $tray->file_name . '.xlsx');

        $download = $this->api('GET', "download-tray/{$tray->id}/download", [], $this->user);
        $download->assertOk();
        $this->assertStringStartsWith('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', $download->headers->get('Content-Type'));
        $this->assertNotNull($sale_note->id);
    }

    public function test_compras_pdf_generado_y_descargado()
    {
        Queue::fake();
        $purchase = $this->newPurchase(118);
        $purchase->forceFill(['date_of_due' => date('Y-m-d')])->save();

        $response = $this->api('POST', 'reports/purchases/export', [
            'format' => 'pdf',
            'date_start' => date('Y-m-d'),
            'date_end' => date('Y-m-d'),
        ], $this->user);
        $tray = $this->assertQueued($response, $this->user, 'purchases', 'REPORT', 'pdf');

        $this->runJob($this->pushedJob(ProcessPurchaseReport::class));

        $tray->refresh();
        $this->assertSame('FINISHED', $tray->status, 'El job no terminó (ver el log)');
        $this->generated[] = $tray->fileRelativePath();
        $this->assertTrue(Storage::disk('tenant')->exists($tray->fileRelativePath()));

        $download = $this->api('GET', "download-tray/{$tray->id}/download", [], $this->user);
        $download->assertOk();
        $this->assertSame('application/pdf', $download->headers->get('Content-Type'));

        // Otro vendedor no la descarga
        $this->api('GET', "download-tray/{$tray->id}/download", [], $this->makeUser('seller'))->assertStatus(403);
        // El administrador sí
        $this->api('GET', "download-tray/{$tray->id}/download")->assertOk();
    }

    public function test_kardex_pdf_generado_con_job_sin_batch()
    {
        Queue::fake();
        $item = $this->newItem(4);

        $response = $this->api('POST', 'reports/kardex/export', ['item_id' => $item->id], $this->user);
        $tray = $this->assertQueued($response, $this->user, 'kardex', 'INVENTORY', 'pdf');

        $this->runJob($this->pushedJob(ProcessReportKardex::class));

        $tray->refresh();
        $this->assertSame('FINISHED', $tray->status);
        $this->generated[] = $tray->fileRelativePath();
        $this->assertTrue($tray->fileExists());
        $this->assertSame('application/pdf', $this->api('GET', "download-tray/{$tray->id}/download", [], $this->user)
            ->assertOk()->headers->get('Content-Type'));
    }

    // ------------------------------------------------------------------ bandeja

    public function test_listado_solo_propio_y_admin_ve_todo()
    {
        $other = $this->makeUser('seller');
        $mine = $this->tray($this->user);
        $mine_finished = $this->tray($this->user, ['status' => 'FINISHED', 'module' => 'FINANCE']);
        $foreign = $this->tray($other);

        $ids = collect($this->api('GET', 'download-tray?limit=100', [], $this->user)->assertOk()->json('data'))->pluck('id');
        $this->assertTrue($ids->contains($mine->id));
        $this->assertTrue($ids->contains($mine_finished->id));
        $this->assertFalse($ids->contains($foreign->id));
        // Un vendedor no puede ver los de otro con ?user_id
        $ids = collect($this->api('GET', "download-tray?limit=100&user_id={$other->id}", [], $this->user)->json('data'))->pluck('id');
        $this->assertFalse($ids->contains($foreign->id));

        // Filtros
        $this->api('GET', 'download-tray?status=FINISHED', [], $this->user)
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $mine_finished->id);
        $this->api('GET', 'download-tray?module=FINANCE', [], $this->user)
            ->assertJsonCount(1, 'data');
        $this->api('GET', 'download-tray?date=' . date('Y-m-d') . '&limit=100', [], $this->user)
            ->assertJsonCount(2, 'data');
        $this->api('GET', 'download-tray?date=2001-01-01', [], $this->user)
            ->assertJsonCount(0, 'data');
        $this->api('GET', 'download-tray?status=X', [], $this->user)->assertStatus(422);

        // Cursor
        $page = $this->api('GET', 'download-tray?limit=1', [], $this->user)->assertOk();
        $this->assertTrue($page->json('pagination.has_more'));
        $this->api('GET', 'download-tray?limit=1&cursor=' . $page->json('pagination.next_cursor'), [], $this->user)
            ->assertOk()->assertJsonPath('data.0.id', $mine->id);

        // Admin: todos, o los de un usuario
        $ids = collect($this->api('GET', 'download-tray?limit=100')->assertOk()->json('data'))->pluck('id');
        $this->assertTrue($ids->contains($foreign->id));
        $this->api('GET', "download-tray?user_id={$other->id}")
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $foreign->id);
    }

    public function test_estado_y_descarga_de_otro_403_inexistente_404_y_estados_409()
    {
        $other = $this->makeUser('seller');
        $foreign = $this->tray($other);
        $failed = $this->tray($this->user, ['status' => 'ERROR']);
        $missing = $this->tray($this->user, ['status' => 'FINISHED', 'path' => 'download_tray_pdf', 'file_name' => 'TEST_NO_EXISTE_' . uniqid()]);

        $this->api('GET', "download-tray/{$foreign->id}", [], $this->user)->assertStatus(403);
        $this->api('GET', "download-tray/{$foreign->id}/download", [], $this->user)->assertStatus(403);
        $this->api('GET', "download-tray/{$foreign->id}")->assertOk()->assertJsonPath('data.user_id', $other->id);

        $this->api('GET', 'download-tray/999999999', [], $this->user)->assertStatus(404);
        $this->api('GET', 'download-tray/999999999/download', [], $this->user)->assertStatus(404);

        $this->api('GET', "download-tray/{$failed->id}/download", [], $this->user)
            ->assertStatus(409)->assertJsonPath('status', 'ERROR');

        // Terminado pero sin archivo en el disco
        $this->api('GET', "download-tray/{$missing->id}/download", [], $this->user)->assertStatus(404);
    }

    // ------------------------------------------------------------------ web

    public function test_bandeja_web_filtra_por_dueno()
    {
        $other = $this->makeUser('seller');
        $mine = $this->tray($this->user);
        $foreign = $this->tray($other, ['status' => 'FINISHED', 'path' => 'download_tray_pdf', 'file_name' => 'TEST_WEB_' . uniqid()]);

        $ids = collect($this->actingAs($this->user, 'web')->getJson('/reports/download-tray/records')->assertOk()->json('data'))->pluck('id');
        $this->assertTrue($ids->contains($mine->id));
        $this->assertFalse($ids->contains($foreign->id));

        $this->actingAs($this->user, 'web')->get("/reports/download-tray/download/{$foreign->id}")->assertStatus(403);
        $this->actingAs($this->user, 'web')->get('/reports/download-tray/download/999999999')->assertStatus(404);

        $ids = collect($this->actingAs($this->admin, 'web')->getJson('/reports/download-tray/records')->assertOk()->json('data'))->pluck('id');
        $this->assertTrue($ids->contains($foreign->id));
        // Del administrador, pero sin archivo: 404 en vez de un error 500
        $this->actingAs($this->admin, 'web')->get("/reports/download-tray/download/{$foreign->id}")->assertStatus(404);
    }
}
