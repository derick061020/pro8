<?php

namespace Tests\Feature\Storage;

use App\CoreFacturalo\Helpers\Storage\StoragePermission;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Tests\TestCase;

class StoragePermissionTest extends TestCase
{
    private string $root;

    protected function setUp(): void
    {
        parent::setUp();

        if (function_exists('posix_geteuid') && posix_geteuid() === 0) {
            $this->markTestSkipped('Como root los permisos no se aplican: los tests no son significativos.');
        }

        $this->root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'perm_test_' . uniqid();
        mkdir($this->root, 0775, true);

        config(['filesystems.disks.perm_test' => ['driver' => 'local', 'root' => $this->root]]);
        Storage::forgetDisk('perm_test');
    }

    protected function tearDown(): void
    {
        if (isset($this->root) && is_dir($this->root)) {
            exec('chmod -R u+rwx ' . escapeshellarg($this->root) . ' && rm -rf ' . escapeshellarg($this->root));
        }

        parent::tearDown();
    }

    private function makeFile(string $relative, string $content = 'contenido PDF'): string
    {
        $absolute = $this->root . DIRECTORY_SEPARATOR . $relative;
        @mkdir(dirname($absolute), 0775, true);
        file_put_contents($absolute, $content);

        return $absolute;
    }

    private function streamed($response): string
    {
        ob_start();
        $response->sendContent();

        return ob_get_clean();
    }

    public function test_get_corrige_archivo_sin_lectura_y_reintenta(): void
    {
        $file = $this->makeFile('pdf/F001-1.pdf');
        chmod($file, 0000);

        $this->assertSame('contenido PDF', StoragePermission::get('perm_test', 'pdf/F001-1.pdf'));
        $this->assertTrue(is_readable($file));
    }

    public function test_download_corrige_archivo_sin_lectura_antes_de_enviar(): void
    {
        $file = $this->makeFile('signed/F001-1.xml', '<xml/>');
        chmod($file, 0200);

        $response = StoragePermission::download('perm_test', 'signed/F001-1.xml');

        $this->assertSame('<xml/>', $this->streamed($response));
    }

    public function test_download_corrige_carpeta_que_no_se_puede_recorrer(): void
    {
        $file = $this->makeFile('cdr/R-F001-1.zip', 'zip');
        chmod(dirname($file), 0600);

        $response = StoragePermission::download('perm_test', 'cdr/R-F001-1.zip');

        $this->assertSame('zip', $this->streamed($response));
    }

    public function test_get_de_archivo_inexistente_no_entra_en_bucle(): void
    {
        $this->assertNull(StoragePermission::get('perm_test', 'pdf/no-existe.pdf'));
    }

    public function test_file_corrige_archivo_fijo_sin_lectura(): void
    {
        $file = $this->makeFile('preprintedpdf/plantilla.pdf', 'pdf fijo');
        chmod($file, 0000);

        $response = StoragePermission::file($file, ['Content-Type' => 'application/pdf'], $this->root);

        $this->assertInstanceOf(BinaryFileResponse::class, $response);
        $this->assertTrue(is_readable($file));
    }

    public function test_download_file_corrige_carpetas_hasta_la_raiz(): void
    {
        $file = $this->makeFile('formats/sub/formato.xlsx', 'xlsx');
        chmod(dirname($file), 0600);
        chmod(dirname($file, 2), 0600);

        $response = StoragePermission::downloadFile($file, 'formato.xlsx', [], 'attachment', $this->root);

        $this->assertInstanceOf(BinaryFileResponse::class, $response);
        $this->assertTrue(is_readable($file));
    }

    public function test_download_file_avisa_si_el_archivo_no_existe(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('no existe en el servidor');

        StoragePermission::downloadFile($this->root . '/no-existe.txt', 'x.txt');
    }
}
