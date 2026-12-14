<?php

namespace App\Imports;

use App\Imports\Concerns\DownloadsItemImage;
use App\Imports\Concerns\ParsesImportBooleans;
use App\Imports\Concerns\ParsesImportDates;
use App\Imports\Concerns\ResolvesCategoryAndBrand;
use App\Imports\Concerns\ResolvesItemByInternalId;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use App\Traits\SunatItemCodeTrait;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Modules\Item\Models\Category;
use Modules\Item\Models\Brand;
use Modules\Inventory\Models\InventoryTransaction;
use Modules\Inventory\Models\Inventory;
use Exception;
use Throwable;
use Modules\Item\Models\ItemLotsGroup;


class ItemsImport implements ToCollection, WithMultipleSheets
{
    use Importable;
    use SunatItemCodeTrait;
    use ResolvesItemByInternalId;
    use ResolvesCategoryAndBrand;
    use DownloadsItemImage;
    use ParsesImportBooleans;
    use ParsesImportDates;

    protected $data;

    /** @var ImportColumnMap */
    protected $map;

    /** @var int|null Almacén del establecimiento de destino */
    protected $warehouse_id;

    public function __construct(?ImportColumnMap $map = null, $warehouse_id = null)
    {
        $this->map = $map ?: new ImportColumnMap(
            ImportColumnCatalog::defaultKeys(ImportColumnCatalog::FORMAT_ITEMS)
        );

        $this->warehouse_id = $warehouse_id ?: request('warehouse_id');
    }

    public function collection(Collection $rows)
    {
        $this->keepDownloadedImages();

        try {
            $this->importRows($rows);
        } catch (Throwable $e) {
            // Un error revierte todo el archivo: las imágenes ya descargadas quedarían huérfanas
            $this->discardDownloadedImages();

            throw $e;
        }
    }

    protected function importRows(Collection $rows): void
    {
            $map = $this->map;
            $total = count($rows);
            $warehouse_id = $this->warehouse_id;
            $warehouse_id_de = $warehouse_id;
            $registered = 0;
            $updated = 0;
            // Antes de leer por posición: el encabezado debe coincidir con las columnas elegidas
            $this->map->assertHeadings(ImportColumnCatalog::FORMAT_ITEMS, $rows[0] ?? []);
            unset($rows[0]);
            foreach ($rows as $index => $row) {
                $isNullAll = $row->every(function($el){
                    return is_null($el);
                });
                if ($isNullAll) continue;

                $rowNumber = (int) $index + 1;

                $description = $map->value($row, 'description');
                $item_type_id = '01';
                $internal_id = $this->normalizeInternalId($map->value($row, 'internal_id'));
                $model = $map->value($row, 'model');
                $item_code = self::cleanSunatItemCode($map->value($row, 'item_code'));

                if ($item_code !== null && !self::isValidSunatItemCode($item_code)) {
                    throw new Exception('Fila '.$rowNumber.': '.self::getSunatItemCodeMessage(), 500);
                }

                $unit_type_id = $map->value($row, 'unit_type_id');
                $currency_type_id = $map->value($row, 'currency_type_id');
                $sale_affectation_igv_type_id = $map->value($row, 'sale_affectation_igv_type_id');
                $sale_unit_price = $this->validateImportRow(
                    $rowNumber,
                    $description,
                    $unit_type_id,
                    $currency_type_id,
                    $map->value($row, 'sale_unit_price'),
                    $sale_affectation_igv_type_id
                );

                $affectation_igv_types_exonerated_unaffected = ['20','21','30','31','32','33','34','35','36','37'];

                // Los tipos exonerado/inafecto fuerzan el valor; en el resto de
                // casos solo se escribe si la columna forma parte del archivo.
                if(in_array($sale_affectation_igv_type_id, $affectation_igv_types_exonerated_unaffected)) {

                    $has_igv = true;
                    $apply_has_igv = true;

                }else{

                    $has_igv = (bool) $this->parseImportYesNo(
                        $map->value($row, 'has_igv'),
                        'Fila '.$rowNumber.': '.$map->reference(ImportColumnCatalog::FORMAT_ITEMS, 'has_igv')
                    );
                    $apply_has_igv = $map->has('has_igv');

                }

                $purchase_unit_price = $map->value($row, 'purchase_unit_price', 0) ?: 0;
                $purchase_affectation_igv_type_id = $map->value($row, 'purchase_affectation_igv_type_id');
                $stock = $map->value($row, 'stock');
                $stock_min = $map->value($row, 'stock_min');
                $category_name = $map->value($row, 'category_name');
                $brand_name = $map->value($row, 'brand_name');

                $name = $map->value($row, 'name');
                $second_name = $map->value($row, 'second_name');

                $lot_code = $map->value($row, 'lot_code');
                $date_of_due = $map->value($row, 'date_of_due');
                $barcode = $map->value($row, 'barcode');
                $image_url = $map->value($row, 'image_url');

                // Imagen desde URL (null si no aplica)
                try {
                    $image = $this->downloadItemImage($image_url, $description);
                } catch (Exception $e) {
                    throw new Exception('Fila '.$rowNumber.': '.$e->getMessage(), 500);
                }
                $has_image = !is_null($image);
                $file_name = $has_image ? $image['image'] : 'imagen-no-disponible.jpg';
                $file_name_medium = $has_image ? $image['image_medium'] : 'imagen-no-disponible.jpg';
                $file_name_small = $has_image ? $image['image_small'] : 'imagen-no-disponible.jpg';


                if($internal_id) {
                    $item = $this->findItemByInternalId($internal_id);
                } else {
                    $item = null;
                }

                if(!$item && !$internal_id) {
                    // Evita duplicar al volver a subir una exportación o el mismo archivo
                    try {
                        $this->assertNoItemWithDescription($description);
                    } catch (Exception $e) {
                        throw new Exception('Fila '.$rowNumber.': '.$e->getMessage(), 500);
                    }
                }

                if(!$item) {
                    $category_id = $category_name ? $this->categoryIdFor((string) $category_name) : null;
                    $brand_id = $brand_name ? $this->brandIdFor((string) $brand_name) : null;

                    $_date_of_due = $this->parseDate($date_of_due);

                    if($lot_code && !$_date_of_due) {
                        throw new Exception('Fila '.$rowNumber.': debe ingresar la fecha de vencimiento para el lote "'.$lot_code.'".', 500);
                    }

                    $attributes = [
                        'description' => $description,
                        'item_type_id' => $item_type_id,
                        'internal_id' => $internal_id,
                        'item_code' => $item_code,
                        'unit_type_id' => $unit_type_id,
                        'currency_type_id' => $currency_type_id,
                        'sale_unit_price' => $sale_unit_price,
                        'sale_affectation_igv_type_id' => $sale_affectation_igv_type_id,
                        'purchase_unit_price' => $purchase_unit_price,
                        // Obligatoria en la tabla: sin dato se usa la afectación de venta
                        'purchase_affectation_igv_type_id' => $purchase_affectation_igv_type_id ?: $sale_affectation_igv_type_id,
                        'stock' => $map->has('stock') ? $stock : 0,
                        // Obligatoria en la tabla (0 por defecto)
                        'stock_min' => $this->isBlank($stock_min) ? 0 : $stock_min,
                        'category_id' => $category_id,
                        'brand_id' => $brand_id,
                        'warehouse_id' => $warehouse_id,
                        'date_of_due' => $_date_of_due,
                    ];

                    // Solo se escriben las columnas que el usuario incluyó en su Excel
                    if ($apply_has_igv) $attributes['has_igv'] = $has_igv;
                    if ($map->has('model')) $attributes['model'] = $model;
                    if ($map->has('name')) $attributes['name'] = $name;
                    if ($map->has('second_name')) $attributes['second_name'] = $second_name;
                    if ($map->has('barcode')) $attributes['barcode'] = $barcode;

                    if ($has_image) {
                        $attributes['image'] = $file_name;
                        $attributes['image_medium'] = $file_name_medium;
                        $attributes['image_small'] = $file_name_small;
                    } else {
                        $attributes['image'] = 'imagen-no-disponible.jpg';
                        $attributes['image_medium'] = 'imagen-no-disponible.jpg';
                        $attributes['image_small'] = 'imagen-no-disponible.jpg';
                    }

                    if($lot_code && $_date_of_due){

                        $attributes['lots_enabled'] = true;
                        $attributes['lot_code'] = $lot_code;

                        $new_item = Item::create($attributes);
                        if (!$internal_id) $this->assignGeneratedInternalId($new_item);

                        $new_item->lots_group()->create([
                            'code'  => $lot_code,
                            'quantity'  => $stock,
                            'date_of_due'  => $_date_of_due,
                        ]);

                    }else{

                        $new_item = Item::create($attributes);
                        if (!$internal_id) $this->assignGeneratedInternalId($new_item);

                    }


                    $registered += 1;

                }else{

                    // Actualización: solo se tocan los campos cuya columna fue incluida
                    $attributes = [
                        'description' => $description,
                        'item_type_id' => $item_type_id,
                        'internal_id' => $internal_id,
                        'unit_type_id' => $unit_type_id,
                        'currency_type_id' => $currency_type_id,
                        'sale_unit_price' => $sale_unit_price,
                        'sale_affectation_igv_type_id' => $sale_affectation_igv_type_id,
                    ];

                    if ($apply_has_igv) $attributes['has_igv'] = $has_igv;
                    if ($map->has('item_code')) $attributes['item_code'] = $item_code;
                    if ($map->has('model')) $attributes['model'] = $model;
                    if ($map->has('purchase_unit_price')) $attributes['purchase_unit_price'] = $purchase_unit_price;
                    if ($map->has('purchase_affectation_igv_type_id') && $purchase_affectation_igv_type_id) $attributes['purchase_affectation_igv_type_id'] = $purchase_affectation_igv_type_id;
                    if ($map->has('stock_min') && !$this->isBlank($stock_min)) $attributes['stock_min'] = $stock_min;
                    if ($map->has('name')) $attributes['name'] = $name;
                    if ($map->has('second_name')) $attributes['second_name'] = $second_name;
                    if ($map->has('barcode')) $attributes['barcode'] = $barcode;

                    if ($map->has('category_name') && $category_name) {
                        $attributes['category_id'] = $this->categoryIdFor((string) $category_name);
                    }

                    if ($map->has('brand_name') && $brand_name) {
                        $attributes['brand_id'] = $this->brandIdFor((string) $brand_name);
                    }

                    if ($has_image) {
                        $attributes['image'] = $file_name;
                        $attributes['image_medium'] = $file_name_medium;
                        $attributes['image_small'] = $file_name_small;
                    }

                    $item->update($attributes);

                    // El movimiento de inventario solo ocurre si el Excel trae stock
                    if ($map->has('stock')) {

                        if ($this->isBlank($stock)) {
                            throw new Exception('Fila '.$rowNumber.': debe ingresar el stock en '.$map->reference(ImportColumnCatalog::FORMAT_ITEMS, 'stock').'.', 500);
                        }

                        $inventory_transaction = InventoryTransaction::findOrFail('102');

                        $inventory = new Inventory();
                        $inventory->type = null;
                        $inventory->description = $inventory_transaction->name;
                        $inventory->item_id = $item->id;
                        $inventory->warehouse_id = $warehouse_id;
                        $inventory->quantity = $stock;
                        $inventory->inventory_transaction_id = $inventory_transaction->id;
                        $inventory->lot_code = $lot_code;
                        $inventory->save();

                        if($lot_code){

                            $_date_of_due = $this->parseDate($date_of_due);

                            if(!$_date_of_due) {
                                throw new Exception('Fila '.$rowNumber.': debe ingresar la fecha de vencimiento para el lote "'.$lot_code.'".', 500);
                            }

                            $current_lot = ItemLotsGroup::where([
                                'code' => $lot_code,
                                'item_id'=>$item->id
                            ])->first();

                            if($current_lot) {
                                $current_lot->quantity = $current_lot->quantity + (int)$stock;
                                $current_lot->old_quantity = $current_lot->quantity;
                                $current_lot->save();
                            }
                            else {
                                ItemLotsGroup::create([
                                    'code' => $lot_code,
                                    'quantity' => $stock,
                                    'old_quantity' => $stock,
                                    'date_of_due' =>  $_date_of_due,
                                    'item_id' => $item->id
                                ]);
                            }

                        }
                    }

                    $updated += 1;
                    $registered += 1;

                }
            }
            $this->data = compact('total', 'registered', 'updated', 'warehouse_id', 'warehouse_id_de');

    }

    /**
     * Solo la primera hoja trae productos: la hoja "Series" se lee aparte.
     */
    public function sheets(): array
    {
        return [0 => $this];
    }

    public function getData()
    {
        return $this->data;
    }

    /**
     * Acepta tanto celdas con formato fecha de Excel como texto (dd/mm/yyyy).
     */
    private function parseDate($value): ?string
    {
        if ($this->isBlank($value)) {
            return null;
        }

        return $this->parseImportDate($value);
    }

    private function validateImportRow(
        int $rowNumber,
        $description,
        $unit_type_id,
        $currency_type_id,
        $sale_unit_price,
        $sale_affectation_igv_type_id
    ): float {
        $format = ImportColumnCatalog::FORMAT_ITEMS;

        if ($this->isBlank($description)) {
            throw new Exception("Fila {$rowNumber}: la descripción del producto es obligatoria ({$this->map->reference($format, 'description')}).");
        }

        if ($this->isBlank($unit_type_id)) {
            throw new Exception("Fila {$rowNumber}: la unidad de medida es obligatoria ({$this->map->reference($format, 'unit_type_id')}). Ejemplo: NIU, KG, UND.");
        }

        if ($this->isBlank($currency_type_id)) {
            throw new Exception("Fila {$rowNumber}: la moneda es obligatoria ({$this->map->reference($format, 'currency_type_id')}). Use PEN o USD.");
        }

        if ($this->isBlank($sale_unit_price)) {
            throw new Exception("Fila {$rowNumber}: el precio de venta unitario es obligatorio ({$this->map->reference($format, 'sale_unit_price')}). Revise que la celda no esté vacía.");
        }

        if (!is_numeric($sale_unit_price)) {
            throw new Exception("Fila {$rowNumber}: el precio de venta unitario debe ser un número válido ({$this->map->reference($format, 'sale_unit_price')}). Valor recibido: \"{$sale_unit_price}\".");
        }

        $sale_unit_price = (float) $sale_unit_price;

        if ($sale_unit_price < 0) {
            throw new Exception("Fila {$rowNumber}: el precio de venta unitario no puede ser negativo ({$this->map->reference($format, 'sale_unit_price')}).");
        }

        if ($this->isBlank($sale_affectation_igv_type_id)) {
            throw new Exception("Fila {$rowNumber}: el tipo de afectación IGV es obligatorio ({$this->map->reference($format, 'sale_affectation_igv_type_id')}). Ejemplo: 10.");
        }

        return $sale_unit_price;
    }

    private function isBlank($value): bool
    {
        if (is_null($value)) {
            return true;
        }

        if (is_string($value)) {
            return trim($value) === '';
        }

        return false;
    }
}
