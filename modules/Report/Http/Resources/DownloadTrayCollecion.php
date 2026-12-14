<?php

namespace Modules\Report\Http\Resources;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Modules\BusinessTurn\Models\DocumentHotel;

class DownloadTrayCollecion extends ResourceCollection
{
    use LoadsCollectionRelations;

    public function toArray($request) {

        // Cada fila lee $row->user->name
        $this->loadCollectionRelations(['user']);

        return $this->collection->transform(function($row, $key){

            return [
                'id' => $row->id,
                'user_id' => $row->user_id,
                'module' => $row->module,
                'format' => $row->format,
                'file_name' => $row->file_name,
                'status' => $row->status,
                'status_description' => $row->statusDescription(),
                'status_tag_type' => $row->statusTagType(),
                'date_init' => $row->date_init,
                'date_end' => $row->date_end,
                'user' => optional($row->user)->name,
                'type' => $row->type,

            ];
        });
    }
}
