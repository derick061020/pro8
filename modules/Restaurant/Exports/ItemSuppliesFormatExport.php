<?php

namespace Modules\Restaurant\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Illuminate\Support\Collection;

class ItemSuppliesFormatExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return new Collection([
            ['COD001', 'Arroz', '0.25'],
            ['COD001', 'Pollo', '0.150'],
            ['COD002', 'Papas', '0.5'],
        ]);
    }

    public function headings(): array
    {
        return [
            'Codigo Interno Producto',
            'Nombre Insumo',
            'Cantidad'
        ];
    }
}
