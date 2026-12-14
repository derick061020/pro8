<?php

namespace App\Http\Resources\Tenant;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\DispatchItem;
use App\Models\Tenant\Item;
use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;
use phpDocumentor\Reflection\Types\True_;

/**
 * Class DispatchItemCollection
 *
 * @package App\Http\Resources\Tenant
 * @mixin ResourceCollection
 */
class DispatchItemCollection extends ResourceCollection
{
    use LoadsCollectionRelations;

	/**
	 * Transform the resource collection into an array.
	 *
	 * @param  \Illuminate\Http\Request  $request
	 * @return mixed
	 */
	public function toArray($request)
	{
        $configuration =  Configuration::first();

        // Los datos de cada guia y producto se calculan una sola vez, no por cada fila
        $rows = $this->getCollectionModels(DispatchItem::class);

        $dispatches = Dispatch::whereIn('id', $rows->pluck('dispatch_id')->filter()->unique()->values()->all())->get();
        Dispatch::preloadCollectionData($dispatches);

        $dispatches_data = $dispatches
            ->mapWithKeys(function ($dispatch) {
                return [$dispatch->id => $dispatch->getCollectionData()];
            });

        $items = Item::whereIn('id', $rows->pluck('item_id')->filter()->unique()->values()->all())->get();
        Item::preloadCollectionData($items, $configuration);

        $items_data = $items
            ->mapWithKeys(function ($item) use ($configuration) {
                return [$item->id => $item->getCollectionData($configuration)];
            });

		return $this->collection->transform(function ($row, $key) use($configuration, $dispatches_data, $items_data) {
		    /** @var \App\Models\Tenant\DispatchItem $row */
            return $row->getCollectionData($configuration, $dispatches_data, $items_data);

		});
	}
}
