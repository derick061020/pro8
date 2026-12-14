<?php

namespace App\Http\Resources\Tenant\Api\Crud;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Compra para la API: cabecera, ítems y pagos.
 */
class PurchaseResource extends JsonResource
{
    public function toArray($request)
    {
        $total_paid = round((float) $this->purchase_payments->sum('payment'), 2);

        return [
            'id' => $this->id,
            'external_id' => $this->external_id,
            'document_type_id' => $this->document_type_id,
            'document_type_description' => optional($this->document_type)->description,
            'series' => $this->series,
            'number' => $this->number,
            'number_full' => $this->number_full,
            'date_of_issue' => optional($this->date_of_issue)->format('Y-m-d'),
            'date_of_due' => optional($this->date_of_due)->format('Y-m-d'),
            'state_type_id' => $this->state_type_id,
            'state_type_description' => optional($this->state_type)->description,
            'supplier_id' => $this->supplier_id,
            'supplier' => $this->supplier ? [
                'name' => $this->supplier->name ?? null,
                'number' => $this->supplier->number ?? null,
            ] : null,
            'currency_type_id' => $this->currency_type_id,
            'exchange_rate_sale' => (float) $this->exchange_rate_sale,
            'total' => (float) $this->total,
            'total_paid' => $total_paid,
            'total_pending' => round((float) $this->total - $total_paid, 2),
            'observation' => $this->observation,
            'user_id' => $this->user_id,
            'establishment_id' => $this->establishment_id,
            'items' => $this->items->map(fn ($row) => [
                'id' => $row->id,
                'item_id' => $row->item_id,
                'description' => $row->item->description ?? null,
                'quantity' => (float) $row->quantity,
                'unit_price' => (float) $row->unit_price,
                'total' => (float) $row->total,
                'warehouse_id' => $row->warehouse_id,
                'lot_code' => $row->lot_code,
            ])->values(),
            'payments' => PaymentResource::collection($this->purchase_payments)->resolve(),
        ];
    }
}
