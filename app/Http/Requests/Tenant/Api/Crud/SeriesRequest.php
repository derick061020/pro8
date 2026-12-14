<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use App\Http\Requests\Tenant\SeriesRequest as WebSeriesRequest;

/**
 * Validación de series en la API: formato de serie del web (F/B + 3, contingencia
 * numérica) más el establecimiento y el correlativo inicial.
 */
class SeriesRequest extends WebSeriesRequest
{
    use MergesRouteId;

    public function rules()
    {
        return array_merge(parent::rules(), [
            'establishment_id' => ['required', 'integer', 'exists:tenant.establishments,id'],
            'contingency' => ['nullable', 'boolean'],
            'dedicated' => ['nullable', 'boolean'],
            'series_device_group_id' => ['nullable', 'integer'],
            'correlative' => ['nullable', 'integer', 'min:0'],
        ]);
    }
}
