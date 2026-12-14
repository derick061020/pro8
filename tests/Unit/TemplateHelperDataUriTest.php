<?php

namespace Tests\Unit;

use App\CoreFacturalo\Helpers\Template\TemplateHelper;
use Tests\TestCase;

class TemplateHelperDataUriTest extends TestCase
{
    public function test_it_returns_empty_string_when_file_is_missing(): void
    {
        $this->assertSame('', TemplateHelper::dataUri(null));
        $this->assertSame('', TemplateHelper::dataUri(''));
        $this->assertSame('', TemplateHelper::dataUri('storage/uploads/logos/missing-logo-does-not-exist.jpg'));
    }

    public function test_it_matches_the_legacy_public_path_embed(): void
    {
        $relative = 'storage/uploads/logos/template-helper-data-uri-test.png';
        $absolute = public_path($relative);
        $dir = dirname($absolute);

        if (!is_dir($dir)) {
            mkdir($dir, 0777, true);
        }

        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', true);
        file_put_contents($absolute, $png);

        try {
            $legacy = 'data:'.mime_content_type($absolute).';base64,'.base64_encode(file_get_contents($absolute));
            $uri = TemplateHelper::dataUri($relative);

            $this->assertSame($legacy, $uri);
            $this->assertSame($legacy, TemplateHelper::dataUri($absolute));
            $this->assertSame(1, preg_match('/^data:image\/(gif|jpe?g|png|webp|svg\+xml);base64,/', $uri));
        } finally {
            @unlink($absolute);
        }
    }

    public function test_it_embeds_status_images_the_same_way_templates_did(): void
    {
        $relative = 'status_images'.DIRECTORY_SEPARATOR.'anulado.png';
        $absolute = public_path($relative);
        $this->assertFileExists($absolute);

        $legacy = 'data:'.mime_content_type($absolute).';base64,'.base64_encode(file_get_contents($absolute));

        $this->assertSame($legacy, TemplateHelper::dataUri($relative));
        $this->assertSame($legacy, TemplateHelper::dataUri('status_images/anulado.png'));
        $this->assertSame($legacy, TemplateHelper::dataUri($absolute));
    }

    public function test_it_drops_establishment_logo_when_the_file_is_missing(): void
    {
        $this->assertNull(TemplateHelper::establishmentLogoForPdf(
            'storage/uploads/logos/missing-establishment-logo.jpg',
            false,
            null
        ));
    }
}
