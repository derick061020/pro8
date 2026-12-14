<?php

namespace App\Http\Resources\Tenant\Api\Crud;

use App\Services\SeriesCodeGenerator;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Serie para la API: mismos campos que el listado del panel (SeriesController@records).
 */
class SeriesResource extends JsonResource
{
    public function toArray($request)
    {
        $type = SeriesCodeGenerator::typeByNumber($this->number, $this->document_type_id);

        return [
            'id' => $this->id,
            'establishment_id' => $this->establishment_id,
            'document_type_id' => $this->document_type_id,
            'number' => $this->number,
            'contingency' => (bool) $this->contingency,
            'dedicated' => (bool) $this->dedicated,
            'in_use' => (bool) $this->in_use,
            'series_device_group_id' => $this->series_device_group_id,
            'group_name' => optional($this->device_group)->name,
            'category' => $type['category'] ?? SeriesCodeGenerator::categoryForDocumentType($this->document_type_id),
            'document_type_description' => $type['label'] ?? $this->document_type_id,
            'correlative' => $this->series_configurations ? (int) $this->series_configurations->number : 0,
        ];
    }
}
