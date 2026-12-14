<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\Purchase;
use App\Models\Tenant\Quotation;
use Illuminate\Support\Facades\DB;
use Modules\Order\Models\OrderNote;

/**
 * Compras, notas de venta, cotizaciones y pedidos con su efecto en el
 * inventario: item_warehouse.stock y inventory_kardex del almacén correcto
 * (también con ids de establecimiento y almacén desfasados).
 */
class StockFlowsCrudTest extends CrudApiTestCase
{
    public function test_compra_ver_editar_anular_revierte_stock_del_almacen_correcto_y_eliminar()
    {
        // Línea en el almacén de otro establecimiento, con ids desfasados
        [, $warehouse, $decoy] = $this->shiftedEstablishment();
        $item = $this->newItem(0, $warehouse->id);
        $purchase = $this->newPurchase(50, $item, 10, $warehouse->id);

        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame(10.0, $this->kardexSum($item->id, $warehouse->id));
        $this->assertSame(0.0, $this->stockOf($item->id, $decoy->id));

        $this->user->forceFill(['edit_purchase' => false, 'annular_purchase' => false, 'delete_purchase' => false])->save();

        $this->api('GET', "purchases/{$purchase->id}", [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.total', 50)
            ->assertJsonPath('data.items.0.quantity', 10)
            ->assertJsonPath('data.items.0.warehouse_id', $warehouse->id)
            ->assertJsonPath('data.total_pending', 50);
        $this->api('GET', "purchases/{$purchase->id}", [], $this->makeUser('seller'))->assertStatus(403);
        $this->api('GET', 'purchases/999999999', [], $this->user)->assertStatus(404);

        // Permisos: sin edit/annular/delete_purchase → 403 y nada cambia
        $this->api('PATCH', "purchases/{$purchase->id}", ['observation' => 'NO'], $this->user)->assertStatus(403);
        $this->api('POST', "purchases/{$purchase->id}/void", [], $this->user)->assertStatus(403);
        $this->api('DELETE', "purchases/{$purchase->id}", [], $this->user)->assertStatus(403);
        $this->assertSame('01', $purchase->fresh()->state_type_id);

        $this->user->forceFill(['edit_purchase' => true, 'annular_purchase' => true, 'delete_purchase' => true])->save();

        $due = date('Y-m-d', strtotime('+15 days'));
        $this->api('PATCH', "purchases/{$purchase->id}", ['observation' => 'OBS API', 'date_of_due' => $due, 'total' => 1], $this->user)
            ->assertOk()
            ->assertJsonPath('data.date_of_due', $due)
            ->assertJsonPath('data.total', 50);
        $fresh = $purchase->fresh();
        $this->assertSame('OBS API', $fresh->observation);
        $this->assertSame($due, $fresh->date_of_due->format('Y-m-d'));
        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse->id), 'Editar la compra movió stock');
        $this->api('PATCH', "purchases/{$purchase->id}", ['date_of_due' => 'mañana'], $this->user)->assertStatus(422)->assertJsonValidationErrors('date_of_due', 'message');

        // Anular: el stock vuelve en SU almacén y el kardex queda en cero
        $this->api('POST', "purchases/{$purchase->id}/void", [], $this->user)->assertOk()->assertJsonPath('data.state_type_id', '11');
        $this->assertSame(0.0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame(0.0, $this->kardexSum($item->id, $warehouse->id));
        $this->assertSame(0, DB::connection('tenant')->table('inventory_kardex')->where('item_id', $item->id)->where('warehouse_id', $decoy->id)->count());

        $this->api('PATCH', "purchases/{$purchase->id}", ['observation' => 'X'], $this->user)->assertStatus(409);
        $this->api('POST', "purchases/{$purchase->id}/payments", [
            'date_of_payment' => date('Y-m-d'), 'payment_method_type_id' => '01', 'payment_destination_id' => 'cash', 'payment' => 1,
        ], $this->user)->assertStatus(409);

        // Eliminar la anulada: se borra con su kardex sin volver a mover stock
        $this->api('DELETE', "purchases/{$purchase->id}", [], $this->user)->assertOk();
        $this->assertNull(Purchase::find($purchase->id));
        $this->assertSame(0, DB::connection('tenant')->table('inventory_kardex')
            ->where('inventory_kardexable_type', Purchase::class)->where('inventory_kardexable_id', $purchase->id)->count());
        $this->assertSame(0.0, $this->stockOf($item->id, $warehouse->id));
        $this->api('DELETE', "purchases/{$purchase->id}", [], $this->user)->assertStatus(404);
    }

    public function test_compra_con_pago_en_caja_al_anular_sale_del_libro()
    {
        $cash = $this->openCash(100);
        $item = $this->newItem(0);
        $purchase = $this->newPurchase(20, $item, 4);
        $this->user->forceFill(['annular_purchase' => true, 'delete_purchase' => true])->save();

        $payment_id = $this->api('POST', "purchases/{$purchase->id}/payments", [
            'date_of_payment' => date('Y-m-d'), 'payment_method_type_id' => '01', 'payment_destination_id' => 'cash', 'payment' => 20,
        ], $this->user)->assertStatus(201)->json('data.payment.id');
        $this->assertEqualsWithDelta(80, $this->balance($cash)['expected_cash'], 0.01);

        $this->api('POST', "purchases/{$purchase->id}/void", [], $this->user)->assertOk();
        $this->assertSame(0.0, $this->stockOf($item->id, $this->userWarehouseId()));
        // VoidableRecordObserver: el egreso deja de contar en la caja
        $this->assertEqualsWithDelta(100, $this->balance($cash)['expected_cash'], 0.01, 'El pago de la compra anulada sigue restando en la caja');

        $this->api('DELETE', "purchases/{$purchase->id}", [], $this->user)->assertOk();
        $this->assertNull(\App\Models\Tenant\PurchasePayment::find($payment_id));
    }

    public function test_nota_de_venta_anular_devuelve_stock()
    {
        $this->openCash(0);
        $item = $this->newItem(10);
        $warehouse_id = $this->userWarehouseId();
        $sale_note = $this->newSaleNote(30, $item, 3);
        $this->assertSame(7.0, $this->stockOf($item->id, $warehouse_id));

        $this->api('POST', "sale-notes/{$sale_note->id}/void", [], $this->makeUser('seller'))->assertStatus(403);
        $this->assertSame(7.0, $this->stockOf($item->id, $warehouse_id));

        $this->api('POST', "sale-notes/{$sale_note->id}/void", [], $this->user)->assertOk()->assertJsonPath('data.state_type_id', '11');
        $this->assertSame('11', $sale_note->fresh()->state_type_id);
        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse_id));
        $this->assertSame($this->stockOf($item->id, $warehouse_id), $this->kardexSum($item->id, $warehouse_id));

        // Anular otra vez no devuelve dos veces
        $this->api('POST', "sale-notes/{$sale_note->id}/void", [], $this->user)->assertStatus(409);
        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse_id));
        $this->api('POST', 'sale-notes/999999999/void', [], $this->user)->assertStatus(404);
    }

    public function test_pedido_editado_y_anulado_deja_el_kardex_consistente()
    {
        $item = $this->newItem(20);
        $warehouse_id = $this->userWarehouseId();
        $order_note = new OrderNote();
        $order_note->forceFill(array_merge($this->headerFields(50), $this->customer(), ['prefix' => 'PD']))->save();
        $order_note->items()->create($this->itemLine($item, 5, 10, $warehouse_id));
        $this->assertSame(15.0, $this->stockOf($item->id, $warehouse_id));

        $line_id = $order_note->items()->value('id');
        $payload = fn (float $quantity, array $extra = []) => [
            'customer_id' => $order_note->customer_id,
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'date_of_issue' => date('Y-m-d'),
            'total' => 10 * $quantity,
            'items' => [array_merge($this->itemLine($item, $quantity, 10, $warehouse_id), $extra)],
        ];

        // Misma línea con otra cantidad: se reemplaza y el stock queda en la nueva
        $this->api('PUT', "order-notes/{$order_note->id}", $payload(2, ['id' => $line_id]), $this->user)
            ->assertOk()
            ->assertJsonPath('data.items.0.quantity', 2);
        $this->assertSame(18.0, $this->stockOf($item->id, $warehouse_id));
        $this->assertSame($this->stockOf($item->id, $warehouse_id), $this->kardexSum($item->id, $warehouse_id), 'stock != kardex tras editar el pedido');
        $this->assertEqualsWithDelta(-2, (float) $order_note->fresh()->inventory_kardex()->sum('quantity'), 0.0001);

        // Misma cantidad: la línea se conserva (no se vuelve a mover)
        $kept = $order_note->items()->value('id');
        $kardex_rows = $order_note->fresh()->inventory_kardex()->count();
        $this->api('PATCH', "order-notes/{$order_note->id}", $payload(2, ['id' => $kept]), $this->user)->assertOk();
        $this->assertSame($kept, $order_note->items()->value('id'));
        $this->assertSame($kardex_rows, $order_note->fresh()->inventory_kardex()->count());
        $this->assertSame(18.0, $this->stockOf($item->id, $warehouse_id));

        // Anular devuelve todo
        $this->api('POST', "order-notes/{$order_note->id}/void", [], $this->user)->assertOk();
        $this->assertSame(20.0, $this->stockOf($item->id, $warehouse_id));
        $this->assertSame(20.0, $this->kardexSum($item->id, $warehouse_id));

        $this->api('PUT', "order-notes/{$order_note->id}", $payload(1), $this->user)->assertStatus(409);
        $this->api('GET', 'order-notes/999999999', [], $this->user)->assertStatus(404);
    }

    public function test_cotizacion_editada_reemplaza_items_y_no_mueve_stock()
    {
        $item = $this->newItem(10);
        $warehouse_id = $this->userWarehouseId();
        $quotation = new Quotation();
        $quotation->forceFill(array_merge($this->headerFields(10), $this->customer(), ['prefix' => 'COT']))->save();
        $quotation->items()->create($this->itemLine($item, 1, 10, $warehouse_id));

        $this->api('PUT', "quotations/{$quotation->id}", [
            'customer_id' => $quotation->customer_id,
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'date_of_issue' => date('Y-m-d'),
            'total' => 70,
            'items' => [$this->itemLine($item, 4, 10, $warehouse_id), $this->itemLine($item, 3, 10, $warehouse_id)],
            'state_type_id' => '11',
        ], $this->user)->assertOk()->assertJsonPath('data.items_count', 2)->assertJsonPath('data.state_type_id', '01');

        $this->assertEqualsCanonicalizing([4.0, 3.0], $quotation->items()->pluck('quantity')->map(fn ($q) => (float) $q)->all());
        $this->assertEqualsWithDelta(70, (float) $quotation->fresh()->total, 0.001);
        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse_id), 'La cotización movió stock');

        $this->api('PUT', "quotations/{$quotation->id}", ['customer_id' => $quotation->customer_id], $this->user)
            ->assertStatus(422)->assertJsonValidationErrors('items', 'message');
        $this->api('PUT', "quotations/{$quotation->id}", [], $this->makeUser('seller'))->assertStatus(403);
        $this->api('POST', "quotations/{$quotation->id}/void", [], $this->makeUser('seller'))->assertStatus(403);
        $this->api('POST', 'quotations/999999999/state', ['state_type_id' => '05'], $this->user)->assertStatus(404);

        $this->api('POST', "quotations/{$quotation->id}/state", ['state_type_id' => '09'], $this->user)->assertOk();
        $this->assertSame('09', $quotation->fresh()->state_type_id);
        $this->api('POST', "quotations/{$quotation->id}/void", [], $this->user)->assertOk();
        $this->api('POST', "quotations/{$quotation->id}/void", [], $this->user)->assertStatus(409);
        $this->assertSame('11', $quotation->fresh()->state_type_id);
    }
}
