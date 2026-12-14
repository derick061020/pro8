<?php

namespace Modules\Inventory\Services;

use Illuminate\Database\Eloquent\Model;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Traits\InventoryTrait;

/**
 * Punto único para mover stock fuera de los listeners de InventoryKardexServiceProvider.
 *
 * Toda escritura de item_warehouse.stock debe dejar su fila en inventory_kardex en la
 * misma operación; los controladores no deben tocar item_warehouse directamente.
 */
class StockMovementService
{
    use InventoryTrait;

    /**
     * Kardex + stock (respeta stock_control).
     *
     * @param Model $model    dueño del kardex (Document, Purchase, SaleNote, Inventory, ...)
     * @param int   $item_id
     * @param float $quantity positivo = ingreso, negativo = salida
     * @param int   $warehouse_id
     */
    public function move(Model $model, int $item_id, float $quantity, int $warehouse_id): void
    {
        if ($quantity == 0) return;

        $this->recordStockMovement($model, $item_id, $quantity, $warehouse_id);
    }

    /**
     * Revierte todo lo que el kardex del modelo movió (espejo: mismo almacén, cantidad y affects_stock).
     * Es idempotente: si ya está revertido no hace nada.
     *
     * @return bool false si el modelo no tiene kardex
     */
    public function reverse(Model $model): bool
    {
        return $this->reverseStockMovements($model);
    }

    /**
     * Igual que move() pero sin validar stock_control: se usa al revertir compras,
     * donde el stock puede quedar negativo si ya se vendió lo comprado.
     */
    public function movePurchase(Model $model, int $item_id, float $quantity, int $warehouse_id): void
    {
        if ($quantity == 0) return;

        $this->recordStockMovement($model, $item_id, $quantity, $warehouse_id, true, null, false);
    }

    /**
     * Mismo criterio de almacén que usan los listeners al crear el movimiento:
     * primer almacén del establecimiento del warehouse indicado (o del establecimiento dado).
     */
    public function resolveWarehouseId(?int $warehouse_id, ?int $establishment_id = null): int
    {
        if ($warehouse_id) {
            return $this->findWarehouse($this->findWarehouseById($warehouse_id)->establishment_id)->id;
        }

        return $this->findWarehouse($establishment_id)->id;
    }

    /**
     * Movimiento manual registrado como Inventory (Inventario > Movimientos). El evento
     * Inventory::created crea el kardex y actualiza el stock.
     *
     * @param float $quantity positivo = ingreso (type 1), negativo = salida (type 3)
     */
    public function createManualMovement(int $item_id, float $quantity, int $warehouse_id, string $description, array $extra = []): ?Inventory
    {
        if ($quantity == 0) return null;

        return Inventory::create(array_merge([
            'type' => $quantity > 0 ? 1 : 3,
            'description' => $description,
            'item_id' => $item_id,
            'warehouse_id' => $warehouse_id,
            'quantity' => abs($quantity),
            'date_of_issue' => date('Y-m-d'),
        ], $extra));
    }

    /**
     * Retira todo el historial de kardex de un modelo que va a dejar de existir
     * (evita filas huérfanas en el reporte). Usar solo después de revertir su stock.
     */
    public function deleteKardexOf(Model $model): void
    {
        $this->deleteAllInventoryKardexByModel($model);
    }

    /**
     * Stock actual en base de datos (no el que envía el cliente).
     */
    public function currentStock(int $item_id, int $warehouse_id): float
    {
        return (float) ItemWarehouse::where('item_id', $item_id)
            ->where('warehouse_id', $warehouse_id)
            ->value('stock');
    }

    /**
     * Ajuste a stock real: registra la diferencia contra el stock de BD como movimiento
     * (kardex + stock) y deja el stock exactamente en $real_stock, sin sobrescribir.
     *
     * @return float diferencia aplicada (0 si no hubo cambio)
     */
    public function adjustToRealStock(int $item_id, int $warehouse_id, float $real_stock, string $description = 'Stock Real', array $extra = []): float
    {
        $system_stock = $this->currentStock($item_id, $warehouse_id);
        $difference = round($real_stock - $system_stock, 4);

        if (abs($difference) < 0.0001) {
            // Garantiza que exista la fila aunque no haya diferencia
            ItemWarehouse::firstOrCreate(['item_id' => $item_id, 'warehouse_id' => $warehouse_id], ['stock' => $system_stock]);
            return 0;
        }

        $inventory = new Inventory();
        $inventory->type = $difference > 0 ? 1 : null;
        $inventory->description = $description;
        $inventory->item_id = $item_id;
        $inventory->warehouse_id = $warehouse_id;
        $inventory->quantity = abs($difference);
        // 28 = Ajuste por diferencia de inventario (output); las entradas van por type 1
        $inventory->inventory_transaction_id = $difference < 0 ? ($extra['inventory_transaction_id'] ?? 28) : ($extra['inventory_transaction_id'] ?? null);
        $inventory->real_stock = $real_stock;
        $inventory->system_stock = $system_stock;
        $inventory->date_of_issue = date('Y-m-d');
        foreach (['comments', 'lot_code', 'detail'] as $field) {
            if (array_key_exists($field, $extra)) $inventory->{$field} = $extra[$field];
        }
        $inventory->save();

        return $difference;
    }
}
