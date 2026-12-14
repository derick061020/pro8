<?php

namespace Modules\Dispatch\Imports;

use Modules\Dispatch\Models\Transport;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\ToCollection;

class TransportsImport implements ToCollection
{
    use Importable;

    protected $data;

    public function collection(Collection $rows)
    {
        unset($rows[0]); // Remove header row
        $total = count($rows);
        $registered = 0;
        
        foreach ($rows as $row) {
            $isNullAll = $row->every(function($el){
                return is_null($el);
            });
            if ($isNullAll) continue;

            $plate_number = $row[0];
            $brand = $row[1] ?? null;
            $model = $row[2] ?? null;
            $tuc = $row[3] ?? null;

            // Verificar si ya existe
            $transport = Transport::where('plate_number', $plate_number)->first();

            if (!$transport) {
                Transport::create([
                    'plate_number' => $plate_number,
                    'brand' => $brand,
                    'model' => $model,
                    'tuc' => $tuc,
                    'is_active' => true,
                    'is_default' => false,
                ]);
                $registered += 1;
            }
        }
        
        $this->data = compact('total', 'registered');
    }

    public function getData()
    {
        return $this->data;
    }
}
