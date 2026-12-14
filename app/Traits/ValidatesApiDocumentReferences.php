<?php

namespace App\Traits;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

/**
 * Valida que los ids que llegan en el cuerpo de los endpoints de emisión de la API
 * (nota de venta, cotización, pedido, compra) existan antes de guardar.
 *
 * Sin esto, un item_id, customer_id o seller_id inexistente llegaba a la base y
 * respondía 500 con el error de la llave foránea (SQLSTATE 1452). Con esto responde
 * 422 con el campo que falla, igual que el resto de validaciones.
 */
trait ValidatesApiDocumentReferences
{
    /**
     * @param array $person_fields campos que deben ser personas (customer_id, supplier_id)
     * @param bool  $validate_items validar items.*.item_id (no aplica cuando el endpoint crea el producto)
     * @param array $extra_rules reglas adicionales propias del endpoint
     *
     * @throws ValidationException
     */
    protected function validateApiDocumentReferences(Request $request, array $person_fields, bool $validate_items = true, array $extra_rules = []): void
    {
        $rules = [];

        foreach ($person_fields as $field) {
            $rules[$field] = ['nullable', 'integer', 'exists:tenant.persons,id'];
        }

        $rules['establishment_id'] = ['nullable', 'integer', 'exists:tenant.establishments,id'];
        $rules['seller_id'] = ['nullable', 'integer', 'exists:tenant.users,id'];

        if ($validate_items) {
            $rules['items'] = ['required', 'array', 'min:1'];
            $rules['items.*.item_id'] = ['required', 'integer', 'exists:tenant.items,id'];
            $rules['items.*.warehouse_id'] = ['nullable', 'integer', 'exists:tenant.warehouses,id'];
        }

        $rules = array_merge($rules, $extra_rules);

        $messages = [
            'items.*.item_id.exists' => 'El producto (item_id) de la línea :position no existe.',
            'items.*.item_id.required' => 'La línea :position no tiene item_id.',
            'items.*.warehouse_id.exists' => 'El almacén (warehouse_id) de la línea :position no existe.',
            'exists' => 'El valor de :attribute no existe.',
        ];

        Validator::make($request->all(), $rules, $messages)->validate();
    }
}
