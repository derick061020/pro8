<?php

namespace Tests\Feature\Inventory;

use App\Console\Commands\RegularizeStockKardexCommand;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemSet;
use App\Models\Tenant\ItemUnitType;
use App\Models\Tenant\Note;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Inventory\Http\Controllers\ReportKardexController;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\InventoryKardex;
use Modules\Inventory\Models\Warehouse;

/**
 * Helpers del ledger de stock compartidos por los tests de inventario.
 * Requiere TenantTestCase (stock(), warehouse, person(), headerFields(), lineFields()...).
 */
trait LedgerHelpers
{
    /** Saldo del kardex que afecta stock (misma consulta que stock:regularize-kardex) */
    protected function ledgerBalance(int $item_id, ?int $warehouse_id = null): float
    {
        // value() devuelve la primera columna del select (item_id), por eso first()
        $row = RegularizeStockKardexCommand::stockBalanceQuery()
            ->where('ik.item_id', $item_id)
            ->where('ik.warehouse_id', $warehouse_id ?: $this->warehouse->id)
            ->first();

        return (float) ($row->kardex ?? 0);
    }

    /** Saldo que muestra el Reporte Kardex recorriendo las filas en orden */
    protected function reportBalance(int $item_id, ?int $warehouse_id = null): float
    {
        $balance = 0;
        InventoryKardex::query()
            ->where('item_id', $item_id)
            ->where('warehouse_id', $warehouse_id ?: $this->warehouse->id)
            ->orderBy('id')
            ->get()
            ->each(function (InventoryKardex $row) use (&$balance, $warehouse_id) {
                $row->getKardexReportCollection($balance, $warehouse_id ?: $this->warehouse->id);
            });

        return (float) $balance;
    }

    /**
     * Saldo final del Reporte Kardex por el camino del controlador (consulta con eager loads
     * recortados y, con fecha inicial, saldo anterior por getFirstBalanceKardex). No usa
     * records() porque hace TRUNCATE de temporary_kardex_records (commit implícito).
     */
    protected function reportControllerBalance(int $item_id, ?int $warehouse_id = null, ?string $date_start = null): float
    {
        $controller = app(ReportKardexController::class);
        $method = new \ReflectionMethod(ReportKardexController::class, 'getDataRecords');
        $method->setAccessible(true);

        $params = ['item_id' => $item_id, 'warehouse_id' => $warehouse_id ?: $this->warehouse->id];
        $balance = 0;
        if ($date_start) {
            $previous = Request::create('/', 'GET', $params + ['date_end' => Carbon::parse($date_start)->subDay()->format('Y-m-d')]);
            $balance = $controller->getFirstBalanceKardex($method->invoke($controller, $previous));
        }

        $request = Request::create('/', 'GET', $params + ['date_start' => $date_start]);
        foreach ($method->invoke($controller, $request)->get() as $row) {
            $row->getKardexReportCollection($balance, $params['warehouse_id']);
        }

        return (float) $balance;
    }

    /** Invariante: item_warehouse.stock = saldo del ledger = saldo del Reporte Kardex */
    protected function assertLedgerInSync(int $item_id, string $message = '', ?int $warehouse_id = null): void
    {
        $stock = $this->stock($item_id, $warehouse_id);
        $this->assertEqualsWithDelta($stock, $this->ledgerBalance($item_id, $warehouse_id), 0.00001, trim("stock != saldo ledger. $message"));
        $this->assertEqualsWithDelta($stock, $this->reportBalance($item_id, $warehouse_id), 0.00001, trim("stock != saldo del reporte. $message"));
        $this->assertEqualsWithDelta($stock, $this->reportControllerBalance($item_id, $warehouse_id), 0.00001, trim("stock != saldo del reporte (controlador). $message"));
    }

    protected function makeBoletaFrom(Item $item, float $quantity, array $origin, array $line = []): Document
    {
        $customer = $this->person('customers');
        $document = new Document();
        $document->forceFill(array_merge($this->headerFields(), [
            'ubl_version' => '2.1',
            'group_id' => '02',
            'document_type_id' => '03',
            'series' => 'B999',
            'number' => random_int(100000, 999999),
            'customer_id' => $customer->id,
            'customer' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'number' => $customer->number,
                'identity_document_type_id' => $customer->identity_document_type_id,
            ],
        ], $origin))->save();

        $document->items()->create(array_replace_recursive($this->lineFields($item, $quantity), $line));

        return $document->fresh();
    }

    /** NC (07) que afecta a $affected; tipo 01 devuelve mercadería, 04 (descuento) no */
    protected function makeCreditNote(Document $affected, Item $item, float $quantity, string $note_credit_type_id = '01', array $line = []): Document
    {
        return $this->makeNote($affected, $item, $quantity, '07', ['note_type' => 'credit', 'note_credit_type_id' => $note_credit_type_id], $line);
    }

    /** ND (08) que afecta a $affected (intereses, penalidades...) */
    protected function makeDebitNote(Document $affected, Item $item, float $quantity, string $note_debit_type_id = '01'): Document
    {
        return $this->makeNote($affected, $item, $quantity, '08', ['note_type' => 'debit', 'note_debit_type_id' => $note_debit_type_id]);
    }

    protected function makeNote(Document $affected, Item $item, float $quantity, string $document_type_id, array $note, array $line = []): Document
    {
        $document = new Document();
        $document->forceFill(array_merge($this->headerFields(), [
            'ubl_version' => '2.1',
            'group_id' => '02',
            'document_type_id' => $document_type_id,
            'series' => $document_type_id === '07' ? 'BC99' : 'BD99',
            'number' => random_int(100000, 999999),
            'customer_id' => $affected->customer_id,
            'customer' => $affected->customer,
        ]))->save();

        // La nota debe existir antes de las líneas: DocumentItem::created mira el tipo de NC
        Note::create(array_merge([
            'document_id' => $document->id,
            'note_description' => 'TEST',
            'affected_document_id' => $affected->id,
        ], $note));

        $document->items()->create(array_replace_recursive($this->lineFields($item, $quantity), $line));

        return $document->fresh();
    }

    /** Pack con sus componentes: [[Item, cantidad], ...] */
    protected function makeSet(array $components): Item
    {
        $set = $this->makeItem(0, ['is_set' => true]);
        foreach ($components as [$component, $quantity]) {
            ItemSet::create(['item_id' => $set->id, 'individual_item_id' => $component->id, 'quantity' => $quantity]);
        }

        return $set;
    }

    protected function setLineFields(Item $set, float $quantity): array
    {
        $fields = $this->lineFields($set, $quantity);
        $fields['item']['is_set'] = true;

        return $fields;
    }

    /** Línea vendida en presentación (lista de precios): cada unidad equivale a $factor del producto */
    protected function presentationLine(Item $item, float $quantity, float $factor, ?int $warehouse_id = null): array
    {
        // Debe existir en item_unit_types: SanitizesItemPresentation descarta la que no es del producto
        $unit_type = ItemUnitType::query()->without('unit_type')->firstOrCreate(
            ['item_id' => $item->id, 'quantity_unit' => $factor],
            ['description' => "Caja x $factor", 'unit_type_id' => 'BX', 'price1' => 10, 'price_default' => 1]
        );

        $fields = $this->lineFields($item, $quantity);
        $fields['item']['presentation'] = [
            'id' => $unit_type->id,
            'item_id' => $item->id,
            'unit_type_id' => 'BX',
            'description' => $unit_type->description,
            'quantity_unit' => $factor,
            'price1' => 10,
            'price_default' => 1,
        ];
        if ($warehouse_id) {
            $fields['warehouse_id'] = $warehouse_id;
        }

        return $fields;
    }

    /** Guía de remisión remitente (09), motivo 01 Venta por defecto: descuenta stock */
    protected function makeDispatch(Item $item, float $quantity, array $attributes = []): Dispatch
    {
        $customer = $this->person('customers');
        $dispatch = new Dispatch();
        $dispatch->forceFill(array_merge(array_diff_key($this->headerFields(), array_flip(['currency_type_id', 'exchange_rate_sale', 'total'])), [
            'ubl_version' => '2.1',
            'document_type_id' => '09',
            'series' => 'T999',
            'number' => random_int(100000, 999999),
            'date_of_shipping' => date('Y-m-d'),
            'transshipment_indicator' => false,
            'unit_type_id' => 'KGM',
            'total_weight' => 1,
            'transfer_reason_type_id' => '01',
            'customer_id' => $customer->id,
            'customer' => ['id' => $customer->id, 'name' => $customer->name],
        ], $attributes))->save();

        $dispatch->items()->create(['item_id' => $item->id, 'item' => $this->itemJson($item), 'quantity' => $quantity]);

        return $dispatch->fresh();
    }

    /** Simula una fila escrita antes del ledger (affects_stock y line_id NULL) */
    protected function makeLegacy($model): void
    {
        DB::connection('tenant')->table('inventory_kardex')
            ->where('inventory_kardexable_type', get_class($model))
            ->where('inventory_kardexable_id', $model->id)
            ->update(['affects_stock' => null, 'line_id' => null]);
    }

    protected function kardexOf($model)
    {
        return DB::connection('tenant')->table('inventory_kardex')
            ->where('inventory_kardexable_type', get_class($model))
            ->where('inventory_kardexable_id', $model->id)
            ->orderBy('id')
            ->get();
    }

    /** Segundo establecimiento con su almacén (la app permite un almacén por establecimiento) */
    protected function secondWarehouse(): Warehouse
    {
        $origin = Establishment::query()->setEagerLoads([])->findOrFail($this->user->establishment_id);
        $establishment = $origin->replicate();
        $establishment->description = 'TEST ' . Str::random(4);
        $establishment->code = (string) random_int(1000, 9999);
        $establishment->save();

        return Warehouse::create(['establishment_id' => $establishment->id, 'description' => 'Almacén ' . $establishment->description]);
    }

    /** Ingreso manual (Inventory tipo 1) para dar stock en un almacén */
    protected function addStock(Item $item, float $quantity, int $warehouse_id): Inventory
    {
        $inventory = new Inventory();
        $inventory->type = 1;
        $inventory->description = 'Ingreso TEST';
        $inventory->item_id = $item->id;
        $inventory->warehouse_id = $warehouse_id;
        $inventory->quantity = $quantity;
        $inventory->save();

        return $inventory;
    }
}
