<?php

namespace App\CoreFacturalo\Helpers\Storage;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

/**
 * Descargas a prueba de permisos del servidor.
 *
 * Los archivos que crean procesos de consola (cron, colas, artisan como root)
 * pueden quedar sin lectura para el usuario de PHP-FPM. Antes de servir un
 * archivo se verifica que sea legible; si no lo es se intenta corregir el
 * permiso (chmod y, si PHP corre como root, chown) y se vuelve a intentar
 * una vez. Si aun así falla, se lanza un error claro en vez de devolver un
 * archivo vacío o corrupto.
 */
class StoragePermission
{
    public const FILE_MODE = 0664;
    public const DIR_MODE = 0775;

    /* ---------------------------------------------------------------------
     | Tipo A: archivos guardados en un disco de Storage (tenant, local...)
     * ------------------------------------------------------------------- */

    /**
     * Storage::disk($disk)->download() verificando permisos antes de enviar.
     */
    public static function download(string $disk, string $path, ?string $name = null, array $headers = []): StreamedResponse
    {
        self::ensureDiskFileReadable($disk, $path);

        return Storage::disk($disk)->download($path, $name, $headers);
    }

    /**
     * Storage::disk($disk)->get() con corrección de permisos y un reintento.
     */
    public static function get(string $disk, string $path)
    {
        $storage = Storage::disk($disk);
        $absolute = self::localPath($disk, $path);

        if ($absolute !== null && file_exists($absolute) && !is_readable($absolute)) {
            self::ensureReadable($absolute, self::diskRoot($disk));
        }

        try {
            $content = $storage->get($path);
        } catch (Throwable $e) {
            $content = null;
        }

        if ($content !== null || $absolute === null || !file_exists($absolute)) {
            return $content;
        }

        // Existe pero no se pudo leer: corregir permisos y reintentar una vez.
        self::ensureReadable($absolute, self::diskRoot($disk));
        $content = $storage->get($path);

        if ($content === null) {
            self::fail($absolute);
        }

        return $content;
    }

    /**
     * Verifica (y corrige si hace falta) que un archivo de un disco sea legible.
     * Para discos no locales (S3, etc.) no hace nada.
     */
    public static function ensureDiskFileReadable(string $disk, string $path): void
    {
        $absolute = self::localPath($disk, $path);

        if ($absolute === null) {
            return;
        }

        if (!file_exists($absolute)) {
            // Puede ser que la carpeta no se pueda recorrer: corregirla y volver a mirar.
            self::ensureReadable($absolute, self::diskRoot($disk));
            if (!file_exists($absolute)) {
                return; // que Storage lance su "file not found" habitual
            }
        }

        if (!self::ensureReadable($absolute, self::diskRoot($disk))) {
            self::fail($absolute);
        }
    }

    /* ---------------------------------------------------------------------
     | Tipo B: archivos fijos servidos por ruta absoluta
     | (formatos, plantillas preimpresas, imágenes de ayuda...)
     * ------------------------------------------------------------------- */

    /**
     * response()->file() verificando que el archivo sea legible.
     * $root: carpeta base hasta donde se revisan/corrigen las carpetas padre.
     */
    public static function file(string $path, array $headers = [], ?string $root = null): BinaryFileResponse
    {
        if (!self::ensureReadable($path, $root)) {
            self::fail($path);
        }

        return response()->file($path, $headers);
    }

    /**
     * response()->download() verificando que el archivo sea legible.
     */
    public static function downloadFile(string $path, ?string $name = null, array $headers = [], string $disposition = 'attachment', ?string $root = null): BinaryFileResponse
    {
        if (!self::ensureReadable($path, $root)) {
            self::fail($path);
        }

        return response()->download($path, $name, $headers, $disposition);
    }

    /* ---------------------------------------------------------------------
     | Núcleo
     * ------------------------------------------------------------------- */

    /**
     * Deja legible un archivo y recorribles sus carpetas (hasta $stopAt).
     * Devuelve true si al final el archivo se puede leer.
     */
    public static function ensureReadable(string $absolutePath, ?string $stopAt = null): bool
    {
        clearstatcache(true, $absolutePath);

        if (is_file($absolutePath) && is_readable($absolutePath)) {
            return true;
        }

        $fixed = [];
        foreach (self::parentDirectories($absolutePath, $stopAt) as $directory) {
            if (is_dir($directory) && (!is_readable($directory) || !is_executable($directory))) {
                if (self::fixPermissions($directory, self::DIR_MODE)) {
                    $fixed[] = $directory;
                }
            }
        }

        clearstatcache(true, $absolutePath);

        if (is_file($absolutePath) && !is_readable($absolutePath)) {
            if (self::fixPermissions($absolutePath, self::FILE_MODE)) {
                $fixed[] = $absolutePath;
            }
            clearstatcache(true, $absolutePath);
        }

        $readable = is_file($absolutePath) && is_readable($absolutePath);

        if ($fixed !== [] || (file_exists($absolutePath) && !$readable)) {
            Log::warning('StoragePermission: permisos de lectura corregidos para descarga', [
                'path' => $absolutePath,
                'fixed' => $fixed,
                'readable' => $readable,
                'owner' => self::ownerName($absolutePath),
                'php_user' => self::phpUser(),
            ]);
        }

        return $readable;
    }

    private static function fixPermissions(string $path, int $mode): bool
    {
        $ok = @chmod($path, $mode);

        if (!$ok && self::runningAsRoot()) {
            $user = self::webUser();
            if ($user !== null) {
                @chown($path, $user);
                @chgrp($path, $user);
                $ok = @chmod($path, $mode);
            }
        }

        clearstatcache(true, $path);

        return $ok;
    }

    private static function localPath(string $disk, string $path): ?string
    {
        try {
            if (config("filesystems.disks.{$disk}.driver", 'local') !== 'local') {
                return null;
            }

            return Storage::disk($disk)->path($path);
        } catch (Throwable $e) {
            return null;
        }
    }

    private static function diskRoot(string $disk): ?string
    {
        $root = config("filesystems.disks.{$disk}.root");

        return $root ? rtrim($root, DIRECTORY_SEPARATOR) : storage_path();
    }

    /**
     * Carpetas desde la más cercana a $stopAt (incluida) hasta la del archivo.
     */
    private static function parentDirectories(string $absolutePath, ?string $stopAt): array
    {
        $stopAt = rtrim($stopAt ?? dirname($absolutePath), DIRECTORY_SEPARATOR);
        $directories = [];
        $current = dirname($absolutePath);

        while ($current !== '' && $current !== DIRECTORY_SEPARATOR && $current !== '.') {
            $directories[] = $current;
            if ($current === $stopAt || strpos($current, $stopAt) !== 0) {
                break;
            }
            $current = dirname($current);
        }

        return array_reverse($directories);
    }

    private static function fail(string $absolutePath): void
    {
        if (!file_exists($absolutePath)) {
            throw new RuntimeException(sprintf('El archivo "%s" no existe en el servidor.', basename($absolutePath)));
        }

        Log::error('StoragePermission: el servidor no puede leer el archivo a descargar', [
            'path' => $absolutePath,
            'owner' => self::ownerName($absolutePath),
            'perms' => substr(sprintf('%o', fileperms($absolutePath)), -4),
            'php_user' => self::phpUser(),
        ]);

        throw new RuntimeException(sprintf(
            'El archivo "%s" no tiene permisos de lectura para el servidor y no se pudieron corregir automáticamente. Ejecute en el servidor: chown -R www-data:www-data storage && chmod -R 775 storage',
            basename($absolutePath),
        ));
    }

    private static function runningAsRoot(): bool
    {
        return function_exists('posix_geteuid') && posix_geteuid() === 0;
    }

    private static function webUser(): ?string
    {
        $user = config('filesystems.web_user', 'www-data');

        return $user ?: null;
    }

    private static function phpUser(): ?string
    {
        if (function_exists('posix_geteuid') && function_exists('posix_getpwuid')) {
            $info = @posix_getpwuid(posix_geteuid());
            return $info['name'] ?? (string) posix_geteuid();
        }

        return get_current_user() ?: null;
    }

    private static function ownerName(string $path): ?string
    {
        if (!file_exists($path)) {
            return null;
        }

        $uid = @fileowner($path);
        if ($uid === false) {
            return null;
        }

        if (function_exists('posix_getpwuid')) {
            $info = @posix_getpwuid($uid);
            return $info['name'] ?? (string) $uid;
        }

        return (string) $uid;
    }
}
