<?php

namespace Modules\Item\Imports;

use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use Exception;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\ToCollection;
use Modules\Item\Imports\Concerns\BuildsItemVariations;
use Modules\Item\Services\ItemVariationImportParser;
use Modules\Item\Services\ItemVariationService;

class ItemVariationsImport implements ToCollection
{
    use Importable;
    use BuildsItemVariations;

    protected $data;

    /** @var ImportColumnMap */
    protected $map;

    /** @var int|null Almacén del establecimiento donde nacen las variaciones */
    protected $warehouse_id;

    public function __construct(?ImportColumnMap $map = null, $warehouse_id = null)
    {
        $this->map = $map ?: new ImportColumnMap(
            ImportColumnCatalog::defaultKeys(ImportColumnCatalog::FORMAT_ITEM_VARIATIONS)
        );

        $this->warehouse_id = $warehouse_id ?: null;
    }

    public function collection(Collection $rows)
    {
        $map = $this->map;
        $parser = new ItemVariationImportParser();
        $service = new ItemVariationService();

        $total = max(count($rows) - 1, 0);
        $processed = 0;
        $created = 0;
        $skipped = 0;
        $errors = [];

        // Antes de leer por posición: el encabezado debe coincidir con las columnas elegidas
        $this->map->assertHeadings(ImportColumnCatalog::FORMAT_ITEM_VARIATIONS, $rows[0] ?? []);
        unset($rows[0]);

        foreach ($rows as $index => $row) {
            $excelRow = $index + 1;

            $isNullAll = $row->every(function ($el) {
                return is_null($el) || trim((string) $el) === '';
            });
            if ($isNullAll) {
                continue;
            }

            try {
                $internalId = trim((string) $map->value($row, 'internal_id', ''));
                $variationsRaw = trim((string) $map->value($row, 'variations', ''));
                $rowSalePrice = $map->value($row, 'sale_unit_price');
                $rowStock = $map->value($row, 'stock');

                if ($internalId === '') {
                    throw new Exception('El código interno es obligatorio');
                }
                if ($variationsRaw === '') {
                    throw new Exception('La columna Variaciones es obligatoria');
                }

                $parent = Item::where('internal_id', $internalId)->first();
                if (!$parent) {
                    throw new Exception("No existe un producto con código interno \"{$internalId}\"");
                }
                if (!is_null($parent->parent_item_id)) {
                    throw new Exception("\"{$internalId}\" es una variación; no puede tener variaciones propias");
                }
                if ($parent->is_set) {
                    throw new Exception("\"{$internalId}\" es un combo y no puede tener variaciones");
                }
                if (!(floatval($parent->sale_unit_price) > 0)) {
                    throw new Exception("\"{$internalId}\" debe tener precio unitario de venta mayor a 0");
                }

                if ($map->has('sale_unit_price') && !is_null($rowSalePrice) && !is_numeric($rowSalePrice)) {
                    throw new Exception('El precio de venta unitario debe ser numérico');
                }

                // El establecimiento de destino define el almacén de las
                // variaciones creadas (se copia del padre en el servicio).
                if ($this->warehouse_id) {
                    $parent->warehouse_id = $this->warehouse_id;
                }

                // Grupos separados por "|" para combinaciones sueltas (ver combosFromText)
                $combos = $this->combosFromText($variationsRaw, $parser);
                $existing = $this->existingVariationsByCombo($parent);
                $rowsToCreate = $this->buildRowsForCombos(
                    $parent,
                    array_values(array_filter($combos, function ($combo) use ($existing) {
                        return !$existing->has($this->comboKey($combo));
                    })),
                    [
                        'sale_unit_price' => is_numeric($rowSalePrice) ? $rowSalePrice : null,
                        'stock' => is_numeric($rowStock) ? $rowStock : null,
                    ]
                );

                if (count($rowsToCreate) === 0) {
                    $skipped++;
                    $processed++;
                    continue;
                }

                $createdIds = $service->bulkCreate($parent, $rowsToCreate);
                $created += count($createdIds);
                $processed++;
            } catch (Exception $e) {
                $errors[] = 'Fila ' . $excelRow . ': ' . $e->getMessage();
            }
        }

        if (count($errors) > 0 && $created === 0 && $processed === 0) {
            throw new Exception(implode(' | ', array_slice($errors, 0, 5)));
        }

        $messageParts = [
            "Procesados: {$processed}",
            "Variaciones creadas: {$created}",
            "Omitidos (ya existían): {$skipped}",
        ];
        if (count($errors) > 0) {
            $messageParts[] = 'Errores: ' . count($errors);
        }

        $this->data = [
            'total' => $total,
            'processed' => $processed,
            'created' => $created,
            'skipped' => $skipped,
            'errors' => $errors,
            'message' => implode(' · ', $messageParts)
                . (count($errors) ? ' · ' . implode(' | ', array_slice($errors, 0, 3)) : ''),
        ];
    }

    public function getData()
    {
        return $this->data;
    }

}
