<?php

namespace Modules\Dispatch\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DispatchAddressRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        $id = $this->input('id');
        $address = $this->input('address');
        $person_id = $this->input('person_id');

        $unique_rule = Rule::unique('tenant.dispatch_addresses')
                            ->where(function ($query) use($address, $person_id) {
                                return $query->where('address', $address)
                                            ->where('person_id', $person_id);
                            })
                            ->ignore($id);

        return [
            'location_id' => [
                'required',
            ],
            // La columna es de 4 caracteres (código de anexo SUNAT, p. ej. 0000)
            'establishment_code' => [
                'required',
                'max:4',
            ],
            'address' => [
                'required',
                $unique_rule
            ],
            'person_id' => [
                'required',
                $unique_rule
            ],
        ];
    }


    public function messages()
    {
        return [
            'person_id.required' => 'El campo cliente es obligatorio.',
            'person_id.unique' => 'cliente ya ha sido registrado.',
            'establishment_code.max' => 'El código de establecimiento SUNAT tiene 4 dígitos (p. ej. 0000); no es el ubigeo.',
        ];
    }

}
