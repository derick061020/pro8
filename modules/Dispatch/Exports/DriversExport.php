<?php

namespace Modules\Dispatch\Exports;

use Illuminate\Contracts\View\View;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\Exportable;

class DriversExport implements FromView
{
    use Exportable;

    public function view(): View
    {
        return view('dispatch::exports.drivers', [
            'headers' => [
                'Tipo Doc. Identidad',
                'Número',
                'Nombre',
                'Licencia',
                'Teléfono'
            ],
            'example' => [
                '1',
                '12345678',
                'Juan Pérez García',
                'Q12345678',
                '987654321'
            ]
        ]);
    }
}
