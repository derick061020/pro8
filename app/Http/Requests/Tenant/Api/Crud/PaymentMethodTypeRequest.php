<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use App\Models\Tenant\BankAccount;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * Validación de métodos de pago en la API (/api/payment-method-types).
 *
 * El panel web (Modules\Sale\Http\Requests\PaymentMethodTypeRequest) solo pide
 * la descripción y acepta cualquier destination_rule (un valor desconocido se
 * guarda como "any"); aquí se valida el formato y que la cuenta exista, para
 * que el integrador no crea fijada una cuenta que se descartó en silencio.
 *
 * En la edición (PUT/PATCH) el controlador ya completó con los valores
 * actuales lo que no se envió.
 */
class PaymentMethodTypeRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'description' => ['required', 'string', 'max:255'],
            'is_credit' => ['nullable', 'boolean'],
            'number_days' => ['nullable', 'integer', 'min:0', 'max:3650'],
            'goes_to_cash_drawer' => ['nullable', 'boolean'],
            'use_for_income' => ['nullable', 'boolean'],
            'use_for_expense' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
            'has_card' => ['nullable', 'boolean'],
            'charge' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'destination_rule' => [
                'nullable', 'string', 'max:40',
                'regex:/^(any|type:('.implode('|', array_keys(BankAccount::TYPES)).')|account:[0-9]+)$/',
            ],
        ];
    }

    public function withValidator(Validator $validator)
    {
        $validator->after(function (Validator $validator) {
            $rule = (string) $this->input('destination_rule');

            if (strpos($rule, 'account:') === 0 && !$validator->errors()->has('destination_rule')) {
                $id = substr($rule, 8);

                if (!BankAccount::whereKey($id)->exists()) {
                    $validator->errors()->add('destination_rule', "La cuenta {$id} no existe.");
                }
            }
        });
    }

    public function messages()
    {
        return [
            'destination_rule.regex' => 'destination_rule debe ser "any", "type:bank", "type:wallet", "type:gateway", "type:card" o "account:<id de la cuenta>".',
        ];
    }
}
