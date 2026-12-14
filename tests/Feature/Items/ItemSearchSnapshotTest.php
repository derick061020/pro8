<?php

namespace Tests\Feature\Items;

use App\Http\Controllers\SearchItemController;
use App\Http\Controllers\Tenant\DocumentController as TenantDocumentController;
use App\Http\Controllers\Tenant\ItemController as TenantItemController;
use App\Http\Controllers\Tenant\PosController;
use App\Models\Tenant\Configuration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Modules\Inventory\Http\Controllers\DevolutionController;
use Modules\Inventory\Http\Controllers\InventoryController;
use Modules\Inventory\Http\Controllers\ItemController as InventoryItemController;
use Modules\Production\Http\Controllers\ProductionController;
use Modules\Report\Http\Controllers\ReportController;
use Tests\Feature\Inventory\TenantTestCase;

/**
 * Foto de las búsquedas de productos para el refactor a ItemSearchService.
 *
 * No crea datos: usa los items del tenant, así la salida es estable entre corridas.
 *   ITEM_SEARCH_SNAPSHOT=write   guarda la foto (antes del cambio)
 *   ITEM_SEARCH_SNAPSHOT=compare compara con la foto (por defecto)
 *   ITEM_SEARCH_SNAPSHOT_FILE    ruta del json (por defecto storage/framework/testing/item-search-snapshot.json)
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice ITEM_SEARCH_SNAPSHOT=write \
 *     vendor/bin/phpunit tests/Feature/Items/ItemSearchSnapshotTest.php
 */
class ItemSearchSnapshotTest extends TenantTestCase
{
    /** Entradas de texto: vacío, palabras en desorden, códigos, variación, servicio, oculto */
    private const INPUTS = [
        'vacio' => '',
        'producto' => 'producto',
        'desorden' => 'atributos nombrecita',
        'internal_id' => '00003',
        'variacion_codigo' => '00015-ROJ',
        'variacion_valor' => 'rojo',
        'servicio' => 'penalidad',
        'oculto' => 'envío',
        'serie' => 'GG-1',
    ];

    public function test_search_outputs_match_snapshot(): void
    {
        // caché en memoria: cada caso calcula su resultado (getItemsToDocuments cachea 10 min)
        config(['cache.default' => 'array']);
        $snapshot = [];

        foreach ([false, true] as $by_series) {
            $this->setSearchBySeries($by_series);
            foreach ($this->cases() as $name => $fn) {
                Cache::flush();
                $key = ($by_series ? 'series:' : '') . $name;
                $snapshot[$key] = $this->capture($fn);
            }
        }

        $file = env('ITEM_SEARCH_SNAPSHOT_FILE', storage_path('framework/testing/item-search-snapshot.json'));
        $mode = env('ITEM_SEARCH_SNAPSHOT', 'compare');

        if ($mode === 'write') {
            @mkdir(dirname($file), 0777, true);
            file_put_contents($file, json_encode($snapshot, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
            $this->assertNotEmpty($snapshot);
            return;
        }

        if (!is_file($file)) {
            $this->markTestSkipped("No existe la foto $file; correr con ITEM_SEARCH_SNAPSHOT=write");
        }

        $expected = json_decode(file_get_contents($file), true);
        $allowed = array_filter(explode(',', (string) env('ITEM_SEARCH_SNAPSHOT_ALLOW', '')));
        $diffs = [];
        foreach ($expected as $key => $exp) {
            $got = $snapshot[$key] ?? null;
            if ($got === null) {
                $diffs[] = "$key: falta";
                continue;
            }
            if ($got['md5'] !== $exp['md5'] && !$this->isAllowed($key, $allowed)) {
                $diffs[] = sprintf(
                    "%s: ids antes [%s] ahora [%s]%s",
                    $key,
                    implode(',', $exp['ids']),
                    implode(',', $got['ids']),
                    $exp['ids'] === $got['ids'] ? ' (mismos ids, cambia el contenido)' : ''
                );
            }
            if ($got['queries'] > $exp['queries'] + 2 && !$this->isAllowed($key, $allowed)) {
                $diffs[] = "$key: consultas {$exp['queries']} -> {$got['queries']}";
            }
        }

        $this->assertSame([], $diffs, implode("\n", $diffs));
    }

    private function isAllowed(string $key, array $allowed): bool
    {
        foreach ($allowed as $prefix) {
            if (str_starts_with(str_replace('series:', '', $key), $prefix)) {
                return true;
            }
        }
        return false;
    }

    private function cases(): array
    {
        $cases = [];

        foreach (self::INPUTS as $label => $input) {
            $req = fn(array $extra = []) => new Request(array_merge(['input' => $input], $extra));

            // Tabla A: ya usan SearchItemController
            $cases["documents|$label"] = fn() => SearchItemController::getItemsToDocuments($req());
            $cases["sale_notes|$label"] = fn() => SearchItemController::getItemsToSaleNote($req());
            $cases["quotations|$label"] = fn() => SearchItemController::getItemsToQuotation($req());
            $cases["order_notes|$label"] = fn() => SearchItemController::getItemsToOrderNote($req());
            $cases["purchases|$label"] = fn() => SearchItemController::getItemToPurchase($req());
            $cases["purchase_orders|$label"] = fn() => SearchItemController::getItemToPurchaseOrder($req());
            $cases["purchase_quotations|$label"] = fn() => SearchItemController::getItemToPurchaseQuotation($req(), 0, 50);
            $cases["contracts|$label"] = fn() => SearchItemController::getItemToContract($req());
            $cases["sale_opportunities|$label"] = fn() => SearchItemController::getNotServiceItemToModal($req());
            $cases["supply|$label"] = fn() => SearchItemController::getItemsToSupply($req(['production' => 1]));
            $cases["kardex|$label"] = fn() => SearchItemController::getItemsGeneral($req());
            $cases["packaging|$label"] = fn() => SearchItemController::getItemsToPackageZone($req());
            $cases["transfers|$label"] = fn() => SearchItemController::getItemToTrasferWithSearch(new Request([
                'params' => ['warehouse_id' => $this->warehouse->id, 'input' => $input, 'search_by_barcode' => false],
            ]));

            // Tabla B: búsquedas propias
            $cases["devolutions|$label"] = fn() => (new DevolutionController())->searchItems($req());
            $cases["inventory|$label"] = fn() => (new InventoryController())->searchItems(new Request(['search' => $input]));
            $cases["advanced_kardex|$label"] = fn() => (new InventoryItemController())->advancedItemsSearch(new Request(['search_value' => $input]));
            $cases["production|$label"] = fn() => (new ProductionController())->searchItems(new Request(['search' => $input]));
            $cases["report_filter|$label"] = fn() => (new ReportController())->dataTableItem($req());
            $cases["document_filter|$label"] = fn() => (new TenantDocumentController())->getDataTableItem($req());
            $cases["pos_search|$label"] = fn() => (new PosController())->search_items(new Request(['input_item' => $input]));
            $cases["pos_items|$label"] = fn() => (new PosController())->search_items_cat(new Request(['input_item' => $input, 'cat' => '', 'group_variations' => 1]));
            $cases["items_records|$label"] = fn() => (new TenantItemController())->records(new Request(['column' => 'general', 'value' => $input, 'type' => '']));
        }

        // Código de barras: del item, de presentación y exact=1 del POS
        foreach (['00003' => 'item', '1NIU2.0000' => 'presentacion', '000000000016' => 'variacion'] as $code => $label) {
            $cases["documents|barcode_$label"] = fn() => SearchItemController::getItemsToDocuments(new Request([
                'input' => $code, 'search_by_barcode' => 1, 'search_item_by_barcode_presentation' => $label === 'presentacion' ? 1 : 0,
            ]));
            $cases["sale_notes|barcode_$label"] = fn() => SearchItemController::getItemsToSaleNote(new Request([
                'input' => $code, 'search_by_barcode' => 1, 'search_item_by_barcode_presentation' => $label === 'presentacion' ? 1 : 0,
            ]));
            $cases["purchases|barcode_$label"] = fn() => SearchItemController::getItemToPurchase(new Request(['input' => $code, 'search_by_barcode' => 1]));
            $cases["inventory|barcode_$label"] = fn() => (new InventoryController())->searchItems(new Request(['search' => $code, 'search_item_by_barcode' => 1]));
            $cases["transfers|barcode_$label"] = fn() => SearchItemController::getItemToTrasferWithSearch(new Request([
                'params' => ['warehouse_id' => $this->warehouse->id, 'input' => $code, 'search_by_barcode' => true],
            ]));
            $cases["pos_search|exact_$label"] = fn() => (new PosController())->search_items(new Request([
                'input_item' => $code, 'exact' => 1, 'search_item_by_barcode_presentation' => $label === 'presentacion' ? 1 : 0,
            ]));
        }

        // Carga por id e items_id (documentos existentes)
        $cases['documents|by_id'] = fn() => SearchItemController::getItemsToDocuments(null, 3);
        $cases['documents|items_id'] = fn() => SearchItemController::getItemsToDocuments(new Request(['items_id' => [1, 3, 16]]));
        $cases['sale_opportunities|by_id'] = fn() => SearchItemController::searchByIdToModal(12);

        return $cases;
    }

    private function capture(callable $fn): array
    {
        DB::connection('tenant')->flushQueryLog();
        DB::connection('tenant')->enableQueryLog();
        try {
            $result = $fn();
        } catch (\Throwable $e) {
            DB::connection('tenant')->disableQueryLog();
            return ['md5' => 'error:' . get_class($e) . ':' . $e->getMessage(), 'ids' => [], 'queries' => 0];
        }
        $queries = count(DB::connection('tenant')->getQueryLog());
        DB::connection('tenant')->disableQueryLog();

        $data = $this->normalize($result);

        return [
            'md5' => md5(json_encode($data)),
            'ids' => $this->ids($data),
            'queries' => $queries,
        ];
    }

    private function normalize($result)
    {
        if ($result instanceof \Symfony\Component\HttpFoundation\Response) {
            return json_decode($result->getContent(), true);
        }
        if ($result instanceof \Illuminate\Http\Resources\Json\JsonResource) {
            return json_decode($result->toResponse(request())->getContent(), true);
        }
        return json_decode(json_encode($result), true);
    }

    /** Ids devueltos, para que el diff sea legible */
    private function ids($data): array
    {
        if (!is_array($data)) {
            return [];
        }
        foreach (['items', 'data', 'records'] as $k) {
            if (isset($data[$k]) && is_array($data[$k])) {
                $data = $data[$k];
                break;
            }
        }
        if (isset($data['data']) && is_array($data['data'])) {
            $data = $data['data'];
        }

        $ids = [];
        foreach ($data as $row) {
            if (is_array($row) && isset($row['id'])) {
                $ids[] = $row['id'];
            }
        }
        return $ids;
    }

    private function setSearchBySeries(bool $on): void
    {
        $configuration = Configuration::first();
        $configuration->search_item_by_series = $on;
        $configuration->save();
        app()->forgetInstance('tenant.configuration');
        // ItemSearchService (scoped) memoiza la configuración por request
        app()->forgetScopedInstances();
    }
}
