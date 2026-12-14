<?php
namespace Modules\Inventory\Traits;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentItem;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Item;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\PurchaseItem;
use App\Models\Tenant\PurchaseSettlement;
use App\Models\Tenant\PurchaseSettlementItem;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNoteItem;
use Exception;
use Modules\Inventory\Models\Devolution;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\InventoryConfiguration;
use Modules\Inventory\Models\InventoryTransaction;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Models\Warehouse;
use Modules\Item\Models\ItemLot;
use Modules\Item\Models\ItemLotsGroup;
use Modules\Order\Models\OrderNote;
use App\Models\Tenant\ItemSupply;
use App\Http\Controllers\Tenant\PurchaseController;
use Illuminate\Support\Facades\DB;


/**
 * Se debe tener en cuenta este trait para llevar el control de Kardex
 */
trait InventoryTrait
{
    /**
     * @return \Illuminate\Support\Collection
     */
    public function optionsEstablishment()
    {
        $records = Establishment::all();
        return collect($records)->transform(function ($row) {
            return [
                'id' => $row->id,
                'description' => $row->description
            ];
        });
    }

    /**
     * @return \Illuminate\Support\Collection
     */
    public function optionsItem()
    {
        // solo se usan id y descripcion: no se cargan las relaciones por defecto del producto
        $records = Item::where([['item_type_id', '01'], ['unit_type_id', '!=', 'ZZ']])->whereNotIsSet()->whereFilterWithOutRelations()->get();
        return collect($records)->transform(function ($row) {
            return [
                'id' => $row->id,
                'description' => $row->description
            ];
        });
    }

    public function optionsItemProduction()
    {
        // solo se usan id y descripcion: no se cargan las relaciones por defecto del producto
        $records = Item::where([['item_type_id', '01'], ['unit_type_id', '!=', 'ZZ'], ['is_for_production', 1]])->whereNotIsSet()->whereFilterWithOutRelations()->get();
        return collect($records)->transform(function ($row) {
            return [
                'id' => $row->id,
                'description' => $row->description
            ];
        });
    }

    public function optionsItemSupplies()
    {
        $ids = ItemSupply::select('individual_item_id')->distinct()->pluck('individual_item_id');
        $records = Item::find($ids);
        return collect($records)->transform(function ($row) {
            return [
                'id' => $row->id,
                'description' => $row->description
            ];
        });
    }


    /**
     * @return \Illuminate\Support\Collection
     */
    public function optionsItemWareHouse()
    {
        $establishment_id = auth()->user()->establishment_id;
        $current_warehouse = Warehouse::where('establishment_id', $establishment_id)->first();
        $records = Item::whereWarehouse()->where([['item_type_id', '01'], ['unit_type_id', '!=', 'ZZ']])->whereNotIsSet()->get();
        return collect($records)->transform(function ($row) use ($current_warehouse) {
            return [
                'id' => $row->id,
                'description' => $row->description,
                'lots_enabled' => (bool)$row->lots_enabled,
                'lots' => $row->item_lots->where('has_sale', false)->where('warehouse_id', $current_warehouse->id)->transform(function ($row) {
                    return [
                        'id' => $row->id,
                        'series' => $row->series,
                        'date' => $row->date,
                        'item_id' => $row->item_id,
                        'warehouse_id' => $row->warehouse_id,
                        'has_sale' => (bool)$row->has_sale,
                        'lot_code' => ($row->item_loteable_type) ? (isset($row->item_loteable->lot_code) ? $row->item_loteable->lot_code : null) : null
                    ];
                }),
            ];
        });
    }

    /**
     * @param $warehouse_id
     *
     * @return \Illuminate\Support\Collection
     */
    public function optionsItemWareHousexId($warehouse_id)
    {
        //$establishment_id = auth()->user()->establishment_id;
        //$current_warehouse = Warehouse::where('establishment_id', $establishment_id)->first();

        $records = Item::query()
            ->with('item_lots', 'warehouses')
            ->whereHas('warehouses', function ($query) use ($warehouse_id) {
                $query->where('warehouse_id', $warehouse_id);
            })
            ->where([['item_type_id', '01'], ['unit_type_id', '!=', 'ZZ']])
            ->whereNotIsSet()
            ->get();
        return collect($records)->transform(function ($row) use ($warehouse_id) {
            /** @var \App\Models\Tenant\Item $row */
            $lots = $row->item_lots->where('has_sale', false)->where('warehouse_id', $warehouse_id)->transform(function ($row1) {
                return [
                    'id' => $row1->id,
                    'series' => $row1->series,
                    'date' => $row1->date,
                    'item_id' => $row1->item_id,
                    'warehouse_id' => $row1->warehouse_id,
                    'has_sale' => (bool)$row1->has_sale,
                    'lot_code' => ($row1->item_loteable_type) ? (isset($row1->item_loteable->lot_code) ? $row1->item_loteable->lot_code : null) : null
                ];
            })->values();
            $old = [
                'lots' => $lots,
            ];
            $data = $row->getDataToItemModal(
                \App\Models\Tenant\Warehouse::find($warehouse_id),
                false,
                true

            );
            return array_merge($data, $old);
        });
    }

    /**
     * @param null $search
     * @param null $take
     * @param boolean $search_item_by_barcode
     *
     * @return Item[]|\Illuminate\Database\Eloquent\Builder[]|\Illuminate\Database\Eloquent\Collection|\Illuminate\Support\Collection
     */
    public function optionsItemFull($search = null, $take = null, $search_item_by_barcode = false)
    {
        $query = Item::query()
            ->with([
                'item_lots' => function ($q) {
                    $q->with(['warehouse', 'item_loteable']); // Cargar la relación con el almacén y el origen de la serie (lot_code)
                },
                'lots_group'
            ])
            ->where([['item_type_id', '01'], ['unit_type_id', '!=', 'ZZ']])
            ->whereNotIsSet()
            ->whereDoesntHave('variations');

        if($search)
        {
            $search_service = app(\App\Services\Items\ItemSearchService::class);
            if($search_item_by_barcode)
            {
                $search_service->applyBarcode($query, $search);
            }
            else
            {
                $search_service->applyTextMatch($query, $search);
            }
        }

        /*
        if ($search) {
            $query = func_filter_items($query, $search);
//            $query->whereRaw(
//                'match(text_filter) against(? in natural language mode) > 0.0000001',
//                [$search]
//            );
//            $query->where('description', 'like', "%{$search}%")
//                ->orWhere('barcode', 'like', "%{$search}%")
//                ->orWhere('internal_id', 'like', "%{$search}%");
        }
        */

        if ($take) {
            $query->take($take);
        }
        return $query->get()->transform(function ($row) {
            $description = $row->description;
            if($row->internal_id) {
                $description .= " | {$row->internal_id}";
            }
            if($row->barcode) {
                $description .= " | {$row->barcode}";
            }
            return [
                'id' => $row->id,
                'description' => $description,
                'unit_type_id' => $row->unit_type_id,
                'text_filter' => $row->text_filter,
                'lots_enabled' => (bool)$row->lots_enabled,
                'series_enabled' => (bool)$row->series_enabled,
                'lots' => $row->item_lots->where('has_sale', false)->transform(function ($row1) {
                    return [
                        'id' => $row1->id,
                        'series' => $row1->series,
                        'date' => $row1->date,
                        'item_id' => $row1->item_id,
                        'warehouse_id' => $row1->warehouse->id ?? null,
                        'warehouse_description' => $row1->warehouse->description ?? null,
                        'has_sale' => (bool)$row1->has_sale,
                        'lot_code' => ($row1->item_loteable_type) ? (isset($row1->item_loteable->lot_code) ? $row1->item_loteable->lot_code : null) : null
                    ];
                }),
                'lots_group' => collect($row->lots_group)->transform(function ($row2) {
                    return [
                        'id' => $row2->id,
                        'code' => $row2->code,
                        'quantity' => $row2->quantity,
                        'date_of_due' => $row2->date_of_due,
                        'checked' => false
                    ];
                })
            ];
        });
    }

    /**
     * @param $id
     *
     * @return \Illuminate\Database\Eloquent\Collection|\Illuminate\Database\Eloquent\Model|InventoryTransaction|InventoryTransaction[]|null
     */
    public function findInventoryTransaction($id)
    {
        return InventoryTransaction::findOrFail($id);
    }

    /**
     * @param $type
     *
     * @return \Illuminate\Database\Eloquent\Builder[]|\Illuminate\Database\Eloquent\Collection|\Illuminate\Database\Query\Builder[]|\Illuminate\Support\Collection|InventoryTransaction[]
     */
    public function optionsInventoryTransaction($type)
    {
        // El catálogo tiene motivos con el mismo nombre y distinto código (p. ej. 50 y 93
        // "Ingreso temporal"); en el selector se muestra uno solo, el de código menor.
        return InventoryTransaction::where('type', $type)
            ->orderBy('id')
            ->get()
            ->unique(function ($row) {
                return mb_strtolower(trim($row->name));
            })
            ->values();
    }

    /**
     * @return \Illuminate\Support\Collection
     */
    public function optionsWarehouse()
    {
        $records = Warehouse::all();
        return collect($records)->transform(function ($row) {
            return [
                'id' => $row->id,
                'description' => $row->description
            ];
        });
    }

    /**
     * @param $item_id
     *
     * @return Item|Item[]|\Illuminate\Database\Eloquent\Collection|\Illuminate\Database\Eloquent\Model|mixed|null
     */
    public function findItem($item_id)
    {
        return Item::find($item_id);
    }

    /**
     * @param null $establishment_id
     *
     * @return \Illuminate\Database\Eloquent\Model|Warehouse
     */
    public function findWarehouse($establishment_id = null)
    {
        if ($establishment_id) {
            // Solo se usan el id y la descripción del establecimiento.
            $establishment = Establishment::query()->setEagerLoads([])->find($establishment_id);
        } else {
            $establishment = auth()->user()->establishment;
        }
        return Warehouse::firstOrCreate([
            'establishment_id' => $establishment->id
        ], [
            'description' => 'Almacén ' . $establishment->description
        ]);
    }

    /**
     * @param $item_id
     * @param $quantity
     * @param $warehouse_id
     *
     * @return \Illuminate\Database\Eloquent\Model|Inventory
     */
    private function createInitialInventory($item_id, $quantity, $warehouse_id)
    {
        return Inventory::create([
            'type' => 1,
            'description' => 'Stock inicial',
            'item_id' => $item_id,
            'warehouse_id' => $warehouse_id,
            'quantity' => $quantity
        ]);
    }
    /**
     * Crea la relacion en inventory_kardex
     *
     * @param Dispatch|Document|Devolution|Item|Inventory|Purchase|SaleNote|\App\Models\Tenant\Warehouse|Warehouse|  OrderNote|mixed $model
     * @param int                                                                                                                    $item_id
     * @param float                                                                                                                  $quantity
     * @param int                                                                                                                    $warehouse_id
     */
    private function createInventoryKardex($model, $item_id, $quantity, $warehouse_id)
    {
        $model->inventory_kardex()->create([
            'date_of_issue' => date('Y-m-d'),
            'item_id' => $item_id,
            'warehouse_id' => $warehouse_id,
            'quantity' => $quantity,
        ]);
    }
    /**
     * Actualiza el stock
     *
     * @param int $item_id
     * @param float $quantity
     * @param int $warehouse_id
     *
     * @throws Exception
     */
    private function updateStock($item_id, $quantity, $warehouse_id)
    {
        $inventory_configuration = InventoryConfiguration::firstOrFail();
        $item_warehouse = ItemWarehouse::firstOrNew(['item_id' => $item_id, 'warehouse_id' => $warehouse_id]);

        // Relee con bloqueo por clave primaria: la lectura normal devuelve la
        // foto inicial de la transacción (REPEATABLE READ) y el stock guardado
        // pisaba el movimiento de otra venta simultánea del mismo producto.
        if ($item_warehouse->exists) {
            $item_warehouse = ItemWarehouse::whereKey($item_warehouse->getKey())->lockForUpdate()->first() ?: $item_warehouse;
        }

        // Misma precisión que inventory_kardex.quantity: así stock y saldo del kardex no se separan
        $item_warehouse->stock = round($item_warehouse->stock + $quantity, 4);

        // Para validar el stock solo se usan campos del producto.
        if (!$item_warehouse->relationLoaded('item')) {
            $item_warehouse->setRelation('item', Item::findWithoutRelations($item_id));
        }
        // dd($item_warehouse->item->unit_type_id);
        if ($quantity < 0 && $item_warehouse->item->unit_type_id !== 'ZZ') {
            if (($inventory_configuration->stock_control) && ($item_warehouse->stock < 0)) {
                // return [
                //     'success' => false,
                //     'message' => 'El producto {$item_warehouse->item->description} no tiene suficiente stock!'
                // ];
                // dd('hasta aqui');
                // return response()->json(['success' => false, 'message' => El producto {$item_warehouse->item->description} no tiene suficiente stock!]);
                throw new Exception("El producto {$item_warehouse->item->description} no tiene suficiente stock!");
            }
        }
        $item_warehouse->save();
    }

    /**
     * Ledger de stock: registra el movimiento en inventory_kardex y, si afecta stock, lo aplica
     * a item_warehouse en la misma operación. Invariante:
     *   item_warehouse.stock = SUM(inventory_kardex.quantity WHERE affects_stock = 1)
     *
     * @param mixed    $model          dueño del kardex (Document, SaleNote, Purchase, Dispatch, Inventory...)
     * @param bool     $affects_stock  false = fila informativa (el stock lo movió el documento de origen)
     * @param int|null $line_id        id de la línea del documento (document_items, sale_note_items...)
     * @param bool     $validate_stock false en reversiones: no se bloquean por stock_control
     */
    private function recordStockMovement($model, $item_id, $quantity, $warehouse_id, bool $affects_stock = true, $line_id = null, bool $validate_stock = true)
    {
        // Se redondea una sola vez a la precisión de las columnas (decimal 12,4): si MySQL
        // redondea la fila del kardex y el stock resultante por separado, se descuadran
        $quantity = round((float) $quantity, 4);

        // Kardex y stock juntos: si falla el stock (stock_control, bloqueo...) no queda la fila
        // de kardex sola, también en caminos sin transacción (cron, API, importaciones).
        // Dentro de otra transacción es un savepoint.
        return DB::connection('tenant')->transaction(function () use ($model, $item_id, $quantity, $warehouse_id, $affects_stock, $line_id, $validate_stock) {
            $kardex = $model->inventory_kardex()->create([
                'date_of_issue' => date('Y-m-d'),
                'item_id' => $item_id,
                'warehouse_id' => $warehouse_id,
                'quantity' => $quantity,
                'affects_stock' => $affects_stock,
                'line_id' => $line_id,
            ]);

            if ($affects_stock) {
                if ($validate_stock) {
                    $this->updateStock($item_id, $quantity, $warehouse_id);
                } else {
                    $this->updateStockPurchase($item_id, $quantity, $warehouse_id);
                }
            }

            return $kardex;
        });
    }

    /**
     * Revierte exactamente lo que registró el kardex del modelo (o de una de sus líneas): crea las
     * mismas filas con signo contrario, en el mismo almacén y con el mismo affects_stock.
     * No recalcula almacén, presentación, sets, fusionados ni modificadores.
     * Si ya está revertido (suma 0 por grupo) no hace nada, así que repetirlo es seguro.
     *
     * @return bool false si no hay filas que revertir y la línea es anterior al ledger
     */
    private function reverseStockMovements($model, $line_id = null): bool
    {
        $query = $model->inventory_kardex();
        if ($line_id !== null) {
            $query->where('line_id', $line_id);
        }

        $rows = $query->get(['item_id', 'warehouse_id', 'quantity', 'affects_stock', 'line_id']);
        if ($rows->isEmpty()) {
            // Una línea del ledger sin filas no movió nada (p. ej. NC sin devolución de mercadería):
            // solo es antigua si el documento tiene filas anteriores al ledger
            return $line_id !== null && !$this->hasLegacyStockMovements($model);
        }

        // Agrupa también por línea: el espejo de una anulación queda ligado a cada línea, así una
        // edición posterior (p. ej. CPE rechazado que se corrige) no vuelve a revertirla
        $groups = [];
        foreach ($rows as $row) {
            $affects = is_null($row->affects_stock) ? $this->legacyAffectsStock($model) : (bool) $row->affects_stock;
            $key = $row->item_id . '|' . $row->warehouse_id . '|' . (int) $affects . '|' . $row->line_id;
            $groups[$key] = ($groups[$key] ?? 0) + (float) $row->quantity;
        }

        foreach ($groups as $key => $sum) {
            $sum = round($sum, 4);
            if (abs($sum) < 0.0001) {
                continue;
            }
            [$item_id, $warehouse_id, $affects, $row_line_id] = explode('|', $key);
            $this->recordStockMovement($model, (int) $item_id, -$sum, (int) $warehouse_id, (bool) $affects, $row_line_id === '' ? null : (int) $row_line_id, false);
        }

        return true;
    }

    /**
     * Inverso de reverseStockMovements(): un documento revertido (09/11) que vuelve a vigente
     * registra otra vez lo que movió al crearse. Por cada grupo que hoy suma 0 toma las filas
     * iniciales hasta el primer cambio de signo (el alta) y las vuelve a registrar; no recalcula
     * almacén, presentación ni sets desde el catálogo. Un grupo que no suma 0 sigue vigente y no
     * se toca, así que repetirlo es seguro.
     *
     * @param array|null $line_ids solo estas líneas (las que siguen existiendo); null = todas
     */
    private function reapplyStockMovements($model, ?array $line_ids = null): void
    {
        $query = $model->inventory_kardex()->orderBy('id');
        if ($line_ids !== null) {
            $query->whereIn('line_id', $line_ids);
        }
        $rows = $query->get(['item_id', 'warehouse_id', 'quantity', 'affects_stock', 'line_id']);

        $groups = [];
        foreach ($rows as $row) {
            $affects = is_null($row->affects_stock) ? $this->legacyAffectsStock($model) : (bool) $row->affects_stock;
            $key = $row->item_id . '|' . $row->warehouse_id . '|' . (int) $affects . '|' . $row->line_id;
            $group = $groups[$key] ?? ['sum' => 0, 'initial' => 0, 'closed' => false];
            $quantity = (float) $row->quantity;

            if (!$group['closed'] && ($group['initial'] == 0 || ($group['initial'] > 0) === ($quantity > 0))) {
                $group['initial'] += $quantity;
            } else {
                $group['closed'] = true;
            }

            $group['sum'] += $quantity;
            $groups[$key] = $group;
        }

        foreach ($groups as $key => $group) {
            if (abs(round($group['sum'], 4)) >= 0.0001 || abs($group['initial']) < 0.0001) {
                continue;
            }
            [$item_id, $warehouse_id, $affects, $row_line_id] = explode('|', $key);
            $this->recordStockMovement($model, (int) $item_id, round($group['initial'], 4), (int) $warehouse_id, (bool) $affects, $row_line_id === '' ? null : (int) $row_line_id, false);
        }
    }

    /**
     * true si el modelo tiene filas de kardex registradas antes del ledger (affects_stock NULL).
     */
    private function hasLegacyStockMovements($model): bool
    {
        return $model->inventory_kardex()->whereNull('affects_stock')->exists();
    }

    /**
     * Regla de los listeners para un CPE: no mueve stock si el origen (NV, pedido, NV relacionadas
     * o guía que descuenta) ya lo hizo, ni si el comprobante es solo un pago anticipado.
     */
    private function documentAffectsStock($document): bool
    {
        if ($document->has_prepayment) {
            return false;
        }

        if (!$document->sale_note_id && !$document->order_note_id && !$document->dispatch_id && !$document->sale_notes_relateds) {
            return true;
        }

        $dispatch = $document->dispatch;

        return $dispatch && $dispatch->transfer_reason_type && !$dispatch->transfer_reason_type->discount_stock;
    }

    /**
     * Regla de los listeners para una guía: no mueve stock si referencia un CPE, NV o pedido.
     */
    private function dispatchAffectsStock($dispatch): bool
    {
        return !$dispatch->reference_sale_note_id && !$dispatch->reference_order_note_id && !$dispatch->reference_document_id;
    }

    /**
     * Filas de kardex anteriores al ledger (affects_stock NULL): se deduce con la regla que usaba
     * el listener al crearlas. En CPE se lee sale_notes_relateds en crudo porque antes un '[]'
     * contaba como "viene de NV".
     */
    private function legacyAffectsStock($model): bool
    {
        if ($model instanceof Document) {
            if ($model->has_prepayment) {
                return false;
            }

            if (!$model->sale_note_id && !$model->order_note_id && !$model->dispatch_id && !$model->getRawOriginal('sale_notes_relateds')) {
                return true;
            }
            $dispatch = $model->dispatch;
            return $dispatch && $dispatch->transfer_reason_type && !$dispatch->transfer_reason_type->discount_stock;
        }

        if ($model instanceof SaleNote) {
            return !$model->order_note_id;
        }

        if ($model instanceof Dispatch) {
            return $this->dispatchAffectsStock($model);
        }

        return true;
    }

    /**
     * Movimiento de nota de venta: no mueve stock si viene de un pedido; enlaza el kardex al ítem.
     */
    private function recordSaleNoteMovement(SaleNoteItem $sale_note_item, $item_id, $quantity, $warehouse_id)
    {
        $sale_note = $sale_note_item->sale_note;
        $kardex = $this->recordStockMovement($sale_note, $item_id, $quantity, $warehouse_id, !$sale_note->order_note_id, $sale_note_item->id);

        $sale_note_item->inventory_kardex_id = $kardex->id;
        $sale_note_item->update();

        return $kardex;
    }
    /**
     * Verifica el inventario
     *
     * @param int $item_id
     * @param int $warehouse_id
     *
     * @return bool
     */
    public function checkInventory($item_id, $warehouse_id)
    {
        $inventory = Inventory::where('item_id', $item_id)
            ->where('warehouse_id', $warehouse_id)
            ->first();
        return ($inventory) ? true : false;
    }

    /**
     *
     */
    public function initializeInventory()
    {
//        $establishments = Establishment::all();
//        foreach ($establishments as $establishment)
//        {
//            Warehouse::firstOrCreate(['establishment_id' => $establishment->id],
//                                     ['description' => $establishment->description]);
//        }
        $warehouse = $this->findWarehouse();
        $items = Item::all();
        foreach ($items as $item) {
            if (!$this->checkInventory($item->id, $warehouse->id)) {
                $inventory = $this->createInitialInventory($item->id, $item->stock, $warehouse->id);
//                $this->createInventoryKardex($inventory, $item->id, $item->stock, $warehouse->id);
//                $this->updateStock($item->id, $item->stock, $warehouse->id);
            }
        }
    }
    /**
     * Busca por id de almacen
     *
     * @param int $warehouse_id
     *
     * @return \Illuminate\Database\Eloquent\Collection|\Illuminate\Database\Eloquent\Model|Warehouse|Warehouse[]|null
     */
    public function findWarehouseById($warehouse_id)
    {
        return Warehouse::findOrFail($warehouse_id);
    }
    ////kardex sale note
    /**
     * Busca Nota de venta por id
     *
     * @param int $sale_note_item_id
     *
     * @return SaleNoteItem|SaleNoteItem[]|\Illuminate\Database\Eloquent\Collection|\Illuminate\Database\Eloquent\Model|mixed|null
     */
    public function findSaleNoteItem($sale_note_item_id)
    {
        return SaleNoteItem::find($sale_note_item_id);
    }
    /**
     * Crea la relacion en inventory_kardex con sale_note
     *
     * @param SaleNote $model
     * @param int                                                                                                                    $item_id
     * @param float                                                                                                                  $quantity
     * @param int                                                                                                                    $warehouse_id
     * @param int                                                                                                                    $sale_note_item_id
     */
    private function createInventoryKardexSaleNote($model, $item_id, $quantity, $warehouse_id, $sale_note_item_id)
    {
        $sale_note_kardex = $model->inventory_kardex()->create([
            'date_of_issue' => date('Y-m-d'),
            'item_id' => $item_id,
            'warehouse_id' => $warehouse_id,
            'quantity' => $quantity,
        ]);
        $sale_note_item = $this->findSaleNoteItem($sale_note_item_id);
        $sale_note_item->inventory_kardex_id = $sale_note_kardex->id;
        $sale_note_item->update();
    }
    /**
     * Borra el kardex basado en el id de  $inventory_kardex_id
     *
     * @param Dispatch|Document|Devolution|Item|Inventory|Purchase|SaleNote|\App\Models\Tenant\Warehouse|Warehouse|  OrderNote|mixed $model
     * @param                                                                                                                        $inventory_kardex_id
     */
    private function deleteInventoryKardex($model, $inventory_kardex_id)
    {
        $model->inventory_kardex()->where('id', $inventory_kardex_id)->delete();
    }
    ////kardex sale note
    /**
     * Elimina todos los inventory_kardex por modelo
     * @param Dispatch|Document|Devolution|Item|Inventory|Purchase|SaleNote|\App\Models\Tenant\Warehouse|Warehouse|  OrderNote|mixed $model
     */
    private function deleteAllInventoryKardexByModel($model)
    {
        $model->inventory_kardex()->delete();
    }
    /**
     * Actualiza los lotes por el document Item
     *
     * @param DocumentItem $document_item
     */
    private function updateDataLots($document_item)
    {
        // dd($document_item);
        if (isset($document_item->item->IdLoteSelected)) {
            if ($document_item->item->IdLoteSelected != null) {

                if(is_array($document_item->item->IdLoteSelected))
                {

                    // presentacion - factor de lista de precios
                    $quantity_unit = isset($document_item->item->presentation->quantity_unit) ? $document_item->item->presentation->quantity_unit : 1;
                    $lotesSelecteds = $document_item->item->IdLoteSelected;

                    foreach ($lotesSelecteds as $item)
                    {
                        $lot = ItemLotsGroup::query()->find($item->id);
                        $lot->quantity = $lot->quantity + ($quantity_unit * $item->compromise_quantity);
                        $lot->save();
                    }

                }else {
                    $lot = ItemLotsGroup::find($document_item->item->IdLoteSelected);
                    $lot->quantity = $lot->quantity + $document_item->quantity;
                    $lot->save();
                }


            }
        }
        if (isset($document_item->item->lots) || isset($document_item->item->lots_selected)) {
            // Liberar por id: las series en el JSON del ítem son las usadas en el documento/guía.
            // No exigir has_sale en el payload (refuerzo vs guías históricas / payloads incompletos).
            ItemLot::markAvailableFromItemData($document_item->item, false);
        }
    }


    /**
     *
     * Obtener factor de presentación
     *
     * @param  mixed $model_item
     * @return float
     */
    public function getQuantityUnitPresentation($model_item)
    {
        return isset($model_item->item->presentation->quantity_unit) ? (float) $model_item->item->presentation->quantity_unit : 1;
    }


    /**
     * Valida los lotes de un item para borrarlos individualmente
     *
     * @param SaleNoteItem $item
     */
    private function deleteItemLots($item)
    {

        // lotes
        if(isset($item->item->IdLoteSelected))
        {
            $lot_group_selecteds =  $item->item->IdLoteSelected;
        }
        else
        {
            $i_lots_group = isset($item->item->lots_group) ? $item->item->lots_group : [];
            $lot_group_selecteds_filter = collect($i_lots_group)->where('compromise_quantity', '>', 0);
            $lot_group_selecteds =  $lot_group_selecteds_filter->all();
        }

        if (count($lot_group_selecteds) > 0)
        {

            $quantity_unit = $this->getQuantityUnitPresentation($item);

            foreach ($lot_group_selecteds as $lt)
            {
                $lot = ItemLotsGroup::find($lt->id);
                $lot->quantity = $lot->quantity + ($quantity_unit * $lt->compromise_quantity);
                $lot->save();
            }
        }
        // lotes

        // series
        if (isset($item->item->lots))
        {
            foreach ($item->item->lots as $it)
            {
                if ($it->has_sale)
                {
                    $item_lot = ItemLot::find($it->id);
                    $item_lot->has_sale = false;
                    $item_lot->save();
                }
            }
        }
        // series

    }


    /**
     * Valida los documentos cuando es un set
     *
     * @param DocumentItem $detail
     *
     * @throws Exception
     */
    public function voidedDocumentItemSet($detail, $factor = 1)
    {
        $document_item = $detail;
        $item = Item::findOrFail($document_item->item_id);
        foreach ($item->sets as $it) {
            $ind_item = $it->individual_item;
            $item_set_quantity = ($it->quantity) ? $it->quantity : 1;
            $presentationQuantity = 1;
            $document = $document_item->document;
            $warehouse = $this->findWarehouse();
            $this->recordStockMovement($document, $ind_item->id, ($factor * ($document_item->quantity * $presentationQuantity * $item_set_quantity)), $warehouse->id, $this->shouldRestoreStockOnVoidedDocumentItemSet($document), null, false);
        }
    }

    /**
     * Misma regla que InventoryVoidedServiceProvider::shouldRestoreStockOnDocumentVoid
     * para productos compuestos (sets).
     */
    private function shouldRestoreStockOnVoidedDocumentItemSet($document): bool
    {
        if ($document->sale_note_id || $document->order_note_id || $document->sale_notes_relateds) {
            return false;
        }

        if (!$document->dispatch_id) {
            return true;
        }

        $dispatch = $document->dispatch;
        if (!$dispatch) {
            return true;
        }

        $transferReason = $dispatch->transfer_reason_type;
        if (!$transferReason || !$transferReason->discount_stock) {
            return true;
        }

        return !in_array($dispatch->state_type_id, ['09', '11'], true);
    }
    /**
     * Verifica si el producto ha tenido series en venta
     *
     * @param PurchaseItem $purchase_item
     *
     * @throws Exception
     */
    public function verifyHasSaleLots($purchase_item)
    {
        $validated = true;
        // PurchaseSettlementItem no tiene series (relación lots): null rompía el borrado de la línea
        $items = $purchase_item->lots ?? [];
        foreach ($items as $element) {
            //$lot_has_sale = collect($element->lots)->firstWhere('has_sale', 1);
            if ($element->has_sale == 1) {
                $validated = false;
                break;
            }
        }
        if ($validated == false) {
            throw new Exception("El producto {$purchase_item->item->description} contiene series vendidas!");
        }
    }


    /**
     * 
     * Verifica si el producto ha tenido lotes en venta
     *
     * Usado en:
     * InventoryKardexServiceProvider - purchase_item_delete
     * InventoryKardexServiceProvider - purchase_item_settlement_delete
     * 
     * @param PurchaseItem $purchase_item
     *
     * @throws Exception
     */
    public function verifyHasSaleLotsGroup($purchase_item)
    {
        $lot_enabled = false;
        if(is_array($purchase_item->item)){
            if(in_array('lots_enabled',$purchase_item->item)){
                $lot_enabled = true;
            }
        }elseif(is_object($purchase_item->item)){
            if(property_exists($purchase_item->item,'lots_enabled')){
                $lot_enabled = true;
            }
        }
        if($lot_enabled) {
        // if(array_key_exists('lots_enabled', $purchase_item->item)) {
            if ($purchase_item->item->lots_enabled && $purchase_item->lot_code) {
                /*
                $lot_group = ItemLotsGroup::where('code', $purchase_item->lot_code)->first();
                */

                $lot_group = PurchaseController::findItemLotsGroup($purchase_item);

                if (!$lot_group) {
                    throw new Exception("El lote {$purchase_item->lot_code} no existe!");
                }


                // factor de lista de precios
                $presentation_quantity = (isset($purchase_item->item->presentation->quantity_unit)) ? $purchase_item->item->presentation->quantity_unit : 1;

                if ((int)$lot_group->quantity != (int) ($purchase_item->quantity * $presentation_quantity)) {
                    throw new Exception("Los productos del lote {$purchase_item->lot_code} han sido vendidos!");
                }
            }
        }
    }


    /**
     * Borra las series y grupos en la compra para un item
     *
     * Usado en:
     * InventoryKardexServiceProvider - purchase_item_delete
     * InventoryKardexServiceProvider - purchase_item_settlement_delete
     * 
     * @param PurchaseItem $purchase_item
     * @throws Exception
     */
    public static function deleteItemSeriesAndGroup($purchase_item)
    {
        $series = $purchase_item->lots ?? [];
        foreach ($series as $row) {
            $it = ItemLot::findOrFail($row->id);
            $it->delete();
        }
        $lot_enabled = false;
        if(is_array($purchase_item->item)){
            if(in_array('lots_enabled',$purchase_item->item)){
                $lot_enabled = true;
            }
        }elseif(is_object($purchase_item->item)){
            if(property_exists($purchase_item->item,'lots_enabled')){
                $lot_enabled = true;
            }
        }
        if($lot_enabled) {
        //if(array_key_exists('lots_enabled', $purchase_item->item)) {
            if ($purchase_item->item->lots_enabled && $purchase_item->lot_code) {
                
                /*
                $lot_group = ItemLotsGroup::where('code', $purchase_item->lot_code)->firstOrFail();
                */

                $lot_group = PurchaseController::findItemLotsGroup($purchase_item);

                if (!$lot_group) {
                    throw new Exception("El lote {$purchase_item->lot_code} no existe!");
                }

                $lot_group->delete();
            }
        }
    }
    /**
     * Actualiza el stock para compras
     *
     * @param int $item_id
     * @param float $quantity
     * @param int $warehouse_id
     */
    private function updateStockPurchase($item_id, $quantity, $warehouse_id)
    {
        $item_warehouse = ItemWarehouse::firstOrNew(['item_id' => $item_id, 'warehouse_id' => $warehouse_id]);

        // Mismo bloqueo que updateStock(): sin él una venta simultánea se perdía
        if ($item_warehouse->exists) {
            $item_warehouse = ItemWarehouse::whereKey($item_warehouse->getKey())->lockForUpdate()->first() ?: $item_warehouse;
        }

        $item_warehouse->stock = round($item_warehouse->stock + $quantity, 4);
        $item_warehouse->save();
    }

    /**
     * Al borrar item, se descuenta el stock
     * @param DocumentItem $document_item
     * @param int          $factor
     *
     * @throws Exception
     */
    public function processIndividualDocumentItem($document_item, $factor = 1)
    {
        $presentationQuantity = (!empty($document_item->item->presentation)) ? $document_item->item->presentation->quantity_unit : 1;
        $document = $document_item->document;
        $warehouse = ($document_item->warehouse_id) ? $this->findWarehouse($this->findWarehouseById($document_item->warehouse_id)->establishment_id) : $this->findWarehouse();

        $this->recordStockMovement($document, $document_item->item_id, ($factor * ($document_item->quantity * $presentationQuantity)), $warehouse->id, $this->documentAffectsStock($document), null, false);

    }


    /**
     *
     * @return \Illuminate\Database\Eloquent\Builder[]|\Illuminate\Database\Eloquent\Collection|\Illuminate\Database\Query\Builder[]|\Illuminate\Support\Collection|InventoryTransaction[]
     */
    public function allInventoryTransaction()
    {
        return InventoryTransaction::get();
    }

    /**
     *
     * Validar si el lote cuenta con stock disponible, controla descuento de lotes individuales y por presentacion
     *
     * Usado en:
     * InventoryKardexServiceProvider - método sale (venta cpe)
     * SaleNoteController - método store (registro nota venta)
     *
     * @param $lot
     * @param $document_item
     * @return void
     */
    public function validateStockLotGroup($lot, $document_item)
    {
        if($lot->quantity < 0)
        {
            throw new Exception("El lote '{$lot->code}' del producto {$document_item->item->description} no tiene suficiente stock!");
        }
    }


    /**
     *
     * Eliminar item de forma individual para activar el evento deleted del modelo asociado
     *
     * @param  $items
     * @return void
     */
    public function deleteAllItems($items)
    {
        foreach ($items as $item)
        {
            $item->delete();
        }
    }

    
    /**
     *
     * @param  int $id
     * @return ItemLotsGroup
     */
    public function getItemLotsGroupById($id)
    {
        return ItemLotsGroup::find($id);
    }

}
