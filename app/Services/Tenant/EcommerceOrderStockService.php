<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Order;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Models\Warehouse;
use Modules\Inventory\Services\StockMovementService;

/**
 * Stock reservado por los pedidos de la tienda virtual (StatusOrder.action_discount_stock).
 *
 * Cada descuento y cada liberación queda como un Inventory (kardex + stock por el evento
 * Inventory::created) marcado con detail = "ecommerce_order:{id}", así la liberación
 * devuelve exactamente lo descontado, al mismo almacén.
 */
class EcommerceOrderStockService
{
    const DETAIL_PREFIX = 'ecommerce_order:';

    /** @var StockMovementService */
    private $stock;

    public function __construct(StockMovementService $stock)
    {
        $this->stock = $stock;
    }

    /**
     * Descuenta el stock de las líneas recibidas del panel ([['id' => item_warehouse.id, 'cantidad' => n], ...]).
     *
     * @return int líneas descontadas
     */
    public function discount(Order $order, array $lines): int
    {
        $count = 0;

        foreach ($lines as $line) {
            if (empty($line['id']) || empty($line['cantidad'])) continue;

            $item_warehouse = ItemWarehouse::find($line['id']);
            if (!$item_warehouse) continue;

            $this->stock->createManualMovement(
                (int) $item_warehouse->item_id,
                -1 * (float) $line['cantidad'],
                (int) $item_warehouse->warehouse_id,
                'Pedido tienda virtual ' . ($order->order_code ?: '#' . $order->id),
                ['detail' => self::DETAIL_PREFIX . $order->id, 'inventory_transaction_id' => '01']
            );
            $count++;
        }

        $order->forceFill(['stock_discounted' => $count > 0 || $order->stock_discounted])->save();

        return $count;
    }

    /**
     * Devuelve al inventario lo que el pedido descontó. Si el pedido se descontó antes de
     * existir la trazabilidad (sin Inventory asociado), usa las líneas del pedido y el
     * almacén del establecimiento indicado, como hacía el flujo anterior.
     */
    public function release(Order $order, string $reason = 'Liberación stock pedido', ?int $fallback_establishment_id = null): int
    {
        if (!$order->stock_discounted) return 0;

        $count = 0;
        $discounts = Inventory::where('detail', self::DETAIL_PREFIX . $order->id)
            ->where('type', 3)
            ->get();

        if ($discounts->isNotEmpty()) {
            foreach ($discounts as $movement) {
                $this->stock->createManualMovement(
                    (int) $movement->item_id,
                    (float) $movement->quantity,
                    (int) $movement->warehouse_id,
                    $reason . ' ' . ($order->order_code ?: '#' . $order->id),
                    ['detail' => self::DETAIL_PREFIX . $order->id, 'inventory_transaction_id' => '24']
                );
                $count++;
            }
        } else {
            $warehouse = $fallback_establishment_id
                ? Warehouse::where('establishment_id', $fallback_establishment_id)->first()
                : null;

            foreach ((array) $order->items as $item) {
                $item_id = $item->id ?? null;
                $quantity = (float) ($item->cantidad ?? 0);
                if (!$item_id || !$quantity) continue;

                $warehouse_id = $item->warehouse_id
                    ?? ($warehouse->id ?? null)
                    ?? ItemWarehouse::where('item_id', $item_id)->value('warehouse_id');
                if (!$warehouse_id) continue;

                $this->stock->createManualMovement(
                    (int) $item_id,
                    $quantity,
                    (int) $warehouse_id,
                    $reason . ' ' . ($order->order_code ?: '#' . $order->id),
                    ['detail' => self::DETAIL_PREFIX . $order->id, 'inventory_transaction_id' => '24']
                );
                $count++;
            }
        }

        // Neutraliza los descuentos ya liberados para que un segundo release no los repita
        Inventory::where('detail', self::DETAIL_PREFIX . $order->id)
            ->update(['detail' => self::DETAIL_PREFIX . $order->id . ':released']);

        $order->forceFill(['stock_discounted' => false])->save();

        return $count;
    }
}
