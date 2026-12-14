<?php

namespace Modules\Restaurant\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Modules\Restaurant\Models\PrintOrder;
use Modules\Restaurant\Models\PrintOrderAttempt;
use Modules\Restaurant\Services\PrintOrderRegistry;

/**
 * Registro de impresiones. Imprime siempre el BuhoPrinter de cada equipo (mozo o el
 * POS le mandan el PDF por https://localhost); aquí solo se registra qué se mandó,
 * a qué impresora y cómo terminó, para la vista de impresiones y para reintentar.
 * El servidor no reparte órdenes: ya no hay vía por Redis.
 */
class PrintOrderController extends Controller
{
    /**
     * Registrar lo que un equipo mandó a su BuhoPrinter (o un reintento).
     */
    public function store(Request $request, PrintOrderRegistry $registry): JsonResponse
    {
        $data = $request->validate([
            'uuid'         => 'required|uuid',
            'attempt_uuid' => 'required|uuid',
            'name_printer' => 'required|string|max:255',
            'pdf_b64'      => 'nullable|string',
            'source'       => ['nullable', Rule::in(PrintOrder::SOURCES)],
            'reference'    => 'nullable|string|max:255',
            'table_id'     => 'nullable|integer',
            'document_id'  => 'nullable|integer',
            'sale_note_id' => 'nullable|integer',
            'device_id'    => 'nullable|string|max:64',
        ]);

        $order = $registry->registerDispatch($data, optional($request->user())->id);

        return response()->json($order->toSummary(), 201);
    }

    /**
     * Compatibilidad con BuhoPrinter anterior, que al reconectarse a Redis pide las
     * órdenes pendientes. Ya no hay nada que entregarle: lista vacía. Si devolviera
     * las órdenes viejas de la vía Redis, imprimiría comandas de días atrás.
     */
    public function pending(): JsonResponse
    {
        return response()->json([]);
    }

    /**
     * BuhoPrinter reporta cómo terminó un intento de la vía directa.
     * Idempotente: el agente puede reenviar el mismo reporte desde su outbox.
     */
    public function reportAttempt(Request $request, string $uuid, PrintOrderRegistry $registry): JsonResponse
    {
        $data = $request->validate([
            'attempt_uuid' => 'required|uuid',
            'status'       => ['required', 'integer', Rule::in([PrintOrderAttempt::STATUS_PRINTED, PrintOrderAttempt::STATUS_FAILED])],
            'error'        => 'nullable|string|max:500',
            'name_printer' => 'nullable|string|max:255',
            'device_id'    => 'nullable|string|max:64',
            'platform'     => 'nullable|string|max:20',
        ]);

        if (!Str::isUuid($uuid)) {
            return response()->json(['success' => false, 'message' => 'uuid inválido'], 422);
        }

        $order = $registry->reportAttempt($uuid, $data);

        return response()->json($order->toSummary());
    }

    /**
     * Listado para la vista de seguimiento. Sin el PDF.
     *
     * Filtros: date_start, date_end (por defecto hoy), state (sent, lost, printed,
     * failed, dismissed, pending, problems = failed + lost), name_printer, source,
     * table_id, search (referencia).
     */
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'date_start'   => 'nullable|date',
            'date_end'     => 'nullable|date',
            'state'        => ['nullable', Rule::in(['sent', 'lost', 'printed', 'failed', 'dismissed', 'pending', 'problems'])],
            'name_printer' => 'nullable|string|max:255',
            'source'       => ['nullable', Rule::in(PrintOrder::SOURCES)],
            'table_id'     => 'nullable|integer',
            'search'       => 'nullable|string|max:100',
            'per_page'     => 'nullable|integer|min:1|max:200',
        ]);

        $start = $request->filled('date_start') ? Carbon::parse($request->date_start)->startOfDay() : Carbon::today();
        $end   = $request->filled('date_end') ? Carbon::parse($request->date_end)->endOfDay() : Carbon::today()->endOfDay();

        $query = PrintOrder::query()
            ->withoutPdf()
            ->with(['attempts', 'user:id,name'])
            ->whereBetween('created_at', [$start, $end]);

        $lost = PrintOrder::lostThreshold();

        switch ($request->state) {
            case 'sent':
                $query->where('status', PrintOrder::STATUS_SENT)->where('last_attempt_at', '>=', $lost);
                break;
            case 'lost':
                $query->lost();
                break;
            case 'problems':
                $query->where(function ($q) use ($lost) {
                    $q->where('status', PrintOrder::STATUS_FAILED)
                        ->orWhere(function ($q) use ($lost) {
                            $q->where('status', PrintOrder::STATUS_SENT)->where('last_attempt_at', '<', $lost);
                        });
                });
                break;
            case 'printed':
                $query->where('status', PrintOrder::STATUS_PRINTED);
                break;
            case 'failed':
                $query->where('status', PrintOrder::STATUS_FAILED);
                break;
            case 'dismissed':
                $query->where('status', PrintOrder::STATUS_DISMISSED);
                break;
            case 'pending':
                $query->where('status', PrintOrder::STATUS_PENDING);
                break;
        }

        foreach (['name_printer', 'source', 'table_id'] as $field) {
            if ($request->filled($field)) {
                $query->where($field, $request->input($field));
            }
        }

        if ($request->filled('search')) {
            $query->where('reference', 'like', '%' . $request->search . '%');
        }

        $page = $query->orderByDesc('id')->paginate($request->input('per_page', 50));

        // Contadores del rango para las pestañas de la vista
        $base = PrintOrder::query()->whereBetween('created_at', [$start, $end]);
        $counts = [
            'printed' => (clone $base)->where('status', PrintOrder::STATUS_PRINTED)->count(),
            'failed'  => (clone $base)->where('status', PrintOrder::STATUS_FAILED)->count(),
            'lost'    => (clone $base)->lost()->count(),
            'sent'    => (clone $base)->where('status', PrintOrder::STATUS_SENT)->where('last_attempt_at', '>=', $lost)->count(),
        ];

        return response()->json([
            'data'   => collect($page->items())->map->toSummary()->values(),
            'counts' => $counts,
            'meta'   => [
                'current_page' => $page->currentPage(),
                'last_page'    => $page->lastPage(),
                'per_page'     => $page->perPage(),
                'total'        => $page->total(),
            ],
        ]);
    }

    /**
     * PDF de una orden para reintentarla desde la vista. Solo dentro de las 24 h.
     */
    public function pdf(string $uuid): JsonResponse
    {
        $order = PrintOrder::where('uuid', $uuid)->firstOrFail();

        if (!$order->hasRetryablePdf()) {
            return response()->json([
                'success' => false,
                'message' => 'El PDF de esta orden ya no está disponible: se guarda ' . PrintOrder::PDF_TTL_HOURS . ' horas.',
            ], 404);
        }

        return response()->json([
            'uuid'         => $order->uuid,
            'name_printer' => $order->name_printer,
            'pdf_b64'      => $order->pdf_b64,
        ]);
    }

    /**
     * Dar por resuelta una orden fallida o perdida sin reintentarla.
     */
    public function dismiss(string $uuid, PrintOrderRegistry $registry): JsonResponse
    {
        $order = PrintOrder::where('uuid', $uuid)->firstOrFail();

        return response()->json($registry->dismiss($order)->toSummary());
    }
}
