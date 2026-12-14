<?php

namespace Tests\Unit;

use App\Services\SeriesCodeGenerator;
use PHPUnit\Framework\TestCase;

/**
 * Series que puede usar una empresa NRUS: boleta, sus notas de crédito y débito
 * (RS 340-2017/SUNAT) y nota de venta. Nunca factura ni notas de factura.
 */
class NrusSeriesRulesTest extends TestCase
{
    public function test_nrus_document_types_include_receipt_notes()
    {
        $this->assertSame(['03', '07', '08', '80'], SeriesCodeGenerator::nrusDocumentTypeIds());
    }

    public function test_nrus_default_series_include_receipt_note_series()
    {
        $numbers = array_column(SeriesCodeGenerator::defaultTenantSeries(1, true), 'number');

        $this->assertSame(['BB01', 'BC01', 'BD01', 'NV01'], $numbers);
    }

    public function test_nrus_catalog_only_offers_receipt_notes()
    {
        $keys = array_column(SeriesCodeGenerator::availableTypes(true), 'key');

        $this->assertSame(['receipt', 'credit_note_receipt', 'debit_note_receipt', 'sale_note'], $keys);
    }

    /**
     * @dataProvider seriesProvider
     */
    public function test_nrus_allows_series($document_type_id, $number, $expected)
    {
        $this->assertSame($expected, SeriesCodeGenerator::nrusAllowsSeries($document_type_id, $number));
    }

    public static function seriesProvider(): array
    {
        return [
            'boleta'                      => ['03', 'BB01', true],
            'nota de venta'               => ['80', 'NV01', true],
            'nota de crédito de boleta'   => ['07', 'BC01', true],
            'nota de débito de boleta'    => ['08', 'BD01', true],
            'serie antigua de boleta'     => ['07', 'B001', true],
            'minúsculas'                  => ['08', 'bd01', true],
            'nota de crédito de factura'  => ['07', 'FC01', false],
            'nota de débito de factura'   => ['08', 'FD01', false],
            'serie antigua de factura'    => ['07', 'F001', false],
            'factura'                     => ['01', 'FF01', false],
            'guía de remisión'            => ['09', 'TT01', false],
        ];
    }
}
