<?php

namespace App\Http\Requests\Tenant;

use App\Models\Tenant\Company;
use App\Services\Crud\CompanySunatConfigService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Entorno del sistema: tipo y canal de envío, credenciales OSE y credenciales
 * SUNAT unificadas (usuario SOL, clave SOL, Client ID, Client Secret).
 *
 * Las credenciales SUNAT se devuelven enmascaradas al navegador: si llegan
 * vacías se conserva el valor guardado, siempre que no haya cambiado el
 * usuario o el Client ID al que pertenecen.
 */
class CompanyEnvironmentRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'soap_type_id' => ['required', Rule::exists('tenant.soap_types', 'id')],
            'soap_send_id' => ['nullable', Rule::in(array_keys(config('tables.system.soap_sends', [])))],
            'soap_url' => ['nullable', 'string', 'max:255'],
            'ose_username' => ['nullable', 'string', 'max:255'],
            'ose_password' => ['nullable', 'string', 'max:255'],
            'sunat_sol_username' => ['nullable', 'string', 'max:255'],
            'sunat_sol_password' => ['nullable', 'string', 'max:255'],
            'sunat_client_id' => ['nullable', 'string', 'max:255'],
            'sunat_client_secret' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $company = Company::active();

            if (!$company) {
                return;
            }

            // Reglas compartidas con la API (/api/company/sunat-config)
            $errors = app(CompanySunatConfigService::class)->environmentErrors($company, $this->all());

            foreach ($errors as $field => $message) {
                $validator->errors()->add($field, $message);
            }
        });
    }
}
