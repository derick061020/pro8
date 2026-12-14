<?php

namespace App\Exports;

use App\Exports\Support\ItemExportColumnCatalog;
use App\Imports\Support\ImportColumnCatalog;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemUnitType;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithCustomCsvSettings;
use Maatwebsite\Excel\Concerns\WithCustomValueBinder;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStrictNullComparison;
use Modules\Item\Models\ProductVariable;
use PhpOffice\PhpSpreadsheet\Cell\Cell;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Cell\DefaultValueBinder;
use Modules\Item\Services\ItemVariationImportParser;

/**
 * Exporta productos con exactamente las columnas que eligió el usuario y en
 * el orden en que las ordenó, en Excel o en CSV para WooCommerce. Las
 * relaciones solo se cargan si alguna columna elegida las necesita.
 *
 * WithStrictNullComparison: sin ella Laravel Excel escribe el 0 como celda
 * vacía (stock 0, "Published" 0 de un producto inactivo, etc.).
 *
 * WithCustomValueBinder: todo texto se escribe como texto (ver bindValue).
 */
class ItemColumnsExport extends DefaultValueBinder implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize, WithCustomCsvSettings, WithStrictNullComparison, WithCustomValueBinder
{
    use Exportable;

    /**
     * Encabezado del stock cuando no se eligió establecimiento: es la suma de
     * todos los almacenes y no coincide con la columna "Stock" de la
     * importación, así ese archivo no se puede reimportar sobre un solo almacén.
     */
    public const STOCK_TOTAL_HEADING = 'Stock (todos los almacenes)';

    /** Primeros caracteres que una hoja de cálculo ejecuta como fórmula */
    private const FORMULA_TRIGGERS = ['=', '+', '-', '@', "\t", "\r"];

    /** @var Builder */
    private $query;

    /** @var string */
    private $format;

    /** @var array<int, string> */
    private $keys;

    /** @var int|null */
    private $warehouse_id;

    /**
     * @param array<int, string> $keys claves ya validadas con ItemExportColumnCatalog::resolveSelection
     */
    public function __construct(Builder $query, string $format, array $keys, ?int $warehouse_id = null)
    {
        $this->query = $query;
        $this->format = $format;
        $this->keys = $keys;
        $this->warehouse_id = $warehouse_id;
    }

    public function query()
    {
        $with = [];

        if ($this->uses('category_name', 'wc_categories')) {
            $with[] = 'category';
        }

        if ($this->uses('brand_name', 'wc_brands')) {
            $with[] = 'brand';
        }

        if ($this->uses('stock', 'wc_stock', 'wc_in_stock')) {
            $with[] = 'warehouses';
        }

        if ($this->uses('stock') && $this->uses('lot_code')) {
            $with[] = 'lots_group';
        }

        if ($this->uses('warehouse_price', 'wc_regular_price') && $this->warehouse_id) {
            $with['warehouse_prices'] = function ($query) {
                $query->where('warehouse_id', $this->warehouse_id);
            };
        }

        if ($this->usesPriceLists()) {
            $with['item_unit_types'] = function ($query) {
                $query->orderBy('id')->with('prices');
            };
        }

        if ($this->uses('variations')) {
            $with[] = 'variations.variationValues.value';
            $with[] = 'variations.variationValues.variable';
        }

        return $this->query->with($with)->orderBy('items.id');
    }

    public function headings(): array
    {
        $headings = ItemExportColumnCatalog::headings($this->format);

        return array_map(function ($key) use ($headings) {
            if ($key === 'stock' && !$this->warehouse_id) {
                return self::STOCK_TOTAL_HEADING;
            }

            return $headings[$key] ?? $key;
        }, $this->keys);
    }

    /**
     * Solo aplica al CSV: WooCommerce espera comas, comillas y UTF-8 con BOM.
     */
    public function getCsvSettings(): array
    {
        return [
            'delimiter' => ',',
            'enclosure' => '"',
            'use_bom' => true,
        ];
    }

    /**
     * @param Item $item
     */
    public function map($item): array
    {
        if ($this->usesPriceLists()) {
            $presentations = $item->item_unit_types->sortBy('id')->values();

            // Laravel Excel admite que WithMapping devuelva varias filas. Un
            // producto sin presentaciones conserva su única fila, dejando en
            // blanco exclusivamente las columnas de lista de precios.
            if ($presentations->isEmpty()) {
                return [$this->mapRow($item, null)];
            }

            return $presentations->map(function (ItemUnitType $presentation) use ($item) {
                return $this->mapRow($item, $presentation);
            })->all();
        }

        return $this->mapRow($item, null);
    }

    private function mapRow(Item $item, ?ItemUnitType $presentation): array
    {
        return array_map(function ($key) use ($item, $presentation) {
            $value = $this->value($item, $key, $presentation);

            // En el CSV no hay tipos de celda: un texto que empieza con "=" se
            // ejecutaría como fórmula. Se antepone ' como hace WooCommerce, cuyo
            // importador lo quita al leer
            if ($this->format === ItemExportColumnCatalog::FORMAT_WOOCOMMERCE
                && is_string($value)
                && $value !== ''
                && in_array($value[0], self::FORMULA_TRIGGERS, true)
            ) {
                return "'" . $value;
            }

            return $value;
        }, $this->keys);
    }

    /**
     * Los textos se escriben siempre como texto. Si no, un código "84.50" o
     * "7E12" pasaría a número (al reimportar sería "84.5" y crearía otro
     * producto) y una descripción "=Oferta" quedaría como fórmula.
     * Los números (precios, stock) siguen siendo números.
     */
    public function bindValue(Cell $cell, $value)
    {
        if (is_string($value)) {
            $cell->setValueExplicit($value, DataType::TYPE_STRING);

            return true;
        }

        return parent::bindValue($cell, $value);
    }

    /**
     * @return mixed
     */
    private function value(Item $item, string $key, ?ItemUnitType $presentation = null)
    {
        $label_id = ImportColumnCatalog::priceLabelId($key);
        if ($label_id) {
            if (!$presentation) {
                return null;
            }
            $price = $presentation->prices->firstWhere('price_label_id', $label_id);
            return $price ? (float) $price->price : null;
        }

        switch ($key) {
            case 'has_igv':
                return $item->has_igv ? 'SI' : 'NO';
            case 'active':
                return $item->active ? 'SI' : 'NO';
            case 'sale_unit_price':
            case 'purchase_unit_price':
            case 'stock_min':
                return (float) $item->{$key};
            case 'date_of_due':
                return $item->date_of_due ? $item->date_of_due->format('Y-m-d') : null;
            case 'created_at':
                return $item->created_at ? $item->created_at->format('Y-m-d H:i:s') : null;
            case 'category_name':
                return $item->category->name ?: null;
            case 'brand_name':
                return $item->brand->name ?: null;
            case 'image_url':
                return ($item->image && $item->image !== 'imagen-no-disponible.jpg')
                    ? asset('storage/uploads/items/' . $item->image)
                    : null;
            case 'stock':
                return $this->uses('lot_code') && $item->lots_enabled && $item->lot_code
                    ? $this->lotStock($item)
                    : $this->stock($item);
            case 'warehouse_price':
                return $this->warehousePrice($item);
            case 'presentation_unit_type_id':
                return optional($presentation)->unit_type_id;
            case 'presentation_factor':
                return $presentation ? (float) $presentation->quantity_unit : null;
            case 'presentation_description':
                return optional($presentation)->description;
            case 'variations':
                return $this->variationsText($item);

            case 'wc_type':
                return 'simple';
            case 'wc_sku':
                return $item->internal_id;
            case 'wc_name':
                return $item->description;
            case 'wc_published':
                return $item->active ? 1 : 0;
            case 'wc_short_description':
                return $item->name;
            case 'wc_description':
                return $item->technical_specifications;
            case 'wc_gtin':
                return $item->barcode;
            case 'wc_images':
                return $this->value($item, 'image_url');
            case 'wc_regular_price':
                $price = $this->warehousePrice($item);
                return !is_null($price) ? $price : (float) $item->sale_unit_price;
            case 'wc_tax_status':
                return (string) $item->sale_affectation_igv_type_id === '10' ? 'taxable' : 'none';
            case 'wc_manage_stock':
                return $item->unit_type_id === 'ZZ' ? 0 : 1;
            case 'wc_in_stock':
                return ($item->unit_type_id === 'ZZ' || $this->stock($item) > 0) ? 1 : 0;
            case 'wc_stock':
                return $item->unit_type_id === 'ZZ' ? null : $this->stock($item);
            case 'wc_categories':
                return $item->category->name ?: null;
            case 'wc_brands':
                return $item->brand->name ?: null;
            default:
                return $item->{$key};
        }
    }

    private function warehousePrice(Item $item): ?float
    {
        if (!$this->warehouse_id) {
            return null;
        }

        $price = $item->warehouse_prices->first();

        return $price ? (float) $price->price : null;
    }

    /**
     * Con la columna de lote, el stock es la cantidad de ese lote: es como lo
     * lee la importación, así el archivo se puede reimportar sin descuadrar
     * los demás lotes del producto.
     */
    private function lotStock(Item $item): float
    {
        return (float) optional($item->lots_group->firstWhere('code', $item->lot_code))->quantity;
    }

    private function stock(Item $item): float
    {
        if ($item->unit_type_id === 'ZZ') {
            return 0;
        }

        if ($this->warehouse_id) {
            return (float) optional($item->warehouses->firstWhere('warehouse_id', $this->warehouse_id))->stock;
        }

        return (float) $item->warehouses->sum('stock');
    }

    /**
     * Texto de variaciones con la sintaxis de la importación:
     * "Talla: S, M; Color: Rojo#FF0000, Azul#0000FF".
     *
     * Debe describir exactamente las combinaciones que existen, porque al
     * reimportarlo cada grupo se lee como "todas las combinaciones". Si no
     * forman un producto cartesiano completo se escriben varios grupos
     * separados por "|": "Color: Negro; Talla: S, M | Talla: L".
     */
    private function variationsText(Item $item): ?string
    {
        // Orden de variables y valores según aparecen, para un texto estable
        $variable_order = [];
        $value_order = [];
        $signatures = [];

        foreach ($item->variations->sortBy('id') as $variation) {
            $combo = [];

            foreach ($variation->variationValues->sortBy('id') as $row) {
                if (!$row->variable || !$row->value) {
                    continue;
                }

                // Separadores dentro del nombre o del valor (talla "38,5") van escapados
                // con \ para que al reimportar no se lean como otro valor
                $name = ItemVariationImportParser::escape((string) $row->variable->name);
                $is_color = $row->variable->value_type === ProductVariable::VALUE_TYPE_COLOR && $row->value->color;
                $value = ItemVariationImportParser::escape((string) $row->value->value) . ($is_color ? strtoupper($row->value->color) : '');

                $variable_order[$name] = $variable_order[$name] ?? count($variable_order);
                $value_order[$name][$value] = $value_order[$name][$value] ?? count($value_order[$name] ?? []);
                $combo[$name] = $value;
            }

            if (count($combo) === 0) {
                continue;
            }

            uksort($combo, function ($a, $b) use ($variable_order) {
                return $variable_order[$a] <=> $variable_order[$b];
            });

            $signature = implode("\0", array_keys($combo));
            $signatures[$signature]['variables'] = array_keys($combo);
            $signatures[$signature]['combos'][implode("\0", $combo)] = array_values($combo);
        }

        if (count($signatures) === 0) {
            return null;
        }

        $blocks = [];
        foreach ($signatures as $group) {
            foreach ($this->variationBlocks($group['variables'], array_values($group['combos']), $value_order) as $block) {
                $blocks[] = $block;
            }
        }

        return implode(' | ', $blocks);
    }

    /**
     * Divide combinaciones de las mismas variables en bloques cartesianos.
     * Agrupa por los valores de la primera variable que comparten el mismo
     * "resto" y repite el proceso con las variables siguientes.
     *
     * @param array<int, string>             $variables
     * @param array<int, array<int, string>> $combos
     * @return array<int, string> bloques "Var: a, b; Var2: c"
     */
    private function variationBlocks(array $variables, array $combos, array $value_order): array
    {
        $first = $variables[0];
        $sortValues = function (array $values) use ($first, $value_order) {
            usort($values, function ($a, $b) use ($first, $value_order) {
                return $value_order[$first][$a] <=> $value_order[$first][$b];
            });

            return $values;
        };

        if (count($variables) === 1) {
            $values = $sortValues(array_values(array_unique(array_column($combos, 0))));

            return [$first . ': ' . implode(', ', $values)];
        }

        // resto (valores de las demás variables) => valores de la primera variable
        $by_rest = [];
        foreach ($combos as $combo) {
            $rest = array_slice($combo, 1);
            $by_rest[implode("\0", $rest)]['rest'] = $rest;
            $by_rest[implode("\0", $rest)]['first'][] = $combo[0];
        }

        // restos que comparten el mismo conjunto de valores de la primera variable
        $by_first = [];
        foreach ($by_rest as $entry) {
            $values = $sortValues(array_values(array_unique($entry['first'])));
            $key = implode("\0", $values);
            $by_first[$key]['values'] = $values;
            $by_first[$key]['rests'][] = $entry['rest'];
        }

        $blocks = [];
        foreach ($by_first as $entry) {
            $prefix = $first . ': ' . implode(', ', $entry['values']);

            foreach ($this->variationBlocks(array_slice($variables, 1), $entry['rests'], $value_order) as $rest_block) {
                $blocks[] = $prefix . '; ' . $rest_block;
            }
        }

        return $blocks;
    }

    private function uses(string ...$keys): bool
    {
        return count(array_intersect($keys, $this->keys)) > 0;
    }

    private function usesPriceLists(): bool
    {
        foreach ($this->keys as $key) {
            if (strpos($key, 'presentation_') === 0 || ImportColumnCatalog::priceLabelId($key)) {
                return true;
            }
        }

        return false;
    }
}
