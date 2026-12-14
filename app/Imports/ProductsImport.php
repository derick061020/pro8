<?php

namespace App\Imports;

use App\Imports\Concerns\DownloadsItemImage;
use App\Imports\Concerns\ImportsItemSeries;
use App\Imports\Concerns\ParsesImportBooleans;
use App\Imports\Concerns\ParsesImportDates;
use App\Imports\Concerns\ResolvesCategoryAndBrand;
use App\Imports\Concerns\ResolvesItemByInternalId;
use App\Imports\Concerns\SyncsItemUnitTypePrices;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemWarehousePrice;
use App\Models\Tenant\PriceLabel;
use App\Traits\SunatItemCodeTrait;
use Exception;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\InventoryTransaction;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Item\Imports\Concerns\BuildsItemVariations;
use Modules\Item\Models\Brand;
use Modules\Item\Models\Category;
use Modules\Item\Models\ItemLotsGroup;
use Modules\Item\Services\ItemVariationImportParser;
use Modules\Item\Services\ItemVariationService;
use Throwable;

/**
 * Importación unificada de productos por ámbitos.
 *
 * El código interno decide si cada fila crea o actualiza el producto. Sobre
 * ese producto se aplican, en orden, solo los ámbitos que el usuario eligió:
 * productos (datos, precios y stock) → listas de precios → variaciones.
 *
 * Reglas generales:
 * - Sin el ámbito Producto no se crean productos: el código inexistente se reporta.
 * - Una fila sin código interno siempre crea un producto nuevo con el código
 *   autogenerado (id con ceros a la izquierda, como el formulario de productos).
 * - En una actualización, una celda vacía no modifica el dato guardado.
 * - El stock de un producto existente se ajusta al valor del Excel registrando
 *   la diferencia como movimiento de inventario (entrada 102 / salida 28).
 * - Las variaciones se crean o actualizan, nunca se eliminan.
 * - Cada fila se procesa en su propia transacción: un error no deja la fila a
 *   medias ni detiene el resto del archivo.
 * - La hoja opcional "Series" registra series por código interno (ver ImportsItemSeries).
 */
class ProductsImport implements ToCollection, WithMultipleSheets
{
    use Importable;
    use SunatItemCodeTrait;
    use ResolvesItemByInternalId;
    use ResolvesCategoryAndBrand;
    use DownloadsItemImage;
    use ParsesImportDates;
    use ParsesImportBooleans;
    use BuildsItemVariations;
    use SyncsItemUnitTypePrices;
    use ImportsItemSeries;

    /** Entrada por importación masiva (xlsx) */
    public const TRANSACTION_INPUT = '102';

    /** Ajuste por diferencia de inventario (salida) */
    public const TRANSACTION_OUTPUT = '28';

    private const FORMAT = ImportColumnCatalog::FORMAT_PRODUCTS;

    private const EXONERATED_UNAFFECTED = ['20', '21', '30', '31', '32', '33', '34', '35', '36', '37'];

    protected $data;

    /** @var ImportColumnMap */
    protected $map;

    /** @var int|null almacén del establecimiento de destino */
    protected $warehouse_id;

    /** @var array<string, int> */
    protected $stats = [];

    /** @var Collection|null */
    protected $labels;

    /** @var bool */
    protected $enable_list_product = false;

    /** @var array<string, InventoryTransaction> */
    protected $transactions = [];

    /** @var bool El alta en curso registra su stock con series, no como stock inicial */
    protected $creating_with_series = false;

    public function __construct(ImportColumnMap $map, $warehouse_id = null, array $seriesRows = [])
    {
        $this->map = $map;
        $this->warehouse_id = $warehouse_id ?: null;
        $this->seriesRows = $seriesRows;
    }

    public function collection(Collection $rows)
    {
        $total = max(count($rows) - 1, 0);
        // Antes de leer por posición: el encabezado debe coincidir con las columnas elegidas
        $this->map->assertHeadings(self::FORMAT, $rows[0] ?? []);
        unset($rows[0]);

        // Errores de la hoja Series rechazan el archivo antes de tocar nada
        $this->seriesByInternalId = $this->parseSeriesSheet();

        if (count($this->seriesByInternalId) > 0 && !$this->warehouse_id) {
            throw new Exception('Para registrar series debe elegir un establecimiento');
        }

        $this->labels = PriceLabel::active()->ordered()->get()->keyBy('id');
        $this->enable_list_product = (bool) optional(Configuration::first())->enable_list_product;

        $this->stats = [
            'created' => 0,
            'updated' => 0,
            'not_found' => 0,
            'stock_adjusted' => 0,
            'price_lists' => 0,
            'price_lists_services' => 0,
            'variations_created' => 0,
            'variations_updated' => 0,
            'series' => 0,
        ];

        $errors = [];
        $processed = 0;

        foreach ($rows as $index => $row) {
            $isNullAll = $row->every(function ($el) {
                return is_null($el) || trim((string) $el) === '';
            });

            if ($isNullAll) {
                continue;
            }

            $excelRow = (int) $index + 1;

            // Los contadores suben dentro de la fila: si la fila se revierte,
            // vuelven a como estaban para no reportar cambios que no quedaron
            $stats_before = $this->stats;
            $this->keepDownloadedImages();

            try {
                $done = DB::connection('tenant')->transaction(function () use ($row) {
                    return $this->processRow($row);
                });

                if ($done) {
                    $processed++;
                }
            } catch (Throwable $e) {
                $this->stats = $stats_before;
                // La fila no se guardó: sus imágenes descargadas quedarían huérfanas
                $this->discardDownloadedImages();
                $errors[] = "Fila {$excelRow}: " . $this->friendlyMessage($e);
            }
        }

        // Series de productos que no vienen en la hoja de productos pero ya existen
        foreach (array_keys($this->seriesByInternalId) as $internal_id) {
            $stats_before = $this->stats;

            try {
                DB::connection('tenant')->transaction(function () use ($internal_id) {
                    $item = $this->findItemByInternalId($internal_id);

                    if (!$item) {
                        throw new Exception("el producto con código interno {$internal_id} no existe en la hoja de productos ni en el sistema.");
                    }

                    $this->applySeries($item, $internal_id, $this->takeSeriesFor($internal_id));
                });

                $processed++;
            } catch (Throwable $e) {
                $this->stats = $stats_before;
                $errors[] = 'Hoja Series: ' . $this->friendlyMessage($e);
            }
        }

        if (count($errors) > 0 && $processed === 0 && $this->stats['not_found'] === 0) {
            throw new Exception(implode(' | ', array_slice($errors, 0, 5)));
        }

        $this->data = array_merge($this->stats, [
            'total' => $total,
            'processed' => $processed,
            'registered' => $processed,
            'errors' => $errors,
            'message' => $this->summary($total, $processed, $errors),
        ]);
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
     * @return bool true si la fila produjo algún cambio
     *
     * @throws Exception
     */
    protected function processRow($row): bool
    {
        $map = $this->map;

        $internal_id = $this->normalizeInternalId($map->value($row, 'internal_id'));

        // Sin código interno la fila siempre es un producto nuevo (el código se autogenera)
        if (is_null($internal_id) && !$map->hasScope(ImportColumnCatalog::SCOPE_PRODUCT)) {
            throw new Exception('Sin código interno no se puede identificar el producto; para crearlo elija el ámbito Productos');
        }

        if (is_null($internal_id)) {
            // Evita duplicar al volver a subir una exportación o el mismo archivo
            $this->assertNoItemWithDescription($map->value($row, 'description'));
        }

        $item = is_null($internal_id) ? null : $this->findItemByInternalId($internal_id);
        $touched = false;
        $lots = is_null($internal_id) ? [] : $this->takeSeriesFor($internal_id);

        if ($map->hasScope(ImportColumnCatalog::SCOPE_PRODUCT)) {
            if (!$item) {
                if ($lots) {
                    $this->assertSeriesCanBeAdded(null, $internal_id, $lots, $map->value($row, 'lot_code'));
                    $this->assertSeriesMatchStock($internal_id, $map->value($row, 'stock'), 0.0, count($lots));
                }

                // El stock inicial y los precios quedan en el alta (con series, el stock lo ponen ellas)
                $this->creating_with_series = (bool) $lots;
                try {
                    $item = $this->createItem($internal_id, $row);
                } finally {
                    $this->creating_with_series = false;
                }
                $this->applyWarehousePrice($item, $row);
                $this->stats['created']++;
                $touched = true;

                if ($lots) {
                    $this->applySeries($item, $internal_id, $lots);
                    $lots = [];
                }
            } else {
                $changed = $this->updateItem($item, $row);
                $changed = $this->applyGeneralPrices($item, $row) || $changed;
                $changed = $this->applyWarehousePrice($item, $row) || $changed;

                if ($changed) {
                    $this->stats['updated']++;
                    $touched = true;
                }

                if ($lots) {
                    // Con series el stock lo ponen ellas: la columna stock solo se valida
                    $this->assertSeriesCanBeAdded($item, $internal_id, $lots, $map->value($row, 'lot_code'));
                    $this->assertSeriesMatchStock(
                        $internal_id,
                        $map->has('stock') ? $map->value($row, 'stock') : null,
                        $this->warehouseStock($item),
                        count($lots)
                    );
                    $this->applySeries($item, $internal_id, $lots);
                    $lots = [];
                    $touched = true;
                } elseif ($map->has('stock')) {
                    // Puede venir negativo si así está hoy (ventas sin stock): adjustStock
                    // lo acepta solo cuando no hay nada que ajustar
                    $stock = $this->numericOrNull($map->value($row, 'stock'), 'stock', true);

                    if (!is_null($stock) && $this->adjustStock(
                        $item,
                        $stock,
                        $map->value($row, 'lot_code'),
                        $map->value($row, 'date_of_due')
                    )) {
                        $this->stats['stock_adjusted']++;
                        $touched = true;
                    }
                }
            }
        } elseif (!$item) {
            // Sin el ámbito Productos no se crean productos
            $this->stats['not_found']++;
            return false;
        }

        if ($lots) {
            // Sin el ámbito Productos las series igual se registran en el producto existente
            $this->applySeries($item, $internal_id, $lots);
            $touched = true;
        }

        if ($map->hasScope(ImportColumnCatalog::SCOPE_PRICE_LISTS) && $this->applyPriceLists($item, $row)) {
            $touched = true;
            $this->stats['price_lists']++;
        }

        if ($map->hasScope(ImportColumnCatalog::SCOPE_VARIATIONS) && $this->applyVariations($item, $row)) {
            $touched = true;
        }

        return $touched;
    }

    /**
     * Alta del producto. El stock inicial lo registra el listener de
     * Item::created (InventoryChangeServiceProvider) en el almacén indicado.
     *
     * @throws Exception
     */
    protected function createItem(?string $internal_id, $row): Item
    {
        $map = $this->map;

        $description = $map->value($row, 'description');
        $unit_type_id = $map->value($row, 'unit_type_id');
        $currency_type_id = $map->value($row, 'currency_type_id');
        $sale_affectation_igv_type_id = $map->value($row, 'sale_affectation_igv_type_id');

        // Validación por fila: solo se exige al crear, no al actualizar
        foreach ([
            'description' => $description,
            'unit_type_id' => $unit_type_id,
            'currency_type_id' => $currency_type_id,
            'sale_unit_price' => $map->value($row, 'sale_unit_price'),
            'sale_affectation_igv_type_id' => $sale_affectation_igv_type_id,
        ] as $key => $value) {
            if (is_null($value)) {
                throw new Exception(
                    (is_null($internal_id)
                        ? 'Para crear el producto (sin código interno) falta '
                        : "El código interno \"{$internal_id}\" no existe y para crearlo falta ")
                    . $this->reference($key)
                );
            }
        }

        $sale_unit_price = $this->numericOrNull($map->value($row, 'sale_unit_price'), 'precio de venta unitario');

        $attributes = [
            'description' => $description,
            'item_type_id' => '01',
            'internal_id' => $internal_id,
            'unit_type_id' => $unit_type_id,
            'currency_type_id' => $currency_type_id,
            'sale_unit_price' => $sale_unit_price,
            'sale_affectation_igv_type_id' => $sale_affectation_igv_type_id,
            'purchase_unit_price' => $this->numericOrNull($map->value($row, 'purchase_unit_price'), 'precio de compra unitario') ?: 0,
            'warehouse_id' => $this->warehouse_id,
            'image' => 'imagen-no-disponible.jpg',
            'image_medium' => 'imagen-no-disponible.jpg',
            'image_small' => 'imagen-no-disponible.jpg',
        ];

        $attributes = array_merge($attributes, $this->productAttributes($row, true));

        if (!array_key_exists('has_igv', $attributes)) {
            $attributes['has_igv'] = in_array((string) $sale_affectation_igv_type_id, self::EXONERATED_UNAFFECTED, true);
        }

        // La columna es obligatoria en la tabla: sin dato se usa la afectación de venta,
        // igual que el formulario de productos
        if (!array_key_exists('purchase_affectation_igv_type_id', $attributes)) {
            $attributes['purchase_affectation_igv_type_id'] = $sale_affectation_igv_type_id;
        }

        $stock = 0;
        $lot_code = null;
        $date_of_due = null;

        if (!$this->creating_with_series && ($map->has('stock') || $map->has('lot_code'))) {
            $stock = $this->numericOrNull($map->value($row, 'stock'), 'stock') ?: 0;
            $lot_code = $map->value($row, 'lot_code');
            $date_of_due = $this->parseDate($map->value($row, 'date_of_due'));

            if ($lot_code && !$date_of_due) {
                throw new Exception("Debe ingresar la fecha de vencimiento para el lote \"{$lot_code}\"");
            }

            $attributes['date_of_due'] = $date_of_due;

            if ($lot_code) {
                $attributes['lots_enabled'] = true;
                $attributes['lot_code'] = $lot_code;
            }
        }

        // Siempre numérico: el listener de Item::created registra este valor como stock inicial
        $attributes['stock'] = $stock;

        $item = Item::create($attributes);

        if (is_null($internal_id)) {
            $this->assignGeneratedInternalId($item);
        }

        if ($lot_code) {
            $item->lots_group()->create([
                'code' => $lot_code,
                'quantity' => $stock,
                'old_quantity' => $stock,
                'date_of_due' => $date_of_due,
            ]);
        }

        // Item::create solo deja en memoria lo asignado; los valores por defecto
        // de la tabla (purchase_has_igv, has_isc, apply_store...) no se cargan.
        // Las variaciones copian esos campos del padre, así que sin recargar
        // intentarían guardarlos en null y la fila fallaría.
        // Sin las relaciones de Item::$with (7 consultas): lo que se use se carga al pedirlo.
        return $this->itemQuery()->findOrFail($item->id);
    }

    /**
     * Actualiza la ficha con las columnas del ámbito Producto que traen valor.
     *
     * @throws Exception
     */
    protected function updateItem(Item $item, $row): bool
    {
        $item->fill($this->productAttributes($row, false));

        // Campos numéricos sin cast (p.ej. stock_min) se comparan como texto:
        // "5" contra "5.00" contaría como cambio. Se descartan si valen lo mismo.
        $attributes = $item->getAttributes();
        foreach (array_keys($item->getDirty()) as $key) {
            $raw = $item->getRawOriginal($key);

            if (is_numeric($attributes[$key]) && is_numeric($raw) && (float) $attributes[$key] == (float) $raw) {
                $attributes[$key] = $raw;
            }
        }
        $item->setRawAttributes($attributes);

        if (!$item->isDirty()) {
            return false;
        }

        $item->save();

        return true;
    }

    /**
     * Atributos del ámbito Producto presentes en la fila (celdas vacías se omiten).
     *
     * @throws Exception
     */
    protected function productAttributes($row, bool $creating): array
    {
        $map = $this->map;
        $attributes = [];

        foreach (['description', 'unit_type_id', 'currency_type_id', 'model', 'name', 'second_name', 'barcode'] as $key) {
            $value = $map->value($row, $key);
            if (!is_null($value)) {
                $attributes[$key] = $value;
            }
        }

        $item_code = self::cleanSunatItemCode($map->value($row, 'item_code'));
        if (!is_null($item_code)) {
            if (!self::isValidSunatItemCode($item_code)) {
                throw new Exception(self::getSunatItemCodeMessage());
            }
            $attributes['item_code'] = $item_code;
        }

        $sale_affectation = $map->value($row, 'sale_affectation_igv_type_id');
        if (!is_null($sale_affectation)) {
            $attributes['sale_affectation_igv_type_id'] = $sale_affectation;
        }

        $has_igv = $this->parseImportYesNo($map->value($row, 'has_igv'), $this->reference('has_igv'));
        if (!is_null($sale_affectation) && in_array((string) $sale_affectation, self::EXONERATED_UNAFFECTED, true)) {
            $attributes['has_igv'] = true;
        } elseif (!is_null($has_igv)) {
            $attributes['has_igv'] = $has_igv;
        }

        $purchase_affectation = $map->value($row, 'purchase_affectation_igv_type_id');
        if (!is_null($purchase_affectation)) {
            $attributes['purchase_affectation_igv_type_id'] = $purchase_affectation;
        }

        $stock_min = $this->numericOrNull($map->value($row, 'stock_min'), 'stock mínimo');
        if (!is_null($stock_min)) {
            $attributes['stock_min'] = $stock_min;
        }

        $category_name = $map->value($row, 'category_name');
        if (!is_null($category_name)) {
            $attributes['category_id'] = $this->categoryIdFor((string) $category_name);
        }

        $brand_name = $map->value($row, 'brand_name');
        if (!is_null($brand_name)) {
            $attributes['brand_id'] = $this->brandIdFor((string) $brand_name);
        }

        $image_url = $map->value($row, 'image_url');
        if (!is_null($image_url)) {
            $description = $attributes['description'] ?? $map->value($row, 'description', $map->value($row, 'internal_id'));
            $image = $this->downloadItemImage($image_url, $description);

            if ($image) {
                $attributes = array_merge($attributes, $image);
            }
        }

        return $attributes;
    }

    /**
     * Precio de venta y de compra general del producto.
     *
     * @throws Exception
     */
    protected function applyGeneralPrices(Item $item, $row): bool
    {
        $sale = $this->numericOrNull($this->map->value($row, 'sale_unit_price'), 'precio de venta unitario');
        $purchase = $this->numericOrNull($this->map->value($row, 'purchase_unit_price'), 'precio de compra unitario');

        if (!is_null($sale)) {
            $item->sale_unit_price = $sale;
        }

        if (!is_null($purchase)) {
            $item->purchase_unit_price = $purchase;
        }

        if (!$item->isDirty()) {
            return false;
        }

        $item->save();

        return true;
    }

    /**
     * Precio de venta propio del establecimiento de destino.
     *
     * @throws Exception
     */
    protected function applyWarehousePrice(Item $item, $row): bool
    {
        $price = $this->numericOrNull($this->map->value($row, 'warehouse_price'), 'precio en el establecimiento');

        if (is_null($price)) {
            return false;
        }

        if (!$this->warehouse_id) {
            throw new Exception('Para el precio en el establecimiento debe elegir un establecimiento');
        }

        $record = ItemWarehousePrice::firstOrNew([
            'item_id' => $item->id,
            'warehouse_id' => $this->warehouse_id,
        ]);

        if ($record->exists && (float) $record->price === $price) {
            return false;
        }

        $record->price = $price;
        $record->save();

        return true;
    }

    /**
     * Deja el stock del almacén (o del lote) en el valor indicado, registrando
     * la diferencia como movimiento de inventario.
     *
     * @return bool true si se registró un movimiento
     *
     * @throws Exception
     */
    protected function adjustStock(Item $item, float $target, $lot_code = null, $date_of_due = null): bool
    {
        if ($item->unit_type_id === 'ZZ' || $item->is_set) {
            // Servicios y combos no manejan stock propio
            return false;
        }

        if (!$this->warehouse_id) {
            throw new Exception('Para ajustar el stock debe elegir un establecimiento');
        }

        if (!$lot_code && $item->lots_enabled) {
            $current = (float) (ItemWarehouse::where('item_id', $item->id)
                ->where('warehouse_id', $this->warehouse_id)
                ->value('stock') ?? 0);

            // Sin cambio no hay nada que descuadrar (p. ej. un Excel exportado y reimportado)
            if (round($target - $current, 4) == 0) {
                return false;
            }

            // Ajustar el total sin lote descuadraría el stock de los lotes
            throw new Exception("\"{$item->internal_id}\" maneja lotes: indique el código de lote para ajustar su stock");
        }

        $lot = null;

        if ($lot_code) {
            $lot = ItemLotsGroup::where('code', $lot_code)->where('item_id', $item->id)->first();
            $current = $lot ? (float) $lot->quantity : 0.0;
        } else {
            $current = (float) (ItemWarehouse::where('item_id', $item->id)
                ->where('warehouse_id', $this->warehouse_id)
                ->value('stock') ?? 0);
        }

        $difference = round($target - $current, 4);

        // Los lotes no se separan por almacén: con stock en otro almacén no se
        // sabe cuánto del lote está en este y el ajuste los descuadraría
        if ($lot && $difference != 0 && ItemWarehouse::where('item_id', $item->id)
            ->where('warehouse_id', '!=', $this->warehouse_id)
            ->where('stock', '!=', 0)
            ->exists()
        ) {
            throw new Exception(
                "\"{$item->internal_id}\" tiene stock en otros almacenes y el lote \"{$lot_code}\" no está separado por almacén: ajuste ese lote desde Inventario"
            );
        }

        // Un stock negativo igual al actual (p. ej. un Excel exportado y reimportado)
        // no cambia nada; como valor nuevo no se acepta
        if ($target < 0 && $difference != 0) {
            throw new Exception('El stock no puede ser negativo');
        }

        if ($lot_code) {
            if (!$lot) {
                $due = $this->parseDate($date_of_due);

                if (!$due) {
                    throw new Exception("Debe ingresar la fecha de vencimiento para el lote \"{$lot_code}\"");
                }

                ItemLotsGroup::create([
                    'code' => $lot_code,
                    'quantity' => $target,
                    'old_quantity' => $target,
                    'date_of_due' => $due,
                    'item_id' => $item->id,
                ]);

                if (!$item->lots_enabled) {
                    $item->lots_enabled = true;
                    $item->save();
                }
            } elseif ($difference != 0) {
                $lot->quantity = $target;
                $lot->old_quantity = $target;
                $lot->save();
            }
        }

        if ($difference == 0) {
            return false;
        }

        $transaction = $this->transaction($difference > 0 ? self::TRANSACTION_INPUT : self::TRANSACTION_OUTPUT);

        $inventory = new Inventory();
        $inventory->type = null;
        $inventory->description = $transaction->name;
        $inventory->item_id = $item->id;
        $inventory->warehouse_id = $this->warehouse_id;
        $inventory->quantity = abs($difference);
        $inventory->inventory_transaction_id = $transaction->id;
        $inventory->lot_code = $lot_code;
        $inventory->save();

        return true;
    }

    /**
     * Precios por etiqueta (price_labels) sobre la presentación del producto.
     *
     * @throws Exception
     */
    protected function applyPriceLists(Item $item, $row): bool
    {
        $map = $this->map;
        $price_keys = $map->keysWithPrefix(ImportColumnCatalog::PRICE_LABEL_PREFIX);

        $prices = [];
        foreach ($price_keys as $price_key) {
            $label_id = ImportColumnCatalog::priceLabelId($price_key);

            if (!$label_id || !$this->labels->has($label_id)) {
                continue;
            }

            $value = $map->value($row, $price_key);

            // Celda vacía: esa etiqueta no se toca
            if (is_null($value)) {
                continue;
            }

            $label = $this->labels[$label_id]->label;
            $prices[$label_id] = $this->numericOrNull($value, "precio de \"{$label}\"");
        }

        if (count($prices) === 0) {
            return false;
        }

        // Los servicios no usan presentaciones ni listas de precios
        if ($item->unit_type_id === 'ZZ') {
            $this->stats['price_lists_services']++;
            return false;
        }

        [$itemUnitType, $created] = $this->resolveItemUnitType(
            $item,
            $this->enable_list_product,
            $map->value($row, 'presentation_unit_type_id'),
            $map->value($row, 'presentation_description'),
            $this->numericOrNull($map->value($row, 'presentation_factor'), 'factor de la presentación')
        );

        // Presentación nueva de una unidad: las etiquetas activas que no vienen
        // en el Excel toman el precio de venta (criterio de items:fill-price-labels).
        // Con otro factor no se inventa precio.
        $fill = null;
        if ($created && (float) $itemUnitType->quantity_unit == 1 && (float) $item->sale_unit_price > 0) {
            $fill = (float) $item->sale_unit_price;
        }

        $this->writeLabelPrices($itemUnitType, $prices, $this->labels, $fill);

        return true;
    }

    /**
     * Crea las combinaciones que faltan y actualiza precio/stock de las que ya
     * existen. Nunca elimina variaciones que no vengan en el Excel.
     *
     * @throws Exception
     */
    protected function applyVariations(Item $parent, $row): bool
    {
        $map = $this->map;

        $variations_raw = trim((string) $map->value($row, 'variations', ''));

        if ($variations_raw === '') {
            return false;
        }

        if (!is_null($parent->parent_item_id)) {
            throw new Exception("\"{$parent->internal_id}\" es una variación; no puede tener variaciones propias");
        }

        if ($parent->is_set) {
            throw new Exception("\"{$parent->internal_id}\" es un combo y no puede tener variaciones");
        }

        $sale_unit_price = $this->numericOrNull($map->value($row, 'variation_sale_unit_price'), 'precio de venta de las variaciones');
        $stock = $this->numericOrNull($map->value($row, 'variation_stock'), 'stock de las variaciones');

        $parser = new ItemVariationImportParser();
        $combos = $this->combosFromText($variations_raw, $parser);
        $existing = $this->existingVariationsByCombo($parent);

        $new_combos = [];
        $existing_variations = [];

        foreach ($combos as $combo) {
            $key = $this->comboKey($combo);

            if ($existing->has($key)) {
                $existing_variations[] = $existing->get($key);
            } else {
                $new_combos[] = $combo;
            }
        }

        $touched = false;

        if (count($new_combos) > 0) {
            $reference_price = !is_null($sale_unit_price) ? $sale_unit_price : $parent->sale_unit_price;

            if (!(floatval($reference_price) > 0)) {
                throw new Exception("\"{$parent->internal_id}\" debe tener precio de venta mayor a 0 para crear variaciones");
            }

            // El servicio copia el almacén del padre: se cambia solo en memoria
            if ($this->warehouse_id) {
                $parent->warehouse_id = $this->warehouse_id;
            }

            $rows = $this->buildRowsForCombos($parent, $new_combos, [
                'sale_unit_price' => $sale_unit_price,
                'stock' => $stock,
            ]);

            $created = (new ItemVariationService())->bulkCreate($parent, $rows);
            $this->stats['variations_created'] += count($created);
            $touched = true;
        }

        foreach ($existing_variations as $variation) {
            $changed = false;

            if (!is_null($sale_unit_price) && (float) $variation->sale_unit_price !== $sale_unit_price) {
                $variation->sale_unit_price = $sale_unit_price;
                $variation->save();
                $changed = true;
            }

            if (!is_null($stock) && $this->adjustStock($variation, $stock)) {
                $changed = true;
            }

            if ($changed) {
                $this->stats['variations_updated']++;
                $touched = true;
            }
        }

        return $touched;
    }

    /**
     * @throws Exception
     */
    protected function applySeries(Item $item, string $internal_id, array $lots): void
    {
        $this->assertSeriesCanBeAdded($item, $internal_id, $lots);
        $this->registerSeries($item, $lots, $this->warehouse_id);
        $this->stats['series'] += count($lots);
    }

    protected function warehouseStock(Item $item): float
    {
        return (float) (ItemWarehouse::where('item_id', $item->id)
            ->where('warehouse_id', $this->warehouse_id)
            ->value('stock') ?? 0);
    }

    protected function transaction(string $id): InventoryTransaction
    {
        if (!isset($this->transactions[$id])) {
            $this->transactions[$id] = InventoryTransaction::findOrFail($id);
        }

        return $this->transactions[$id];
    }

    /**
     * @throws Exception
     */
    protected function numericOrNull($value, string $label, bool $allow_negative = false): ?float
    {
        if (is_null($value) || (is_string($value) && trim($value) === '')) {
            return null;
        }

        if (!is_numeric($value)) {
            throw new Exception("El {$label} debe ser un número válido. Valor recibido: \"{$value}\"");
        }

        $number = (float) $value;

        if ($number < 0 && !$allow_negative) {
            throw new Exception("El {$label} no puede ser negativo");
        }

        return $number;
    }

    /**
     * Acepta tanto celdas con formato fecha de Excel como texto (dd/mm/yyyy).
     * Una fecha escrita que no se entiende es un error, no una celda vacía.
     *
     * @throws Exception
     */
    protected function parseDate($value): ?string
    {
        if (is_null($value) || (is_string($value) && trim($value) === '')) {
            return null;
        }

        $date = $this->parseImportDate($value);

        if (is_null($date)) {
            $shown = $value instanceof \DateTimeInterface ? $value->format('Y-m-d') : (string) $value;

            throw new Exception(
                "La fecha de vencimiento \"{$shown}\" no es válida. Use día/mes/año (31/12/2027) o una celda con formato fecha"
            );
        }

        return $date;
    }

    protected function reference(string $key): string
    {
        return $this->map->reference(self::FORMAT, $key);
    }

    protected function friendlyMessage(Throwable $e): string
    {
        if ($e instanceof QueryException) {
            $message = $e->getMessage();

            if (str_contains($message, 'Duplicate entry') && str_contains($message, 'internal_id')) {
                return 'El código interno ya está registrado en otro producto';
            }

            if (preg_match("/Column '([a-z_]+)' cannot be null/", $message, $match)) {
                return "Falta un dato obligatorio ({$match[1]})";
            }

            if (str_contains($message, 'foreign key constraint')) {
                return 'Uno de los códigos no existe en el sistema (unidad, moneda o tipo de afectación)';
            }

            return 'No se pudo guardar la fila en la base de datos';
        }

        return $e->getMessage();
    }

    protected function summary(int $total, int $processed, array $errors): string
    {
        $stats = $this->stats;
        $map = $this->map;
        $parts = ["Filas con cambios: {$processed} de {$total}"];

        if ($map->hasScope(ImportColumnCatalog::SCOPE_PRODUCT)) {
            $parts[] = "Creados: {$stats['created']}";
            $parts[] = "Actualizados: {$stats['updated']}";
            if ($map->has('stock')) $parts[] = "Stock ajustado: {$stats['stock_adjusted']}";
        }
        if ($map->hasScope(ImportColumnCatalog::SCOPE_PRICE_LISTS)) {
            $parts[] = "Listas: {$stats['price_lists']}";
            if ($stats['price_lists_services']) $parts[] = "Listas omitidas en servicios: {$stats['price_lists_services']}";
        }
        if ($map->hasScope(ImportColumnCatalog::SCOPE_VARIATIONS)) {
            $parts[] = "Variaciones creadas: {$stats['variations_created']}";
            $parts[] = "Variaciones actualizadas: {$stats['variations_updated']}";
        }
        if ($stats['series']) $parts[] = "Series registradas: {$stats['series']}";
        if ($stats['not_found']) $parts[] = "Códigos no encontrados: {$stats['not_found']}";
        if (count($errors)) $parts[] = 'Errores: ' . count($errors);

        return implode(' · ', $parts)
            . (count($errors) ? ' · ' . implode(' | ', array_slice($errors, 0, 3)) : '');
    }
}
