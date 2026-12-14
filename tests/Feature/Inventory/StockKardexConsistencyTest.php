<?php

namespace Tests\Feature\Inventory;

use App\Console\Commands\RegularizeStockKardexCommand;
use App\Http\Controllers\Tenant\DocumentController;
use App\Http\Controllers\Tenant\PurchaseController;
use App\Models\Tenant\Order;
use App\Models\Tenant\Purchase;
use App\Services\Tenant\EcommerceOrderStockService;
use Exception;
use Illuminate\Console\OutputStyle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Inventory\Http\Controllers\InventoryController;
use Modules\Inventory\Http\Controllers\TransferController;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Models\Warehouse;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;

/**
 * Cada test verifica la invariante: item_warehouse.stock == SUM(inventory_kardex.quantity)
 * después de la operación, y que repetir la operación no vuelve a mover stock.
 */
class StockKardexConsistencyTest extends TenantTestCase
{
    public function test_item_creation_registers_initial_kardex(): void
    {
        $item = $this->makeItem(15);

        $this->assertSame(15.0, $this->stock($item->id));
        $this->assertSame(15.0, $this->kardexBalance($item->id));
        $this->assertStockMatchesKardex($item->id);
    }

    public function test_manual_movements_keep_stock_and_kardex_in_sync(): void
    {
        $item = $this->makeItem(10);

        Inventory::create(['type' => 1, 'description' => 'Ingreso', 'item_id' => $item->id, 'warehouse_id' => $this->warehouse->id, 'quantity' => 5]);
        Inventory::create(['type' => 3, 'description' => 'Retiro', 'item_id' => $item->id, 'warehouse_id' => $this->warehouse->id, 'quantity' => 2]);

        $this->assertSame(13.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);
    }

    /** A4: editar/eliminar ítems de una NV que viene de pedido inflaba el stock */
    public function test_editing_sale_note_from_order_note_does_not_inflate_stock(): void
    {
        $item = $this->makeItem(20);

        $order_note = $this->makeOrderNote($item, 4);            // el pedido descuenta: 16
        $this->assertSame(16.0, $this->stock($item->id));

        $sale_note = $this->makeSaleNote($item, 4, $order_note->id); // la NV desde pedido no descuenta
        $this->assertSame(16.0, $this->stock($item->id));

        // Edición de NV: se borran y recrean los ítems (SaleNoteController::storeWithData)
        foreach ($sale_note->items as $line) {
            $line->delete();
        }
        $this->assertSame(16.0, $this->stock($item->id), 'borrar ítem de NV desde pedido no debe devolver stock');

        $sale_note->items()->create($this->lineFields($item, 4));
        $this->assertSame(16.0, $this->stock($item->id), 'recrear ítem de NV desde pedido no debe descontar');

        // El stock físico lo mueve solo el pedido. Los kardex de la NV son informativos
        // (el reporte los neutraliza por order_note_id): 20 - 4 (pedido) + (-4 + 4 - 4) (NV) = 12
        $this->assertSame(12.0, $this->kardexBalance($item->id), 'kardex: pedido -4 y NV informativa neta -4');
        $this->assertSame(3, DB::connection('tenant')->table('inventory_kardex')
            ->where('inventory_kardexable_type', \App\Models\Tenant\SaleNote::class)
            ->where('inventory_kardexable_id', $sale_note->id)->count(), 'cada alta/baja de ítem de NV deja su kardex');
    }

    /** A5: anular compra descontaba sin factor de presentación y permitía doble anulación */
    public function test_purchase_void_mirrors_entry_and_is_idempotent(): void
    {
        $item = $this->makeItem(0);
        $purchase = $this->makePurchase($item, 12);
        $this->assertSame(12.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);

        $controller = app(PurchaseController::class);

        $controller->anular($purchase->id);
        $this->assertSame(0.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id, null, 'tras anular');
        $this->assertSame('11', Purchase::find($purchase->id)->state_type_id);

        $second = $controller->anular($purchase->id);
        $this->assertFalse($second['success']);
        $this->assertSame(0.0, $this->stock($item->id), 'una segunda anulación no debe volver a descontar');
        $this->assertStockMatchesKardex($item->id);
    }

    /** A6: eliminar compra borraba ítems por cascade sin revertir stock y dejaba kardex huérfano */
    public function test_purchase_delete_reverts_stock_and_leaves_no_orphan_kardex(): void
    {
        $item = $this->makeItem(3);
        $purchase = $this->makePurchase($item, 7);
        $this->assertSame(10.0, $this->stock($item->id));

        $result = app(PurchaseController::class)->delete($purchase->id);

        $this->assertTrue($result['success'], $result['message'] ?? '');
        $this->assertNull(Purchase::find($purchase->id));
        $this->assertSame(3.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);
        $this->assertSame(0, DB::connection('tenant')->table('inventory_kardex')
            ->where('inventory_kardexable_type', Purchase::class)
            ->where('inventory_kardexable_id', $purchase->id)
            ->count(), 'no deben quedar kardex apuntando a la compra eliminada');
    }

    /** A9: el ajuste "Stock real" sobrescribía el stock con la cantidad del navegador */
    public function test_real_stock_adjustment_uses_db_stock_and_is_idempotent(): void
    {
        $item = $this->makeItem(10);
        // Otro usuario vendió 4 después de que el navegador leyó "10"
        Inventory::create(['type' => 3, 'description' => 'Venta concurrente', 'item_id' => $item->id, 'warehouse_id' => $this->warehouse->id, 'quantity' => 4]);
        $this->assertSame(6.0, $this->stock($item->id));

        $controller = app(InventoryController::class);
        $request = new Request(['item_id' => $item->id, 'warehouse_id' => $this->warehouse->id, 'quantity' => 10, 'quantity_real' => 8]);

        $result = $controller->stock($request);
        $this->assertTrue($result['success']);
        $this->assertSame(8.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id, null, 'ajuste con quantity desactualizado');

        // Repetir el mismo ajuste no genera movimiento
        $rows = $this->kardexRows($item->id);
        $controller->stock($request);
        $this->assertSame(8.0, $this->stock($item->id));
        $this->assertSame($rows, $this->kardexRows($item->id), 'un ajuste al mismo valor no debe crear kardex');
        $this->assertStockMatchesKardex($item->id);

        // Bajar stock: transacción de salida 28
        $controller->stock(new Request(['item_id' => $item->id, 'warehouse_id' => $this->warehouse->id, 'quantity' => 8, 'quantity_real' => 5]));
        $this->assertSame(5.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);
    }

    /** A11: cada update() sobre un pedido anulado volvía a sumar stock */
    public function test_voided_order_note_is_not_restored_twice(): void
    {
        $item = $this->makeItem(10);
        $order_note = $this->makeOrderNote($item, 3);
        $this->assertSame(7.0, $this->stock($item->id));

        $order_note->state_type_id = '11';
        $order_note->save();
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);

        // Un guardado posterior sin cambio de estado (ej. observaciones) no debe mover stock
        $order_note->refresh();
        $order_note->observation = 'sin cambios de estado';
        $order_note->save();
        $order_note->update(['observation' => 'otra vez']);

        $this->assertSame(10.0, $this->stock($item->id), 'el pedido anulado no debe reingresar stock dos veces');
        $this->assertStockMatchesKardex($item->id);
    }

    /** A1-A3: pedidos de tienda virtual movían item_warehouse sin kardex y descontaban dos veces */
    public function test_ecommerce_order_reserve_release_and_sale_discount_once(): void
    {
        $item = $this->makeItem(10);
        $item_warehouse = ItemWarehouse::where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)->firstOrFail();

        $order = new Order();
        $order->forceFill([
            'external_id' => Str::uuid()->toString(),
            'customer' => ['name' => 'TEST'],
            'items' => [['id' => $item->id, 'cantidad' => 3]],
            'total' => 30,
            'reference_payment' => 'TEST',
        ])->save();

        $service = app(EcommerceOrderStockService::class);

        // Estado "descontar stock"
        $service->discount($order, [['id' => $item_warehouse->id, 'cantidad' => 3]]);
        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id, null, 'reserva ecommerce');
        $this->assertTrue($order->fresh()->stock_discounted);

        // Se emite la NV: primero se libera la reserva, luego la NV descuenta por sus eventos
        $service->release($order->fresh(), 'Liberación por emisión de comprobante');
        $this->assertSame(10.0, $this->stock($item->id));
        $this->makeSaleNote($item, 3);
        $this->assertSame(7.0, $this->stock($item->id), 'la venta debe descontar una sola vez');
        $this->assertStockMatchesKardex($item->id);

        // Liberar de nuevo un pedido ya liberado no mueve nada
        $moved = $service->release($order->fresh(), 'Anulación pedido');
        $this->assertSame(0, $moved);
        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);
    }

    /** A7: eliminar una boleta registrada no restauraba stock (cascade) y dejaba kardex huérfano */
    public function test_deleting_registered_boleta_restores_stock_and_removes_its_kardex(): void
    {
        $item = $this->makeItem(10);
        $document = $this->makeBoleta($item, 4);
        $this->assertSame(6.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);

        $result = app(DocumentController::class)->destroyDocument($document->id);

        $this->assertTrue($result['success'], $result['message'] ?? '');
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertStockMatchesKardex($item->id);
        $this->assertSame(0, DB::connection('tenant')->table('inventory_kardex')
            ->where('inventory_kardexable_type', \App\Models\Tenant\Document::class)
            ->where('inventory_kardexable_id', $document->id)
            ->count());
    }

    /** A8: eliminar traslado escribía stock a mano y borraba el kardex */
    public function test_transfer_reversal_keeps_history_and_is_idempotent(): void
    {
        $item = $this->makeItem(10);
        $destination = Warehouse::create(['establishment_id' => $this->user->establishment_id, 'description' => 'TEST destino']);

        $transfer = Inventory::create([
            'type' => 2, 'description' => 'Traslado', 'item_id' => $item->id,
            'warehouse_id' => $this->warehouse->id, 'warehouse_destination_id' => $destination->id, 'quantity' => 4,
        ]);
        $this->assertSame(6.0, $this->stock($item->id));
        $this->assertSame(4.0, $this->stock($item->id, $destination->id));

        app(TransferController::class)->destroy($transfer->id);

        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertSame(0.0, $this->stock($item->id, $destination->id));
        $this->assertStockMatchesKardex($item->id);
        $this->assertStockMatchesKardex($item->id, $destination->id);
        $this->assertSame(4, $this->kardexRows($item->id) - 1 + $this->kardexRows($item->id, $destination->id), 'el historial del traslado y su reverso se conservan');

        $this->expectException(Exception::class);
        app(TransferController::class)->destroy($transfer->id);
    }

    /** Comando de regularización para los datos ya desalineados del cliente */
    public function test_regularize_command_is_idempotent(): void
    {
        $item = $this->makeItem(10);
        // Desalineación heredada: stock cambiado sin kardex
        ItemWarehouse::where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)->update(['stock' => 25]);
        $this->assertSame(10.0, $this->kardexBalance($item->id));

        $command = new RegularizeStockKardexCommand();
        $command->setLaravel(app());
        $command->setOutput(new OutputStyle(new ArrayInput([]), new BufferedOutput()));

        $this->assertGreaterThanOrEqual(1, $command->regularizeCurrentTenant(true, $this->warehouse->id), 'dry-run informa');
        $this->assertSame(10.0, $this->kardexBalance($item->id), 'dry-run no escribe');

        $command->regularizeCurrentTenant(false, $this->warehouse->id);
        $this->assertSame(25.0, $this->stock($item->id), 'el stock no cambia');
        $this->assertStockMatchesKardex($item->id, null, 'tras regularizar');

        $this->assertSame(0, $command->differences($this->warehouse->id)->where('item_id', $item->id)->count(), 'segunda corrida sin diferencias');
    }
}
