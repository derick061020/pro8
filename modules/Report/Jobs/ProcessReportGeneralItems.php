<?php

namespace Modules\Report\Jobs;

use App\CoreFacturalo\Helpers\Storage\StorageDocument;
use App\Models\System\JobBatchingTray;
use App\Traits\JobReportTrait;
use Illuminate\Bus\Queueable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Bus\Batchable;
use Illuminate\Foundation\Bus\Dispatchable;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Hyn\Tenancy\Environment;
use Illuminate\Support\Facades\Log;
use Modules\Report\Exports\GeneralItemExport;
use Modules\Report\Helpers\ReportPreloadHelper;
use Modules\Report\Http\Controllers\ReportGeneralItemController;
use Modules\Report\Http\Resources\GeneralItemCollection;

class ProcessReportGeneralItems implements ShouldQueue
{
    use Batchable, Dispatchable, InteractsWithQueue, Queueable, SerializesModels, StorageDocument, JobReportTrait;

    /** Un reporte grande no debe cortarse a los 60/120 s del worker */
    public $timeout = 1800;

    /** Si falla se marca ERROR en la bandeja; reintentar solo repetiria el trabajo */
    public $tries = 1;

    public $tray_id;
    public $website_id;
    public $request;
    public $user_id;
    public $offset;
    public $limit;
    public $is_batching;

    /** Rango de ids de linea (inclusive) que cubre este job; null = se calcula con offset/limit */
    public $id_min;
    public $id_max;

    /** Numero de parte y total de partes (solo en lotes) */
    public $part;
    public $parts;

    public function __construct($tray_id, $website_id, $request, $user_id, $offset = 0, $limit = 0, $is_batching = false, $id_min = null, $id_max = null, $part = null, $parts = null)
    {
        $this->tray_id = $tray_id;
        $this->website_id = $website_id;
        $this->request = $request;
        $this->user_id = $user_id;
        $this->offset = $offset;
        $this->limit = $limit;
        $this->is_batching = $is_batching;
        $this->id_min = $id_min;
        $this->id_max = $id_max;
        $this->part = $part;
        $this->parts = $parts;

        // Cola dedicada opcional; sin configurar se usa la cola por defecto
        $queue = config('tenant.report_general_items_queue');
        if ($queue) {
            $this->onQueue($queue);
        }
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        ini_set('memory_limit', '1024M');
        ini_set("pcre.backtrack_limit", "5000000");
        set_time_limit(0);

        // Otro lote del mismo reporte ya fallo: no gastar memoria en este
        if ($this->batch() && $this->batch()->cancelled()) {
            return;
        }

        try {
        $batchId = $this->batchId;
        $website = $this->findWebsite($this->website_id);
        $tenancy = app(Environment::class);
        $tenancy->tenant($website);

        $this->login($this->user_id);

        $query = $this->buildQuery();

        // Las vistas solo distinguen si es el reporte de notas de venta. Con la
        // seleccion multiple llega un array, y comparado contra '80' siempre
        // daria falso.
        $document_type_id = ReportGeneralItemController::isSaleNoteReport($this->request['document_type_id'] ?? null) ? '80' : null;
        $request_apply_conversion_to_pen = $this->request['apply_conversion_to_pen'] ?? null;
        $type = $this->request['type'];
        $type_prefix = ($type == 'sale') ? 'ventas_' : 'compras_';

        $tray = $this->findDownloadTray($this->tray_id);
        $path = $this->getReportPath($this->request['format']);
        $format = $this->request['format'];
        $filename = $type_prefix . 'report_general_items_' . date('YmdHis');
        if ($this->is_batching && $this->part) {
            $filename .= '_parte_' . $this->part . '_de_' . $this->parts;
        }
        $filename .= '-' . $tray->user_id;

        // Memo del costo de compra por producto y fecha mientras dura el job
        GeneralItemCollection::enablePurchasePriceCache();

        if ($format == 'pdf') {
            $records = $query->get();
            // Comprobante, producto, almacen y piezas de pack: una carga por lote en lugar de una consulta por fila
            ReportPreloadHelper::preloadGeneralItems($records);
            ReportPreloadHelper::preloadGeneralItemsPacks($records);

            $pdf = PDF::loadView('report::general_items.report_pdf', compact("records", "type", "document_type_id", "request_apply_conversion_to_pen"))->setPaper('a4', 'landscape');
            $this->uploadStorage($filename, $pdf->output(), $path);

            unset($pdf, $records);
        } else if ($format== 'xlsx') {
            // Celdas en memoria (driver por defecto). No usar el driver 'batch':
            // vuelca las celdas al store de cache por defecto (Redis) y con miles
            // de filas llena Redis (OOM command not allowed ... maxmemory).
            // El tope de filas por archivo lo pone GeneralItemsReportDispatcher.
            ini_set('memory_limit', '1536M');

            $generalItemExport = new GeneralItemExport();
            $generalItemExport
                ->query($query)
                ->type($type)
                ->document_type_id($document_type_id)
                ->request_apply_conversion_to_pen($request_apply_conversion_to_pen);

            $generalItemExport->store(DIRECTORY_SEPARATOR.$path.DIRECTORY_SEPARATOR.$filename.'.'.$format, 'tenant');

            unset($generalItemExport);
        }

        if ($this->is_batching) {
            JobBatchingTray::create([
                'job_batch_id' => $batchId,
                'generated_filename' => $filename.'.'.$format
            ]);
        } else {
            $tray->file_name = $filename;
            $tray->date_end = date('Y-m-d H:i:s');
            $tray->status = 'FINISHED';
            $tray->path = $path;
            $tray->save();
        }



        } catch (\Throwable $th) {
            if ($this->batch()) {
                $this->batch()->cancel();
            }
            $tray = $this->findDownloadTray($this->tray_id);
            $tray->status = 'ERROR';
            $tray->save();
            $this->fail($th);
        } finally {
            GeneralItemCollection::disablePurchasePriceCache();
        }
    }

    /**
     * Lineas de este job: el filtro del reporte con un with liviano (sin las
     * lineas de cada comprobante) y acotado a su rango de ids.
     */
    protected function buildQuery()
    {
        $controller = new ReportGeneralItemController();
        $query = $controller->getRecordsItems($this->request);
        $table = $query->getModel()->getTable();

        $min = $this->id_min;
        $max = $this->id_max;

        if ($min === null || $max === null) {
            // Sin rango (despacho simple o payload anterior): el tramo offset/limit
            // del listado en id descendente, resuelto una vez en ids.
            $ids = (clone $query)->reorder()->orderByDesc($table . '.id')->pluck($table . '.id');
            $ids = $this->limit > 0 ? $ids->slice((int) $this->offset, (int) $this->limit) : $ids->take(0);
            $min = $ids->min();
            $max = $ids->max();
        }

        if ($min === null || $max === null) {
            $query->whereRaw('0 = 1');
        } else {
            $query->whereBetween($table . '.id', [$min, $max]);
        }

        ReportPreloadHelper::lightenGeneralItemsQuery($query);

        return $query->reorder()->orderByDesc($table . '.id');
    }

    public function failed(\Throwable $exception)
    {
        Log::error($exception->getMessage());
        $tray = $this->findDownloadTray($this->tray_id);
        $tray->status = 'ERROR';
        $tray->save();
    }
}
