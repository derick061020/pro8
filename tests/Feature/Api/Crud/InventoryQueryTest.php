<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\User;
use Illuminate\Support\Facades\DB;
use Modules\Inventory\Models\Devolution;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\Warehouse;
use Modules\Item\Models\ItemLot;
use Modules\Item\Models\ItemLotsGroup;

/**
 * Consultas de inventario de la API CRUD: kardex con saldo acumulado entre
 * páginas, stock por almacén, traslados (listar, ver, revertir),
 * devoluciones, series y lotes. Siempre con ids de establecimiento y almacén
 * desfasados (shiftedEstablishment): el almacén se resuelve con
 * Warehouse::forEstablishment().
 */
class InventoryQueryTest extends CrudApiTestCase
{
    /**
     * Mueve al vendedor de pruebas al establecimiento desfasado.
     *
     * @return array [Establishment, Warehouse $warehouse, Warehouse $decoy]
     */
    private function shiftedSeller(): array
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();
        $this->user->forceFill(['establishment_id' => $establishment->id])->save();
        $this->user = $this->user->fresh();
        $this->assertSame((int) $warehouse->id, $this->userWarehouseId());

        return [$establishment, $warehouse, $decoy];
    }

    private function sellerIn(int $establishment_id): User
    {
        $seller = $this->makeUser('seller');
        $seller->forceFill(['establishment_id' => $establishment_id])->save();

        return $seller->fresh();
    }

    private function kardexPages(string $query, int $limit, ?User $user = null): array
    {
        $rows = [];
        $metas = [];
        $cursor = null;

        do {
            $response = $this->api('GET', 'inventory/kardex?' . $query . '&limit=' . $limit . ($cursor ? '&cursor=' . urlencode($cursor) : ''), [], $user)->assertOk();
            $metas[] = $response->json('meta');
            $rows = array_merge($rows, $response->json('data'));
            $cursor = $response->json('pagination.next_cursor');
        } while ($response->json('pagination.has_more'));

        return [$rows, $metas];
    }

    public function test_kardex_con_saldo_acumulado_y_paginado_consistente_con_ids_desfasados()
    {
        [, $warehouse, $decoy] = $this->shiftedSeller();
        $item = $this->newItem(0, $warehouse->id);

        $this->newPurchase(50, $item, 10, $warehouse->id);
        $this->openCash();
        $this->newSaleNote(30, $item, 3);
        $this->newPurchase(25, $item, 5, $warehouse->id);
        $this->newSaleNote(20, $item, 2);

        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame(10.0, $this->kardexSum($item->id, $warehouse->id));

        // Página de 2 en 2: el saldo de la página 2 continúa el de la 1
        [$rows, $metas] = $this->kardexPages("item_id={$item->id}&warehouse_id={$warehouse->id}", 2);

        $this->assertGreaterThanOrEqual(2, count($metas));
        $this->assertSame([10.0, 7.0, 12.0, 10.0], array_map('floatval', array_slice(array_column($rows, 'balance'), -4)));
        $this->assertEquals($metas[0]['page_closing_balance'], $metas[1]['page_opening_balance']);
        $this->assertEquals($rows[1]['balance'], $metas[1]['page_opening_balance']);
        $this->assertEquals(0, $metas[0]['opening_balance']);

        $balance = 0.0;
        foreach ($rows as $row) {
            $balance = round($balance + $row['input'] - $row['output'], 4);
            $this->assertEquals($balance, $row['balance'], 'saldo = anterior + entrada - salida');
            $this->assertSame($warehouse->id, $row['warehouse']['id']);
        }
        $this->assertEquals($this->stockOf($item->id, $warehouse->id), end($rows)['balance']);

        $purchase_row = $rows[count($rows) - 4];
        $this->assertSame('purchase', $purchase_row['origin']['type']);
        $this->assertSame('Compra', $purchase_row['type']);
        $this->assertNotNull($purchase_row['origin']['number']);
        $this->assertEquals(10, $purchase_row['input']);
        $sale_row = $rows[count($rows) - 3];
        $this->assertSame('sale_note', $sale_row['origin']['type']);
        $this->assertEquals(3, $sale_row['output']);
        $this->assertTrue($sale_row['affects_balance']);
        $this->assertSame($item->id, $metas[0]['item']['id']);
        $this->assertSame($warehouse->id, $metas[0]['warehouse']['id']);

        // Saldo inicial del rango: todo menos los dos últimos movimientos queda "ayer"
        $ids = array_column(array_slice($rows, 0, -2), 'id');
        DB::connection('tenant')->table('inventory_kardex')->whereIn('id', $ids)
            ->update(['date_of_issue' => date('Y-m-d', strtotime('-1 day'))]);
        $today = date('Y-m-d');
        $response = $this->api('GET', "inventory/kardex?item_id={$item->id}&warehouse_id={$warehouse->id}&date_start={$today}&date_end={$today}")
            ->assertOk()
            ->assertJsonPath('meta.opening_balance', 7)
            ->assertJsonCount(2, 'data');
        $this->assertEquals([12, 10], array_column($response->json('data'), 'balance'));

        // Rango con saldo inicial y cursor a la vez: la página 2 parte del saldo de la 1
        [$range_rows, $range_metas] = $this->kardexPages("item_id={$item->id}&warehouse_id={$warehouse->id}&date_start={$today}", 1);
        $this->assertCount(2, $range_metas);
        $this->assertEquals([7, 12], array_column($range_metas, 'page_opening_balance'));
        $this->assertEquals([12, 10], array_column($range_rows, 'balance'));

        // El almacén señuelo (id = establecimiento) no tiene movimientos
        $this->api('GET', "inventory/kardex?item_id={$item->id}&warehouse_id={$decoy->id}")->assertOk()->assertJsonCount(0, 'data');

        // Vendedor: su almacén por defecto; otro almacén → 403
        $this->api('GET', "inventory/kardex?item_id={$item->id}", [], $this->user)
            ->assertOk()
            ->assertJsonPath('meta.warehouse.id', $warehouse->id);
        $this->api('GET', "inventory/kardex?item_id={$item->id}&warehouse_id={$decoy->id}", [], $this->user)->assertStatus(403);

        // Validaciones
        $this->api('GET', 'inventory/kardex')->assertStatus(422)->assertJsonValidationErrors('item_id', 'message');
        $this->api('GET', 'inventory/kardex?item_id=999999999')->assertStatus(422);
        $this->api('GET', "inventory/kardex?item_id={$item->id}&date_start=2026-02-10&date_end=2026-01-01")->assertStatus(422)->assertJsonValidationErrors('date_end', 'message');
    }

    public function test_stock_por_almacen_coincide_con_item_warehouse_y_kardex()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedSeller();
        $item = $this->newItem(0, $warehouse->id);
        $this->newPurchase(60, $item, 12, $warehouse->id);
        $this->openCash();
        $this->newSaleNote(20, $item, 4);

        $response = $this->api('GET', "inventory/stock?item_id={$item->id}&warehouse_id={$warehouse->id}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.item.id', $item->id)
            ->assertJsonPath('data.0.item.internal_id', $item->internal_id)
            ->assertJsonPath('data.0.warehouse.id', $warehouse->id);
        $this->assertEquals(8, $response->json('data.0.stock'));
        $this->assertSame($this->stockOf($item->id, $warehouse->id), (float) $response->json('data.0.stock'));
        $this->assertSame($this->kardexSum($item->id, $warehouse->id), (float) $response->json('data.0.stock'));

        // Búsqueda y filtro de stock
        $this->api('GET', 'inventory/stock?search=' . urlencode($item->internal_id) . '&stock=positive')->assertOk()->assertJsonPath('data.0.item.id', $item->id);
        $this->api('GET', "inventory/stock?item_id={$item->id}&stock=zero")->assertOk()->assertJsonCount(0, 'data');
        $this->api('GET', 'inventory/stock?stock=mucho')->assertStatus(422)->assertJsonValidationErrors('stock', 'message');

        // Vendedor: solo su almacén
        $seller_rows = $this->api('GET', "inventory/stock?item_id={$item->id}", [], $this->user)->assertOk()->json('data');
        $this->assertSame([$warehouse->id], array_unique(array_column(array_column($seller_rows, 'warehouse'), 'id')));
        $this->api('GET', "inventory/stock?warehouse_id={$decoy->id}", [], $this->user)->assertStatus(403);

        // Stock del producto en todos los almacenes
        $all = $this->api('GET', "items/{$item->id}/stock")->assertOk();
        $this->assertCount(Warehouse::count(), $all->json('data.warehouses'));
        $by_warehouse = collect($all->json('data.warehouses'))->keyBy('warehouse_id');
        $this->assertEquals(8, $by_warehouse[$warehouse->id]['stock']);
        $this->assertEquals(0, $by_warehouse[$decoy->id]['stock']);
        $this->assertSame((int) $establishment->id, $by_warehouse[$warehouse->id]['establishment_id']);
        $this->assertEquals(8, $all->json('data.total_stock'));

        $this->api('GET', "items/{$item->id}/stock", [], $this->user)
            ->assertOk()
            ->assertJsonCount(1, 'data.warehouses')
            ->assertJsonPath('data.warehouses.0.warehouse_id', $warehouse->id)
            ->assertJsonPath('data.warehouses.0.is_current', true);
        $this->api('GET', 'items/999999999/stock')->assertStatus(404);
    }

    public function test_traslado_creado_por_la_api_se_lista_se_ve_y_al_eliminar_revierte_stock()
    {
        [, $warehouse, $decoy] = $this->shiftedSeller();
        $item = $this->newItem(10, $warehouse->id);
        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse->id));

        $this->api('POST', 'inventory/transfer', [
            'warehouse_id' => $warehouse->id,
            'warehouse_destination_id' => $decoy->id,
            'description' => 'TEST TRASLADO API',
            'items' => [['item_id' => $item->id, 'quantity' => 4]],
        ])->assertOk()->assertJsonPath('success', true);

        $this->assertSame(6.0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame(4.0, $this->stockOf($item->id, $decoy->id));

        $list = $this->api('GET', "inventory/transfers?item_id={$item->id}&state=active")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.state', 'active')
            ->assertJsonPath('data.0.warehouse.id', $warehouse->id)
            ->assertJsonPath('data.0.warehouse_destination.id', $decoy->id)
            ->assertJsonPath('data.0.observation', 'TEST TRASLADO API');
        $this->assertEquals(4, $list->json('data.0.quantity'));
        $id = $list->json('data.0.id');

        $this->api('GET', "inventory/transfers?warehouse_id={$decoy->id}&item_id={$item->id}")->assertOk()->assertJsonCount(1, 'data');

        $detail = $this->api('GET', "inventory/transfers/{$id}")
            ->assertOk()
            ->assertJsonPath('data.item.id', $item->id)
            ->assertJsonPath('data.reversed_by', null)
            ->assertJsonCount(2, 'data.kardex');
        $this->assertEqualsCanonicalizing([$warehouse->id, $decoy->id], array_column($detail->json('data.kardex'), 'warehouse_id'));

        // El kardex muestra el traslado como salida en el origen
        $kardex = $this->api('GET', "inventory/kardex?item_id={$item->id}&warehouse_id={$warehouse->id}")->assertOk()->json('data');
        $last = end($kardex);
        $this->assertSame($id, $last['origin']['transfer_id']);
        $this->assertEquals(4, $last['output']);
        $this->assertEquals(6, $last['balance']);

        // Admin sin warehouse_id: todos los almacenes, el traslado no cambia el saldo conjunto
        $all = $this->api('GET', "inventory/kardex?item_id={$item->id}")->assertOk()->assertJsonPath('meta.warehouse', null)->json('data');
        $this->assertEqualsCanonicalizing([$warehouse->id, $decoy->id], array_values(array_unique(array_column(array_column($all, 'warehouse'), 'id'))));
        $this->assertEquals(10, end($all)['balance']);

        // Vendedor de otro almacén: 403; el vendedor del origen sí lo ve
        $outsider = $this->makeUser('seller');
        $this->api('GET', "inventory/transfers/{$id}", [], $outsider)->assertStatus(403);
        $this->api('DELETE', "inventory/transfers/{$id}", [], $outsider)->assertStatus(403);
        $this->api('GET', "inventory/transfers/{$id}", [], $this->user)->assertOk();

        // Eliminar = revertir: el stock vuelve en ambos almacenes y el kardex cuadra
        $reverted = $this->api('DELETE', "inventory/transfers/{$id}")
            ->assertOk()
            ->assertJsonPath('data.transfer.state', 'reversed')
            ->assertJsonPath('data.reversal.state', 'reversal')
            ->assertJsonPath('data.reversal.reversal_of', $id)
            ->assertJsonPath('data.reversal.warehouse.id', $decoy->id);
        $reversal_id = $reverted->json('data.reversal.id');
        $this->assertSame($reversal_id, $reverted->json('data.transfer.reversed_by'));

        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame(0.0, $this->stockOf($item->id, $decoy->id));
        $this->assertSame(10.0, $this->kardexSum($item->id, $warehouse->id));
        $this->assertSame(0.0, $this->kardexSum($item->id, $decoy->id));
        $this->assertSame('reversed', Inventory::find($id)->detail);

        // Ni dos veces ni la reversión misma
        $this->api('DELETE', "inventory/transfers/{$id}")->assertStatus(409);
        $this->api('DELETE', "inventory/transfers/{$reversal_id}")->assertStatus(409);
        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse->id));

        $this->api('GET', "inventory/transfers?item_id={$item->id}&state=reversed")->assertOk()->assertJsonCount(1, 'data');
        $this->api('GET', 'inventory/transfers/999999999')->assertStatus(404);
        $this->api('DELETE', 'inventory/transfers/999999999')->assertStatus(404);
        $this->api('GET', 'inventory/transfers?state=otro')->assertStatus(422);
    }

    public function test_traslado_de_producto_con_series_no_se_revierte()
    {
        [, $warehouse, $decoy] = $this->shiftedSeller();
        $item = $this->newItem(3, $warehouse->id);

        $inventory = Inventory::create([
            'type' => 2, 'description' => 'Traslado', 'item_id' => $item->id,
            'warehouse_id' => $warehouse->id, 'warehouse_destination_id' => $decoy->id, 'quantity' => 1,
        ]);
        $item->forceFill(['series_enabled' => true])->save();

        $this->api('DELETE', "inventory/transfers/{$inventory->id}")->assertStatus(409)->assertJsonPath('success', false);
        $this->assertSame(1.0, $this->stockOf($item->id, $decoy->id));
    }

    public function test_devolucion_crea_movimiento_y_baja_stock_del_almacen_del_establecimiento()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedSeller();
        $item = $this->newItem(10, $warehouse->id);
        $reason_id = (int) DB::connection('tenant')->table('devolution_reasons')->value('id');

        $reasons = $this->api('GET', 'inventory/devolution-reasons', [], $this->user)->assertOk()->json('data');
        $this->assertContains($reason_id, array_column($reasons, 'id'));

        $payload = [
            'date_of_issue' => date('Y-m-d'),
            'devolution_reason_id' => $reason_id,
            'observation' => 'TEST DEVOLUCION PROVEEDOR',
            'items' => [['item_id' => $item->id, 'quantity' => 3]],
        ];

        $created = $this->api('POST', 'inventory/devolutions', $payload, $this->user)
            ->assertStatus(201)
            ->assertJsonPath('data.establishment.id', $establishment->id)
            ->assertJsonPath('data.warehouse.id', $warehouse->id)
            ->assertJsonPath('data.items.0.item_id', $item->id)
            ->assertJsonPath('data.devolution_reason.id', $reason_id)
            ->assertJsonCount(1, 'data.kardex');
        $id = $created->json('data.id');
        $this->assertSame('DV-' . $id, $created->json('data.number'));
        $this->assertEquals(-3, $created->json('data.kardex.0.quantity'));
        $this->assertSame($warehouse->id, $created->json('data.kardex.0.warehouse_id'));

        $this->assertSame(7.0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame(7.0, $this->kardexSum($item->id, $warehouse->id));
        $this->assertSame(0.0, $this->stockOf($item->id, $decoy->id));
        $this->assertNotNull(Devolution::find($id)->filename);

        // En el kardex aparece como Devolución
        $kardex = $this->api('GET', "inventory/kardex?item_id={$item->id}", [], $this->user)->assertOk()->json('data');
        $last = end($kardex);
        $this->assertSame('devolution', $last['origin']['type']);
        $this->assertSame('Devolución', $last['type']);
        $this->assertEquals(3, $last['output']);
        $this->assertEquals(7, $last['balance']);

        // Listado y detalle: el vendedor ve las suyas; otro vendedor no
        $this->api('GET', "inventory/devolutions?item_id={$item->id}", [], $this->user)->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $id);
        $this->api('GET', "inventory/devolutions/{$id}", [], $this->user)->assertOk()->assertJsonPath('data.observation', 'TEST DEVOLUCION PROVEEDOR');
        $outsider = $this->makeUser('seller');
        $this->api('GET', "inventory/devolutions/{$id}", [], $outsider)->assertStatus(403);
        $this->api('GET', "inventory/devolutions?item_id={$item->id}", [], $outsider)->assertOk()->assertJsonCount(0, 'data');
        $this->api('GET', 'inventory/devolutions/999999999')->assertStatus(404);

        // Vendedor en otro establecimiento → 403; validaciones → 422
        $this->api('POST', 'inventory/devolutions', $payload + ['establishment_id' => $decoy->establishment_id], $this->user)->assertStatus(403);
        $this->api('POST', 'inventory/devolutions', array_merge($payload, ['observation' => null, 'items' => []]), $this->user)
            ->assertStatus(422)->assertJsonValidationErrors(['observation', 'items'], 'message');
        $this->api('POST', 'inventory/devolutions', array_merge($payload, ['items' => [['item_id' => $item->id, 'quantity' => 0]]]), $this->user)
            ->assertStatus(422)->assertJsonValidationErrors('items.0.quantity', 'message');
        $this->assertSame(7.0, $this->stockOf($item->id, $warehouse->id));
    }

    public function test_devolucion_de_producto_con_series_y_lotes()
    {
        [, $warehouse] = $this->shiftedSeller();
        $reason_id = (int) DB::connection('tenant')->table('devolution_reasons')->value('id');

        $serial = $this->newItem(2, $warehouse->id);
        $serial->forceFill(['series_enabled' => true])->save();
        $lot = ItemLot::create(['series' => 'TSER-' . $serial->id, 'date' => date('Y-m-d'), 'item_id' => $serial->id, 'warehouse_id' => $warehouse->id, 'has_sale' => false, 'state' => 'Activo', 'item_loteable_type' => Inventory::class, 'item_loteable_id' => 0]);

        $lotted = $this->newItem(5, $warehouse->id);
        $lotted->forceFill(['lots_enabled' => true])->save();
        $group = ItemLotsGroup::create(['code' => 'TLOT-' . $lotted->id, 'quantity' => 5, 'date_of_due' => date('Y-m-d', strtotime('+30 days')), 'item_id' => $lotted->id]);

        $base = ['date_of_issue' => date('Y-m-d'), 'devolution_reason_id' => $reason_id, 'observation' => 'TEST SERIES Y LOTES'];

        // Faltan series / lotes → 422
        $this->api('POST', 'inventory/devolutions', $base + ['items' => [['item_id' => $serial->id, 'quantity' => 1]]], $this->user)
            ->assertStatus(422)->assertJsonValidationErrors('items.0.series_ids', 'message');
        $this->api('POST', 'inventory/devolutions', $base + ['items' => [['item_id' => $lotted->id, 'quantity' => 2, 'lots' => [['id' => $group->id, 'quantity' => 1]]]]], $this->user)
            ->assertStatus(422)->assertJsonValidationErrors('items.0.lots', 'message');

        $this->api('POST', 'inventory/devolutions', $base + ['items' => [
            ['item_id' => $serial->id, 'quantity' => 1, 'series_ids' => [$lot->id]],
            ['item_id' => $lotted->id, 'quantity' => 2, 'lots' => [['id' => $group->id, 'quantity' => 2]]],
        ]], $this->user)
            ->assertStatus(201)
            ->assertJsonPath('data.items.0.series.0.id', $lot->id)
            ->assertJsonPath('data.items.1.lots.0.id', $group->id);

        $this->assertTrue((bool) $lot->fresh()->has_sale);
        $this->assertEquals(3, (float) $group->fresh()->quantity);
        $this->assertSame(1.0, $this->stockOf($serial->id, $warehouse->id));
        $this->assertSame(3.0, $this->stockOf($lotted->id, $warehouse->id));
    }

    public function test_series_y_lotes_listados_con_filtros_y_alcance_del_vendedor()
    {
        [, $warehouse, $decoy] = $this->shiftedSeller();
        $item = $this->newItem(0, $warehouse->id);
        $item->forceFill(['series_enabled' => true])->save();

        $free = ItemLot::create(['series' => 'TSERIE-A-' . $item->id, 'date' => date('Y-m-d'), 'item_id' => $item->id, 'warehouse_id' => $warehouse->id, 'has_sale' => false, 'state' => 'Activo', 'item_loteable_type' => Inventory::class, 'item_loteable_id' => 0]);
        $sold = ItemLot::create(['series' => 'TSERIE-B-' . $item->id, 'date' => date('Y-m-d'), 'item_id' => $item->id, 'warehouse_id' => $warehouse->id, 'has_sale' => true, 'state' => 'Inactivo', 'item_loteable_type' => Inventory::class, 'item_loteable_id' => 0]);
        $elsewhere = ItemLot::create(['series' => 'TSERIE-C-' . $item->id, 'date' => date('Y-m-d'), 'item_id' => $item->id, 'warehouse_id' => $decoy->id, 'has_sale' => false, 'state' => 'Activo', 'item_loteable_type' => Inventory::class, 'item_loteable_id' => 0]);

        $this->api('GET', "item-lots?item_id={$item->id}")->assertOk()->assertJsonCount(3, 'data');
        $this->api('GET', "item-lots?item_id={$item->id}&available=1&warehouse_id={$warehouse->id}")
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $free->id)->assertJsonPath('data.0.available', true);
        $this->api('GET', "item-lots?item_id={$item->id}&available=0")->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $sold->id);
        $this->api('GET', 'item-lots?search=' . urlencode('TSERIE-C-' . $item->id))->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.warehouse.id', $decoy->id);

        $this->api('GET', "item-lots/{$free->id}")
            ->assertOk()->assertJsonPath('data.series', $free->series)->assertJsonPath('data.item.id', $item->id);
        $this->api('GET', 'item-lots/999999999')->assertStatus(404);

        // Vendedor: solo su almacén
        $this->api('GET', "item-lots?item_id={$item->id}", [], $this->user)->assertOk()->assertJsonCount(2, 'data');
        $this->api('GET', "item-lots/{$elsewhere->id}", [], $this->user)->assertStatus(403);
        $this->api('GET', "item-lots?warehouse_id={$decoy->id}", [], $this->user)->assertStatus(403);

        // Lotes con vencimiento
        $lotted = $this->newItem(0, $warehouse->id);
        $valid = ItemLotsGroup::create(['code' => 'TLOTE-V-' . $lotted->id, 'quantity' => 4, 'date_of_due' => date('Y-m-d', strtotime('+10 days')), 'item_id' => $lotted->id]);
        $expired = ItemLotsGroup::create(['code' => 'TLOTE-X-' . $lotted->id, 'quantity' => 0, 'date_of_due' => date('Y-m-d', strtotime('-10 days')), 'item_id' => $lotted->id]);

        $this->api('GET', "item-lots-groups?item_id={$lotted->id}")->assertOk()->assertJsonCount(2, 'data');
        $this->api('GET', "item-lots-groups?item_id={$lotted->id}&available=1")->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $valid->id);
        $this->api('GET', "item-lots-groups?item_id={$lotted->id}&expired=1")->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.expired', true);
        $this->api('GET', "item-lots-groups/{$expired->id}", [], $this->user)->assertOk()->assertJsonPath('data.code', $expired->code);
        $this->api('GET', 'item-lots-groups/999999999')->assertStatus(404);
    }
}
