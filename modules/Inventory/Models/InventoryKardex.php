<?php

namespace Modules\Inventory\Models;

use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemWarehousePrice;
use App\Models\Tenant\ModelTenant;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\PurchaseSettlement;
use App\Models\Tenant\SaleNote;
use Illuminate\Support\Facades\DB;
use Modules\Order\Models\OrderNote;

/**
 * Modules\Inventory\Models\InventoryKardex
 *
 * @property-read \Illuminate\Database\Eloquent\Model|\Eloquent $inventory_kardexable
 * @property-read Item $item
 * @property-read \Modules\Inventory\Models\Warehouse $warehouse
 * @method static \Illuminate\Database\Eloquent\Builder|InventoryKardex newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|InventoryKardex newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|InventoryKardex query()
 * @mixin ModelTenant
 */
class InventoryKardex extends ModelTenant
{
    protected $table = 'inventory_kardex';

    public const ZERO_MOVEMENT = '0.00';

    protected $fillable = [
        'date_of_issue',
        'item_id',
        'inventory_kardexable_id',
        'inventory_kardexable_type',
        'warehouse_id',
        'quantity',
        'affects_stock',
        'line_id',
    ];

    public function inventory_kardexable()
    {
        return $this->morphTo();
    }

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function item()
    {
        return $this->belongsTo(Item::class);
    }

    public function getCollectionData()
    {
        $data = [
            'id' => $this->id
        ];

        return $data;
    }

    /**
     * @return ItemWarehousePrice|\Illuminate\Database\Eloquent\Builder|\Illuminate\Database\Eloquent\Model|\Illuminate\Database\Query\Builder|mixed|object|null
     */
    public function getItemWarehousePriceModel()
    {
        // si el listado ya trajo los precios del producto, se busca en memoria
        if ($this->relationLoaded('item_warehouse_prices')) {
            return $this->item_warehouse_prices->first(function ($row) {
                return (string) $row->warehouse_id === (string) $this->warehouse_id;
            });
        }

        return ItemWarehousePrice::where(
            [
                'warehouse_id' => $this->warehouse_id,
                'item_id' => $this->item_id,
            ]
        )->first();
    }

    /**
     * Precios por almacen del producto (todos los almacenes), para cargarlos de una sola vez en los reportes
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function item_warehouse_prices()
    {
        return $this->hasMany(ItemWarehousePrice::class, 'item_id', 'item_id')->orderBy('id');
    }

    /**
     * @return \Illuminate\Database\Eloquent\Collection|\Illuminate\Database\Eloquent\Model|mixed|Warehouse|Warehouse[]|null
     */
    public function getWarehouseModel()
    {
        if ($this->relationLoaded('warehouse')) return $this->warehouse;

        return Warehouse::find($this->warehouse_id);
    }

    /**
     * Obtener notas de venta asociadas a documento
     *
     * @return string
     */
    public function getSaleNoteAsoc($inventory_kardexable)
    {
        $sale_note_asoc = "-";

        if(isset($inventory_kardexable->sale_note_id))
        {
            $sale_note_asoc = optional($inventory_kardexable)->sale_note->number_full;
        }

        if(isset($inventory_kardexable->sale_notes_relateds))
        {
            $data = [];

            foreach ($inventory_kardexable->sale_notes_relateds as $sale_note)
            {
                if(isset($sale_note->items)){

                    $exist_sale_note = collect($sale_note->items)->where('item_id', $this->item_id)->first();

                    if($exist_sale_note) $data [] = $sale_note->number_full;
                }
            }

            // $sale_note_asoc = collect($inventory_kardexable->sale_notes_relateds)->implode('number_full', ', ');
            $sale_note_asoc = count($data) > 0 ? implode(', ', $data) : '-';

        }

        return $sale_note_asoc;
    }


    /**
     *
     * @param  array       $data           fila del reporte, por referencia
     * @param  float       $quantity       negativa = salida, positiva = entrada
     * @param  string      $origin_label   'la nota de venta', 'el pedido', 'la guia', 'el comprobante'
     * @param  string|null $origin_number  number_full del documento de origen
     * @return void
     */
    protected function markStockAlreadyDiscounted(array &$data, $quantity, $origin_label, $origin_number = null)
    {
        $column = ($quantity > 0) ? 'input' : 'output';
        $action = ($quantity > 0) ? 'reingresado' : 'descontado';

        $data[$column] = self::ZERO_MOVEMENT;
        $data['stock_already_discounted'] = true;
        $data['stock_discount_column'] = $column;
        $data['stock_discount_label'] = "Ya {$action}";
        $data['stock_discount_reason'] = ($origin_number && $origin_number !== '-')
            ? "Stock {$action} en {$origin_label} {$origin_number}"
            : "Stock {$action} en {$origin_label}";
    }


    /**
     * Asignar nueva descripcion de la transaccion (document)
     *
     * @param  string $type_transaction_document
     * @param  float $qty
     * @return void
     */
    public function setNewTypeTransactionDocument(&$type_transaction_document, $quantity)
    {
        if($this->inventory_kardexable)
        {
            if($this->inventory_kardexable->isCreditNote())
            {
                $type_transaction_document = ($quantity < 0) ? 'Anulación Nota Crédito' : 'Anulación Venta (N.Crédito)';
            }
        }
    }


    /**
     * @param $balance
     * @param array|null $warehouse_balances saldo acumulado por item-almacén; necesario para
     *                                       ubicar los ajustes a stock real cuando el reporte es de todos los almacenes
     * @return array
     */
    public function getKardexReportCollection(&$balance, $selected_warehouse_id = null, ?array &$warehouse_balances = null)
    {
        $balance_before = $balance;
        $data = $this->kardexReportRow($balance, $selected_warehouse_id);
        $key = $this->item_id.'-'.$this->warehouse_id;

        // Ajuste a stock real: el saldo queda en el stock indicado por el usuario aunque el
        // historial previo del kardex no cuadre con item_warehouses.stock (la diferencia se
        // calculó contra la BD, no contra la suma del kardex).
        $inventory = $this->inventory_kardexable;
        if ($this->inventory_kardexable_type === Inventory::class
            && $inventory
            && !is_null($inventory->real_stock)
            && (int) $this->warehouse_id === (int) $inventory->warehouse_id) {
            $real_stock = (float) $inventory->real_stock;

            if ($selected_warehouse_id !== 'all') {
                $balance = $real_stock;
            } elseif (is_array($warehouse_balances)) {
                // Todos los almacenes: solo se reemplaza la parte de este almacén
                $balance = $balance_before - ($warehouse_balances[$key] ?? 0) + $real_stock;
            }
            $data['balance'] = round($balance, 6);
        }

        if (is_array($warehouse_balances)) {
            $warehouse_balances[$key] = ($warehouse_balances[$key] ?? 0) + ($balance - $balance_before);
        }

        return $data;
    }

    private function kardexReportRow(&$balance, $selected_warehouse_id = null)
    {
        $models = [
            Document::class,
            Purchase::class,
            SaleNote::class,
            Inventory::class,
            OrderNote::class,
            Devolution::class,
            Dispatch::class,
            PurchaseSettlement::class,
        ];
        $item = $this->item;
        $warehouseprice = $this->getItemWarehousePriceModel();
        $warehouse = $this->getWarehouseModel();
        $price = '-';
        $warehouseName = '';
        if (!empty($warehouseprice)) {
            $price = $warehouseprice->getPrice();
        }
        if (!empty($warehouse)) {
            $warehouseName = $warehouse->description;
        }
        $data = [
            'id' => $this->id,
            'item_name' => $item->description,
            'date_time' => $this->created_at->format('Y-m-d H:i:s'),
            'date_of_issue' => '-',
            'number' => '-',
            'sale_note_asoc' => '-',
            'order_note_asoc' => '-',
            'doc_asoc' => '-',
            // 'inventory_kardexable_id' => $this->inventory_kardexable_id,
            'inventory_kardexable_type' => $this->inventory_kardexable_type,
            // 'item' => $item->getCollectionData(),
            'item_warehouse_price' => $price,
            'warehouse' => $warehouseName,
            'input' => null,
            'output' => null,
            'balance' => 0,
            'type_transaction' => null,
            'date_of_register'=> null,
            'guide_id' => null,
            // Filas cuyo movimiento no afecta el saldo porque el stock ya se
            // movio en el documento de origen. Ver markStockAlreadyDiscounted().
            'stock_already_discounted' => false,
            'stock_discount_column' => null,
            'stock_discount_label' => null,
            'stock_discount_reason' => null,
        ];
        $inventory_kardexable = $this->inventory_kardexable;
        $qty = $this->quantity;
        $input_set = ($qty > 0) ? $qty : "-";
        $output_set = ($qty < 0) ? $qty : "-";
        $data['input'] = $input_set;
        $data['output'] = $output_set;

        // Saldo antes de esta fila: con affects_stock el saldo no depende de las reglas de abajo
        $balance_before = $balance;

        // Documento eliminado: antes rompía el reporte (->has_prepayment / ->type sobre null)
        if (!$inventory_kardexable) {
            $affects = is_null($this->affects_stock) ? true : (bool) $this->affects_stock;
            $balance = $balance_before + ($affects ? $qty : 0);
            $data['balance'] = round($balance, 6);
            $data['type_transaction'] = 'Documento eliminado';
            if (!$affects) {
                $this->markStockAlreadyDiscounted($data, $qty, 'el documento de origen');
            }
            return $data;
        }

        switch ($this->inventory_kardexable_type) {

            case $models[0]: //venta DOCUMENT


                $cpe_input = ($qty > 0) ? (isset($inventory_kardexable->sale_note_id) || isset($inventory_kardexable->order_note_id) || isset($inventory_kardexable->sale_notes_relateds) ? "-" : $qty) : "-";

                $cpe_output = ($qty < 0) ? (isset($inventory_kardexable->sale_note_id) || isset($inventory_kardexable->order_note_id) || isset($inventory_kardexable->sale_notes_relateds) ? "-" : $qty) : "-";

                $cpe_discounted_stock = false;
                // Parseo para notas de creditos a través de api con facturas externas
                $cpe_doc_asoc = isset($inventory_kardexable->note) ? (
                    isset($inventory_kardexable->note->affected_document) ?
                        $inventory_kardexable->note->affected_document->getNumberFullAttribute()
                        : $inventory_kardexable->note->getNumberFullAttributeExternal()
                ): '-';

                if (isset($inventory_kardexable->dispatch)) {
                    // Histórico: ¿la guía ya descontó este ítem? (no el switch actual del catálogo)
                    if ($inventory_kardexable->dispatch->hasDiscountedPhysicalStockForItem((int) $this->item_id)) {
                        $cpe_output = '-';
                        // La salida del CPE no afecta saldo (ya descontó la guía).
                        // La anulación del CPE sí, porque ahí se reingresa el stock.
                        $cpe_discounted_stock = ($qty < 0);
                    }
                    $cpe_doc_asoc = ($cpe_doc_asoc == '-') ? $inventory_kardexable->dispatch->number_full : $cpe_doc_asoc . ' | ' . $inventory_kardexable->dispatch->number_full;
                }

                $doc_balance = (isset($inventory_kardexable->sale_note_id) || isset($inventory_kardexable->order_note_id) || $cpe_discounted_stock || isset($inventory_kardexable->sale_notes_relateds)) ? $balance += 0 : $balance += $qty;

                $type_transaction_document = ($qty < 0) ? "Venta" : "Anulación Venta";
                if($inventory_kardexable->has_prepayment) {
                    $type_transaction_document = "Venta anticipada";
                    $cpe_output = 0;
                    $doc_balance = $balance -= $qty;
                }

                $this->setNewTypeTransactionDocument($type_transaction_document, $qty);

                $data['input'] = $cpe_input;
                $data['output'] = $cpe_output;
                $data['balance'] = $doc_balance;
                $data['number'] = optional($inventory_kardexable)->series . '-' . optional($inventory_kardexable)->number;
                $data['type_transaction'] = $type_transaction_document;
                // $data['type_transaction'] = ($qty < 0) ? "Venta" : "Anulación Venta";
                $data['date_of_issue'] = isset($inventory_kardexable->date_of_issue) ? $inventory_kardexable->date_of_issue->format('Y-m-d') : '';
                // $data['sale_note_asoc'] = isset($inventory_kardexable->sale_note_id) ? optional($inventory_kardexable)->sale_note->number_full : "-";
                $data['sale_note_asoc'] = $this->getSaleNoteAsoc($inventory_kardexable);
                $data['doc_asoc'] = $cpe_doc_asoc;
                $data['order_note_asoc'] = isset($inventory_kardexable->order_note_id) ? optional($inventory_kardexable)->order_note->number_full : "-";

                if (!$inventory_kardexable->has_prepayment) {
                    if (isset($inventory_kardexable->sale_note_id) || isset($inventory_kardexable->sale_notes_relateds)) {
                        $this->markStockAlreadyDiscounted($data, $qty, 'la nota de venta', $data['sale_note_asoc']);
                    } elseif (isset($inventory_kardexable->order_note_id)) {
                        $this->markStockAlreadyDiscounted($data, $qty, 'el pedido', $data['order_note_asoc']);
                    } elseif ($cpe_discounted_stock) {
                        $this->markStockAlreadyDiscounted($data, $qty, 'la guía', optional($inventory_kardexable->dispatch)->number_full);
                    }
                }
                break;

            case $models[1]: // PURCHASE
                $data['balance'] = $balance += $qty;
                $data['number'] = optional($inventory_kardexable)->series . '-' . optional($inventory_kardexable)->number;
                $data['type_transaction'] = ($qty < 0) ? "Anulación Compra" : "Compra";
                $data['date_of_issue'] = isset($inventory_kardexable->date_of_issue) ? $inventory_kardexable->date_of_issue->format('Y-m-d') : '';
                break;
            case $models[2]: // Nota de venta SALENOTE

                if(isset($inventory_kardexable->order_note_id))
                {
                    $nv_balance = $balance += 0;
                    $data['output'] = '-';
                    $data['order_note_asoc'] = optional($inventory_kardexable)->order_note->number_full;

                    $this->markStockAlreadyDiscounted($data, $qty, 'el pedido', $data['order_note_asoc']);
                }
                else
                {
                    $nv_balance = $balance += $qty;
                }

                $data['balance'] = $nv_balance;
                // $data['balance'] = $balance += $qty;
                $data['number'] = optional($inventory_kardexable)->number_full;
                $data['type_transaction'] = ($qty < 0) ? "Nota de venta" : "Anulación Nota de venta";
                // $data['type_transaction'] = "Nota de venta";
                $data['date_of_issue'] = isset($inventory_kardexable->date_of_issue) ? $inventory_kardexable->date_of_issue->format('Y-m-d') : '';
                break;
            case $models[3]: // INVENTORY
            {
                $transaction = '';
                $input = '';
                $output = '';
                if (!$inventory_kardexable->type) {
                    $transaction = $inventory_kardexable->relationLoaded('inventory_transaction') && $inventory_kardexable->inventory_transaction
                        ? $inventory_kardexable->inventory_transaction
                        : InventoryTransaction::findOrFail($inventory_kardexable->inventory_transaction_id);
                }
                if ($inventory_kardexable->type != null) {
                    $input = ($inventory_kardexable->type == 1) ? $qty : "-";
                } else {
                    $input = ($transaction->type == 'input') ? $qty : "-";
                }
                if ($inventory_kardexable->type != null) {
                    $output = ($inventory_kardexable->type == 2 || $inventory_kardexable->type == 3) ? $qty : "-";
                } else {
                    $output = ($transaction->type == 'output') ? $qty : "-";
                }
            
                // dd($inventory_kardexable->date_of_issue->format('Y-m-d'));
                $user = auth()->user();
                $data['balance'] = $balance += $qty;
                $data['type_transaction'] = $inventory_kardexable->description;
                $data['date_of_issue'] = isset($inventory_kardexable->date_of_issue) ? $inventory_kardexable->date_of_issue->format('Y-m-d') : '';
                $data['guide_id'] = null;
            
                // $guide = Guide::query()->where('id', $inventory_kardexable->guide_id)->first();
                $guide = $inventory_kardexable->guide;
                if($guide) {
                    $data['number'] = $guide->series.'-'.$guide->number;
                    $data['date_of_issue'] = $guide->date_of_issue->format('Y-m-d');
                    $data['guide_id'] = $guide->id;
                }
            
                // $inventory_transfer = InventoryTransfer::query()->where('id', $inventory_kardexable->inventories_transfer_id)->first();
                $inventory_transfer = $inventory_kardexable->inventories_transfer;
                if($inventory_transfer) {
                    // se usa el traslado relacionado: ->first() sobre el modelo consultaba el primer traslado de la tabla
                    $data['number'] = $inventory_transfer->series.'-'.$inventory_transfer->number;
                    $data['date_of_issue'] = $inventory_transfer->created_at->format('Y-m-d');
                }
            
                if (empty($inventory_kardexable->warehouse_destination_id)) {
                    $data['input'] = $input;
                    $data['output'] = $output;
                }
                else {
                    if ($selected_warehouse_id) {
                        if ($inventory_kardexable->warehouse_destination_id == $selected_warehouse_id) {
                            $data['input'] = $qty;
                            $data['output'] = "-";
                        } elseif ($inventory_kardexable->warehouse_id == $selected_warehouse_id) {
                            $data['input'] = "-";
                            $data['output'] = $qty;
                        } else {
                            $data['input'] = "-";
                            $data['output'] = "-";
                        }
                    } else {
                        if ($inventory_kardexable->warehouse_destination_id === $user->establishment_id) {
                            $data['input'] = $output;
                            $data['output'] = $input;
                        } else {
                            $data['input'] = $input;
                            $data['output'] = $output;
                        }
                    }
                }
                break;
            }
            case $models[4]: //ORDERNOTE
                $data['balance'] = $balance += $qty;
                $data['number'] = optional($inventory_kardexable)->prefix . '-' . optional($inventory_kardexable)->id;
                $data['type_transaction'] = ($qty < 0) ? "Pedido" : "Anulación Pedido";
                $data['date_of_issue'] = isset($inventory_kardexable->date_of_issue) ? $inventory_kardexable->date_of_issue->format('Y-m-d') : '';
                break;
            case $models[5]: // Devolution
                $data['balance'] = $balance += $qty;
                $data['number'] = optional($inventory_kardexable)->number_full;
                $data['type_transaction'] = "Devolución";
                $data['date_of_issue'] = isset($inventory_kardexable->date_of_issue) ? $inventory_kardexable->date_of_issue->format('Y-m-d') : '';
                break;
            case $models[6]: // Dispatch
                $data['input'] = ($qty > 0) ? (isset($inventory_kardexable->reference_sale_note_id) || isset($inventory_kardexable->reference_order_note_id) || isset($inventory_kardexable->reference_document_id) ? "-" : $qty) : "-";
                $data['output'] = ($qty < 0) ? (isset($inventory_kardexable->reference_sale_note_id) || isset($inventory_kardexable->reference_order_note_id) || isset($inventory_kardexable->reference_document_id) ? "-" : $qty) : "-";
                $data['balance'] = (isset($inventory_kardexable->reference_sale_note_id) || isset($inventory_kardexable->reference_order_note_id) || isset($inventory_kardexable->reference_document_id)) ? $balance += 0 : $balance += $qty;
                $data['number'] = optional($inventory_kardexable)->number_full;
                $dispatch_reason = isset($inventory_kardexable->transfer_reason_type->description)
                    ? $inventory_kardexable->transfer_reason_type->description
                    : 'Guía';
                // qty > 0 = reingreso por anulación interna de la guía
                $data['type_transaction'] = ($qty > 0)
                    ? $dispatch_reason.' (Anulación)'
                    : $dispatch_reason;
                $data['date_of_issue'] = isset($inventory_kardexable->date_of_issue) ? $inventory_kardexable->date_of_issue->format('Y-m-d') : '';
                $data['sale_note_asoc'] = isset($inventory_kardexable->reference_sale_note_id) ? optional($inventory_kardexable)->sale_note->number_full : "-";
                $data['order_note_asoc'] = isset($inventory_kardexable->reference_order_note_id) ? optional($inventory_kardexable)->order_note->number_full : "-";
                $data['doc_asoc'] = isset($inventory_kardexable->reference_document_id) ? $inventory_kardexable->reference_document->getNumberFullAttribute() : '-';

                if (isset($inventory_kardexable->reference_sale_note_id)) {
                    $this->markStockAlreadyDiscounted($data, $qty, 'la nota de venta', $data['sale_note_asoc']);
                } elseif (isset($inventory_kardexable->reference_order_note_id)) {
                    $this->markStockAlreadyDiscounted($data, $qty, 'el pedido', $data['order_note_asoc']);
                } elseif (isset($inventory_kardexable->reference_document_id)) {
                    $this->markStockAlreadyDiscounted($data, $qty, 'el comprobante', $data['doc_asoc']);
                }
                break;
            case $models[7]: // liquidacion de compra

                $data['balance'] = $balance += $qty;
                $data['number'] = optional($inventory_kardexable)->series . '-' . optional($inventory_kardexable)->number;
                $data['type_transaction'] = ($qty < 0) ? "Anulación Liquidacion Compra" : "Liquidacion Compra";
                $data['date_of_issue'] = isset($inventory_kardexable->date_of_issue) ? $inventory_kardexable->date_of_issue->format('Y-m-d') : '';
                break;
        }
        // Ledger: la fila guarda si movió stock al registrarse; el saldo la sigue tal cual
        // (las filas anteriores al ledger, affects_stock NULL, conservan las reglas de arriba)
        if (!is_null($this->affects_stock)) {
            $affects = (bool) $this->affects_stock;
            $balance = $balance_before + ($affects ? $qty : 0);
            $data['balance'] = $balance;

            if ($this->inventory_kardexable_type !== $models[3]) {
                $data['input'] = $input_set;
                $data['output'] = $output_set;
            }

            if ($affects) {
                $data['stock_already_discounted'] = false;
                $data['stock_discount_column'] = null;
                $data['stock_discount_label'] = null;
                $data['stock_discount_reason'] = null;
            } elseif (!$data['stock_already_discounted']) {
                $this->markStockAlreadyDiscounted($data, $qty, 'el documento de origen');
            } else {
                $data[$data['stock_discount_column']] = self::ZERO_MOVEMENT;
            }
        }

        // Un pago anticipado no es salida de mercadería. El ledger ya guardó esas
        // filas como si movieran stock; el saldo del reporte no las cuenta.
        if ($inventory_kardexable instanceof Document && $inventory_kardexable->has_prepayment) {
            $balance = $balance_before;
            $data['balance'] = $balance;
            if ($qty < 0) {
                $data['output'] = 0;
            } elseif ($qty > 0) {
                $data['input'] = 0;
            }
            $data['stock_already_discounted'] = false;
            $data['stock_discount_column'] = null;
            $data['stock_discount_label'] = null;
            $data['stock_discount_reason'] = null;
        }

        $data['date_of_register'] = isset($inventory_kardexable->date_of_issue) ? $inventory_kardexable->date_of_issue->format('Y-m-d') : '';
        $decimalRound = 6; // Cantidad de decimales a aproximar
        $data['balance'] =$data['balance'] ? round( $data['balance'] ,$decimalRound):0;
        return $data;
    }

    /**
     * Unidades que un pago anticipado restó del almacén (cantidad negativa) y que el
     * reporte de inventario debe devolver al stock visible. Las filas nuevas ya no mueven stock.
     *
     * @param  array<int, int|string> $item_ids
     * @return array<string, float> clave item_id|warehouse_id
     */
    public static function prepaymentQuantitiesByItemWarehouse(array $item_ids): array
    {
        $item_ids = array_values(array_unique(array_filter($item_ids)));
        if ($item_ids === []) {
            return [];
        }

        $rows = DB::connection('tenant')->table('inventory_kardex as ik')
            ->join('documents as d', function ($join) {
                $join->on('d.id', '=', 'ik.inventory_kardexable_id')
                    ->where('ik.inventory_kardexable_type', '=', Document::class);
            })
            ->where('d.has_prepayment', 1)
            ->where(function ($query) {
                $query->where('ik.affects_stock', 1)->orWhereNull('ik.affects_stock');
            })
            ->whereIn('ik.item_id', $item_ids)
            ->groupBy('ik.item_id', 'ik.warehouse_id')
            ->get(['ik.item_id', 'ik.warehouse_id', DB::raw('SUM(ik.quantity) as quantity')]);

        $quantities = [];
        foreach ($rows as $row) {
            $quantities[$row->item_id . '|' . $row->warehouse_id] = (float) $row->quantity;
        }

        return $quantities;
    }

    /**
     * @param  float|int|string|null $stock
     * @param  array<string, float>  $prepayment_quantities
     */
    public static function stockWithoutPrepayment($stock, $item_id, $warehouse_id, array $prepayment_quantities)
    {
        $taken = $prepayment_quantities[$item_id . '|' . $warehouse_id] ?? 0;

        return (float) $stock - (float) $taken;
    }
}
