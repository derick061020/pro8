<?php

namespace Modules\Dispatch\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class OriginAddressRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {

        $id = $this->input('id');

        return [
            'address' => [
                'required',
            ],
            'location_id' => [
                'required',
            ],
            // La columna es de 4 caracteres (código de anexo SUNAT, p. ej. 0000)
            'establishment_code' => [
                'nullable',
                'max:4',
            ],
        ];
    }

    public function messages()
    {
        return [
            'establishment_code.max' => 'El código de establecimiento SUNAT tiene 4 dígitos (p. ej. 0000); no es el ubigeo.',
        ];
    }

}
