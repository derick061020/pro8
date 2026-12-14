<?php

namespace Modules\Dispatch\Imports;

use Modules\Dispatch\Models\Driver;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\ToCollection;

class DriversImport implements ToCollection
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

            $identity_document_type_id = $row[0] ?: '1'; // DNI por defecto
            $number = $row[1];
            $name = $row[2];
            $license = $row[3];
            $telephone = $row[4] ?? null;

            // Verificar si ya existe
            $driver = Driver::where('number', $number)
                ->where('identity_document_type_id', $identity_document_type_id)
                ->first();

            if (!$driver) {
                Driver::create([
                    'identity_document_type_id' => $identity_document_type_id,
                    'number' => $number,
                    'name' => $name,
                    'license' => $license,
                    'telephone' => $telephone,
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
