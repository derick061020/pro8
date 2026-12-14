<?php
namespace App\Http\Requests\System;

use Illuminate\Foundation\Http\FormRequest;

class UpdateFaviconRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'favicon' => ['required', 'file', 'mimes:ico,png,jpg,jpeg,svg', 'max:1024'],
        ];
    }

    public function messages(): array
    {
        return [
            'favicon.mimes' => 'El favicon debe ser un archivo ICO, PNG, JPG o SVG.',
            'favicon.max' => 'El favicon no debe superar 1 MB.',
        ];
    }
}