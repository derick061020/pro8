<?php

namespace Modules\Restaurant\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Illuminate\Support\Collection;

class SuppliesFormatExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return new Collection([
            ['Carne de Res', 'KGM', '25.50', '15', '10.5', '2'],
            ['Papas', 'KGM', '3.20', '5', '50', '10'],
            ['Tupper Mediano', 'NIU', '0.50', '0', '500', '50'],
        ]);
    }

    public function headings(): array
    {
        return [
            'Nombre',
            'Tipo Unidad (Cod)',
            'Costo',
            '% Merma',
            'Stock',
            'Stock Mínimo'
        ];
    }
}
