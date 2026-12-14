<?php

namespace Modules\Report\Jobs;

use App\CoreFacturalo\Helpers\Storage\StorageDocument;
use App\Models\Tenant\Purchase;
use App\Traits\JobReportTrait;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Hyn\Tenancy\Environment;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Modules\Report\Exports\PurchaseExport;
use Modules\Report\Http\Controllers\ReportPurchaseController;

/**
 * Reporte de compras en la bandeja de descargas (mismas vistas que
 * ReportPurchaseController@pdf / @excel, que lo generan en la petición).
 *
 * $filters son los del reporte web más session_user_id (alcance del vendedor
 * en ReportTrait::data, igual que ProcessDocumentReport).
 */
class ProcessPurchaseReport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels, StorageDocument, JobReportTrait;

    public $tray_id;
    public $website_id;
    public $filters;

    public $timeout = 1800;

    public function __construct(int $tray_id, int $website_id, array $filters)
    {
        $this->tray_id = $tray_id;
        $this->website_id = $website_id;
        $this->filters = $filters;
    }

    public function handle()
    {
        $this->showLogInfo("ProcessPurchaseReport Start WebsiteId => {$this->website_id}");

        app(Environment::class)->tenant($this->findWebsite($this->website_id));

        $tray = $this->findDownloadTray($this->tray_id);
        if (!$tray) {
            return;
        }

        try {
            $format = $tray->format;
            $path = $this->getReportPath($format);
            $filename = $this->getReportFilename($tray->module, 'Reporte_Compras');
            $company = $this->getDataCompany();
            $establishment = $this->getDataEstablishment($this->filters['establishment_id_for_format']);
            $filters = $this->filters;

            $records = app(ReportPurchaseController::class)
                ->getRecords($filters, Purchase::class)
                ->with(['payments', 'customer'])
                ->get();

            if ($format === 'pdf') {
                $pdf = PDF::loadView('report::purchases.report_pdf', compact('records', 'company', 'establishment', 'filters'))
                    ->setPaper('a4', 'landscape');
                $this->uploadStorage($filename, $pdf->output(), $path);
            } else {
                (new PurchaseExport())
                    ->records($records)
                    ->company($company)
                    ->establishment($establishment)
                    ->filters($filters)
                    ->store(DIRECTORY_SEPARATOR . $path . DIRECTORY_SEPARATOR . $filename . '.' . $format, 'tenant');
            }

            $this->finishedDownloadTray($tray, $filename, $path);
        } catch (\Throwable $e) {
            Log::error('ProcessPurchaseReport Error: ' . $e->getMessage(), ['file' => $e->getFile() . ':' . $e->getLine()]);
            $tray->date_end = date('Y-m-d H:i:s');
            $tray->status = 'ERROR';
            $tray->save();
        }
    }
}
