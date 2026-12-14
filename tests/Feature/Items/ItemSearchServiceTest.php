<?php

namespace Tests\Feature\Items;

use App\Http\Controllers\SearchItemController;
use App\Http\Controllers\Tenant\PosController;
use App\Models\Tenant\Item;
use App\Services\Items\ItemSearchCriteria;
use App\Services\Items\ItemSearchService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Modules\Inventory\Http\Controllers\DevolutionController;
use Modules\Inventory\Http\Controllers\ItemController as InventoryItemController;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Production\Http\Controllers\ProductionController;
use Modules\Report\Http\Controllers\ReportController;
use Tests\Feature\Inventory\TenantTestCase;

/**
 * Reglas de la búsqueda unificada de productos (ItemSearchService) y de las pantallas migradas.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Items/ItemSearchServiceTest.php
 */
class ItemSearchServiceTest extends TenantTestCase
{
    /** Palabra única para que la búsqueda solo encuentre los productos del test */
    private $token;

    protected function setUp(): void
    {
        parent::setUp();
        config(['cache.default' => 'array']);
        Cache::flush();
        $this->token = 'ZQ' . Str::upper(Str::random(6));
    }

    private function item(string $suffix, array $attributes = []): Item
    {
        return $this->makeItem(5, array_merge([
            'description' => "{$this->token} {$suffix}",
            'internal_id' => "{$this->token}-" . Str::upper(Str::random(4)),
            'barcode' => (string) random_int(10000000000, 99999999999),
        ], $attributes));
    }

    private function ids($items): array
    {
        return collect($items)->pluck('id')->sort()->values()->all();
    }

    // ------------------------------------------------------------------ service

    public function test_words_match_in_any_order_and_inactive_or_hidden_are_excluded(): void
    {
        $visible = $this->item('POLO AZUL');
        $this->item('POLO AZUL INACTIVO', ['active' => false]);
        $this->item('POLO AZUL OCULTO', ['hidden_search' => true]);

        $criteria = ItemSearchCriteria::make(['input' => "azul {$this->token}"]);
        $found = app(ItemSearchService::class)->query($criteria)->get();

        $this->assertSame([$visible->id], $this->ids($found));
    }

    public function test_hidden_items_still_load_by_id(): void
    {
        $hidden = $this->item('OCULTO', ['hidden_search' => true]);

        $found = app(ItemSearchService::class)->query(ItemSearchCriteria::make(), false, $hidden->id)->get();

        $this->assertSame([$hidden->id], $this->ids($found));
    }

    public function test_available_serie_returns_its_item_when_search_by_series_is_enabled(): void
    {
        \App\Models\Tenant\Configuration::query()->update(['search_item_by_series' => true]);
        $with_serie = $this->item('CELULAR');
        $other = $this->item('CELULAR OTRO');
        $serie = 'SR' . $this->token;
        \Modules\Item\Models\ItemLot::create([
            'series' => $serie, 'date' => date('Y-m-d'), 'item_id' => $with_serie->id,
            'warehouse_id' => $this->warehouse->id, 'item_loteable_type' => Item::class,
            'item_loteable_id' => $with_serie->id, 'has_sale' => false, 'state' => 'Activo',
        ]);
        \Modules\Item\Models\ItemLot::create([
            'series' => $serie . 'V', 'date' => date('Y-m-d'), 'item_id' => $other->id,
            'warehouse_id' => $this->warehouse->id, 'item_loteable_type' => Item::class,
            'item_loteable_id' => $other->id, 'has_sale' => true, 'state' => 'Vendido',
        ]);

        $search = function ($input) {
            app()->forgetScopedInstances();
            return $this->ids(app(ItemSearchService::class)->query(ItemSearchCriteria::make(['input' => $input]))->get());
        };

        $this->assertSame([$with_serie->id], $search($serie), 'serie disponible: solo su producto');
        $this->assertSame([], $search($serie . 'V'), 'serie vendida: no se lista');
        $this->assertSame($this->ids([$with_serie, $other]), $search("celular {$this->token}"), 'texto normal con series activadas');
    }

    public function test_barcode_search_is_exact_and_returns_one(): void
    {
        $item = $this->item('CODIGO');
        $this->item('OTRO', ['barcode' => $item->barcode . '9']);

        $criteria = ItemSearchCriteria::make(['input' => $item->barcode, 'byBarcode' => true]);
        $found = app(ItemSearchService::class)->query($criteria)->get();

        $this->assertSame([$item->id], $this->ids($found));
    }

    public function test_criteria_reads_every_alias(): void
    {
        $this->assertSame('a', ItemSearchCriteria::fromRequest(new Request(['input_item' => 'a']))->input);
        $this->assertSame('b', ItemSearchCriteria::fromRequest(new Request(['search' => 'b']))->input);
        $this->assertSame('c', ItemSearchCriteria::fromRequest(new Request(['search_value' => 'c']))->input);
        $this->assertSame('d', ItemSearchCriteria::fromRequest(new Request(['input' => 'd', 'input_item' => 'x']))->input);
        $this->assertTrue(ItemSearchCriteria::fromRequest(new Request(['search_item_by_barcode' => 1]))->byBarcode);
        $this->assertFalse(ItemSearchCriteria::fromRequest(new Request(['search_by_barcode' => 0]))->byBarcode);
    }

    public function test_documents_search_keeps_its_shape(): void
    {
        $item = $this->item('DOCUMENTO');

        $found = SearchItemController::getItemsToDocuments(new Request(['input' => $this->token]));

        $this->assertSame([$item->id], $this->ids($found));
        $this->assertArrayHasKey('full_description', $found->first());
        $this->assertArrayHasKey('item_unit_types', $found->first());
    }

    public function test_quotation_only_service_returns_only_services(): void
    {
        $this->item('COTIZA PRODUCTO');
        $service = $this->item('COTIZA SERVICIO', ['unit_type_id' => 'ZZ', 'item_type_id' => '02']);

        $found = SearchItemController::getItemsToQuotation(new Request(['input' => $this->token, 'only_service' => 1]));

        $this->assertSame([$service->id], $this->ids($found));
    }

    public function test_stock_by_category_is_skipped_when_extra_info_is_off(): void
    {
        $item = $this->item('EXTRA');
        \App\Models\Tenant\Configuration::query()->update(['show_extra_info_to_item' => false]);
        app()->forgetScopedInstances();

        $queries = 0;
        \Illuminate\Support\Facades\DB::connection('tenant')->listen(function ($q) use (&$queries) {
            if (strpos($q->sql, 'item_movement') !== false) $queries++;
        });
        $result = \App\Models\Tenant\ItemMovement::getStockByCategoryForItems([$item->id], $this->user->establishment_id);

        $this->assertSame(0, $queries, 'sin consultas a item_movement');
        $this->assertNull($result[$item->id]['total']);
        $this->assertArrayHasKey('colors', $result[$item->id]);
    }

    // ------------------------------------------------------------------ pantallas migradas

    public function test_devolutions_exclude_inactive_hidden_and_other_warehouse_items(): void
    {
        $visible = $this->item('DEVOLUCION');
        $this->item('DEVOLUCION INACTIVO', ['active' => false]);
        $this->item('DEVOLUCION OCULTO', ['hidden_search' => true]);
        $other = $this->item('DEVOLUCION OTRO ALMACEN');
        ItemWarehouse::where('item_id', $other->id)->delete();

        $response = (new DevolutionController())->searchItems(new Request(['input' => $this->token]));

        $this->assertSame([$visible->id], $this->ids($response['items']));
        $this->assertArrayHasKey('lots_group', $response['items']->first());
    }

    public function test_production_search_by_code_only_returns_production_items(): void
    {
        $finished = $this->item('TERMINADO', ['is_for_production' => true]);
        $regular = $this->item('NORMAL');

        $by_text = (new ProductionController())->searchItems(new Request(['search' => $this->token]));
        $by_code = (new ProductionController())->searchItems(new Request(['search' => $regular->internal_id]));

        $this->assertSame([$finished->id], $this->ids($by_text['items']));
        $this->assertSame([], $this->ids($by_code['items']));
    }

    public function test_advanced_kardex_search_by_code_does_not_skip_kardex_filters(): void
    {
        $product = $this->item('KARDEX');
        $service = $this->item('KARDEX SERVICIO', ['unit_type_id' => 'ZZ', 'item_type_id' => '02']);

        $by_product = (new InventoryItemController())->advancedItemsSearch(new Request(['search_value' => $product->internal_id]));
        $by_service = (new InventoryItemController())->advancedItemsSearch(new Request(['search_value' => $service->internal_id]));

        $this->assertSame([$product->id], $this->ids($by_product['items']));
        $this->assertSame([], $this->ids($by_service['items']));
    }

    public function test_report_filter_finds_inactive_items_with_words_in_any_order(): void
    {
        $inactive = $this->item('REPORTE ROJO', ['active' => false]);

        $response = (new ReportController())->dataTableItem(new Request(['input' => "rojo {$this->token}"]));

        $this->assertSame([$inactive->id], $this->ids($response['items']));
    }

    public function test_pos_search_excludes_hidden_and_keeps_exact_scan(): void
    {
        $item = $this->item('POS');
        $this->item('POS OCULTO', ['hidden_search' => true]);

        $by_text = (new PosController())->search_items(new Request(['input_item' => "pos {$this->token}"]));
        $by_scan = (new PosController())->search_items(new Request(['input_item' => $item->barcode, 'exact' => 1]));

        $this->assertSame([$item->id], $this->ids($by_text['items']));
        $this->assertSame([$item->id], $this->ids($by_scan['items']));
    }

    public function test_pos_finds_the_item_by_a_presentation_barcode_once(): void
    {
        $item = $this->item('PRESENTACIONES');
        $codes = [];
        foreach ([10, 20] as $quantity) {
            $codes[$quantity] = (string) random_int(10000000000, 99999999999);
            \App\Models\Tenant\ItemUnitType::query()->create([
                'item_id' => $item->id,
                'description' => "x{$quantity}",
                'unit_type_id' => 'NIU',
                'quantity_unit' => $quantity,
                'price1' => $quantity,
                'price2' => $quantity,
                'price3' => $quantity,
                'price_default' => 2,
                'barcode' => $codes[$quantity],
            ]);
        }

        // sin el check "Por presentación": escáner (exact) y Enter normal
        foreach ([['exact' => 1], []] as $extra) {
            $response = (new PosController())->search_items(new Request(array_merge(['input_item' => $codes[20]], $extra)));
            $this->assertSame([$item->id], $this->ids($response['items']));
            $this->assertCount(2, $response['items'][0]['item_unit_types']);
        }
    }

    public function test_transfer_barcode_prefers_the_exact_code(): void
    {
        $item = $this->item('TRASLADO', ['barcode' => $this->token . '1']);
        $this->item('TRASLADO 2', ['barcode' => $this->token . '12']);

        $found = SearchItemController::getItemToTrasferWithSearch(new Request(['params' => [
            'warehouse_id' => $this->warehouse->id,
            'input' => $this->token . '1',
            'search_by_barcode' => true,
        ]]));

        $this->assertSame([$item->id], $this->ids($found));
    }
}
