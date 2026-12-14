<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\DevolutionRequest;
use App\Services\Crud\DevolutionCrudService;
use Illuminate\Http\Request;
use Modules\Inventory\Models\Devolution;
use Modules\Inventory\Models\DevolutionReason;

/**
 * Devoluciones (salidas del almacén con motivo, p. ej. al proveedor):
 *
 *   GET  /api/inventory/devolutions?establishment_id=&devolution_reason_id=&item_id=&date_start=&date_end=
 *   GET  /api/inventory/devolutions/{id}
 *   POST /api/inventory/devolutions
 *   GET  /api/inventory/devolution-reasons
 *
 * Igual que el web: un vendedor solo ve las suyas (Devolution::whereTypeUser)
 * y registra en su establecimiento; el administrador puede indicar otro con
 * establishment_id. El web no permite editar ni anular devoluciones.
 */
class InventoryDevolutionController extends InventoryCrudController
{
    private const RELATIONS = ['items', 'devolution_reason', 'user', 'establishment'];

    /** @var DevolutionCrudService */
    private $service;

    public function __construct(DevolutionCrudService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $request->validate([
            'establishment_id' => ['nullable', 'integer'],
            'devolution_reason_id' => ['nullable', 'integer'],
            'item_id' => ['nullable', 'integer'],
            'date_start' => ['nullable', 'date_format:Y-m-d'],
            'date_end' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_start'],
        ]);

        $query = Devolution::query()
            ->with(self::RELATIONS)
            ->where(function ($q) {
                $q->whereTypeUser();
            })
            ->orderByDesc('id');

        foreach (['establishment_id', 'devolution_reason_id'] as $field) {
            if ($request->filled($field)) {
                $query->where($field, (int) $request->input($field));
            }
        }
        if ($request->filled('item_id')) {
            $query->whereHas('items', function ($q) use ($request) {
                $q->where('item_id', (int) $request->input('item_id'));
            });
        }
        if ($request->filled('date_start')) {
            $query->where('date_of_issue', '>=', $request->input('date_start'));
        }
        if ($request->filled('date_end')) {
            $query->where('date_of_issue', '<=', $request->input('date_end'));
        }

        return $this->paginated($query, $request, function (Devolution $devolution) {
            return $this->service->present($devolution);
        });
    }

    public function show($id)
    {
        return $this->ok($this->service->present($this->findScoped(Devolution::class, $id, self::RELATIONS), true));
    }

    public function store(DevolutionRequest $request)
    {
        $user = $request->user();
        $establishment_id = (int) ($request->input('establishment_id') ?: $user->establishment_id);

        if (!$this->isAdmin($request) && $establishment_id !== (int) $user->establishment_id) {
            return $this->fail('Solo puedes registrar devoluciones en tu establecimiento.', 403);
        }

        try {
            $devolution = $this->service->create($request->validated(), $user, $establishment_id);
        } catch (\Throwable $e) {
            if ($e instanceof \Illuminate\Validation\ValidationException) {
                throw $e;
            }

            return $this->handleException($e);
        }

        return $this->created($this->service->present($devolution->fresh(self::RELATIONS), true), 'Devolución registrada correctamente');
    }

    /**
     * GET /api/inventory/devolution-reasons
     */
    public function reasons()
    {
        return $this->ok(DevolutionReason::query()->orderBy('id')->get(['id', 'description'])->map(function ($row) {
            return ['id' => (int) $row->id, 'description' => $row->description];
        })->values());
    }
}
