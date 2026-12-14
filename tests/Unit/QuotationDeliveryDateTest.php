<?php

namespace Tests\Unit;

use App\Models\Tenant\Quotation;
use Carbon\Carbon;
use Tests\TestCase;

class QuotationDeliveryDateTest extends TestCase
{
    /** @test */
    public function it_returns_null_when_delivery_date_is_empty()
    {
        $quotation = new Quotation();
        $this->assertNull($quotation->getFormattedDeliveryDate());

        $quotation->delivery_date = '';
        $this->assertNull($quotation->getFormattedDeliveryDate());
    }

    /** @test */
    public function it_calculates_date_when_delivery_date_is_numeric_days()
    {
        $quotation = new Quotation();
        $quotation->delivery_date = '5';

        $dateOfIssue = Carbon::parse('2026-11-14');
        $this->assertSame('19-11-2026', $quotation->getFormattedDeliveryDate($dateOfIssue));

        // integer value
        $quotation->delivery_date = 10;
        $this->assertSame('24-11-2026', $quotation->getFormattedDeliveryDate($dateOfIssue));
    }

    /** @test */
    public function it_formats_valid_date_strings_as_d_m_y()
    {
        $quotation = new Quotation();
        $quotation->delivery_date = '2026-11-20';

        $this->assertSame('20-11-2026', $quotation->getFormattedDeliveryDate());
    }

    /** @test */
    public function it_returns_raw_text_for_non_numeric_and_free_text()
    {
        $quotation = new Quotation();
        $quotation->delivery_date = 'Inmediato';
        $this->assertSame('Inmediato', $quotation->getFormattedDeliveryDate());

        $quotation->delivery_date = '3 a 5 días hábiles';
        $this->assertSame('3 a 5 días hábiles', $quotation->getFormattedDeliveryDate());

        $quotation->delivery_date = 'Contra entrega';
        $this->assertSame('Contra entrega', $quotation->getFormattedDeliveryDate());
    }
}

