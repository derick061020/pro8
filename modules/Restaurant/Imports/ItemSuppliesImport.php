<?php

namespace Modules\Restaurant\Imports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\Importable;
use App\Models\Tenant\Item;
use Modules\Restaurant\Models\Supply;
use Modules\Restaurant\Models\RestaurantItemSupply;
use Exception;

class ItemSuppliesImport implements ToCollection
{
    use Importable;

    public function collection(Collection $rows)
    {
        $total = count($rows);
        $registered = 0;
        unset($rows[0]); // Skip header

        foreach ($rows as $row) {
            $item_internal_id = $row[0];
            $supply_name = $row[1];
            $quantity = $row[2];

            if ($item_internal_id && $supply_name && $quantity > 0) {
                // Find Item
                $item = Item::where('internal_id', $item_internal_id)->first();
                
                // Find Supply
                $supply = Supply::where('name', $supply_name)->first();

                if ($item && $supply) {
                    // Create or Update Relationship
                    RestaurantItemSupply::updateOrCreate(
                        [
                            'item_id' => $item->id,
                            'supply_id' => $supply->id,
                        ],
                        [
                            'quantity' => $quantity
                        ]
                    );
                    $registered++;
                }
            }
        }
        return compact('total', 'registered');
    }
}
