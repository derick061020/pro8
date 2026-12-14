<?php

namespace App\Services\Docs;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

/**
 * Íconos Tabler como SVG en línea para la documentación pública.
 *
 * La doc no carga la fuente de íconos: se toma el trazo de public/json/tabler-icons.json,
 * el mismo catálogo que usa el selector de íconos del sistema.
 */
class TablerIcons
{
    /** @var array<string, string>|null nombre => trazo SVG */
    private static ?array $paths = null;

    public static function svg(?string $name, int $size = 20): ?string
    {
        if (!$name) {
            return null;
        }

        $path = self::paths()[$name] ?? null;
        if ($path === null) {
            return null;
        }

        return '<svg xmlns="http://www.w3.org/2000/svg" width="' . $size . '" height="' . $size . '"'
            . ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"'
            . ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $path . '</svg>';
    }

    /**
     * Ícono de una página: el campo icon del frontmatter o, si no hay, el
     * <i class="ti ti-..."> del primer título.
     */
    public static function fromMarkdown(array $meta, string $raw): ?string
    {
        if (!empty($meta['icon'])) {
            return preg_replace('/^ti-/', '', trim($meta['icon']));
        }

        if (preg_match('/^#\s+<i class="ti ti-([a-z0-9-]+)"/m', $raw, $match)) {
            return $match[1];
        }

        return self::forEndpoint($meta['title'] ?? '', $raw);
    }

    /** Verbo con que empieza el título de un endpoint => ícono */
    private const ENDPOINT_VERBS = [
        'listar' => 'list',
        'ver' => 'eye',
        'obtener' => 'eye',
        'consultar' => 'search',
        'buscar' => 'search',
        'crear' => 'circle-plus',
        'registrar' => 'circle-plus',
        'agregar' => 'circle-plus',
        'emitir' => 'file-invoice',
        'generar' => 'file-plus',
        'editar' => 'pencil',
        'actualizar' => 'pencil',
        'cambiar' => 'pencil',
        'configurar' => 'adjustments',
        'guardar' => 'device-floppy',
        'eliminar' => 'trash',
        'anular' => 'ban',
        'enviar' => 'send',
        'solicitar' => 'send',
        'descargar' => 'download',
        'subir' => 'upload',
        'importar' => 'upload',
        'exportar' => 'download',
        'verificar' => 'circle-check',
        'validar' => 'circle-check',
        'marcar' => 'circle-check',
        'activar' => 'toggle-right',
        'desactivar' => 'toggle-right',
        'reporte' => 'report-analytics',
    ];

    /**
     * Las páginas de la API no llevan ícono propio: se toma del verbo del título
     * ("Listar…", "Eliminar…") o, si no se reconoce, del método HTTP.
     */
    private static function forEndpoint(string $title, string $raw): ?string
    {
        if (!preg_match('/docs-http-method--(get|post|put|patch|delete)\b/', $raw, $method)) {
            return null;
        }

        $verb = Str::lower(Str::ascii(strtok(trim($title), ' :') ?: ''));

        return self::ENDPOINT_VERBS[$verb] ?? 'http-' . $method[1];
    }

    private static function paths(): array
    {
        if (self::$paths !== null) {
            return self::$paths;
        }

        self::$paths = [];
        $file = public_path('json/tabler-icons.json');
        if (!File::exists($file)) {
            return self::$paths;
        }

        $json = json_decode(File::get($file), true);
        foreach ($json['icons'] ?? [] as $icon) {
            if (isset($icon['n'], $icon['s'])) {
                self::$paths[$icon['n']] = $icon['s'];
            }
        }

        return self::$paths;
    }
}
