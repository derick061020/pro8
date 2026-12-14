<?php

namespace App\Http\Requests\Tenant;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CashRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        $id = $this->input('id');
        return [ 
            'beginning_balance' => [
                'required',
                'numeric',
                'min:0',
            ],
            // Los billetes de dolar que ya estan en el cajon al abrir.
            'beginning_balance_usd' => [
                'nullable',
                'numeric',
                'min:0',
            ],
        ];
    }
}