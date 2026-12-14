<?php

namespace Modules\Restaurant\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class ModifierGroupFormatExport implements FromArray, WithHeadings
{
    public function headings(): array
    {
        return [
            'Nombre del Grupo',
            'Tipo de Seleccion',
            'Nombre del Modificador',
            'Precio'
        ];
    }

    public function array(): array
    {
        return [
            ['Cremas', 'Multiple', 'Mayonesa', '0'],
            ['Cremas', 'Multiple', 'Ketchup', '0'],
            ['Termino de la Carne', 'Unica', 'Bien Cocido', '0']
        ];
    }
}
