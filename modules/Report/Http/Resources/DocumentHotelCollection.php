<?php

namespace Modules\Report\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;

/**
 * Las filas llegan ya normalizadas desde ReportDocumentHotelController::hydrateRows
 * (document_hotels y estadías de la recepción del hotel con el mismo formato).
 */
class DocumentHotelCollection extends ResourceCollection
{


    public function toArray($request) {


        return $this->collection->transform(function($row, $key){

            $row = (array) $row;

            return [
                'id' => $row['id'] ?? null,
                'source' => $row['source'] ?? null,
                'name' => $row['name'] ?? null,
                'number' => $row['number'] ?? null,
                'identity_document_type_description' => $row['identity_document_type_description'] ?? null,
                'sex' => $row['sex'] ?? null,
                'age' => $row['age'] ?? null,
                'civil_status' => $row['civil_status'] ?? null,
                'ocupation' => $row['ocupation'] ?? null,
                'nacionality' =>  $row['nacionality'] ?? null,
                'origin' =>  $row['origin'] ?? null,
                'room_number' => $row['room_number'] ?? null,
                'date_entry' => $row['date_entry'] ?? null,
                'time_entry' => $row['time_entry'] ?? null,
                'date_exit' => $row['date_exit'] ?? null,
                'time_exit' => $row['time_exit'] ?? null,
                'document' => $row['document'] ?? null,
                'total' => $row['total'] ?? null,
                'items' => $row['items'] ?? [],


            ];
        });
    }
}
