<?php

namespace Tests\Unit;

use App\CoreFacturalo\Helpers\Template\TemplateHelper;
use PHPUnit\Framework\TestCase;

class TemplateHelperPdfLogoTest extends TestCase
{
    public function test_it_ignores_document_snapshot_when_live_establishment_has_no_logo(): void
    {
        $snapshot = 'storage/uploads/logos/establishment_0000_old.jpg';

        $this->assertNull(TemplateHelper::pickEstablishmentLogo($snapshot, true, null));
        $this->assertNull(TemplateHelper::pickEstablishmentLogo($snapshot, true, ''));
    }

    public function test_it_uses_live_establishment_logo_when_present(): void
    {
        $this->assertSame(
            'storage/uploads/logos/sucursal.jpg',
            TemplateHelper::pickEstablishmentLogo('storage/uploads/logos/old.jpg', true, 'storage/uploads/logos/sucursal.jpg')
        );
    }

    public function test_it_keeps_snapshot_when_live_establishment_is_unknown(): void
    {
        $snapshot = 'storage/uploads/logos/establishment_0000_old.jpg';

        $this->assertSame($snapshot, TemplateHelper::pickEstablishmentLogo($snapshot, false, null));
        $this->assertNull(TemplateHelper::pickEstablishmentLogo(null, false, null));
    }

    public function test_it_normalizes_filename_only_logo_paths(): void
    {
        $this->assertSame(
            'storage/uploads/logos/logo.jpg',
            TemplateHelper::normalizeEstablishmentLogoPath('logo.jpg')
        );
        $this->assertSame(
            'storage/uploads/logos/establishment.jpg',
            TemplateHelper::normalizeEstablishmentLogoPath('storage/uploads/logos/establishment.jpg')
        );
    }
}
