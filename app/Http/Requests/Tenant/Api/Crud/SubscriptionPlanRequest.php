<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use App\Services\Crud\SubscriptionCrudService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Plan de suscripción en la API (/api/subscriptions/plans). En la edición el
 * controlador completa con los valores actuales lo que no se envía, así que
 * las reglas son siempre las del formulario completo.
 *
 * Los productos se envían con lo mínimo (item_id, quantity, unit_price,
 * affectation_igv_type_id, apply_in_period): los importes y los totales del
 * plan los calcula el servidor (SubscriptionCrudService::buildPlanItems).
 */
class SubscriptionPlanRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:255'],
            'cat_period_id' => ['required', 'integer', Rule::in(SubscriptionCrudService::PERIOD_IDS),
                Rule::exists('tenant.cat_periods', 'id')->where('active', 1)],
            'unlimited' => ['boolean'],
            'quantity_period' => ['nullable', 'integer', 'min:1', 'max:1000', 'required_unless:unlimited,1,true'],
            'trial_days' => ['nullable', 'integer', 'min:0', 'max:365'],
            'status' => ['boolean'],
            'currency_type_id' => ['nullable', 'string', Rule::exists('tenant.cat_currency_types', 'id')],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.item_id' => ['required', 'integer', Rule::exists('tenant.items', 'id')],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
            'items.*.affectation_igv_type_id' => ['nullable', 'string', Rule::in(SubscriptionCrudService::AFFECTATIONS)],
            'items.*.apply_in_period' => ['nullable', 'string', Rule::in(['all', 'first'])],
        ];
    }

    public function withValidator(Validator $validator)
    {
        $validator->after(function (Validator $validator) {
            $items = $this->input('items');
            if (!is_array($items) || !$items) {
                return;
            }

            $unlimited = filter_var($this->input('unlimited'), FILTER_VALIDATE_BOOLEAN);
            $periods = array_map(fn ($row) => is_array($row) ? ($row['apply_in_period'] ?? 'all') : 'all', $items);

            // Mismas reglas que el formulario del web
            if (!in_array('all', $periods, true)) {
                $validator->errors()->add('items', 'Al menos un producto debe cobrarse en todos los periodos (apply_in_period = all).');
            }
            if (!$unlimited && in_array('first', $periods, true)) {
                $validator->errors()->add('items', 'apply_in_period = first (solo en el primer cobro) es solo para planes ilimitados.');
            }
        });
    }

    public function messages()
    {
        return [
            'quantity_period.required_unless' => 'La cantidad de periodos es obligatoria si el plan no es ilimitado.',
            'cat_period_id.in' => 'El periodo no es válido (ver /api/subscriptions/periods).',
            'items.required' => 'Se requiere al menos un producto.',
        ];
    }
}
