<?php

namespace App\Services\Crud;

use App\CoreFacturalo\Requests\Inputs\Common\EstablishmentInput;
use App\CoreFacturalo\Requests\Inputs\Common\PersonInput;
use App\Models\Tenant\Company;
use Illuminate\Support\Facades\DB;
use Modules\Order\Models\OrderNote;
use Modules\Order\Models\OrderNoteItem;

/**
 * Editar y anular pedidos desde la API con la misma lógica que
 * Modules\Order OrderNoteController@update y @voided:
 *
 *  - las líneas se borran o reemplazan una a una: OrderNoteItem::deleted
 *    revierte su kardex y OrderNoteItem::created registra el nuevo; una línea
 *    cuyo producto, cantidad, almacén o presentación cambia se reemplaza;
 *  - anular libera lotes/series (OrderNote::VoidOrderNote).
 *
 * Diferencias con el web: no se regenera external_id al editar y no se puede
 * editar ni anular un pedido que ya generó comprobantes o notas de venta.
 */
class OrderNoteCrudService
{
    /** Atributos de cabecera que el cliente no puede escribir */
    private const PROTECTED_FIELDS = [
        'id', 'user_id', 'external_id', 'establishment', 'soap_type_id', 'state_type_id', 'prefix',
        'series', 'number', 'filename', 'type', 'items',
    ];

    public function cannotChange(OrderNote $order_note, string $action): ?string
    {
        if ($order_note->state_type_id === '11') {
            return 'El pedido está anulado.';
        }

        if ($order_note->documents()->whereNotIn('state_type_id', ['09', '11'])->exists()
            || $order_note->sale_notes()->where('state_type_id', '!=', '11')->exists()) {
            return "El pedido ya generó comprobantes o notas de venta: no se puede {$action}.";
        }

        return null;
    }

    public function update(OrderNote $order_note, array $data): OrderNote
    {
        return DB::connection('tenant')->transaction(function () use ($order_note, $data) {
            $user = auth()->user();
            $seller_id = $data['seller_id'] ?? $order_note->seller_id ?: $user->id;
            if ($user->type === 'seller') {
                $seller_id = $user->id;
            }

            $order_note->fill(array_diff_key($data, array_flip(self::PROTECTED_FIELDS)));
            $order_note->seller_id = $seller_id;
            $order_note->customer = PersonInput::set($data['customer_id']);
            $order_note->establishment = EstablishmentInput::set($data['establishment_id'] ?? $order_note->establishment_id);
            $order_note->soap_type_id = Company::active()->soap_type_id;
            $order_note->save();

            $rows = $data['items'];
            $keep_ids = collect($rows)->map(fn ($row) => $this->rowId($row))->filter()->values()->all();

            // Líneas que ya no vienen: una a una para que se revierta su stock
            $order_note->items()
                ->when($keep_ids, fn ($q) => $q->whereNotIn('id', $keep_ids))
                ->get()
                ->each->delete();

            foreach ($rows as $row) {
                $row_id = $this->rowId($row);
                $line = $row_id ? OrderNoteItem::where('order_note_id', $order_note->id)->find($row_id) : null;
                $line = $line ?: new OrderNoteItem();

                if ($line->exists && $this->stockChanged($line, $row)) {
                    $line->delete();
                    $line = new OrderNoteItem();
                }

                $this->setLotSelected($row);
                unset($row['id'], $row['record_id']);
                $line->fill($row);
                $line->order_note_id = $order_note->id;
                $line->save();
            }

            return $order_note;
        });
    }

    public function void(OrderNote $order_note): void
    {
        DB::connection('tenant')->transaction(function () use ($order_note) {
            $order_note->VoidOrderNote();
            $order_note->update();
        });
    }

    private function rowId(array $row)
    {
        return ($row['id'] ?? null) ?: (($row['record_id'] ?? null) ?: null);
    }

    private function stockChanged(OrderNoteItem $line, array $row): bool
    {
        $warehouse_id = $row['warehouse_id'] ?? $line->warehouse_id;

        return (int) ($row['item_id'] ?? $line->item_id) !== (int) $line->item_id
            || abs((float) ($row['quantity'] ?? $line->quantity) - (float) $line->quantity) >= 0.0001
            || (int) $warehouse_id !== (int) $line->warehouse_id
            || abs($this->presentationFactor($row['item'] ?? $line->item) - $this->presentationFactor($line->item)) >= 0.0001;
    }

    private function presentationFactor($item): float
    {
        $item = json_decode(json_encode($item));
        $factor = $item->presentation->quantity_unit ?? null;

        return $factor ? (float) $factor : 1.0;
    }

    /**
     * Copia IdLoteSelected al JSON del ítem (Controller::generalSetIdLoteSelectedToItem).
     */
    private function setLotSelected(array &$row): void
    {
        $row['item']['IdLoteSelected'] = $row['IdLoteSelected'] ?? ($row['item']['IdLoteSelected'] ?? null);
    }
}
