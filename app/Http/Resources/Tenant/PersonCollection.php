<?php

namespace App\Http\Resources\Tenant;

use App\Models\Tenant\Person;
use Illuminate\Http\Resources\Json\ResourceCollection;

class PersonCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return mixed
     */
    public function toArray($request)
    {
        // Relaciones que getCollectionData() lee en cada fila: se cargan una sola vez.
        // No se incluye addresses.consigned porque las direcciones se devuelven tal cual.
        $persons = $this->collection->map(function ($row) {
            return $row instanceof \Illuminate\Http\Resources\Json\JsonResource ? $row->resource : $row;
        })->filter(function ($row) {
            return $row instanceof Person;
        });
        (new \Illuminate\Database\Eloquent\Collection($persons->values()->all()))
            ->loadMissing(['addresses', 'person_type', 'seller', 'zone']);

        return $this->collection->transform(function($row) {
            // Si $row es un recurso, obtenemos el modelo subyacente
            if ($row instanceof \Illuminate\Http\Resources\Json\JsonResource) {
                $row = $row->resource;
            }
        
            // Ahora $row es definitivamente un modelo Person
            return $row->getCollectionData();
        });
    }
}
