<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Voided;

/**
 * Comunicaciones de baja (facturas y sus notas). Solo lectura (ver
 * SunatBatchController). Las bajas de boletas van por resumen diario
 * (GET /api/summaries?summary_status_type_id=3).
 *
 *   GET /api/voided?date_start&date_end&date_of_reference&state_type_id&search
 *   GET /api/voided/{id}   con sus comprobantes, el motivo y la respuesta de SUNAT
 *
 * No chocan con POST /api/voided ni POST /api/voided/status (api.php).
 */
class VoidedController extends SunatBatchController
{
    protected function model(): string
    {
        return Voided::class;
    }

    protected function downloadModel(): string
    {
        return 'voided';
    }
}
