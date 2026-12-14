<?php

namespace Modules\Restaurant\Imports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\Importable;
use Modules\Restaurant\Models\Supply;
use Exception;

class SuppliesImport implements ToCollection
{
    use Importable;

    protected $updateExisting;

    public function __construct($updateExisting = true)
    {
        $this->updateExisting = $updateExisting;
    }

    public function collection(Collection $rows)
    {
        $total = count($rows);
        $registered = 0;
        unset($rows[0]); // Skip header

        foreach ($rows as $row) {
            $name = $row[0];
            $unit_type_id = $row[1]; // Swapped: User has Unit Type in Col B
            $cost = $row[2]; // Swapped: User has Cost in Col C
            $waste_percentage = $row[3] ?? 0;
            $stock = $row[4] ?? 0;
            $minimum_stock = $row[5] ?? 0;

            // Normalize percentage if Excel passes it as decimal (e.g. 0.05 for 5%)
            if ($waste_percentage < 1 && $waste_percentage > 0) {
                 $waste_percentage = $waste_percentage * 100;
            }

            if ($name && $cost && $unit_type_id) {
                $data = [
                    'cost' => $cost,
                    'unit_type_id' => $unit_type_id,
                    'waste_percentage' => $waste_percentage,
                    'stock' => $stock,
                    'minimum_stock' => $minimum_stock,
                ];

                if ($this->updateExisting) {
                    Supply::updateOrCreate(['name' => $name], $data);
                    $registered++;
                } else {
                    if (!Supply::where('name', $name)->exists()) {
                        Supply::create(array_merge(['name' => $name], $data));
                        $registered++;
                    }
                }
            }
        }

        return compact('total', 'registered');
    }
}
