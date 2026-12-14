<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Models\Warehouse;

/**
 * Warehouse::forEstablishment(): el almacén de un establecimiento se busca por
 * establishment_id, no por "almacén con el mismo id". Se prueba con un tenant
 * donde el almacén con id = establecimiento es de OTRO local (señuelo).
 *
 * Cubre DocumentItem::boot (creating), SellnowController@items y
 * RestaurantController@items.
 */
class WarehouseForEstablishmentTest extends CrudApiTestCase
{
    public function test_for_establishment_devuelve_el_almacen_por_establecimiento()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();

        $this->assertSame($warehouse->id, Warehouse::forEstablishment($establishment->id)->id);
        $this->assertSame($decoy->id, Warehouse::find($establishment->id)->id, 'El señuelo debería tener el id del establecimiento');
        $this->assertNull(Warehouse::forEstablishment(999999999));
    }

    public function test_item_de_documento_sin_almacen_toma_el_del_establecimiento_del_documento()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();
        $item = $this->newItem(10, $warehouse->id);
        $this->assertSame(10.0, $this->stockOf($item->id, $warehouse->id));

        $document = new Document();
        $document->forceFill(array_merge($this->headerFields(11.8), $this->customer(), [
            'establishment_id' => $establishment->id,
            'establishment' => ['id' => $establishment->id, 'description' => $establishment->description],
            'ubl_version' => '2.1',
            'group_id' => '02',
            'document_type_id' => '03',
            'series' => 'B999',
            'number' => random_int(100000, 999999),
        ]))->save();

        $line = $this->itemLine($item, 2, 5, $warehouse->id);
        unset($line['warehouse_id']);
        $document_item = $document->items()->create($line);

        $this->assertSame($warehouse->id, (int) $document_item->fresh()->warehouse_id, 'El ítem tomó el almacén con el id del establecimiento (señuelo)');
        $this->assertNotSame($decoy->id, (int) $document_item->fresh()->warehouse_id);

        // El stock y el kardex se movieron en ese almacén, no en el señuelo
        $this->assertSame(8.0, $this->stockOf($item->id, $warehouse->id));
        $this->assertSame(8.0, $this->kardexSum($item->id, $warehouse->id));
        $this->assertSame(0, DB::connection('tenant')->table('inventory_kardex')->where('item_id', $item->id)->where('warehouse_id', $decoy->id)->count());

        // Con almacén explícito se respeta
        $explicit = $document->items()->create($this->itemLine($item, 1, 5, $decoy->id));
        $this->assertSame($decoy->id, (int) $explicit->fresh()->warehouse_id);
        $this->assertInstanceOf(DocumentItem::class, $explicit);
    }

    public function test_sellnow_y_restaurante_listan_los_productos_del_almacen_del_establecimiento_del_usuario()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();
        $seller = $this->makeUser('seller');
        $seller->forceFill(['establishment_id' => $establishment->id])->save();

        $mine = $this->newItem(0, $warehouse->id);
        $foreign = $this->newItem(0, $decoy->id);
        // El listado del restaurante solo trae productos marcados para restaurante
        foreach ([$mine, $foreign] as $item) {
            $item->forceFill(['apply_restaurant' => true])->save();
        }
        // Cada producto solo en su almacén
        ItemWarehouse::where('item_id', $mine->id)->where('warehouse_id', '!=', $warehouse->id)->delete();
        ItemWarehouse::where('item_id', $foreign->id)->where('warehouse_id', '!=', $decoy->id)->delete();
        ItemWarehouse::firstOrCreate(['item_id' => $mine->id, 'warehouse_id' => $warehouse->id], ['stock' => 0]);
        ItemWarehouse::firstOrCreate(['item_id' => $foreign->id, 'warehouse_id' => $decoy->id], ['stock' => 0]);

        foreach (['sellnow/items', 'restaurant/items'] as $uri) {
            $response = $uri === 'sellnow/items'
                ? $this->api('GET', 'sellnow/items', [], $seller)
                : $this->api('GET', 'restaurant/items', [], $seller);
            $response->assertOk();

            $ids = collect($response->json('data'))->pluck('id')->map('intval')->all();
            $this->assertContains($mine->id, $ids, "{$uri}: falta el producto del almacén del establecimiento del usuario");
            $this->assertNotContains($foreign->id, $ids, "{$uri}: lista el producto del almacén con el id del establecimiento (señuelo)");
        }
    }
}
