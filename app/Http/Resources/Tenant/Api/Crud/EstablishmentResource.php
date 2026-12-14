<?php

namespace App\Http\Resources\Tenant\Api\Crud;

use App\Http\Resources\Tenant\EstablishmentResource as WebEstablishmentResource;

/**
 * Establecimiento para la API: los campos del web más su ubigeo legible y el
 * almacén.
 */
class EstablishmentResource extends WebEstablishmentResource
{
    public function toArray($request)
    {
        return array_merge(parent::toArray($request), [
            'template_pdf' => $this->template_pdf,
            'template_ticket_pdf' => $this->template_ticket_pdf,
            'department' => optional($this->department)->description,
            'province' => optional($this->province)->description,
            'district' => optional($this->district)->description,
            'warehouse_id' => optional($this->warehouse)->id,
            // Direcciones de partida con banderas booleanas (la columna es tinyint)
            'addresses' => collect($this->addresses ?: [])->map(fn ($row) => [
                'id' => $row->id,
                'address' => $row->address,
                'location_id' => $row->location_id,
                'is_default' => (bool) $row->is_default,
                'is_active' => (bool) $row->is_active,
                'establishment_id' => $row->establishment_id,
                'establishment_code' => $row->establishment_code,
                'country_id' => $row->country_id,
            ])->values()->all(),
        ]);
    }
}
