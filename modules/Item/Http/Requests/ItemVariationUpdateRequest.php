<?php

namespace Modules\Item\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ItemVariationUpdateRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'sale_unit_price' => ['required', 'numeric', 'gt:0'],
            'image' => ['nullable', 'string', 'max:255'],
            'temp_path' => ['nullable', 'required_with:image', 'string', 'max:255'],
        ];
    }

    public function messages()
    {
        return [
            'sale_unit_price.required' => 'El precio unitario es obligatorio.',
            'sale_unit_price.gt' => 'El precio unitario debe ser mayor que 0.',
        ];
    }
}
