<?php

namespace Modules\Inventory\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DevolutionRequest extends FormRequest
{

    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        $id = $this->input('id');
        return [
            'establishment_id' => [
                'required',
            ],
            'date_of_issue' => [
                'required',
            ],
            'devolution_reason_id' => [
                'required',
            ],
            'supplier_id' => [
                'required',
                Rule::exists('tenant.persons', 'id')->where('type', 'suppliers'),
            ],
            'purchase_id' => [
                'nullable',
                Rule::exists('tenant.purchases', 'id')
                    ->where('supplier_id', $this->input('supplier_id'))
                    ->whereNotIn('state_type_id', ['11']),
            ],
            'observation' => [
                'required',
            ],
        ];
    }

    public function messages()
    {
        return [
            'supplier_id.required' => 'Seleccione el proveedor.',
            'supplier_id.exists' => 'El proveedor no existe.',
            'purchase_id.exists' => 'La compra no pertenece al proveedor seleccionado o está anulada.',
        ];
    }
}