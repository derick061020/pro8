<?php

namespace Modules\Order\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Class OrderNoteRequest
 *
 * @package Modules\Order\Http\Requests
 * @mixin FormRequest
 */
class OrderNoteRequest extends FormRequest
{

    public function authorize()
    {
        return true;
    }

    public function messages()
    {
        return [
            'items.*.item_id.exists' => 'El producto (item_id) de la línea :position no existe.',
            'items.*.item_id.required' => 'La línea :position no tiene item_id.',
            'items.*.warehouse_id.exists' => 'El almacén (warehouse_id) de la línea :position no existe.',
            'exists' => 'El valor de :attribute no existe.',
        ];
    }

    public function rules()
    {

        return [
            'customer_id' => [
                'required',
                'exists:tenant.persons,id',
            ],
            'exchange_rate_sale' => [
                'required',
                'numeric',
                'min:0.01'
            ],
            'currency_type_id' => [
                'required',
            ],
            'date_of_issue' => [
                'required',
            ],

            // ids inexistentes → 422 (antes 500 por la llave foránea en la API)
            'establishment_id' => ['nullable', 'integer', 'exists:tenant.establishments,id'],
            'seller_id' => ['nullable', 'integer', 'exists:tenant.users,id'],
            'items' => ['nullable', 'array'],
            'items.*.item_id' => ['required', 'integer', 'exists:tenant.items,id'],
            'items.*.warehouse_id' => ['nullable', 'integer', 'exists:tenant.warehouses,id'],

            'additional_data' => 'nullable|array',
            'additional_data.*.title' => 'required',
            'additional_data.*.description' => 'required',
        ];
    }
}
