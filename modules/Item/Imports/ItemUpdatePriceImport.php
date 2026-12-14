<?php

namespace Modules\Item\Imports;

use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemWarehousePrice;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\ToCollection;


class ItemUpdatePriceImport implements ToCollection
{
    use Importable;

    protected $data;

    /** @var ImportColumnMap */
    protected $map;

    /**
     * Almacén del establecimiento de destino. Si viene vacío se actualiza el
     * precio general del producto; si viene con valor se actualiza el precio
     * de ese establecimiento (item_warehouse_prices).
     *
     * @var int|null
     */
    protected $warehouse_id;

    public function __construct(?ImportColumnMap $map = null, $warehouse_id = null)
    {
        $this->map = $map ?: new ImportColumnMap(
            ImportColumnCatalog::defaultKeys(ImportColumnCatalog::FORMAT_ITEMS_UPDATE_PRICES)
        );

        $this->warehouse_id = $warehouse_id ?: null;
    }

    public function collection(Collection $rows)
    {
            $map = $this->map;
            $total = count($rows);
            $registered = 0;
            $not_found = 0;
            // Antes de leer por posición: el encabezado debe coincidir con las columnas elegidas
            $this->map->assertHeadings(ImportColumnCatalog::FORMAT_ITEMS_UPDATE_PRICES, $rows[0] ?? []);
            unset($rows[0]);

            foreach ($rows as $row)
            {

                $internal_id = $map->value($row, 'internal_id');
                $sale_unit_price = $map->value($row, 'sale_unit_price');
                $purchase_unit_price = $map->value($row, 'purchase_unit_price');
                $item = null;

                if($internal_id) $item = Item::whereFilterUpdatePrices($internal_id)->first();

                if(!$item) {
                    if ($internal_id) $not_found += 1;
                    continue;
                }

                if ($this->warehouse_id) {

                    // Precio del producto para el establecimiento elegido
                    if (is_numeric($sale_unit_price)) {

                        ItemWarehousePrice::updateOrCreate(
                            [
                                'item_id' => $item->id,
                                'warehouse_id' => $this->warehouse_id,
                            ],
                            [
                                'price' => $sale_unit_price,
                            ]
                        );

                        $registered += 1;
                    }

                    continue;
                }

                // Precio general del producto
                if (is_numeric($sale_unit_price)) {
                    $item->sale_unit_price = $sale_unit_price;
                }

                if($map->has('purchase_unit_price') && is_numeric($purchase_unit_price))
                {
                    $item->purchase_unit_price = $purchase_unit_price;
                }

                $item->update();
                $registered += 1;

            }

            $this->data = compact('total', 'registered', 'not_found');

    }

    public function getData()
    {
        return $this->data;
    }
}
