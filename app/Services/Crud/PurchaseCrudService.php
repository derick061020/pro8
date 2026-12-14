<?php

namespace App\Services\Crud;

use App\Http\Controllers\Tenant\PurchaseController as WebPurchaseController;
use App\Models\Tenant\Purchase;
use Illuminate\Support\Facades\DB;
use Modules\Finance\Traits\FinanceTrait;
use Modules\Inventory\Services\StockMovementService;
use Modules\Purchase\Helpers\WeightedAverageCostHelper;

/**
 * Anular y eliminar compras desde la API con la misma secuencia que
 * Tenant\PurchaseController@anular y @delete.
 *
 * Las reglas de lotes/series e insumos viven como métodos estáticos públicos
 * del controlador web (verifyHasSaleItems, voidedItemLotsGroup, revertSupplies)
 * y no dependen de su estado: se llaman directamente para no duplicar esa lógica
 * (no se instancia el controlador).
 */
class PurchaseCrudService
{
    use FinanceTrait;

    /**
     * Mensaje si la compra no se puede anular; null si se puede.
     */
    public function cannotVoid(Purchase $purchase): ?string
    {
        if ($purchase->state_type_id === '11') {
            return 'La compra ya se encuentra anulada';
        }

        $validated = WebPurchaseController::verifyHasSaleItems($purchase->items);

        return $validated['success'] ? null : $validated['message'];
    }

    public function void(Purchase $purchase): void
    {
        DB::connection('tenant')->transaction(function () use ($purchase) {
            foreach ($purchase->items as $item) {
                $item->lots()->delete();
            }

            // VoidableRecordObserver saca sus pagos de la caja al cambiar el estado
            $purchase->state_type_id = '11';
            $purchase->save();

            // Espejo exacto del kardex del ingreso (mismo almacén y cantidad)
            app(StockMovementService::class)->reverse($purchase);

            // Insumos del restaurante (supplies.stock, sin kardex)
            WebPurchaseController::revertSupplies($purchase);

            foreach ($purchase->items as $item) {
                WebPurchaseController::voidedItemLotsGroup($item);
                (new WeightedAverageCostHelper())->processWeightedAverageCost($item, -1);
            }
        });
    }

    /**
     * Eliminar: pagos (se niega si alguno es de una caja cerrada), ítems uno a
     * uno (PurchaseItem::deleted revierte stock), insumos y kardex.
     */
    public function delete(Purchase $purchase): void
    {
        DB::connection('tenant')->transaction(function () use ($purchase) {
            $this->deleteAllPayments($purchase->purchase_payments);

            if ($purchase->state_type_id !== '11') {
                foreach ($purchase->items as $item) {
                    $item->delete();
                }
                WebPurchaseController::revertSupplies($purchase);
            }

            $purchase->purchaseSupplies()->delete();
            app(StockMovementService::class)->deleteKardexOf($purchase);

            $purchase->delete();
        });
    }
}
