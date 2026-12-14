<?php

namespace Modules\DocumentFormLayout\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\DocumentFormLayout\Models\DocumentItemSetting;

class UpdateDocumentItemSettingRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'settings'           => 'present|array',
            'settings.columns'   => 'sometimes|array',
            'settings.columns.*' => 'boolean',
            'settings.totals'    => 'sometimes|array',
            'settings.totals.*'  => 'boolean',
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $variant = $this->route('variant');
            if (! in_array($variant, DocumentItemSetting::ALLOWED_VARIANTS, true)) {
                $validator->errors()->add('variant', 'Variante no válida.');
            }
        });
    }
}
