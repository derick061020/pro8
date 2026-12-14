<?php

namespace Tests\Feature\Inventory;

use App\Http\Controllers\Tenant\ItemController;
use Illuminate\Http\Request;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Tests\TestCase;

class ItemsImportTemplateTest extends TestCase
{
    public function test_download_template_excludes_series_sheet_by_default(): void
    {
        $spreadsheet = $this->downloadTemplate(false);

        $this->assertSame(1, $spreadsheet->getSheetCount());
        $spreadsheet->disconnectWorksheets();
    }

    public function test_download_template_includes_series_sheet_when_requested(): void
    {
        $spreadsheet = $this->downloadTemplate(true);

        $this->assertSame(2, $spreadsheet->getSheetCount());
        $this->assertSame('Series', $spreadsheet->getSheetNames()[1]);
        $this->assertSame('BI001', $spreadsheet->getSheet(0)->getCell('B2')->getValue());
        $this->assertSame(3, $spreadsheet->getSheet(0)->getCell('L2')->getValue());
        $this->assertSame([
            'Código interno', 'Serie', 'Estado', 'Fecha',
        ], $spreadsheet->getSheetByName('Series')->rangeToArray('A1:D1')[0]);
        $this->assertSame(4, $spreadsheet->getSheetByName('Series')->getHighestRow());
        $this->assertSame('2026-01-01', $spreadsheet->getSheetByName('Series')->getCell('D2')->getFormattedValue());
        $spreadsheet->disconnectWorksheets();
    }

    private function downloadTemplate(bool $withSeries)
    {
        $request = Request::create('/items/import/template', 'GET', ['series' => $withSeries]);
        $response = (new ItemController())->downloadImportTemplate($request);
        $path = tempnam(sys_get_temp_dir(), 'items-template-');

        ob_start();
        $response->sendContent();
        file_put_contents($path, ob_get_clean());

        try {
            return IOFactory::load($path);
        } finally {
            @unlink($path);
        }
    }
}
