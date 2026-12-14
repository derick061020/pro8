<?php

namespace Modules\Dispatch\Exports;

use Illuminate\Contracts\View\View;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\Exportable;

class DispatchersExport implements FromView
{
    use Exportable;

    public function view(): View
    {
        return view('dispatch::exports.dispatchers', [
            'headers' => [
                'Tipo Doc. Identidad',
                'Número',
                'Nombre',
                'Dirección Fiscal',
                'MTC'
            ],
            'example' => [
                '6',
                '20123456789',
                'TRANSPORTES SAC',
                'Av. Los Transportistas 123, Lima',
                'MTC123456'
            ]
        ]);
    }
}
