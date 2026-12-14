<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\WarehouseRequest;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Modules\Inventory\Models\Warehouse;

/**
 * Almacenes (solo administradores): listar, ver, crear y editar. Misma regla
 * que Modules\Inventory WarehouseController: un almacén por establecimiento
 * (por defecto el del usuario). El establecimiento no cambia al editar. No se
 * expone eliminar: el web tampoco lo tiene (el stock y el kardex cuelgan del
 * almacén).
 */
class WarehouseController extends CatalogCrudController
{
    protected $requestClass = WarehouseRequest::class;

    public function __construct()
    {
        $this->adminOnly();
    }

    protected function model(): string
    {
        return Warehouse::class;
    }

    protected function fields(): array
    {
        return ['description'];
    }

    protected function label(): string
    {
        return 'Almacén';
    }

    protected function filterIndex($query, Request $request): void
    {
        if ($request->filled('establishment_id')) {
            $query->where('establishment_id', $request->input('establishment_id'));
        }
    }

    protected function present(Model $record): array
    {
        return array_merge(parent::present($record), [
            'establishment_id' => $record->establishment_id,
            'establishment_description' => optional($record->establishment)->description,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate(['establishment_id' => ['nullable', 'integer', 'exists:tenant.establishments,id']]);

        $establishment_id = (int) ($request->input('establishment_id') ?: $request->user()->establishment_id);

        if (Warehouse::where('establishment_id', $establishment_id)->exists()) {
            return $this->fail('Solo es posible registrar un almacén por establecimiento.', 409);
        }

        $record = new Warehouse();
        $record->establishment_id = $establishment_id;

        return $this->save($request, $record);
    }
}
