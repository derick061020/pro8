<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\Tenant\Document;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * Descargas e impresión de la API anterior (app móvil): HTML del comprobante
 * para impresión directa, el mismo en texto plano y el PDF como archivo.
 *
 * Se usa una boleta de prueba propia (no se regenera el PDF de un comprobante
 * real). Al terminar se borran el PDF que document-file deja en storage y el
 * temporal que sirve.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Operations/DownloadsApiTest.php
 */
class DownloadsApiTest extends CrudApiTestCase
{
    use LegacyOperationsFixtures;

    /** @var Document */
    private $document;

    /** @var string[] */
    private $temp_files = [];

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpLegacyFixtures();

        // mPDF arma el comprobante completo: pasa los 128M del CLI
        $limit = ini_get('memory_limit');
        if ($limit !== '-1' && (int) $limit < 512 && preg_match('/^\d+M$/i', $limit)) {
            ini_set('memory_limit', '512M');
        }

        $this->document = $this->newDocument($this->user, 118);
    }

    protected function tearDown(): void
    {
        if ($this->document && $this->document->filename) {
            $filename = $this->document->filename;
            Storage::disk('tenant')->delete(["pdf/{$filename}.pdf", "unsigned/{$filename}.xml", "signed/{$filename}.xml"]);
        }
        foreach ($this->temp_files as $file) {
            @unlink($file);
        }

        $this->tearDownLegacyFixtures();
        parent::tearDown();
    }

    public function test_html_del_comprobante_para_impresion_directa()
    {
        $external_id = $this->document->external_id;
        // Las plantillas imprimen el correlativo con 8 dígitos
        $number = $this->document->series . '-' . str_pad((string) $this->document->number, 8, '0', STR_PAD_LEFT);

        $html = $this->api('GET', "document-print-pdf/document/{$external_id}/ticket")->assertOk()->getContent();
        $this->assertStringContainsString($number, $html);
        // Ancho del ticket de 80 mm para la impresión desde la app
        $this->assertStringContainsString('width: 78mm', $html);

        // Altura extra al final para la impresora térmica
        $extended = $this->api('GET', "document-print-pdf/document/{$external_id}/ticket/150")->assertOk()->getContent();
        $this->assertStringContainsString("<div style='height:150px'></div></body>", $extended);

        $this->api('GET', "document-print-pdf/document/{$external_id}/ticket_58")->assertOk()->assertSee('width: 56mm', false);

        $text = $this->api('GET', "document-print-pdf-text/document/{$external_id}/ticket")->assertOk()->getContent();
        $this->assertStringContainsString($number, $text);
        $this->assertStringNotContainsString('<div', $text);

        $this->assertFalse(Storage::disk('tenant')->exists("pdf/{$this->document->filename}.pdf"), 'El HTML de impresión no debe dejar un PDF guardado');

        $this->assertApiRejected($this->api('GET', 'document-print-pdf/document/no-existe/ticket'));
    }

    public function test_archivo_pdf_del_comprobante()
    {
        $response = $this->api('GET', "document-file/document/{$this->document->external_id}/a4");
        $response->assertOk();
        $this->assertInstanceOf(BinaryFileResponse::class, $response->baseResponse);
        $this->temp_files[] = $response->baseResponse->getFile()->getPathname();

        $this->assertStringContainsString('application/pdf', $response->headers->get('Content-Type'));
        $this->assertStringStartsWith('%PDF', file_get_contents($response->baseResponse->getFile()->getPathname()));
        $this->assertTrue(Storage::disk('tenant')->exists("pdf/{$this->document->filename}.pdf"));

        $this->assertApiRejected($this->api('GET', 'document-file/document/no-existe/a4'));
    }

    public function test_descargas_publicas_de_comprobante_inexistente_devuelven_404()
    {
        $missingUuid = '00000000-0000-0000-0000-000000000000';

        foreach (['pdf', 'xml', 'cdr'] as $type) {
            $this->get("/downloads/document/{$type}/{$missingUuid}")
                ->assertStatus(404);
        }
    }
}
