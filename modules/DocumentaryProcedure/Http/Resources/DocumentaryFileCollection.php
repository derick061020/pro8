<?php

    namespace Modules\DocumentaryProcedure\Http\Resources;

    use Illuminate\Http\Request;
    use Illuminate\Http\Resources\Json\ResourceCollection;
    use Modules\DocumentaryProcedure\Models\DocumentaryFile;

    /**
     * Class DocumentaryFileCollection
     *
     * @package Modules\DocumentaryProcedure\Http\Resources
     */
    class DocumentaryFileCollection extends ResourceCollection
    {
        /**
         * Transform the resource collection into an array.
         *
         * @param Request $request
         *
         * @return mixed
         */
        public function toArray($request)
        {

            return $this->collection->transform(function ($row, $key) {
                return $row->getCollectionData();
            });
        }
    }
