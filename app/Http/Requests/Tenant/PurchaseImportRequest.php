<?php

namespace App\Http\Requests\Tenant;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Guardado de una compra importada desde XML (después de la vista previa).
 *
 * @package App\Http\Requests\Tenant
 * @mixin FormRequest
 */
class PurchaseImportRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'xml' => ['required', 'string'],
            'warehouse_id' => ['required', 'integer'],
            'payment_condition_id' => ['required', 'in:01,02'],
            'payment_method_type_id' => ['required_if:payment_condition_id,01', 'nullable', 'string'],
            'payment_destination_id' => ['nullable'],
            'exchange_rate_sale' => ['nullable', 'numeric'],
            'lines' => ['required', 'array'],
            'lines.*.index' => ['required', 'integer'],
            'lines.*.item_id' => ['nullable', 'integer'],
            'lines.*.item_unit_type_id' => ['nullable', 'integer'],
            'lines.*.create' => ['nullable', 'boolean'],
            'lines.*.sale_unit_price' => ['nullable', 'numeric', 'min:0'],
        ];
    }

    public function messages()
    {
        return [
            'xml.required' => 'Vuelve a subir el XML de la factura.',
            'warehouse_id.required' => 'Selecciona el almacén donde ingresará la mercadería.',
            'payment_method_type_id.required_if' => 'Selecciona el método de pago.',
            'lines.required' => 'La factura no tiene productos para registrar.',
        ];
    }
}
