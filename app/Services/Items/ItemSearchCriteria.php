<?php

namespace App\Services\Items;

use Illuminate\Http\Request;

/**
 * Parámetros de una búsqueda de productos, normalizados desde el request.
 *
 * Las vistas mandan el mismo dato con nombres distintos (input, input_item, search, search_value;
 * search_by_barcode, search_item_by_barcode, barcode). Aquí se resuelven una sola vez.
 */
class ItemSearchCriteria
{
    /** @var string|null texto buscado */
    public $input = null;

    /** @var bool el texto es un código de barras (coincidencia exacta, 1 resultado) */
    public $byBarcode = false;

    /** @var bool el código de barras se busca en las presentaciones (item_unit_types) */
    public $barcodePresentation = false;

    /** @var bool incluir factory_code en la búsqueda por palabras */
    public $factoryCode = false;

    /** @var bool coincidencia exacta de barcode o internal_id (escáner del POS) */
    public $exact = false;

    /** @var array|null ids puntuales (documentos existentes) */
    public $itemsId = null;

    /** @var bool búsqueda de insumos: sin series ni precios por almacén */
    public $production = false;

    /** @var int|null almacén pedido explícitamente por la vista */
    public $warehouseId = null;

    public static function fromRequest(Request $request = null): self
    {
        $criteria = new self();
        if ($request === null) {
            return $criteria;
        }

        $criteria->input = self::firstFilled($request, ['input', 'input_item', 'search', 'search_value']);
        $criteria->byBarcode = self::flag($request, ['search_by_barcode', 'search_item_by_barcode']);
        $criteria->barcodePresentation = self::flag($request, ['search_item_by_barcode_presentation']);
        $criteria->factoryCode = self::flag($request, ['search_factory_code_items']);
        $criteria->exact = self::flag($request, ['exact']);
        $criteria->itemsId = $request->has('items_id') ? $request->items_id : null;
        $criteria->production = (bool) ($request->production ?? false);
        $criteria->warehouseId = $request->filled('warehouse_id') ? (int) $request->warehouse_id : null;

        return $criteria;
    }

    public static function make(array $values = []): self
    {
        $criteria = new self();
        foreach ($values as $key => $value) {
            $criteria->{$key} = $value;
        }
        return $criteria;
    }

    public function hasInput(): bool
    {
        return !empty($this->input);
    }

    /**
     * Igual que SearchItemController::setInputByRequest: el primer alias con valor no vacío.
     */
    private static function firstFilled(Request $request, array $keys)
    {
        $value = null;
        foreach ($keys as $key) {
            if (!$request->has($key)) {
                continue;
            }
            $value = $request->input($key);
            if (!empty($value)) {
                return $value;
            }
        }
        return $value;
    }

    private static function flag(Request $request, array $keys): bool
    {
        foreach ($keys as $key) {
            if ($request->has($key) && (bool) $request->input($key)) {
                return true;
            }
        }
        return false;
    }
}
