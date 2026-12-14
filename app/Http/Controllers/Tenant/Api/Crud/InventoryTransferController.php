<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Services\Crud\InventoryTransferCrudService;
use Illuminate\Http\Request;
use Modules\Inventory\Models\Inventory;

/**
 * Traslados entre almacenes (movimientos Inventory type 2; ver
 * InventoryTransferCrudService). El alta ya existe: POST /api/inventory/transfer.
 *
 *   GET    /api/inventory/transfers?warehouse_id=&warehouse_destination_id=&item_id=&document_id=&state=&date_start=&date_end=&search=
 *   GET    /api/inventory/transfers/{id}
 *   DELETE /api/inventory/transfers/{id}   revierte el traslado (409 si no se puede)
 *
 * warehouse_id filtra los traslados que salen de O llegan a ese almacén. Un
 * usuario que no es administrador solo ve los de su almacén.
 */
class InventoryTransferController extends InventoryCrudController
{
    /** @var InventoryTransferCrudService */
    private $service;

    public function __construct(InventoryTransferCrudService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $request->validate([
            'warehouse_destination_id' => ['nullable', 'integer'],
            'item_id' => ['nullable', 'integer'],
            'document_id' => ['nullable', 'integer'],
            'state' => ['nullable', 'in:active,reversed,reversal'],
            'date_start' => ['nullable', 'date_format:Y-m-d'],
            'date_end' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_start'],
            'search' => ['nullable', 'string', 'max:150'],
        ]);

        $warehouse_id = $this->warehouseFilter($request);
        $query = $this->service->query()->orderByDesc('id');

        if ($warehouse_id) {
            $query->where(function ($q) use ($warehouse_id) {
                $q->where('warehouse_id', $warehouse_id)->orWhere('warehouse_destination_id', $warehouse_id);
            });
        }
        if ($request->filled('warehouse_destination_id')) {
            $query->where('warehouse_destination_id', (int) $request->input('warehouse_destination_id'));
        }
        if ($request->filled('item_id')) {
            $query->where('item_id', (int) $request->input('item_id'));
        }
        if ($request->filled('document_id')) {
            $query->where('inventories_transfer_id', (int) $request->input('document_id'));
        }
        if ($request->filled('state')) {
            $this->service->whereState($query, $request->input('state'));
        }
        if ($request->filled('date_start')) {
            $query->whereDate('created_at', '>=', $request->input('date_start'));
        }
        if ($request->filled('date_end')) {
            $query->whereDate('created_at', '<=', $request->input('date_end'));
        }
        if ($request->filled('search')) {
            $search = '%' . $request->input('search') . '%';
            $query->whereHas('item', function ($q) use ($search) {
                $q->where(function ($q) use ($search) {
                    $q->where('description', 'like', $search)->orWhere('internal_id', 'like', $search);
                });
            });
        }

        return $this->paginated($query, $request, function (Inventory $row) {
            return $this->service->present($row);
        });
    }

    public function show(Request $request, $id)
    {
        $row = $this->find($request, $id);

        return $this->ok($this->service->present($row, true));
    }

    public function destroy(Request $request, $id)
    {
        $row = $this->find($request, $id);

        if ($message = $this->service->cannotReverse($row)) {
            return $this->fail($message, 409);
        }

        try {
            $reversal = $this->service->reverse($row);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok([
            'transfer' => $this->service->present($this->service->query()->find($row->id), true),
            'reversal' => $this->service->present($this->service->query()->find($reversal->id)),
        ], 'Traslado revertido con éxito');
    }

    private function find(Request $request, $id): Inventory
    {
        $row = $this->service->query()->find($id);

        if (!$row) {
            $this->abortWith('Registro no encontrado.', 404);
        }

        $this->assertWarehouseAccess($request, [$row->warehouse_id, $row->warehouse_destination_id]);

        return $row;
    }
}
