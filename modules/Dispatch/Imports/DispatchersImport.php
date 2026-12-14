<?php

namespace Modules\Dispatch\Imports;

use Modules\Dispatch\Models\Dispatcher;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\ToCollection;

class DispatchersImport implements ToCollection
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

            $identity_document_type_id = $row[0] ?: '6'; // RUC por defecto
            $number = $row[1];
            $name = $row[2];
            $address = $row[3] ?? null;
            $number_mtc = $row[4] ?? null;

            // Verificar si ya existe
            $dispatcher = Dispatcher::where('number', $number)
                ->where('identity_document_type_id', $identity_document_type_id)
                ->first();

            if (!$dispatcher) {
                Dispatcher::create([
                    'identity_document_type_id' => $identity_document_type_id,
                    'number' => $number,
                    'name' => $name,
                    'address' => $address,
                    'number_mtc' => $number_mtc,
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
