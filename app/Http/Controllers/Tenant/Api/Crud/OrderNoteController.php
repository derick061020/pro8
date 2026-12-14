<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\OrderNoteRequest;
use App\Services\Crud\OrderNoteCrudService;
use Illuminate\Http\Request;
use Modules\Order\Models\OrderNote;

/**
 * Pedidos (order-notes): ver, editar y anular. Listar y crear ya existen
 * (/api/order-notes/lists, POST /api/order-notes).
 */
class OrderNoteController extends CrudController
{
    /** @var OrderNoteCrudService */
    private $service;

    public function __construct(OrderNoteCrudService $service)
    {
        $this->service = $service;
    }

    public function show($id)
    {
        $order_note = $this->findScoped(OrderNote::class, $id, ['items', 'state_type', 'user', 'seller']);

        return $this->ok($this->present($order_note, true));
    }

    public function update(Request $request, $id)
    {
        $order_note = $this->findScoped(OrderNote::class, $id);

        if ($message = $this->service->cannotChange($order_note, 'editar')) {
            return $this->fail($message, 409);
        }

        $validated = app(OrderNoteRequest::class);

        try {
            $order_note = $this->service->update($order_note, $validated->all());
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->present($order_note->fresh(['items', 'state_type', 'user', 'seller']), true), 'Pedido actualizado');
    }

    /**
     * POST /api/order-notes/{id}/void
     */
    public function void($id)
    {
        $order_note = $this->findScoped(OrderNote::class, $id);

        if ($message = $this->service->cannotChange($order_note, 'anular')) {
            return $this->fail($message, 409);
        }

        try {
            $this->service->void($order_note);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->present($order_note->fresh(['state_type'])), 'Pedido anulado con éxito');
    }

    private function present(OrderNote $order_note, bool $detail = false): array
    {
        $data = [
            'id' => $order_note->id,
            'external_id' => $order_note->external_id,
            'number_full' => $order_note->number_full,
            'date_of_issue' => optional($order_note->date_of_issue)->format('Y-m-d'),
            'time_of_issue' => $order_note->time_of_issue,
            'date_of_due' => optional($order_note->date_of_due)->format('Y-m-d'),
            'delivery_date' => $order_note->delivery_date ? (string) $order_note->delivery_date : null,
            'state_type_id' => $order_note->state_type_id,
            'state_type_description' => optional($order_note->state_type)->description,
            'customer_id' => $order_note->customer_id,
            'customer' => $order_note->customer,
            'currency_type_id' => $order_note->currency_type_id,
            'total' => (float) $order_note->total,
            'user_id' => $order_note->user_id,
            'seller_id' => $order_note->seller_id,
            'establishment_id' => $order_note->establishment_id,
            'observation' => $order_note->observation,
        ];

        if ($detail) {
            $data['user_name'] = optional($order_note->user)->name;
            $data['seller_name'] = optional($order_note->seller)->name;
            $data['items'] = $order_note->items->map(fn ($row) => [
                'id' => $row->id,
                'item_id' => $row->item_id,
                'item' => $row->item,
                'warehouse_id' => $row->warehouse_id,
                'quantity' => (float) $row->quantity,
                'unit_price' => (float) $row->unit_price,
                'total' => (float) $row->total,
            ])->values();
        }

        return $data;
    }
}
