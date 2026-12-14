<?php

namespace App\Http\Requests\Tenant;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ConfigurationRequest extends FormRequest
{
    public function authorize() {
        return true;
    }

    public function rules() {
        $id = $this->input('id');

        return [
            'send_auto' => ['required', 'boolean'],
            'cron' => ['required', 'boolean'],
            'decimal_quantity' => ['required', 'integer'],
            'default_discount_input_type' => ['sometimes', 'required', Rule::in(['amount', 'percentage'])],


            // 'subtotal_account' => ['required'],
            // 'stock' => ['required', 'boolean']
        ];
    }
}
