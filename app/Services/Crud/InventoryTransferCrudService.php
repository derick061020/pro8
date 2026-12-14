<?php

namespace App\Services\Crud;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\InventoryConfiguration;
use Modules\Inventory\Models\InventoryTransferItem;
use Modules\Inventory\Models\ItemWarehouse;

/**
 * Traslados entre almacenes para la API: cada registro es un movimiento
 * Inventory type 2 (un producto de un almacén a otro), el mismo id que usa el
 * web en /inventory/transfers/{inventory} (ver y eliminar). Un traslado con
 * nota de traslado U4 (InventoryTransfer) agrupa varios movimientos: viene en
 * "document".
 *
 * Eliminar = revertir como el web (TransferController@destroy): un traslado
 * inverso destino → origen que deja su kardex y mueve el stock por
 * Inventory::created, y el original queda marcado detail = 'reversed'.
 */
class InventoryTransferCrudService
{
    public const STATE_ACTIVE = 'active';
    public const STATE_REVERSED = 'reversed';
    public const STATE_REVERSAL = 'reversal';

    private const REVERSAL_PREFIX = 'reversal_of:';

    public function query(): Builder
    {
        return Inventory::query()
            ->with([
                'item' => function ($q) {
                    $q->whereFilterWithOutRelations()->select('id', 'internal_id', 'description', 'unit_type_id', 'lots_enabled', 'series_enabled');
                },
                'inventories_transfer',
            ])
            ->without(['transaction'])
            ->where('type', 2);
    }

    public function state(Inventory $row): string
    {
        if ($row->detail === 'reversed') {
            return self::STATE_REVERSED;
        }

        return $this->reversalOf($row) ? self::STATE_REVERSAL : self::STATE_ACTIVE;
    }

    /** Id del traslado que revierte este movimiento (o null) */
    public function reversalOf(Inventory $row): ?int
    {
        return strpos((string) $row->detail, self::REVERSAL_PREFIX) === 0
            ? (int) substr($row->detail, strlen(self::REVERSAL_PREFIX))
            : null;
    }

    /** Filtro ?state= sobre la consulta */
    public function whereState(Builder $query, string $state): void
    {
        if ($state === self::STATE_REVERSED) {
            $query->where('detail', 'reversed');
        } elseif ($state === self::STATE_REVERSAL) {
            $query->where('detail', 'like', self::REVERSAL_PREFIX . '%');
        } else {
            $query->where(function ($q) {
                $q->whereNull('detail')
                    ->orWhere(function ($q) {
                        $q->where('detail', '!=', 'reversed')->where('detail', 'not like', self::REVERSAL_PREFIX . '%');
                    });
            });
        }
    }

    public function present(Inventory $row, bool $detail = false): array
    {
        $document = $row->inventories_transfer;
        $reversal_of = $this->reversalOf($row);

        $data = [
            'id' => (int) $row->id,
            'date' => optional($row->created_at)->format('Y-m-d H:i:s'),
            'date_of_issue' => $row->date_of_issue ? $row->date_of_issue->format('Y-m-d') : optional($row->created_at)->format('Y-m-d'),
            'description' => $row->description,
            // Texto libre del traslado (en la app es la observación); no se devuelve el marcador interno de reversión
            'observation' => $this->state($row) === self::STATE_ACTIVE ? $row->detail : null,
            'state' => $this->state($row),
            'reversal_of' => $reversal_of,
            'item' => $row->item ? [
                'id' => (int) $row->item->id,
                'internal_id' => $row->item->internal_id,
                'description' => $row->item->description,
                'unit_type_id' => $row->item->unit_type_id,
            ] : null,
            'quantity' => round((float) $row->quantity, 4),
            'warehouse' => $row->warehouse ? ['id' => (int) $row->warehouse->id, 'description' => $row->warehouse->description] : null,
            'warehouse_destination' => $row->warehouse_destination ? ['id' => (int) $row->warehouse_destination->id, 'description' => $row->warehouse_destination->description] : null,
            'document' => $document ? [
                'id' => (int) $document->id,
                'number' => $document->series . '-' . ($document->number ?: $document->id),
                'description' => $document->description,
                'dispatch_id' => $document->dispatch_id ? (int) $document->dispatch_id : null,
            ] : null,
        ];

        if ($detail) {
            $reversed_by = Inventory::query()->setEagerLoads([])->where('type', 2)
                ->where('detail', self::REVERSAL_PREFIX . $row->id)->value('id');

            $data['reversed_by'] = $reversed_by ? (int) $reversed_by : null;
            $data['series'] = [];
            $data['lots'] = [];

            foreach ($this->lotLines($row) as $line) {
                if ($line->item_lot) {
                    $data['series'][] = ['id' => (int) $line->item_lot->id, 'series' => $line->item_lot->series];
                } elseif ($line->item_lots_group) {
                    $data['lots'][] = [
                        'id' => (int) $line->item_lots_group->id,
                        'code' => $line->item_lots_group->code,
                        'date_of_due' => $line->item_lots_group->date_of_due,
                    ];
                }
            }

            $data['kardex'] = $row->inventory_kardex()->orderBy('id')->get()->map(function ($kardex) {
                return [
                    'id' => (int) $kardex->id,
                    'warehouse_id' => (int) $kardex->warehouse_id,
                    'quantity' => round((float) $kardex->quantity, 4),
                    'date_of_issue' => (string) $kardex->date_of_issue,
                ];
            })->values();
        }

        return $data;
    }

    /**
     * Motivo por el que no se puede revertir (o null). Las reglas del web más
     * las que el web no valida y dejarían el inventario inconsistente.
     */
    public function cannotReverse(Inventory $row): ?string
    {
        if ($row->detail === 'reversed') {
            return 'El traslado ya fue revertido.';
        }

        if ($of = $this->reversalOf($row)) {
            return "Este movimiento es la reversión del traslado #{$of} y no se puede revertir.";
        }

        if (optional($row->inventories_transfer)->dispatch_id) {
            return 'El traslado lo generó una guía de remisión: anula la guía para revertirlo.';
        }

        // El web no devuelve las series/lotes al almacén de origen: se bloquea
        if (optional($row->item)->lots_enabled || optional($row->item)->series_enabled || $this->lotLines($row)->isNotEmpty()) {
            return 'El producto maneja lotes o series: el traslado no se puede revertir desde la API.';
        }

        $configuration = InventoryConfiguration::query()->first();
        if (optional($configuration)->stock_control) {
            $stock = (float) ItemWarehouse::query()
                ->where('item_id', $row->item_id)
                ->where('warehouse_id', $row->warehouse_destination_id)
                ->value('stock');

            if ($stock + 0.0000001 < (float) $row->quantity) {
                return "Stock insuficiente en el almacén de destino para revertir el traslado (disponible: {$stock}).";
            }
        }

        return null;
    }

    /**
     * Revierte el traslado igual que TransferController@destroy del web.
     *
     * @return Inventory el traslado inverso
     */
    public function reverse(Inventory $row): Inventory
    {
        return DB::connection('tenant')->transaction(function () use ($row) {
            $record = Inventory::query()->lockForUpdate()->findOrFail($row->id);

            if ($record->detail === 'reversed') {
                throw new \Exception('El traslado ya fue revertido.');
            }

            $reversal = Inventory::create([
                'type' => 2,
                'description' => 'Reversión de traslado #' . $record->id,
                'detail' => self::REVERSAL_PREFIX . $record->id,
                'item_id' => $record->item_id,
                'warehouse_id' => $record->warehouse_destination_id,
                'warehouse_destination_id' => $record->warehouse_id,
                'quantity' => $record->quantity,
                'date_of_issue' => date('Y-m-d'),
            ]);

            $record->detail = 'reversed';
            $record->save();

            return $reversal;
        });
    }

    /**
     * Series (item_lot) y lotes (item_lots_group) de la nota de traslado que
     * corresponden al producto del movimiento.
     */
    private function lotLines(Inventory $row)
    {
        if (!$row->inventories_transfer_id) {
            return collect();
        }

        return InventoryTransferItem::query()
            ->with(['item_lot', 'item_lots_group'])
            ->where('inventory_transfer_id', $row->inventories_transfer_id)
            ->get()
            ->filter(function ($line) use ($row) {
                $item_id = $line->item_lot ? $line->item_lot->item_id : optional($line->item_lots_group)->item_id;

                return (int) $item_id === (int) $row->item_id;
            })
            ->values();
    }
}
