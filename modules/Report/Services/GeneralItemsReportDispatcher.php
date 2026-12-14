<?php

namespace Modules\Report\Services;

use App\Models\Tenant\DownloadTray;
use App\Traits\JobReportTrait;
use Illuminate\Bus\Batch;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Log;
use Modules\Report\Http\Controllers\ReportGeneralItemController;
use Modules\Report\Jobs\ProcessReportGeneralItems;

/**
 * Despacho del reporte general de productos, comun al panel web
 * (ReportGeneralItemController@report) y a la API (ReportExportService).
 *
 * - PDF: nunca mas de PDF_CHUNK lineas por archivo; si el total lo pasa se
 *   parte solo en lotes y el resultado es un zip.
 * - Excel: un solo archivo hasta XLSX_CHUNK lineas (o el record_chunk que
 *   pida el usuario); si lo pasa se parte en lotes y el resultado es un zip.
 *   Las celdas van en memoria (~30 KB por fila de 45 columnas), asi que el
 *   tope acota la memoria del job.
 */
class GeneralItemsReportDispatcher
{
    use JobReportTrait;

    /** Tope de lineas por PDF cuando no hay config('tenant.report_general_items_pdf_chunk') */
    public const PDF_CHUNK = 3000;

    /** Tope de lineas por Excel cuando no hay config('tenant.report_general_items_xlsx_chunk') */
    public const XLSX_CHUNK = 30000;

    public static function xlsxChunk(): int
    {
        return max(1, (int) config('tenant.report_general_items_xlsx_chunk', self::XLSX_CHUNK));
    }

    public static function pdfChunk(): int
    {
        return max(1, (int) config('tenant.report_general_items_pdf_chunk', self::PDF_CHUNK));
    }

    /**
     * Lineas por archivo para el formato; null = un solo archivo.
     */
    public static function chunkFor(string $format, $record_chunk): ?int
    {
        $record_chunk = $record_chunk ? (int) $record_chunk : null;

        if ($format === 'pdf') {
            return min($record_chunk ?: self::pdfChunk(), self::pdfChunk());
        }

        return min($record_chunk ?: self::xlsxChunk(), self::xlsxChunk());
    }

    /**
     * @param  array $request filtros del reporte (incluye type y format)
     */
    public function dispatch(DownloadTray $tray, array $request, int $user_id, int $website_id, $record_chunk = null): void
    {
        $controller = new ReportGeneralItemController();
        $query = $controller->getRecordsItems($request);
        // El conteo respeta el alcance del usuario de la peticion (whereTypeUser)
        $total = (clone $query)->count();

        $format = $request['format'];
        $chunk = self::chunkFor($format, $record_chunk);

        if (!$chunk || $total <= $chunk) {
            ProcessReportGeneralItems::dispatch($tray->id, $website_id, $request, $user_id, 0, $total, false);

            return;
        }

        $tray->format = 'zip';
        $tray->save();

        // Lotes por rango de ids (el reporte va en id descendente): cada job
        // lee solo lo suyo, sin offset que recorra lo anterior.
        $table = $query->getModel()->getTable();
        $ids = (clone $query)->reorder()->orderByDesc($table . '.id')->pluck($table . '.id')->all();
        $groups = array_chunk($ids, $chunk);
        $parts = count($groups);

        $jobs = [];
        foreach ($groups as $i => $group) {
            $jobs[] = new ProcessReportGeneralItems(
                $tray->id,
                $website_id,
                $request,
                $user_id,
                $i * $chunk,
                $chunk,
                true,
                min($group),
                max($group),
                $i + 1,
                $parts
            );
        }

        $prefix = ($request['type'] ?? 'sale') === 'sale' ? 'ventas_' : 'compras_';
        $filename = $prefix . 'report_general_items_' . date('YmdHis') . '-' . $user_id;
        $tray_id = $tray->id;

        Bus::batch($jobs)
            ->name('Report General Items')
            ->catch(static function (Batch $batch, $exception) use ($tray_id) {
                Log::error('Error de batch Report General Items: ', ['error' => $exception->getMessage()]);
                app(self::class)->jobBatchFailed($batch->id, $tray_id);
            })
            ->then(static function (Batch $batch) use ($tray_id, $website_id, $filename, $format) {
                app(self::class)->jobBatchFinished($batch, $tray_id, $website_id, $filename, $format);
            })
            ->dispatch();
    }
}
