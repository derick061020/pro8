<?php

namespace App\Console\Commands;

use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\ItemWarehouse;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;

/**
 * Cuadra item_warehouse.stock con el saldo del kardex que afecta stock.
 *
 * Saldo = SUM(quantity) de las filas con affects_stock = 1. Las filas anteriores al ledger
 * (affects_stock NULL) se cuentan con la regla que usaba el listener al crearlas: un CPE desde
 * NV/pedido/guía, una NV desde pedido o una guía con referencia no movieron stock.
 *
 * Por cada item/almacén cuya diferencia (stock - saldo) no sea 0 crea UN movimiento de kardex
 * "Regularización stock/kardex" por esa diferencia, sin tocar el stock (gana el stock actual), de
 * modo que el Reporte Kardex y el listado de productos vuelvan a coincidir. Es idempotente: una
 * segunda corrida no encuentra diferencias.
 */
class RegularizeStockKardexCommand extends Command
{
    protected $signature = 'stock:regularize-kardex
                            {--tenant= : id(s) de website separados por coma. Vacío = todos}
                            {--warehouse= : limitar a un almacén}
                            {--dry-run : solo informa las diferencias, no escribe}';

    protected $description = 'Genera movimientos de kardex por la diferencia entre item_warehouse.stock y el saldo de inventory_kardex';

    public function handle()
    {
        $tenants = array_filter(explode(',', (string) $this->option('tenant')));
        $websites = empty($tenants) ? Website::all() : Website::whereIn('id', $tenants)->get();

        if ($websites->isEmpty()) {
            $this->error('No se encontraron tenants para procesar.');
            return self::FAILURE;
        }

        $dry = (bool) $this->option('dry-run');
        $tenancy = app(Environment::class);

        foreach ($websites as $website) {
            $tenancy->tenant($website);
            $this->info("== Tenant {$website->id} ({$website->uuid})");
            $this->regularizeCurrentTenant($dry, $this->option('warehouse'));
        }

        return self::SUCCESS;
    }

    /**
     * Regulariza el tenant activo. Devuelve la cantidad de filas ajustadas (o que se ajustarían).
     */
    public function regularizeCurrentTenant(bool $dry = false, $warehouse_id = null): int
    {
        $rows = $this->differences($warehouse_id);

        if ($rows->isEmpty()) {
            $this->line('   Sin diferencias.');
            return 0;
        }

        $this->table(['item_id', 'warehouse_id', 'stock', 'kardex', 'diferencia'], $rows->map(function ($r) {
            return [$r->item_id, $r->warehouse_id, $r->stock, $r->kardex, $r->difference];
        })->all());

        if ($dry) {
            $this->warn("   [dry-run] {$rows->count()} fila(s) con diferencia, no se escribió nada.");
            return $rows->count();
        }

        DB::connection('tenant')->transaction(function () use ($rows) {
            foreach ($rows as $row) {
                // Sin eventos: el stock ya es el valor "verdadero"; solo el kardex debe alcanzarlo
                $inventory = Inventory::withoutEvents(function () use ($row) {
                    return Inventory::create([
                        'type' => $row->difference > 0 ? 1 : 3,
                        'description' => 'Regularización stock/kardex',
                        'detail' => 'regularization',
                        'item_id' => $row->item_id,
                        'warehouse_id' => $row->warehouse_id,
                        'quantity' => abs($row->difference),
                        'system_stock' => $row->kardex,
                        'real_stock' => $row->stock,
                        'date_of_issue' => date('Y-m-d'),
                    ]);
                });

                $inventory->inventory_kardex()->create([
                    'date_of_issue' => date('Y-m-d'),
                    'item_id' => $row->item_id,
                    'warehouse_id' => $row->warehouse_id,
                    'quantity' => $row->difference,
                    'affects_stock' => true,
                ]);
            }
        });

        $this->info("   {$rows->count()} fila(s) regularizada(s).");

        return $rows->count();
    }

    /**
     * Expresión SQL: 1 si la fila de kardex movió stock.
     */
    public static function affectsStockSql(): string
    {
        $document = addslashes(Document::class);
        $sale_note = addslashes(SaleNote::class);
        $dispatch = addslashes(Dispatch::class);

        return "COALESCE(ik.affects_stock, CASE
            WHEN ik.inventory_kardexable_type = '{$document}' THEN
                CASE WHEN (d.sale_note_id IS NULL AND d.order_note_id IS NULL AND d.dispatch_id IS NULL AND d.sale_notes_relateds IS NULL)
                       OR (dd.id IS NOT NULL AND COALESCE(trt.discount_stock, 1) = 0) THEN 1 ELSE 0 END
            WHEN ik.inventory_kardexable_type = '{$sale_note}' THEN
                CASE WHEN sn.order_note_id IS NULL THEN 1 ELSE 0 END
            WHEN ik.inventory_kardexable_type = '{$dispatch}' THEN
                CASE WHEN ds.reference_sale_note_id IS NULL AND ds.reference_order_note_id IS NULL AND ds.reference_document_id IS NULL THEN 1 ELSE 0 END
            ELSE 1 END)";
    }

    /**
     * Saldo de kardex que afecta stock por item/almacén.
     */
    public static function stockBalanceQuery()
    {
        $document = Document::class;
        $sale_note = SaleNote::class;
        $dispatch = Dispatch::class;

        return DB::connection('tenant')->table('inventory_kardex as ik')
            ->leftJoin('documents as d', function ($join) use ($document) {
                $join->on('d.id', '=', 'ik.inventory_kardexable_id')->where('ik.inventory_kardexable_type', '=', $document);
            })
            ->leftJoin('dispatches as dd', 'dd.id', '=', 'd.dispatch_id')
            ->leftJoin('cat_transfer_reason_types as trt', 'trt.id', '=', 'dd.transfer_reason_type_id')
            ->leftJoin('sale_notes as sn', function ($join) use ($sale_note) {
                $join->on('sn.id', '=', 'ik.inventory_kardexable_id')->where('ik.inventory_kardexable_type', '=', $sale_note);
            })
            ->leftJoin('dispatches as ds', function ($join) use ($dispatch) {
                $join->on('ds.id', '=', 'ik.inventory_kardexable_id')->where('ik.inventory_kardexable_type', '=', $dispatch);
            })
            ->selectRaw('ik.item_id, ik.warehouse_id, SUM(CASE WHEN ' . self::affectsStockSql() . ' = 1 THEN ik.quantity ELSE 0 END) as kardex')
            ->groupBy('ik.item_id', 'ik.warehouse_id');
    }

    /**
     * item/almacén con stock distinto al saldo del kardex que afecta stock.
     */
    public function differences($warehouse_id = null)
    {
        $kardex = self::stockBalanceQuery();

        $query = ItemWarehouse::query()
            ->from('item_warehouse as iw')
            ->leftJoinSub($kardex, 'k', function ($join) {
                $join->on('k.item_id', '=', 'iw.item_id')->on('k.warehouse_id', '=', 'iw.warehouse_id');
            })
            ->selectRaw('iw.item_id, iw.warehouse_id, iw.stock, COALESCE(k.kardex, 0) as kardex, ROUND(iw.stock - COALESCE(k.kardex, 0), 4) as difference')
            ->whereRaw('ABS(iw.stock - COALESCE(k.kardex, 0)) >= 0.0001')
            ->orderBy('iw.item_id');

        if ($warehouse_id) {
            $query->where('iw.warehouse_id', $warehouse_id);
        }

        return $query->get();
    }
}
