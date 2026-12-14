<?php

namespace Modules\Item\Observers;

use App\Models\Tenant\Item;
use Illuminate\Database\Eloquent\Model;
use Modules\Item\Models\Brand;
use Modules\Item\Models\Category;
use Modules\Item\Models\ProductVariableValue;
use Modules\Item\Services\ItemTextFilterService;

/**
 * Marca, categoría y valores de variación forman parte de items.text_filter:
 * al renombrarlos se regenera el texto de los items que los usan
 */
class ItemTextFilterSourceObserver
{
    public function updated(Model $model)
    {
        if ($model instanceof Brand && $model->wasChanged('name')) {
            ItemTextFilterService::refresh(Item::query()->where('brand_id', $model->id));
        }

        if ($model instanceof Category && $model->wasChanged('name')) {
            ItemTextFilterService::refresh(Item::query()->where('category_id', $model->id));
        }

        if ($model instanceof ProductVariableValue && $model->wasChanged('value')) {
            ItemTextFilterService::refresh(
                Item::query()->whereHas('variationValues', function ($query) use ($model) {
                    $query->where('product_variable_value_id', $model->id);
                })
            );
        }
    }
}
