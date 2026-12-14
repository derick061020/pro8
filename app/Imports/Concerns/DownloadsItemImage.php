<?php

namespace App\Imports\Concerns;

use Exception;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Modules\Finance\Helpers\UploadFileHelper;
use Throwable;

/**
 * Descarga la imagen de un producto desde una URL del Excel y genera sus
 * versiones mediana y pequeña.
 *
 * - Una URL que no se puede descargar o que no es una imagen es un error con
 *   un mensaje claro (antes se mostraba el aviso de PHP o se ignoraba).
 * - Tiempo de espera acotado y como máximo 3 redirecciones.
 * - No descarga de direcciones de red interna (localhost, 10.x, 192.168.x...),
 *   salvo que excel.imports.image_url_allow_private lo permita.
 * - Los archivos guardados se recuerdan para borrarlos si la fila se revierte.
 */
trait DownloadsItemImage
{
    /** @var array<int, string> archivos guardados desde el último keepDownloadedImages() */
    protected $downloaded_images = [];

    /**
     * @return array{image: string, image_medium: string, image_small: string}|null
     *         null si la celda está vacía
     *
     * @throws Exception
     */
    protected function downloadItemImage($image_url, $description): ?array
    {
        $image_url = trim((string) $image_url);

        if ($image_url === '') {
            return null;
        }

        if (!filter_var($image_url, FILTER_VALIDATE_URL)) {
            throw new Exception("La URL de imagen \"{$image_url}\" no es válida");
        }

        $content = $this->fetchItemImage($image_url);

        $info = @getimagesizefromstring($content);
        $extensions = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_GIF => 'gif', IMAGETYPE_WEBP => 'webp', IMAGETYPE_BMP => 'bmp'];

        if (!$info || !isset($extensions[$info[2]])) {
            throw new Exception("La URL \"{$image_url}\" no devuelve una imagen (JPG, PNG, GIF, WEBP o BMP)");
        }

        UploadFileHelper::checkIfImageCanBeProcessed($content);

        $directory = 'public' . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'items' . DIRECTORY_SEPARATOR;
        $extension = $extensions[$info[2]];

        // Sufijo aleatorio: dos filas con la misma descripción en el mismo segundo no se pisan
        $base = Str::limit(Str::slug((string) $description) ?: 'producto', 80, '') . '-' . date('YmdHis') . '-' . Str::lower(Str::random(6));

        $files = [
            'image' => "{$base}.{$extension}",
            'image_medium' => "{$base}_medium.{$extension}",
            'image_small' => "{$base}_small.{$extension}",
        ];

        $this->storeItemImage($directory . $files['image'], $content);

        foreach (['image_medium' => 512, 'image_small' => 256] as $field => $width) {
            $resized = \Image::make($content)
                ->resize($width, null, function ($constraint) {
                    $constraint->aspectRatio();
                    $constraint->upsize();
                })
                ->stream();

            $this->storeItemImage($directory . $files[$field], $resized);
        }

        return $files;
    }

    /**
     * Las imágenes guardadas hasta ahora ya quedaron asociadas: no se borran.
     */
    protected function keepDownloadedImages(): void
    {
        $this->downloaded_images = [];
    }

    /**
     * Borra las imágenes guardadas desde el último keepDownloadedImages()
     * (la fila o la importación que las usaba se revirtió).
     */
    protected function discardDownloadedImages(): void
    {
        foreach ($this->downloaded_images as $path) {
            try {
                Storage::delete($path);
            } catch (Throwable $e) {
                // Si no se puede borrar solo queda un archivo sin usar
            }
        }

        $this->downloaded_images = [];
    }

    private function storeItemImage(string $path, $content): void
    {
        Storage::put($path, $content);
        $this->downloaded_images[] = $path;
    }

    /**
     * @throws Exception
     */
    private function fetchItemImage(string $image_url): string
    {
        $url = $image_url;

        for ($redirects = 0; $redirects <= 3; $redirects++) {
            $this->assertPublicImageUrl($url, $image_url);

            try {
                $response = Http::connectTimeout(5)
                    ->timeout(20)
                    ->withoutRedirecting()
                    ->get($url);
            } catch (Throwable $e) {
                throw new Exception("No se pudo descargar la imagen de \"{$image_url}\": el servidor no responde");
            }

            if ($response->redirect()) {
                $location = $response->header('Location');

                if (!$location) {
                    break;
                }

                $url = $this->absoluteImageUrl($url, $location);
                continue;
            }

            if (!$response->successful()) {
                throw new Exception("No se pudo descargar la imagen de \"{$image_url}\": el servidor respondió con el código {$response->status()}");
            }

            $content = $response->body();

            if ($content === '') {
                throw new Exception("La URL \"{$image_url}\" no devolvió ningún archivo");
            }

            if (strlen($content) > 10 * 1024 * 1024) {
                throw new Exception("La imagen de \"{$image_url}\" pesa más de 10 MB");
            }

            return $content;
        }

        throw new Exception("No se pudo descargar la imagen de \"{$image_url}\": demasiadas redirecciones");
    }

    /**
     * Solo http(s) y hacia direcciones públicas: la URL la escribe el usuario
     * y la descarga la hace el servidor.
     *
     * @throws Exception
     */
    private function assertPublicImageUrl(string $url, string $original): void
    {
        $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
        $host = trim((string) parse_url($url, PHP_URL_HOST), '[]');

        if (!in_array($scheme, ['http', 'https'], true) || $host === '') {
            throw new Exception("La URL de imagen \"{$original}\" debe empezar con http:// o https://");
        }

        if (config('excel.imports.image_url_allow_private', false)) {
            return;
        }

        if (filter_var($host, FILTER_VALIDATE_IP)) {
            $ips = [$host];
        } else {
            $ips = gethostbynamel($host) ?: [];

            foreach (@dns_get_record($host, DNS_AAAA) ?: [] as $record) {
                if (!empty($record['ipv6'])) {
                    $ips[] = $record['ipv6'];
                }
            }
        }

        if (count($ips) === 0) {
            throw new Exception("No se pudo descargar la imagen de \"{$original}\": no se encontró el servidor");
        }

        foreach ($ips as $ip) {
            if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
                throw new Exception("La URL de imagen \"{$original}\" apunta a una red interna y no se puede descargar");
            }
        }
    }

    private function absoluteImageUrl(string $base, string $location): string
    {
        if (preg_match('#^https?://#i', $location)) {
            return $location;
        }

        $parts = parse_url($base);
        $origin = $parts['scheme'] . '://' . $parts['host'] . (isset($parts['port']) ? ':' . $parts['port'] : '');

        if (strpos($location, '//') === 0) {
            return $parts['scheme'] . ':' . $location;
        }

        if (strpos($location, '/') === 0) {
            return $origin . $location;
        }

        $path = isset($parts['path']) ? preg_replace('#/[^/]*$#', '/', $parts['path']) : '/';

        return $origin . $path . $location;
    }
}
