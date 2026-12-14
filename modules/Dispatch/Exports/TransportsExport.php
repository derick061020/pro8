<?php

namespace Modules\Dispatch\Exports;

use Illuminate\Contracts\View\View;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\Exportable;

class TransportsExport implements FromView
{
    use Exportable;

    public function view(): View
    {
        return view('dispatch::exports.transports', [
            'headers' => [
                'Nro. de Placa',
                'Marca',
                'Modelo',
                'Certificado Habilitación Vehicular'
            ],
            'example' => [
                'ABC-123',
                'Toyota',
                'Hilux 2020',
                'TUC123456'
            ]
        ]);
    }
}
