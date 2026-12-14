<?php

namespace Modules\Item\Imports;

use App\Imports\Concerns\SyncsItemUnitTypePrices;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Item;
use App\Models\Tenant\PriceLabel;
use Exception;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\ToCollection;
use Modules\Inventory\Models\ItemWarehouse;

class ItemListPriceImport implements ToCollection
{
    use Importable;
    use SyncsItemUnitTypePrices;

    protected $data;

    /** @var ImportColumnMap */
    protected $map;

    /** @var int|null Almacén del establecimiento de destino (filtra los productos a actualizar) */
    protected $warehouse_id;

    public function __construct(?ImportColumnMap $map = null, $warehouse_id = null)
    {
        $this->map = $map ?: new ImportColumnMap(
            ImportColumnCatalog::defaultKeys(ImportColumnCatalog::FORMAT_ITEM_PRICE_LISTS)
        );

        $this->warehouse_id = $warehouse_id ?: null;
    }

    public function collection(Collection $rows)
    {
        $map = $this->map;
        $total = count($rows);
        $registered = 0;
        $skipped = 0;
        // Antes de leer por posición: el encabezado debe coincidir con las columnas elegidas
        $this->map->assertHeadings(ImportColumnCatalog::FORMAT_ITEM_PRICE_LISTS, $rows[0] ?? []);
        unset($rows[0]); // quitar encabezado

        $records = $rows;
        $enable_list_product = (bool) optional(Configuration::first())->enable_list_product;

        $internal_id_index = $map->index('internal_id');

        if (!$enable_list_product) {
            $records = $rows->unique(function ($row) use ($internal_id_index) {
                return $row[$internal_id_index] ?? null;
            });
        }

        $labels = PriceLabel::active()->ordered()->get()->keyBy('id');
        $price_keys = $map->keysWithPrefix(ImportColumnCatalog::PRICE_LABEL_PREFIX);

        foreach ($records as $index => $row) {
            $internal_id = $map->value($row, 'internal_id');
            if (!$internal_id) continue;

            $item = Item::where('internal_id', $internal_id)->first();
            if (!$item) continue;

            // Con establecimiento de destino solo se actualizan los productos
            // que ese establecimiento maneja en su almacén.
            if ($this->warehouse_id && !$this->itemBelongsToWarehouse($item->id)) {
                $skipped++;
                continue;
            }

            // Los servicios no usan presentaciones ni listas de precios
            if ($item->unit_type_id === 'ZZ') {
                $skipped++;
                continue;
            }

            $prices = [];
            foreach ($price_keys as $price_key) {
                $label_id = ImportColumnCatalog::priceLabelId($price_key);
                $price = $map->value($row, $price_key);

                // Celda vacía: esa etiqueta no se toca
                if (!$label_id || !$labels->has($label_id) || is_null($price)) continue;

                if (!is_numeric($price)) {
                    throw new Exception('Fila ' . ($index + 1) . ": el precio de \"{$labels[$label_id]->label}\" debe ser numérico. Valor recibido: \"{$price}\"");
                }

                $prices[$label_id] = (float) $price;
            }

            if (count($prices) === 0) continue;

            [$itemUnitType, $created] = $this->resolveItemUnitType(
                $item,
                $enable_list_product,
                $map->value($row, 'unit_type_id'),
                $map->value($row, 'presentation_description'),
                $map->value($row, 'factor', 1)
            );

            $fill = ($created && (float) $itemUnitType->quantity_unit == 1 && (float) $item->sale_unit_price > 0)
                ? (float) $item->sale_unit_price
                : null;

            $this->writeLabelPrices($itemUnitType, $prices, $labels, $fill);

            $registered++;
        }

        $this->data = compact('total', 'registered', 'skipped');
    }

    private function itemBelongsToWarehouse($item_id): bool
    {
        return ItemWarehouse::where('item_id', $item_id)
            ->where('warehouse_id', $this->warehouse_id)
            ->exists();
    }

    public function getData()
    {
        return $this->data;
    }
}
