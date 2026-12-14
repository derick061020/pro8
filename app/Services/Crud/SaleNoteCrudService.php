<?php

namespace App\Services\Crud;

use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use Illuminate\Support\Facades\DB;
use Modules\Inventory\Services\StockMovementService;
use Modules\Item\Models\ItemLot;
use Modules\Item\Models\ItemLotsGroup;

/**
 * Anular una nota de venta desde la API con la misma secuencia que
 * Tenant\SaleNoteController@anulate: no se anula si ya se convirtió en
 * comprobante vigente, se revierte su kardex (espejo, respeta pedidos) y se
 * liberan lotes y series. VoidableRecordObserver saca sus cobros de la caja.
 */
class SaleNoteCrudService
{
    public function cannotVoid(SaleNote $sale_note): ?string
    {
        $document = Document::query()
            ->where(function ($query) use ($sale_note) {
                $query->where('sale_note_id', $sale_note->id)
                    ->when($sale_note->document_id, fn ($q) => $q->orWhere('id', $sale_note->document_id));
            })
            ->whereNotIn('state_type_id', Document::VOIDED_REJECTED_IDS)
            ->first();

        if ($document) {
            return "La nota de venta ya se convirtió en {$document->number_full}. Anula ese comprobante en lugar de la nota.";
        }

        if ($sale_note->state_type_id === '11') {
            return 'La nota de venta ya está anulada.';
        }

        return null;
    }

    public function void(SaleNote $sale_note): void
    {
        DB::connection('tenant')->transaction(function () use ($sale_note) {
            $sale_note->state_type_id = '11';
            $sale_note->save();

            app(StockMovementService::class)->reverse($sale_note);

            foreach ($sale_note->items as $sale_note_item) {
                $this->releaseLots($sale_note_item);
            }
        });
    }

    /**
     * Devuelve las cantidades comprometidas de lotes y libera las series
     * vendidas (SaleNoteController::voidedLots).
     */
    private function releaseLots($sale_note_item): void
    {
        $lots_group = isset($sale_note_item->item->lots_group) ? $sale_note_item->item->lots_group : [];

        foreach (collect($lots_group)->where('compromise_quantity', '>', 0) as $row) {
            $lot = ItemLotsGroup::find($row->id);
            if ($lot) {
                $lot->quantity = $lot->quantity + $row->compromise_quantity;
                $lot->save();
            }
        }

        foreach ($sale_note_item->item->lots ?? [] as $row) {
            if ($row->has_sale == true) {
                $lot = ItemLot::find($row->id);
                if ($lot) {
                    $lot->has_sale = false;
                    $lot->save();
                }
            }
        }
    }
}
