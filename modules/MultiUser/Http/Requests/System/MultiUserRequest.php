<?php

namespace Modules\MultiUser\Http\Requests\System;

use Illuminate\Foundation\Http\FormRequest;


class MultiUserRequest extends FormRequest
{
     
    public function authorize()
    {
        return true; 
    }
 
    public function rules()
    { 
        return [
            'destination_client_ids' => [
                'required',
                'array',
                'min:1',
            ],
            'destination_client_ids.*' => [
                'integer',
            ],
            'composed_id' => [
                'required',
            ],
        ];

    }
}
