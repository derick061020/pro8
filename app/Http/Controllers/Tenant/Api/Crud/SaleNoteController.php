<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\SaleNote;
use App\Services\Crud\SaleNoteCrudService;

/**
 * Notas de venta: anular. Listar, ver y crear ya existen (/api/sale-note/*);
 * los pagos van en SaleNotePaymentController.
 */
class SaleNoteController extends CrudController
{
    /**
     * POST /api/sale-notes/{id}/void
     */
    public function void($id, SaleNoteCrudService $service)
    {
        $sale_note = $this->findScoped(SaleNote::class, $id);

        if ($message = $service->cannotVoid($sale_note)) {
            return $this->fail($message, 409);
        }

        try {
            $service->void($sale_note);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        $sale_note->refresh();

        return $this->ok([
            'id' => $sale_note->id,
            'number_full' => $sale_note->number_full,
            'state_type_id' => $sale_note->state_type_id,
        ], 'N. Venta anulada con éxito');
    }
}
