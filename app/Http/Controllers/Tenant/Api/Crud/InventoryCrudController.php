<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Illuminate\Http\Request;
use Modules\Inventory\Models\Warehouse;

/**
 * Base de las consultas de inventario de la API CRUD (kardex, stock,
 * traslados, devoluciones, lotes y series).
 *
 * Regla de almacén: el administrador ve todos los almacenes (o el que pida con
 * ?warehouse_id); el resto de usuarios solo el almacén de SU establecimiento,
 * que se obtiene con Warehouse::forEstablishment() (el id del almacén no tiene
 * por qué coincidir con el del establecimiento).
 */
abstract class InventoryCrudController extends CrudController
{
    protected function isAdmin(Request $request): bool
    {
        return optional($request->user())->type === 'admin';
    }

    /**
     * Almacén del establecimiento del usuario (409 si el establecimiento no
     * tiene almacén).
     */
    protected function ownWarehouse(Request $request): Warehouse
    {
        $warehouse = Warehouse::forEstablishment($request->user()->establishment_id);

        if (!$warehouse) {
            $this->abortWith('El establecimiento del usuario no tiene un almacén registrado.', 409);
        }

        return $warehouse;
    }

    /**
     * Almacén por el que se filtra: null = todos (solo administrador). Un
     * usuario que no es administrador queda en su almacén; pedir otro → 403.
     */
    protected function warehouseFilter(Request $request): ?int
    {
        $request->validate([
            'warehouse_id' => ['nullable', 'integer', 'exists:tenant.warehouses,id'],
        ]);

        if ($this->isAdmin($request)) {
            return $request->filled('warehouse_id') ? (int) $request->input('warehouse_id') : null;
        }

        $own = (int) $this->ownWarehouse($request)->id;

        if ($request->filled('warehouse_id') && (int) $request->input('warehouse_id') !== $own) {
            $this->abortWith('Solo puedes consultar el almacén de tu establecimiento.', 403);
        }

        return $own;
    }

    /**
     * 403 si un usuario que no es administrador intenta ver un registro que no
     * toca su almacén.
     */
    protected function assertWarehouseAccess(Request $request, array $warehouse_ids): void
    {
        if ($this->isAdmin($request)) {
            return;
        }

        $own = (int) $this->ownWarehouse($request)->id;

        if (!in_array($own, array_map('intval', array_filter($warehouse_ids)), true)) {
            $this->abortWith('No tienes permiso para acceder a este registro.', 403);
        }
    }

    protected function limit(Request $request): int
    {
        return max(1, min((int) $request->input('limit', 15), self::MAX_LIMIT));
    }

    protected function warehouseData($warehouse): ?array
    {
        return $warehouse ? ['id' => (int) $warehouse->id, 'description' => $warehouse->description] : null;
    }

    protected function itemData($item): ?array
    {
        if (!$item) {
            return null;
        }

        return [
            'id' => (int) $item->id,
            'internal_id' => $item->internal_id,
            'description' => $item->description,
            'unit_type_id' => $item->unit_type_id,
        ];
    }
}
