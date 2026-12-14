<?php

namespace Modules\Report\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Tenant\DownloadTray;
use Modules\Report\Http\Resources\DownloadTrayCollecion;
use App\CoreFacturalo\Helpers\Storage\StorageDocument;
use Illuminate\Support\Facades\Artisan;


class DownloadTrayController extends Controller
{
    use StorageDocument;

    public function index()
    {
        return view('report::download-tray.index');
    }

    public function columns()
    {
        return [
            'description' => 'Producto',
        ];
    }

    public function records(Request $request)
    {
        // Cada usuario ve solo sus descargas; el administrador ve todas
        $records = DownloadTray::query()
            ->visibleTo($request->user(), $request->input('user_id'))
            ->latest();

        return new DownloadTrayCollecion($records->paginate(config('tenant.items_per_page')));
    }

    public function download(Request $request, $id)
    {
        $record = DownloadTray::find($id);

        if (!$record) {
            abort(404, 'La descarga no existe.');
        }

        if (!$record->isVisibleTo($request->user())) {
            abort(403, 'No tienes permiso para descargar este archivo.');
        }

        if ($record->status !== DownloadTray::STATUS_FINISHED || !$record->fileExists()) {
            abort(404, 'El archivo no está disponible.');
        }

        return $this->downloadStorage($record->file_name, $record->path);
    }

    public function executeWorkers()
    {
        try {
            // Ejecutamos las colas con prioridad y default. Usamos stop-when-empty para que el proceso devuelva una respuesta cuando consuma todos los jobs en lugar de quedarse esperando
            Artisan::call('queue:work', [
                '--queue' => 'high,default',
                '--stop-when-empty' => true
            ]);

            return [
                'success' => true,
                'message' => 'Proceso de reportes ejecutado correctamente. Consulte el estado de sus descargas.'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => 'Error al intentar ejecutar los reportes: ' . $e->getMessage()
            ];
        }
    }
}
