<?php

namespace Modules\Inventory\Imports;

use App\Models\Tenant\Establishment;
use App\Models\Tenant\Item;
use App\Models\Tenant\Series;
use App\Services\SeriesResolver;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\ToCollection;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\InventoryTransfer;

class TransfersImport implements ToCollection
{
    use Importable;

    protected $data;
    protected $response;
    protected $document_type_id;
    protected $registered = 0;

    
    /**
     * Handle the collection of data.
     *
     * @param \Illuminate\Support\Collection $collection
     * @return void
     */
    public function collection(Collection $rows)
    {
        // La serie de la transferencia masiva sera elegido por el usuario que hace el importe
        $establishment_id = auth()->user()->establishment->id;

        // Series filtradas por contexto (oculta dedicadas / restringe al grupo activo). Ver SeriesResolver.
        $series = app(SeriesResolver::class)->applyContext(Series::query()
                ->select('number')
                ->where('establishment_id', $establishment_id)
                ->where('document_type_id', 'U4'))
                ->first();
        
        if (is_null($series)) {
            $this->data[] = "La sede actual no tiene serie para el tipo de documento 'U4' asignada.";
            return;
        }


        unset($rows[0]);
        $transfer = InventoryTransfer::create([
            'description' => 'Transferencia de productos masivas',
            'warehouse_id' => null,
            'warehouse_destination_id' => null,
            'transfer_collect_id' => null,
            'quantity' => $rows->count(),         
            'number' => '#',
            'series' => $series->number,
            'document_type_id' => 'U4', // Tipo de documento para transferencias
        ]);

        $registered = 0;

        foreach ($rows as $index => $row) {
            $row_number = $index + 1;
            $internal_id = trim((string) ($row[0] ?? ''));
            $code_establishment = trim((string) ($row[1] ?? ''));
            $code_establishment_destination = trim((string) ($row[2] ?? ''));
            $quantiy = $row[3] ?? null;

            if ($internal_id === '' && $code_establishment === '' && $code_establishment_destination === '') {
                continue;
            }

            $warehouse = Establishment::where('code', $code_establishment)->first();

            if (is_null($warehouse) || is_null($warehouse->warehouse)) {
                $this->data[] = "(Fila {$row_number}) No existe la sucursal de origen con código {$code_establishment}.";
                continue;
            }

            $warehouse_destination = Establishment::where('code', $code_establishment_destination)->first();

            if (is_null($warehouse_destination) || is_null($warehouse_destination->warehouse)) {
                $this->data[] = "(Fila {$row_number}) No existe la sucursal de destino con código {$code_establishment_destination}.";
                continue;
            }

            // Series filtradas por contexto (oculta dedicadas / restringe al grupo activo). Ver SeriesResolver.
            $series = app(SeriesResolver::class)->applyContext(Series::query()
                ->select('number')
                ->where('establishment_id', $warehouse->id)
                ->where('document_type_id', 'U4'))
                ->first();

            if (is_null($series)) {
                $this->data[] = "(Fila {$row_number}) La sede con código {$code_establishment} no tiene serie para el tipo de documento 'U4' asignada.";
                continue;
            }

            $origin_warehouse = $warehouse->warehouse->id;
            $destination_warehouse = $warehouse_destination->warehouse->id;

            $item = Item::where('internal_id', $internal_id)->first();

            if (is_null($item)) {
                $this->data[] = "(Fila {$row_number}) No existe el producto con código interno {$internal_id}.";
                continue;
            }

            if ($item->variations()->exists()) {
                $this->data[] = "(Fila {$row_number}) El producto {$internal_id} tiene variaciones: traslada cada variación.";
                continue;
            }

            if (!is_numeric($quantiy) || $quantiy <= 0) {
                $this->data[] = "(Fila {$row_number}) La cantidad del producto {$internal_id} no es válida.";
                continue;
            }

            if ($origin_warehouse == $destination_warehouse) {
                $this->data[] = "(Fila {$row_number}) El origen y el destino del producto {$internal_id} son el mismo almacén.";
                continue;
            }

            $row = InventoryTransfer::query()
                ->create([
                    'description' => "Transferencia de productos masivas",
                    'warehouse_id' => $origin_warehouse ,
                    'warehouse_destination_id' => $destination_warehouse,
                    'quantity' => 1,
                    'document_type_id' => $this->document_type_id,
                    'transfer_collect_id' => $transfer->id,
                    'series' => $series->number,
                    'number' => '#',
                ]);

            $inventory = new Inventory;
            $inventory->type = 2;
            $inventory->item_id = $item->id;
            $inventory->description = 'Traslado';
            $inventory->warehouse_id = $origin_warehouse;
            $inventory->warehouse_destination_id = $destination_warehouse;
            $inventory->quantity = $quantiy; 
            $inventory->inventories_transfer_id = $row->id;
            $inventory->save();

            $registered++;
        }

        $this->registered = $registered;

        // Sin filas válidas no se deja la cabecera del traslado masivo vacía.
        if ($registered === 0) {
            $transfer->delete();
        }
    }

    /**
     * Filas trasladadas correctamente.
     *
     * @return int
     */
    public function getRegistered()
    {
        return $this->registered;
    }

    public function getData()
    {
        return $this->data;
    }

    public function setDocumentTypeId($document_type_id)
    {
        $this->document_type_id = $document_type_id;

        return $this;
    }   

}