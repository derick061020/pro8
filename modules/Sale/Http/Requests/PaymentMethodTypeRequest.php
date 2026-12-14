<?php

namespace Modules\Sale\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PaymentMethodTypeRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        $id = $this->input('id');
        return [
            // El codigo lo asigna el servidor al crear; al editar viene el que
            // ya tiene el registro. Nunca lo escribe el usuario.
            'id' => [
                'nullable',
                Rule::unique('tenant.payment_method_types')->ignore($id),
            ],
            'description' => [
                'required',
            ],
            'destination_rule' => ['nullable', 'string', 'max:40'],
        ];
    }
}
