<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Summary;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Resúmenes diarios de boletas (todos los tipos: adicionar, modificar y
 * anular). Solo lectura (ver SunatBatchController).
 *
 *   GET /api/summaries?date_start&date_end&date_of_reference&state_type_id&summary_status_type_id&search
 *   GET /api/summaries/{id}   con sus comprobantes y la respuesta de SUNAT
 *
 * No chocan con POST /api/summaries ni POST /api/summaries/status (api.php):
 * otro verbo, y {id} es numérico.
 */
class SummaryController extends SunatBatchController
{
    protected function model(): string
    {
        return Summary::class;
    }

    protected function downloadModel(): string
    {
        return 'summary';
    }

    protected function extraRules(): array
    {
        return ['summary_status_type_id' => ['nullable', 'in:1,2,3']];
    }

    protected function filterIndex($query, Request $request): void
    {
        if ($request->filled('summary_status_type_id')) {
            $query->where('summary_status_type_id', (string) $request->input('summary_status_type_id'));
        }
    }

    protected function extra(Model $record): array
    {
        // Mismos textos que cat_summary_status_types
        $types = ['1' => 'Adicionar', '2' => 'Modificar', '3' => 'Anulado'];

        return [
            'summary_status_type_id' => (string) $record->summary_status_type_id,
            'summary_status_type_description' => $types[(string) $record->summary_status_type_id] ?? null,
            'unknown_error_status_response' => (bool) $record->unknown_error_status_response,
            'manually_regularized' => (bool) $record->manually_regularized,
        ];
    }
}
