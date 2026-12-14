<?php

namespace App\Exports;

use App\Imports\Support\ItemSeriesSheet;
use App\Imports\Support\ImportColumnMap;
use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\WithTitle;

/**
 * Plantilla de productos con la hoja adicional "Series"
 * (Código interno | Serie | Estado | Fecha).
 */
class ImportFormatWithSeriesExport implements WithMultipleSheets
{
    use Exportable;

    /** @var string */
    private $format;

    /** @var ImportColumnMap */
    private $map;

    public function __construct(string $format, ImportColumnMap $map)
    {
        $this->format = $format;
        $this->map = $map;
    }

    public function sheets(): array
    {
        return [
            new ImportFormatExport($this->format, $this->map),
            new class implements FromArray, WithHeadings, WithTitle, ShouldAutoSize {
                public function array(): array
                {
                    return [];
                }

                public function headings(): array
                {
                    return ItemSeriesSheet::HEADINGS;
                }

                public function title(): string
                {
                    return ItemSeriesSheet::NAME;
                }
            },
        ];
    }
}
