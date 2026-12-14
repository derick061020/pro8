<?php

namespace Modules\Item\Observers;

use App\Models\Tenant\Item;
use Modules\Item\Services\ItemTextFilterService;

class ItemObserver
{
    public function saving(Item $item)
    {
        $item->text_filter = ItemTextFilterService::build($item);
    }
}
