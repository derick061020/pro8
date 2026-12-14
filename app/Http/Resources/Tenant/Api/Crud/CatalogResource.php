<?php

namespace App\Http\Resources\Tenant\Api\Crud;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Salida de los catálogos simples de la API CRUD: id más los campos que
 * declara el controlador (con los casts del modelo aplicados).
 */
class CatalogResource extends JsonResource
{
    /** @var array */
    protected $fields;

    public function __construct($resource, array $fields = [])
    {
        parent::__construct($resource);
        $this->fields = $fields;
    }

    public function toArray($request)
    {
        return array_merge(
            ['id' => $this->resource->getKey()],
            $this->resource->only($this->fields)
        );
    }
}
