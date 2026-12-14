<?php

    namespace Modules\Suscription\Http\Resources;


use Illuminate\Http\Resources\Json\ResourceCollection;

class PersonCollection extends ResourceCollection
{
    use \App\Traits\LoadsCollectionRelations;

    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return mixed
     */
    public function toArray($request)
    {
        // Relaciones que getCollectionData() lee por cada cliente, sus hijos y su padre
        $this->loadCollectionRelations([
            'addresses.consigned', 'person_type', 'seller', 'zone',
            'children_person.addresses', 'children_person.person_type', 'children_person.seller', 'children_person.zone',
            'parent_person.addresses', 'parent_person.person_type', 'parent_person.seller', 'parent_person.zone',
        ], \App\Models\Tenant\Person::class);

        return $this->collection->transform(function($row, $key) {
            /** @var \App\Models\Tenant\Person $row */
            return  $row->getCollectionData(true,true);
        });
    }
}
