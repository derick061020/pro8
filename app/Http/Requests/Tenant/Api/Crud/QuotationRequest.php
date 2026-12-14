<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use App\Http\Requests\Tenant\QuotationRequest as WebQuotationRequest;

/**
 * Edición de cotizaciones en la API: reglas del web más los ítems (mismo
 * formato que POST /api/quotations) y los totales.
 */
class QuotationRequest extends WebQuotationRequest
{
    public function rules()
    {
        return array_merge(parent::rules(), [
            'customer_id' => ['required', 'integer', 'exists:tenant.persons,id'],
            'total' => ['required', 'numeric', 'min:0'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.item_id' => ['required', 'integer'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
        ]);
    }
}
