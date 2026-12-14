<?php

namespace Tests\Feature\Api\Legacy\Catalog;

use Illuminate\Support\Facades\DB;
use Modules\Inventory\Models\Inventory;
use Tests\Feature\Api\Crud\CrudApiTestCase;
use Tests\Feature\Api\Legacy\Catalog\Concerns\CatalogLegacyFixtures;

/**
 * API anterior de inventario: catálogos (inventory/tables), ingreso/salida por
 * código de producto (inventory/transaction) y ajuste a stock real
 * (inventory/adjust). El stock y el kardex se verifican en el almacén correcto
 * con ids de establecimiento y almacén desfasados (shiftedEstablishment).
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Catalog/InventoryLegacyApiTest.php
 */
class InventoryLegacyApiTest extends CrudApiTestCase
{
    use CatalogLegacyFixtures;

    private function inventoriesOf(int $item_id)
    {
        return Inventory::where('item_id', $item_id)->orderBy('id')->get();
    }

    // ------------------------------------------------------------------ inventory/tables

    public function test_tablas_marcan_el_almacen_del_establecimiento_del_usuario()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();
        $this->admin = $this->moveUserTo($this->admin, $establishment->id);

        $data = $this->api('GET', 'inventory/tables')->assertOk()->assertJsonPath('success', true)->json('data');

        $warehouses = collect($data['warehouses'])->keyBy('id');
        $this->assertTrue($warehouses[$warehouse->id]['is_current'], 'El almacén de su establecimiento es el actual');
        $this->assertSame($establishment->id, $warehouses[$warehouse->id]['establishment_id']);
        $this->assertFalse($warehouses[$decoy->id]['is_current'], 'El almacén con id = establishment_id no es el suyo');

        // Motivos: sin las transacciones automáticas, con id como texto
        $reasons = collect($data['adjust_reasons'])->keyBy('id');
        foreach (['01', '02', '11', '16', '21'] as $automatic) {
            $this->assertFalse($reasons->has($automatic), "El motivo automático {$automatic} no se ofrece");
        }
        $this->assertSame('output', $reasons['13']['type']);
        $this->assertSame('input', $reasons['05']['type']);
        $this->assertIsBool($data['stock_control']);
    }

    // ------------------------------------------------------------------ inventory/transaction

    public function test_transaccion_de_ingreso_y_salida_por_codigo_en_almacen_desfasado()
    {
        [, $warehouse, $decoy] = $this->shiftedEstablishment();
        $item = $this->newItem(0, $warehouse->id);

        $this->api('POST', 'inventory/transaction', [
            'item_code' => $item->internal_id,
            'warehouse_id' => $warehouse->id,
            'inventory_transaction_id' => '05',
            'quantity' => 10,
            'type' => 'input',
        ])->assertOk()->assertJsonPath('success', true)->assertJsonPath('message', 'Ingreso registrado correctamente');

        $this->assertEquals(10, $this->stockOf($item->id, $warehouse->id));
        $this->assertEquals(10, $this->kardexSum($item->id, $warehouse->id));
        $this->assertEquals(0, $this->stockOf($item->id, $decoy->id));

        $this->api('POST', 'inventory/transaction', [
            'item_code' => $item->internal_id,
            'warehouse_id' => $warehouse->id,
            'inventory_transaction_id' => '13',
            'quantity' => 4,
            'type' => 'output',
        ])->assertOk()->assertJsonPath('success', true)->assertJsonPath('message', 'Salida registrada correctamente');

        $this->assertEquals(6, $this->stockOf($item->id, $warehouse->id));
        $this->assertEquals(6, $this->kardexSum($item->id, $warehouse->id));

        $last = $this->inventoriesOf($item->id)->last();
        $this->assertSame('13', (string) $last->inventory_transaction_id);
        $this->assertSame('Mermas', $last->description);
        $this->assertSame($warehouse->id, (int) $last->warehouse_id);
        $this->assertNull($last->type);
    }

    public function test_transaccion_valida_stock_codigo_y_tipo_del_motivo()
    {
        [, $warehouse] = $this->shiftedEstablishment();
        $item = $this->newItem(3, $warehouse->id);
        $before = $this->inventoriesOf($item->id)->count();

        // Salida mayor al stock del almacén
        $this->api('POST', 'inventory/transaction', [
            'item_code' => $item->internal_id, 'warehouse_id' => $warehouse->id,
            'inventory_transaction_id' => '13', 'quantity' => 5, 'type' => 'output',
        ])->assertOk()->assertJsonPath('success', false)
            ->assertJsonPath('message', 'La cantidad no puede ser mayor a la que se tiene en el almacén.');

        // Código inexistente
        $this->api('POST', 'inventory/transaction', [
            'item_code' => 'NO-EXISTE-' . $item->id, 'warehouse_id' => $warehouse->id,
            'inventory_transaction_id' => '05', 'quantity' => 1, 'type' => 'input',
        ])->assertOk()->assertJsonPath('success', false)
            ->assertJsonPath('message', 'No se encontró un producto con el codigo ingresado');

        // Una salida enviada como "input" se saltaba la validación de stock y dejaba
        // el almacén en negativo (corregido en Api/InventoryController@store_transaction)
        $this->api('POST', 'inventory/transaction', [
            'item_code' => $item->internal_id, 'warehouse_id' => $warehouse->id,
            'inventory_transaction_id' => '13', 'quantity' => 50, 'type' => 'input',
        ])->assertOk()->assertJsonPath('success', false)
            ->assertJsonPath('message', 'El tipo de movimiento no corresponde al motivo seleccionado.');

        // Campos obligatorios y cantidad mínima
        $this->api('POST', 'inventory/transaction', ['quantity' => 0])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['item_code', 'warehouse_id', 'inventory_transaction_id', 'quantity', 'type'], 'message');

        $this->assertEquals(3, $this->stockOf($item->id, $warehouse->id));
        $this->assertEquals(3, $this->kardexSum($item->id, $warehouse->id));
        $this->assertSame($before, $this->inventoriesOf($item->id)->count());
    }

    // ------------------------------------------------------------------ inventory/adjust

    public function test_ajuste_a_stock_real_baja_y_sube_en_almacen_desfasado()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();
        $this->admin = $this->moveUserTo($this->admin, $establishment->id);
        $first = $this->newItem(20, $warehouse->id);
        $second = $this->newItem(5, $warehouse->id);

        // Baja con el motivo elegido (13 Mermas, salida) y sube sin motivo de salida
        $response = $this->api('POST', 'inventory/adjust', [
            'warehouse_id' => $warehouse->id,
            'inventory_transaction_id' => '13',
            'comments' => 'Conteo físico de prueba',
            'items' => [
                ['item_id' => $first->id, 'system_stock' => 20, 'real_stock' => 18],
                ['item_id' => $second->id, 'system_stock' => 5, 'real_stock' => 9],
            ],
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', '2 productos ajustados con éxito')
            ->assertJsonPath('data.items.0.difference', -2)
            ->assertJsonPath('data.items.1.difference', 4);
        $this->assertEquals(20, $response->json('data.items.0.previous_stock'));

        $this->assertEquals(18, $this->stockOf($first->id, $warehouse->id));
        $this->assertEquals(18, $this->kardexSum($first->id, $warehouse->id));
        $this->assertEquals(9, $this->stockOf($second->id, $warehouse->id));
        $this->assertEquals(9, $this->kardexSum($second->id, $warehouse->id));
        $this->assertEquals(0, $this->stockOf($first->id, $decoy->id));
        $this->assertEquals(0, $this->kardexSum($first->id, $decoy->id));

        $down = $this->inventoriesOf($first->id)->last();
        $this->assertSame('13', (string) $down->inventory_transaction_id);
        $this->assertSame('Conteo físico de prueba', $down->comments);
        $this->assertEquals(18, (float) $down->real_stock);
        $this->assertEquals(20, (float) $down->system_stock);

        // La subida no usa el motivo de salida: entra como type 1 sin transacción
        $up = $this->inventoriesOf($second->id)->last();
        $this->assertSame(1, (int) $up->type);
        $this->assertNull($up->inventory_transaction_id);

        // Bajar sin un motivo de salida usa "Ajuste por diferencia de inventario" (28)
        $this->api('POST', 'inventory/adjust', [
            'warehouse_id' => $warehouse->id,
            'inventory_transaction_id' => '05',
            'items' => [['item_id' => $second->id, 'system_stock' => 9, 'real_stock' => 7]],
        ])->assertOk()->assertJsonPath('message', 'Stock actualizado con éxito');
        $this->assertSame('28', (string) $this->inventoriesOf($second->id)->last()->inventory_transaction_id);
        $this->assertEquals(7, $this->stockOf($second->id, $warehouse->id));
        $this->assertEquals(7, $this->kardexSum($second->id, $warehouse->id));
    }

    public function test_ajuste_rechaza_stock_cambiado_lotes_y_datos_invalidos()
    {
        [, $warehouse] = $this->shiftedEstablishment();
        $item = $this->newItem(10, $warehouse->id);
        $lots = $this->newItem(4, $warehouse->id);
        $lots->forceFill(['lots_enabled' => true])->save();
        $before = Inventory::whereIn('item_id', [$item->id, $lots->id])->count();

        // El stock cambió desde que la app lo leyó
        $this->api('POST', 'inventory/adjust', [
            'warehouse_id' => $warehouse->id,
            'inventory_transaction_id' => '13',
            'items' => [['item_id' => $item->id, 'system_stock' => 12, 'real_stock' => 8]],
        ])->assertOk()
            ->assertJsonPath('success', false)
            ->assertJsonPath('code', 'stock_changed')
            ->assertJsonPath('item_id', $item->id)
            ->assertJsonPath('current_stock', 10);

        // Un producto con lotes revierte también el ajuste del otro producto
        $this->api('POST', 'inventory/adjust', [
            'warehouse_id' => $warehouse->id,
            'inventory_transaction_id' => '13',
            'items' => [
                ['item_id' => $item->id, 'system_stock' => 10, 'real_stock' => 8],
                ['item_id' => $lots->id, 'system_stock' => 4, 'real_stock' => 1],
            ],
        ])->assertOk()->assertJsonPath('success', false);

        $this->api('POST', 'inventory/adjust', [
            'warehouse_id' => 999999999,
            'inventory_transaction_id' => 'XX',
            'items' => [['item_id' => $item->id, 'system_stock' => 10, 'real_stock' => -1]],
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['warehouse_id', 'inventory_transaction_id', 'items.0.real_stock'], 'message');

        $this->assertEquals(10, $this->stockOf($item->id, $warehouse->id));
        $this->assertEquals(10, $this->kardexSum($item->id, $warehouse->id));
        $this->assertEquals(4, $this->stockOf($lots->id, $warehouse->id));
        $this->assertSame($before, Inventory::whereIn('item_id', [$item->id, $lots->id])->count());
        $this->assertSame(0, DB::connection('tenant')->table('inventory_kardex')
            ->whereIn('item_id', [$item->id, $lots->id])->where('quantity', '<', 0)->count());
    }
}
