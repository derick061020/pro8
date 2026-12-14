<?php

namespace App\Exports;

use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;

/**
 * Genera la plantilla de importación con exactamente las columnas que el
 * usuario eligió y en el orden en que las ordenó.
 */
class ImportFormatExport implements FromArray, WithHeadings, ShouldAutoSize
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

    public function array(): array
    {
        return [];
    }

    public function headings(): array
    {
        $labels = ImportColumnCatalog::labels($this->format);

        return array_map(function ($key) use ($labels) {
            return $labels[$key] ?? $key;
        }, $this->map->keys());
    }
}
