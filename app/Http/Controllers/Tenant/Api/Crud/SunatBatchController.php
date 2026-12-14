<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Document;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Lectura de los envíos por lotes a SUNAT: resúmenes diarios (summaries) y
 * comunicaciones de baja (voided). Solo listar y ver.
 *
 * Por qué no se editan ni se eliminan por la API: son registros ya enviados a
 * SUNAT (XML firmado, ticket y CDR). Cambiarlos no cambia lo que SUNAT recibió,
 * y eliminarlos revierte el estado de sus comprobantes en el sistema sin que
 * SUNAT se entere. Se crean y consultan con POST /api/summaries,
 * POST /api/voided y sus .../status (routes/api.php).
 *
 * Mismo alcance que el web: los ve cualquier usuario de la empresa (no son de
 * un vendedor).
 */
abstract class SunatBatchController extends CrudController
{
    abstract protected function model(): string;

    /** Tipo para las rutas de descarga (tenant.download.external_id) */
    abstract protected function downloadModel(): string;

    /** Filtros propios del listado */
    protected function filterIndex($query, Request $request): void
    {
    }

    /** Campos propios de cada fila */
    protected function extra(Model $record): array
    {
        return [];
    }

    protected function extraRules(): array
    {
        return [];
    }

    public function index(Request $request)
    {
        $request->validate(array_merge([
            'date_start' => ['nullable', 'date'],
            'date_end' => ['nullable', 'date'],
            'date_of_reference' => ['nullable', 'date'],
            'state_type_id' => ['nullable', 'string', 'max:2'],
            'search' => ['nullable', 'string', 'max:100'],
        ], $this->extraRules()));

        $model = $this->model();
        $query = $model::query()
            ->setEagerLoads([])
            ->with('state_type')
            ->withCount('documents')
            ->orderBy('id', 'desc');

        if ($request->filled('date_start')) {
            $query->where('date_of_issue', '>=', $request->input('date_start'));
        }
        if ($request->filled('date_end')) {
            $query->where('date_of_issue', '<=', $request->input('date_end'));
        }
        if ($request->filled('date_of_reference')) {
            $query->where('date_of_reference', $request->input('date_of_reference'));
        }
        if ($request->filled('state_type_id')) {
            $query->where('state_type_id', $request->input('state_type_id'));
        }
        if ($search = trim((string) $request->input('search'))) {
            $query->where(function ($q) use ($search) {
                $q->where('identifier', 'like', "%{$search}%")->orWhere('ticket', 'like', "%{$search}%");
            });
        }

        $this->filterIndex($query, $request);

        return $this->paginated($query, $request, fn ($row) => $this->present($row));
    }

    public function show($id)
    {
        $model = $this->model();
        $record = $model::query()
            ->setEagerLoads([])
            ->with(['state_type', 'documents.document.state_type'])
            ->withCount('documents')
            ->find($id);

        if (!$record) {
            return $this->fail('Registro no encontrado.', 404);
        }

        $response = $record->soap_shipping_response;

        return $this->ok(array_merge($this->present($record), [
            'response' => $response ? [
                'code' => $response->code ?? null,
                'description' => $response->description ?? null,
                'notes' => $response->notes ?? [],
            ] : null,
            'documents' => $record->documents->map(fn ($row) => $this->presentDocument($row->document, $row->description))->values(),
        ]));
    }

    protected function present(Model $record): array
    {
        $type = $this->downloadModel();
        $link = fn ($file) => route('tenant.download.external_id', ['model' => $type, 'type' => $file, 'external_id' => $record->external_id]);
        $state = $record->state_type_id;

        return array_merge([
            'id' => $record->id,
            'external_id' => $record->external_id,
            'identifier' => $record->identifier,
            'date_of_issue' => optional($record->date_of_issue)->format('Y-m-d'),
            'date_of_reference' => optional($record->date_of_reference)->format('Y-m-d'),
            'soap_type_id' => $record->soap_type_id,
            'state_type_id' => $state,
            'state_type_description' => optional($record->state_type)->description,
            'ticket' => $record->ticket,
            'documents_count' => (int) $record->documents_count,
            // 03 enviado: falta consultar el ticket (POST .../status)
            'pending_ticket' => $state === '03',
            'links' => [
                'xml' => $link('xml'),
                'cdr' => in_array($state, ['05', '09'], true) ? $link('cdr') : null,
            ],
        ], $this->extra($record), [
            'created_at' => optional($record->created_at)->format('Y-m-d H:i:s'),
            'updated_at' => optional($record->updated_at)->format('Y-m-d H:i:s'),
        ]);
    }

    protected function presentDocument(?Document $document, $description = null): ?array
    {
        if (!$document) {
            return null;
        }

        return [
            'id' => $document->id,
            'external_id' => $document->external_id,
            'document_type_id' => $document->document_type_id,
            'series' => $document->series,
            'number' => $document->number,
            'number_full' => $document->series . '-' . $document->number,
            'date_of_issue' => optional($document->date_of_issue)->format('Y-m-d'),
            'customer_number' => $document->customer->number ?? null,
            'customer_name' => $document->customer->name ?? null,
            'currency_type_id' => $document->currency_type_id,
            'total' => (float) $document->total,
            'state_type_id' => $document->state_type_id,
            'state_type_description' => optional($document->state_type)->description,
            // Motivo de baja (voided) o descripción de la línea del resumen
            'description' => $description,
        ];
    }
}
