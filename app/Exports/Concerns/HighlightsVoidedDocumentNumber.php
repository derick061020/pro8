<?php

namespace App\Exports\Concerns;

use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\RichText\RichText;

trait HighlightsVoidedDocumentNumber
{
    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();

                foreach ($sheet->getRowIterator() as $row) {
                    $cells = $row->getCellIterator();
                    $cells->setIterateOnlyExistingCells(true);

                    foreach ($cells as $cell) {
                        $value = $cell->getValue();
                        if (!is_string($value) || !preg_match('/^(.*) \((anulada|anulado)\)$/u', $value, $matches)) {
                            continue;
                        }

                        $rich = new RichText();
                        $rich->createText($matches[1]);
                        $mark = $rich->createTextRun(' (' . $matches[2] . ')');
                        $mark->getFont()->getColor()->setRGB('FF0000');
                        $cell->setValue($rich);
                    }
                }
            },
        ];
    }
}
