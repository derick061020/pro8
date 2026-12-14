<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\CoreFacturalo\Requests\Inputs\Common\PersonInput;
use App\Http\Requests\Tenant\Api\Crud\QuotationRequest;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Quotation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Cotizaciones: editar, anular y cambiar estado. Listar, ver y crear ya
 * existen (/api/quotations/list, /api/quotation/find/{id}, POST /api/quotations).
 *
 * Editar reemplaza cabecera e ítems igual que Tenant\QuotationController@update,
 * pero no toca los pagos: el web los borra y recrea, y eso mueve la caja. Los
 * campos de identidad (serie, número, usuario, external_id, estado) no se
 * pueden cambiar por aquí.
 */
class QuotationController extends CrudController
{
    /** Estados que se pueden asignar (mismos del filtro del web) */
    private const STATES = ['01', '05', '09', '11'];

    /** Atributos que el cliente no puede escribir al editar */
    private const PROTECTED_FIELDS = [
        'id', 'user_id', 'external_id', 'establishment_id', 'establishment', 'soap_type_id', 'state_type_id',
        'prefix', 'document_type_id', 'series', 'number', 'number_year', 'filename', 'changed', 'terms_condition',
        'items', 'payments',
    ];

    public function update(Request $request, $id)
    {
        $quotation = $this->findScoped(Quotation::class, $id);

        if ($quotation->state_type_id === '11') {
            return $this->fail('La cotización está anulada y no se puede editar.', 409);
        }

        $validated = app(QuotationRequest::class);

        DB::connection('tenant')->transaction(function () use ($quotation, $validated) {
            // Ítems primero: el total de la cabecera debe coincidir con ellos
            $quotation->items()->delete();
            foreach ($validated->input('items') as $row) {
                unset($row['id'], $row['quotation_id']);
                $quotation->items()->create($row);
            }

            $quotation->fill($validated->except(self::PROTECTED_FIELDS));
            $quotation->customer = PersonInput::set($validated->input('customer_id'), $validated->input('customer_address_id'));
            $quotation->terms_condition = optional(Configuration::select('terms_condition')->first())->terms_condition;
            $quotation->save();
        });

        return $this->ok($this->summary($quotation->fresh()), 'Cotización actualizada');
    }

    /**
     * POST /api/quotations/{id}/void
     */
    public function void($id)
    {
        $quotation = $this->findScoped(Quotation::class, $id);

        if ($quotation->state_type_id === '11') {
            return $this->fail('La cotización ya está anulada.', 409);
        }

        try {
            // VoidableRecordObserver saca sus pagos de la caja
            $quotation->state_type_id = '11';
            $quotation->save();
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->summary($quotation->fresh()), 'Cotización anulada con éxito');
    }

    /**
     * POST /api/quotations/{id}/state  {state_type_id: 01|05|09|11}
     */
    public function state(Request $request, $id)
    {
        $data = $request->validate(['state_type_id' => ['required', Rule::in(self::STATES)]]);

        $quotation = $this->findScoped(Quotation::class, $id);

        if ($quotation->state_type_id === '11' && $data['state_type_id'] !== '11') {
            return $this->fail('La cotización está anulada: no se puede reactivar.', 409);
        }

        try {
            $quotation->state_type_id = $data['state_type_id'];
            $quotation->save();
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->summary($quotation->fresh()), 'Estado actualizado correctamente');
    }

    private function summary(Quotation $quotation): array
    {
        return [
            'id' => $quotation->id,
            'number_full' => $quotation->number_full,
            'state_type_id' => $quotation->state_type_id,
            'state_type_description' => optional($quotation->state_type)->description,
            'date_of_issue' => optional($quotation->date_of_issue)->format('Y-m-d'),
            'customer_id' => $quotation->customer_id,
            'currency_type_id' => $quotation->currency_type_id,
            'total' => (float) $quotation->total,
            'items_count' => $quotation->items()->count(),
        ];
    }
}
