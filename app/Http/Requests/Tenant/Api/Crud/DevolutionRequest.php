<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Alta de una devolución por la API (POST /api/inventory/devolutions). Mismos
 * campos obligatorios que el formulario web (DevolutionRequest del módulo
 * Inventory) más la validación de los ítems, que el web hace en pantalla.
 * Las reglas que dependen del producto (series, lotes) están en
 * DevolutionCrudService.
 */
class DevolutionRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'establishment_id' => ['nullable', 'integer', 'exists:tenant.establishments,id'],
            'date_of_issue' => ['required', 'date_format:Y-m-d'],
            'time_of_issue' => ['nullable', 'date_format:H:i:s'],
            'devolution_reason_id' => ['required', 'integer', 'exists:tenant.devolution_reasons,id'],
            'observation' => ['required', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.item_id' => ['required', 'integer', 'distinct', 'exists:tenant.items,id'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
            'items.*.series_ids' => ['nullable', 'array'],
            'items.*.series_ids.*' => ['integer', 'distinct'],
            'items.*.lots' => ['nullable', 'array'],
            'items.*.lots.*.id' => ['required', 'integer'],
            'items.*.lots.*.quantity' => ['required', 'numeric', 'gt:0'],
        ];
    }

    public function messages()
    {
        return [
            'items.required' => 'Agrega al menos un producto.',
            'items.*.item_id.distinct' => 'El producto está repetido en la devolución.',
            'items.*.quantity.gt' => 'La cantidad a devolver debe ser mayor a 0.',
        ];
    }
}
