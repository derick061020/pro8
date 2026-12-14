<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\CoreFacturalo\Helpers\Storage\StoragePermission;
use App\Models\Tenant\DownloadTray;
use App\Services\Crud\ReportExportService;
use Illuminate\Http\Request;

/**
 * Bandeja de descargas por API (reportes en cola).
 *
 *   GET /api/download-tray                 listado por cursor (?status=&module=&date=&user_id=)
 *   GET /api/download-tray/{id}            estado de un reporte
 *   GET /api/download-tray/{id}/download   archivo (404 no existe, 409 aún no listo o falló)
 *
 * Cada usuario ve solo sus filas; el administrador ve todas (o las de ?user_id).
 */
class DownloadTrayController extends CrudController
{
    /** @var ReportExportService */
    protected $service;

    public function __construct(ReportExportService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $request->validate([
            'status' => ['nullable', 'in:IN_PROCESS,FINISHED,ERROR,FAILED'],
            'module' => ['nullable', 'string', 'max:50'],
            'date' => ['nullable', 'date_format:Y-m-d'],
            'user_id' => ['nullable', 'integer'],
        ]);

        $user = $request->user();

        $query = DownloadTray::query()
            ->visibleTo($user, $request->input('user_id'))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->input('status')))
            ->when($request->filled('module'), fn ($q) => $q->where('module', $request->input('module')))
            ->when($request->filled('date'), fn ($q) => $q->whereDate('date_init', $request->input('date')))
            ->orderByDesc('id');

        return $this->paginated($query, $request, fn (DownloadTray $tray) => $this->service->present($tray));
    }

    public function show(Request $request, $id)
    {
        return $this->ok($this->service->present($this->findOwned($request, $id)));
    }

    public function download(Request $request, $id)
    {
        $tray = $this->findOwned($request, $id);

        if ($tray->status === DownloadTray::STATUS_IN_PROCESS) {
            return $this->fail('El reporte aún se está generando. Vuelva a consultar en unos segundos.', 409, ['status' => $tray->status]);
        }

        if (in_array($tray->status, DownloadTray::FAILED_STATUSES, true)) {
            return $this->fail('El reporte no se pudo generar. Solicítelo nuevamente.', 409, ['status' => $tray->status]);
        }

        if (!$tray->fileExists()) {
            return $this->fail('El archivo del reporte ya no está disponible.', 404);
        }

        return StoragePermission::download(
            'tenant',
            $tray->fileRelativePath(),
            $tray->file_name . '.' . $tray->fileExtension(),
            ['Content-Type' => $tray->mimeType()]
        );
    }

    /**
     * 404 si no existe, 403 si es de otro usuario y no es administrador.
     */
    protected function findOwned(Request $request, $id): DownloadTray
    {
        $tray = $this->findOr404(DownloadTray::class, $id);

        if (!$tray->isVisibleTo($request->user())) {
            $this->abortWith('No tienes permiso para acceder a este registro.', 403);
        }

        return $tray;
    }
}
