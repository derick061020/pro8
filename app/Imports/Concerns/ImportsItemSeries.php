<?php

namespace App\Imports\Concerns;

use App\Models\Tenant\Item;
use Exception;
use Modules\Inventory\Http\Controllers\InventoryController;
use Modules\Inventory\Http\Requests\InventoryRequest;
use Modules\Item\Models\ItemLot;
use PhpOffice\PhpSpreadsheet\Shared\Date;

/**
 * Hoja opcional "Series" del Excel de productos.
 *
 * Columnas: Código interno | Serie | Estado | Fecha.
 * Los errores de la hoja (serie vacía, repetida en el archivo, fecha inválida)
 * rechazan el archivo completo antes de tocar productos o stock; los errores
 * de un producto concreto (lotes y series a la vez, serie ya registrada,
 * stock que no cuadra) solo rechazan la fila de ese producto.
 */
trait ImportsItemSeries
{
    /** @var array Filas crudas de la hoja Series (incluye encabezado) */
    protected $seriesRows = [];

    /** @var array<string, array> Series agrupadas por código interno */
    protected $seriesByInternalId = [];

    /**
     * Valida la estructura de la hoja y agrupa las series por código interno.
     *
     * @throws Exception
     */
    protected function parseSeriesSheet(): array
    {
        $grouped = [];
        $seen = [];

        foreach (array_slice($this->seriesRows, 1) as $index => $row) {
            if ($this->isEmptySeriesRow($row)) {
                continue;
            }

            $row = array_values((array) $row);
            $rowNumber = $index + 1;
            $internalId = $this->normalizeInternalId($row[0] ?? null);
            $series = trim((string) ($row[1] ?? ''));

            if ($internalId === null) {
                throw new Exception("Hoja Series, fila {$rowNumber}: el código interno es obligatorio.");
            }
            if ($series === '') {
                throw new Exception("Hoja Series, fila {$rowNumber}: el número de serie es obligatorio.");
            }

            $key = mb_strtolower($series);
            if (isset($seen[$key])) {
                throw new Exception("Hoja Series, fila {$rowNumber}: la serie {$series} está repetida en el archivo.");
            }
            $seen[$key] = true;

            $grouped[$internalId][] = [
                'series' => $series,
                'state' => trim((string) ($row[2] ?? '')) ?: 'Activo',
                'date' => $this->seriesDate($row[3] ?? null, $rowNumber),
            ];
        }

        return $grouped;
    }

    protected function hasSeriesFor(string $internalId): bool
    {
        return isset($this->seriesByInternalId[$internalId]);
    }

    /**
     * Saca del pendiente las series de un producto (cada producto se procesa una vez).
     */
    protected function takeSeriesFor(string $internalId): array
    {
        $lots = $this->seriesByInternalId[$internalId] ?? [];
        unset($this->seriesByInternalId[$internalId]);

        return $lots;
    }

    /**
     * @throws Exception
     */
    protected function assertSeriesCanBeAdded(?Item $item, string $internalId, array $lots, $lotCode = null): void
    {
        if (!empty($lotCode) || ($item && $item->lots_enabled)) {
            throw new Exception("El producto {$internalId} no puede manejar lotes y series simultáneamente.");
        }

        if (!$item) {
            return;
        }

        $existing = ItemLot::query()
            ->where('item_id', $item->id)
            ->whereIn('series', array_column($lots, 'series'))
            ->pluck('series')
            ->all();

        if (count($existing) > 0) {
            throw new Exception('La serie ' . implode(', ', $existing) . " ya existe para el producto {$internalId}.");
        }
    }

    /**
     * El stock del Excel es el stock final: con series debe ser el actual más las series nuevas.
     *
     * @throws Exception
     */
    protected function assertSeriesMatchStock(string $internalId, $stock, float $currentStock, int $count): void
    {
        if ($stock === null || $stock === '') {
            return;
        }

        $expected = $currentStock + $count;

        if (!is_numeric($stock) || (float) $stock !== $expected) {
            $detail = $currentStock > 0
                ? " (stock actual {$currentStock} + {$count} series nuevas = {$expected})"
                : " y {$count} series en la hoja Series";

            throw new Exception("El producto {$internalId} tiene {$stock} unidades de stock en la hoja de productos{$detail}. Deben coincidir.");
        }
    }

    /**
     * Registra las series como entrada de inventario en el almacén de destino.
     *
     * @throws Exception
     */
    protected function registerSeries(Item $item, array $lots, $warehouseId): void
    {
        $item->update(['series_enabled' => true, 'lots_enabled' => false, 'lot_code' => null]);

        $request = new InventoryRequest([
            'item_id' => $item->id,
            'warehouse_id' => $warehouseId,
            'inventory_transaction_id' => '102',
            'quantity' => count($lots),
            'type' => 'input',
            'lots_enabled' => false,
            'series_enabled' => true,
            'lots' => $lots,
            'lot_code' => null,
            'date_of_due' => null,
            'comments' => 'Importación masiva de productos con series',
        ]);

        $result = app(InventoryController::class)->store_transaction($request);

        if (!$result['success']) {
            throw new Exception($result['message']);
        }
    }

    private function isEmptySeriesRow($row): bool
    {
        foreach ((array) $row as $value) {
            if ($value !== null && trim((string) $value) !== '') {
                return false;
            }
        }

        return true;
    }

    /**
     * @throws Exception
     */
    private function seriesDate($value, int $rowNumber): string
    {
        if ($value === null || $value === '') {
            return now()->format('Y-m-d');
        }

        try {
            if ($value instanceof \DateTimeInterface) {
                return $value->format('Y-m-d');
            }

            if (is_numeric($value)) {
                return Date::excelToDateTimeObject($value)->format('Y-m-d');
            }

            $cleaned = trim((string) $value);
            $date = \DateTimeImmutable::createFromFormat('!Y-m-d', $cleaned);
            $errors = \DateTimeImmutable::getLastErrors();
            if ($date === false || ($errors !== false && ($errors['warning_count'] || $errors['error_count'])) || $date->format('Y-m-d') !== $cleaned) {
                throw new \InvalidArgumentException('Fecha inválida');
            }

            return $date->format('Y-m-d');
        } catch (\Throwable $e) {
            throw new Exception("Hoja Series, fila {$rowNumber}, columna Fecha: la fecha '{$value}' no es válida. Use el formato AAAA-MM-DD o una celda con formato de fecha en Excel.");
        }
    }
}
