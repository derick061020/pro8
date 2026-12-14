<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Services\Crud\ReportExportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

/**
 * Reportes en cola por API: POST /api/reports/{tipo}/export
 *
 * Responde 202 con la fila de la bandeja de descargas; el archivo se genera
 * en el worker y se consulta/descarga por /api/download-tray/{id}.
 *
 * Quién: cualquier usuario con el módulo del reporte (mismo criterio que
 * RedirectModule del web); el vendedor solo ve lo suyo porque el job corre
 * con su usuario (whereTypeUser), igual que el web.
 */
class ReportExportController extends CrudController
{
    /** @var ReportExportService */
    protected $service;

    public function __construct(ReportExportService $service)
    {
        $this->service = $service;
    }

    public function documents(Request $request)
    {
        return $this->export('documents', $request);
    }

    public function saleNotes(Request $request)
    {
        return $this->export('sale-notes', $request);
    }

    public function purchases(Request $request)
    {
        return $this->export('purchases', $request);
    }

    public function generalItems(Request $request)
    {
        return $this->export('general-items', $request);
    }

    public function salesConsolidated(Request $request)
    {
        return $this->export('sales-consolidated', $request);
    }

    public function massiveDocuments(Request $request)
    {
        return $this->export('massive-documents', $request);
    }

    public function kardex(Request $request)
    {
        return $this->export('kardex', $request);
    }

    public function inventory(Request $request)
    {
        return $this->export('inventory', $request);
    }

    public function financeMovements(Request $request)
    {
        return $this->export('finance-movements', $request);
    }

    public function globalPayments(Request $request)
    {
        return $this->export('global-payments', $request);
    }

    // ------------------------------------------------------------------ internos

    protected function export(string $type, Request $request)
    {
        $user = $request->user();

        if ($reason = $this->service->denyReason($type, $user)) {
            return $this->fail($reason, 403);
        }

        $data = $request->validate($this->service->rules($type));

        if ($errors = $this->service->extraErrors($type, $data, $user)) {
            $validator = Validator::make([], []);
            foreach ($errors as $field => $message) {
                $validator->errors()->add($field, $message);
            }
            throw new ValidationException($validator);
        }

        if ($reason = $this->service->forbiddenFilter($type, $data, $user)) {
            return $this->fail($reason, 403);
        }

        $tray = $this->service->export($type, $data, $user);

        return $this->ok(
            $this->service->present($tray),
            'El reporte se está procesando. Consulte su estado en la bandeja de descargas.',
            202
        );
    }
}
