<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use App\Models\Tenant\Configuration;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validación de usuarios en la API. Mismas reglas que Tenant\UserRequest
 * (contraseña de 6+ con confirmación, regex si la empresa lo exige), más:
 * email único, tipo admin|seller, contraseña obligatoria al crear y módulos
 * como listas de ids.
 */
class UserRequest extends FormRequest
{
    use MergesRouteId;

    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        $id = $this->input('id');

        $password_rules = [$id ? 'sometimes' : 'required', 'string', 'min:6', 'confirmed'];

        if (optional(Configuration::select('regex_password_user')->first())->regex_password_user) {
            $password_rules = array_merge($password_rules, [
                'regex:/[a-z]/',
                'regex:/[A-Z]/',
                'regex:/[0-9]/',
                'regex:/[@.$!%*#?&-]/',
            ]);
        }

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('tenant.users', 'email')->ignore($id)],
            'type' => ['required', Rule::in(['admin', 'seller'])],
            'password' => $password_rules,
            'establishment_id' => ['required', 'integer', 'exists:tenant.establishments,id'],
            'document_id' => ['nullable', 'string'],
            'series_id' => ['nullable', 'integer'],
            'restaurant_pin' => ['nullable', 'string', 'max:20'],
            'personal_email' => ['nullable', 'email'],
            'corporate_email' => ['nullable', 'email'],
            'personal_cell_phone' => ['nullable', 'string', 'max:30'],
            'corporate_cell_phone' => ['nullable', 'string', 'max:30'],
            'number' => ['nullable', 'numeric'],
            'identity_document_type_id' => ['nullable', 'string'],
            'date_of_birth' => ['nullable', 'date'],
            'contract_date' => ['nullable', 'date'],
            'modules' => ['sometimes', 'array'],
            'modules.*' => ['integer'],
            'levels' => ['sometimes', 'array'],
            'levels.*' => ['integer'],
            'app_modules' => ['sometimes', 'array'],
            'app_modules.*' => ['integer'],
            'default_document_types' => ['sometimes', 'array'],
            'default_document_types.*.document_type_id' => ['required', 'string'],
            'default_document_types.*.series_id' => ['required', 'integer'],
        ];
    }
}
