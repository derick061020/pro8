<?php

namespace Modules\Dashboard\Helpers;

use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentItem;
use App\Models\Tenant\PurchaseItem;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNoteItem;
use Modules\Expense\Models\Expense;
use Illuminate\Support\Facades\DB;

class DashboardUtility
{
    public function data($request)
    {
        $filters = DashboardFilterHelper::resolve($request);

        return [
            'utilities' => $this->calculateUtilityTotals(
                $filters['establishment_id'],
                $filters['date_start'],
                $filters['date_end'],
                filter_var($request['enabled_expense'] ?? true, FILTER_VALIDATE_BOOLEAN),
                $request['item_id'] ?? null
            ),
        ];
    }

    public function calculateUtilityTotals($establishment_id, $d_start, $d_end, $enabled_expense = true, $item_id = null)
    {
        $document_items = $this->getDocumentItems($establishment_id, $d_start, $d_end, $item_id);
        $sale_note_items = $this->getSaleNoteItems($establishment_id, $d_start, $d_end, $item_id);

        $document_totals = $this->getTotalDocumentItems($document_items);
        $sale_note_totals = $this->getTotalSaleNoteItems($sale_note_items);
        $expenses_total = $this->getTotalExpenses(
            $this->getExpenses($establishment_id, $d_start, $d_end, $enabled_expense)
        );

        // Sin filtro de producto: mismo total de ventas que el KPI / reporte (cabeceras).
        // Con filtro de producto: se mantiene la suma por ítems de ese producto.
        $total_income = $item_id
            ? $document_totals['document_sale_total'] + $sale_note_totals['sale_note_sale_total']
            : $this->getSalesIncomeFromHeaders($establishment_id, $d_start, $d_end);

        $total_egress = $document_totals['document_purchase_total']
            + $sale_note_totals['sale_note_purchase_total']
            + $expenses_total;
        $utility = $total_income - $total_egress;

        return [
            'totals' => [
                'total_income' => number_format($total_income, 2, '.', ''),
                'total_egress' => number_format($total_egress, 2, '.', ''),
                'utility' => number_format($utility, 2, '.', ''),
            ],
            'graph' => [
                'labels' => ['Ingreso', 'Egreso'],
                'datasets' => [
                    [
                        'label' => 'Utilidades',
                        'data' => [round($total_income, 2), round($total_egress, 2)],
                        'backgroundColor' => [
                            'rgb(36, 71, 232, .1)',
                            'rgb(254, 0, 108, .1)',
                        ],
                        'borderColor' => [
                            'rgb(36, 71, 232)',
                            'rgb(254, 0, 108)',
                        ],
                    ],
                ],
            ],
        ];
    }

    /**
     * Total de ventas del periodo (cabeceras CPE + NV − NC), alineado con DashboardData::kpisForRange.
     */
    private function getSalesIncomeFromHeaders($establishment_id, $d_start, $d_end)
    {
        $documents = Document::query()
            ->whereIn('state_type_id', ['01', '03', '05', '07', '13'])
            ->when($establishment_id, function ($query) use ($establishment_id) {
                $query->where('establishment_id', $establishment_id);
            })
            ->when($d_start && $d_end, function ($query) use ($d_start, $d_end) {
                $query->whereBetween('date_of_issue', [$d_start, $d_end]);
            })
            ->get(['id', 'document_type_id', 'currency_type_id', 'exchange_rate_sale', 'total']);

        $documents_sales_total = 0.0;
        $documents_note_credit = 0.0;

        foreach ($documents as $doc) {
            $factor = ($doc->currency_type_id === 'USD') ? (float) $doc->exchange_rate_sale : 1.0;

            if (in_array($doc->document_type_id, ['01', '03', '08'], true)) {
                $documents_sales_total += (float) $doc->total * $factor;
            } elseif ($doc->document_type_id === '07') {
                $documents_note_credit += (float) $doc->total * $factor;
            }
        }

        $sale_notes = SaleNote::query()
            ->where('changed', false)
            ->whereStateTypeAccepted()
            ->when($establishment_id, function ($query) use ($establishment_id) {
                $query->where('establishment_id', $establishment_id);
            })
            ->when($d_start && $d_end, function ($query) use ($d_start, $d_end) {
                $query->whereBetween('date_of_issue', [$d_start, $d_end]);
            })
            ->get(['id', 'currency_type_id', 'exchange_rate_sale', 'total']);

        $sale_notes_total = 0.0;

        foreach ($sale_notes as $sn) {
            $factor = ($sn->currency_type_id === 'USD') ? (float) $sn->exchange_rate_sale : 1.0;
            $sale_notes_total += (float) $sn->total * $factor;
        }

        return round(($documents_sales_total - $documents_note_credit) + $sale_notes_total, 2);
    }

    /**
     * Ítems de comprobantes del rango en filas planas (sin hidratar modelos ni
     * relaciones por defecto): lo justo para calcular venta y costo.
     */
    private function getDocumentItems($establishment_id, $d_start, $d_end, $item_id)
    {
        $rows = DB::connection('tenant')->table('document_items')
            ->join('documents', 'documents.id', '=', 'document_items.document_id')
            ->leftJoin('items', 'items.id', '=', 'document_items.item_id')
            ->whereIn('documents.state_type_id', ['01', '03', '05', '07', '13'])
            ->whereIn('documents.document_type_id', ['01', '03', '07', '08'])
            ->when($establishment_id, function ($query) use ($establishment_id) {
                $query->where('documents.establishment_id', $establishment_id);
            })
            ->when($d_start && $d_end, function ($query) use ($d_start, $d_end) {
                $query->whereBetween('documents.date_of_issue', [$d_start, $d_end]);
            })
            ->when($item_id, function ($query) use ($item_id) {
                $query->where('document_items.item_id', $item_id);
            })
            ->orderBy('document_items.id')
            ->get([
                'document_items.item_id',
                'document_items.quantity',
                'document_items.total',
                'document_items.item',
                'documents.date_of_issue',
                'documents.document_type_id',
                'documents.currency_type_id',
                'documents.exchange_rate_sale',
                'items.id as relation_item_id',
                'items.purchase_unit_price as relation_purchase_unit_price',
                'items.unit_type_id as relation_unit_type_id',
            ]);

        $this->preloadLastPurchaseUnitPrices($rows);

        return $rows;
    }

    private function getSaleNoteItems($establishment_id, $d_start, $d_end, $item_id)
    {
        $rows = DB::connection('tenant')->table('sale_note_items')
            ->join('sale_notes', 'sale_notes.id', '=', 'sale_note_items.sale_note_id')
            ->leftJoin('items', 'items.id', '=', 'sale_note_items.item_id')
            ->where('sale_notes.changed', false)
            ->whereIn('sale_notes.state_type_id', ['01', '03', '05', '07', '13'])
            ->when($establishment_id, function ($query) use ($establishment_id) {
                $query->where('sale_notes.establishment_id', $establishment_id);
            })
            ->when($d_start && $d_end, function ($query) use ($d_start, $d_end) {
                $query->whereBetween('sale_notes.date_of_issue', [$d_start, $d_end]);
            })
            ->when($item_id, function ($query) use ($item_id) {
                $query->where('sale_note_items.item_id', $item_id);
            })
            ->orderBy('sale_note_items.id')
            ->get([
                'sale_note_items.item_id',
                'sale_note_items.quantity',
                'sale_note_items.total',
                'sale_note_items.item',
                'sale_notes.date_of_issue',
                'sale_notes.currency_type_id',
                'sale_notes.exchange_rate_sale',
                'items.id as relation_item_id',
                'items.purchase_unit_price as relation_purchase_unit_price',
                'items.unit_type_id as relation_unit_type_id',
            ]);

        $this->preloadLastPurchaseUnitPrices($rows);

        return $rows;
    }

    /**
     * Último precio de compra de los productos que no tienen precio de compra
     * propio, en una sola consulta (antes era una por producto).
     */
    private function preloadLastPurchaseUnitPrices($rows)
    {
        $missing = [];

        foreach ($rows as $row) {
            if ($row->relation_item_id && (float) $row->relation_purchase_unit_price > 0) {
                continue;
            }
            if (!is_null($row->item_id) && !array_key_exists($row->item_id, $this->last_purchase_unit_prices)) {
                $missing[$row->item_id] = true;
            }
        }

        if (!$missing) {
            return;
        }

        foreach (array_chunk(array_keys($missing), 1000) as $item_ids) {
            $last_ids = DB::connection('tenant')->table('purchase_items')
                ->whereIn('item_id', $item_ids)
                ->groupBy('item_id')
                ->selectRaw('MAX(id) as id');

            $prices = DB::connection('tenant')->table('purchase_items')
                ->whereIn('id', $last_ids)
                ->pluck('unit_price', 'item_id');

            foreach ($item_ids as $id) {
                $price = $prices[$id] ?? null;
                $this->last_purchase_unit_prices[$id] = ($price !== null && (float) $price > 0) ? (float) $price : 0.0;
            }
        }
    }

    /**
     * Costo de venta por día (comprobantes netos de NC + notas de venta) y
     * gastos por día. Lo usa DashboardData para armar KPIs de varios rangos
     * con una sola lectura.
     *
     * @return array [fecha => ['document_cost' => , 'sale_note_cost' => , 'expenses' => ]]
     */
    public function costsByDay($establishment_id, $d_start, $d_end)
    {
        $days = [];
        $empty = ['document_cost' => 0.0, 'sale_note_cost' => 0.0, 'expenses' => 0.0];

        foreach ($this->getDocumentItems($establishment_id, $d_start, $d_end, null) as $row) {
            $sign = in_array($row->document_type_id, ['01', '03', '08'], true) ? 1 : -1;
            $date = substr($row->date_of_issue, 0, 10);
            $days[$date] = $days[$date] ?? $empty;
            $days[$date]['document_cost'] += $this->getRowCost($row) * $sign;
        }

        foreach ($this->getSaleNoteItems($establishment_id, $d_start, $d_end, null) as $row) {
            $date = substr($row->date_of_issue, 0, 10);
            $days[$date] = $days[$date] ?? $empty;
            $days[$date]['sale_note_cost'] += $this->getRowCost($row);
        }

        $expenses = Expense::query()
            ->where('state_type_id', '!=', '11')
            ->when($establishment_id, function ($query) use ($establishment_id) {
                $query->where('establishment_id', $establishment_id);
            })
            ->whereBetween('date_of_issue', [$d_start, $d_end])
            ->groupBy('date_of_issue')
            ->selectRaw("date_of_issue, SUM(CASE WHEN currency_type_id = 'USD' THEN total * exchange_rate_sale ELSE total END) as total")
            ->toBase()
            ->get();

        foreach ($expenses as $expense) {
            $date = substr($expense->date_of_issue, 0, 10);
            $days[$date] = $days[$date] ?? $empty;
            $days[$date]['expenses'] += (float) $expense->total;
        }

        return $days;
    }

    private function getRowCost($row)
    {
        $purchase_unit_price = $this->getPurchaseUnitPrice($row);
        $presentation_quantity = $this->getQuantityUnitPresentation($row);

        return $purchase_unit_price * ((float) $row->quantity * $presentation_quantity);
    }

    private function getExpenses($establishment_id, $d_start, $d_end, $enabled_expense)
    {
        if (!$enabled_expense) {
            return null;
        }

        $query = Expense::query()
            ->where('state_type_id', '!=', '11');

        if ($establishment_id) {
            $query->where('establishment_id', $establishment_id);
        }

        if ($d_start && $d_end) {
            $query->whereBetween('date_of_issue', [$d_start, $d_end]);
        }

        return $query->get();
    }

    private function getTotalExpenses($expenses)
    {
        if (!$expenses) {
            return 0.0;
        }

        $total = 0.0;

        foreach ($expenses as $expense) {
            $total += ($expense->currency_type_id == 'USD')
                ? $expense->total * $expense->exchange_rate_sale
                : $expense->total;
        }

        return round($total, 2);
    }

    /**
     * Ultimo precio de compra por producto, ya consultado
     *
     * @var array
     */
    private $last_purchase_unit_prices = [];

    private function getPurchaseUnitPrice($record)
    {
        $unit_type_id = $record->relation_item_id
            ? $record->relation_unit_type_id
            : null;

        if (is_null($unit_type_id)) {
            $unit_type_id = $this->decodedItem($record)->unit_type_id ?? null;
        }

        if ($unit_type_id === 'ZZ') {
            return 0.0;
        }

        if ($record->relation_item_id && (float) $record->relation_purchase_unit_price > 0) {
            return (float) $record->relation_purchase_unit_price;
        }

        // el ultimo precio de compra de un producto se consulta una sola vez
        if (!array_key_exists($record->item_id, $this->last_purchase_unit_prices)) {
            $purchase_item = PurchaseItem::select('unit_price')
                ->where('item_id', $record->item_id)
                ->latest('id')
                ->first();

            $this->last_purchase_unit_prices[$record->item_id] = ($purchase_item && (float) $purchase_item->unit_price > 0)
                ? (float) $purchase_item->unit_price
                : 0.0;
        }

        return $this->last_purchase_unit_prices[$record->item_id];
    }

    /**
     * JSON del ítem guardado en la línea, decodificado una sola vez por fila
     * (mismo resultado que el accessor getItemAttribute de los modelos).
     */
    private function decodedItem($record)
    {
        if (!property_exists($record, '_decoded_item')) {
            $record->_decoded_item = is_null($record->item) ? null : (object) json_decode($record->item);
        }

        return $record->_decoded_item;
    }

    private function getTotalSaleNoteItems($sale_note_items)
    {
        $sale_note_sale_total = 0.0;
        $sale_note_purchase_total = 0.0;

        foreach ($sale_note_items as $sale_note_item) {
            $factor = ($sale_note_item->currency_type_id === 'USD')
                ? (float) $sale_note_item->exchange_rate_sale
                : 1.0;

            $sale_note_sale_total += (float) $sale_note_item->total * $factor;

            $purchase_unit_price = $this->getPurchaseUnitPrice($sale_note_item);
            $presentation_quantity = $this->getQuantityUnitPresentation($sale_note_item);
            $sale_note_purchase_total += $purchase_unit_price * ((float) $sale_note_item->quantity * $presentation_quantity);
        }

        return [
            'sale_note_sale_total' => round($sale_note_sale_total, 2),
            'sale_note_purchase_total' => round($sale_note_purchase_total, 2),
        ];
    }

    private function getTotalDocumentItems($document_items)
    {
        $document_sale_total = 0.0;
        $document_purchase_total = 0.0;

        foreach ($document_items as $document_item) {
            $factor = ($document_item->currency_type_id === 'USD')
                ? (float) $document_item->exchange_rate_sale
                : 1.0;

            $is_sale = in_array($document_item->document_type_id, ['01', '03', '08'], true);
            $sign = $is_sale ? 1 : -1;

            $document_sale_total += (float) $document_item->total * $factor * $sign;

            $purchase_unit_price = $this->getPurchaseUnitPrice($document_item);
            $presentation_quantity = $this->getQuantityUnitPresentation($document_item);
            $document_purchase_total += $purchase_unit_price * ((float) $document_item->quantity * $presentation_quantity) * $sign;
        }

        return [
            'document_sale_total' => round($document_sale_total, 2),
            'document_purchase_total' => round($document_purchase_total, 2),
        ];
    }

    public function getQuantityUnitPresentation($model_item)
    {
        // Filas planas (getDocumentItems/getSaleNoteItems) o modelos de ítem.
        $item = ($model_item instanceof \stdClass)
            ? $this->decodedItem($model_item)
            : $model_item->item;

        if ($item && !empty($item->presentation)) {
            $presentation = $item->presentation;
            $quantity_unit = is_object($presentation)
                ? ($presentation->quantity_unit ?? null)
                : ($presentation['quantity_unit'] ?? null);

            if ($quantity_unit) {
                return (float) $quantity_unit;
            }
        }

        return 1.0;
    }
}
