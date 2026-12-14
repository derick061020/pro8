<?php

namespace App\Services\Docs;

use Illuminate\Support\Facades\File;
use InvalidArgumentException;

class DocsRepository
{
    public const SCOPES = [
        'admin' => 'system',
        'app' => 'tenant',
        'usuario' => 'usuario',
        'mozo' => 'mozo',
        'vendeya' => 'vendeya',
        'movil' => 'movil',
        'devs' => 'devs',
        'api-system' => 'api/system',
        'api-tenant' => 'api/tenant',
        'novedades' => 'novedades',
    ];

    private const IMAGE_EXTENSIONS = 'png|jpg|jpeg|gif|svg|webp';

    public function __construct(private MarkdownRenderer $renderer)
    {
    }

    public function hasScope(string $scope): bool
    {
        return isset(self::SCOPES[$scope]);
    }

    public function rootPath(string $scope): string
    {
        if (!$this->hasScope($scope)) {
            throw new InvalidArgumentException("Unknown docs scope [{$scope}].");
        }

        return resource_path('docs/' . self::SCOPES[$scope]);
    }

    public function urlPrefix(string $scope): string
    {
        return match ($scope) {
            'api-system' => 'api/system',
            'api-tenant' => 'api/tenant',
            default => $scope,
        };
    }

    public function sanitize(string $path): string
    {
        $path = str_replace(['\\', "\0"], '/', $path);
        $parts = [];

        foreach (explode('/', $path) as $part) {
            if ($part === '' || $part === '.' || $part === '..') {
                continue;
            }
            $parts[] = $part;
        }

        return implode('/', $parts);
    }

    public function isHidden(string $name): bool
    {
        return str_starts_with($name, '_');
    }

    public function isHiddenPath(string $path): bool
    {
        $segments = explode('/', $this->sanitize($path));
        foreach ($segments as $segment) {
            if ($segment !== '' && $this->isHidden($segment)) {
                return true;
            }
        }

        return false;
    }

    public function find(string $scope, string $path = ''): ?array
    {
        $path = $this->sanitize($path);
        if ($path !== '' && $this->isHiddenPath($path)) {
            return null;
        }

        $root = $this->rootPath($scope);

        if (!is_dir($root)) {
            return null;
        }

        if ($path !== '' && preg_match('/\.(' . self::IMAGE_EXTENSIONS . ')$/i', $path)) {
            $full = $this->resolveInside($root, $path);
            if ($full && is_file($full)) {
                return [
                    'type' => 'image',
                    'path' => $full,
                ];
            }

            return null;
        }

        if ($path === '' || $path === 'index') {
            $indexFile = $this->resolveInside($root, 'index.md');
            if ($indexFile && is_file($indexFile)) {
                return $this->buildPagePayload($scope, '', $indexFile);
            }

            return [
                'type' => 'index',
                'path' => '',
                'categories' => $this->categories($scope),
                'tree' => $this->tree($scope),
            ];
        }

        $markdownFile = $this->resolveInside($root, $path . '.md');
        if ($markdownFile && is_file($markdownFile)) {
            return $this->buildPagePayload($scope, $path, $markdownFile);
        }

        $directory = $this->resolveInside($root, $path);
        if ($directory && is_dir($directory)) {
            $indexFile = $this->resolveInside($directory, 'index.md');
            if ($indexFile && is_file($indexFile)) {
                return $this->buildPagePayload($scope, $path, $indexFile);
            }

            $category = $this->categoryMeta($directory);

            return [
                'type' => 'directory',
                'path' => $path,
                'title' => $category['label'] ?? $this->humanize(basename($path)),
                'description' => $category['description'] ?? '',
                'items' => $this->listDirectory($scope, $path),
            ];
        }

        // Búsqueda alternativa para slugs directos o archivos en subcarpetas
        $candidateFilename = basename($path) . '.md';
        $fallback = $this->findRecursiveFile($root, $candidateFilename);
        if ($fallback && is_file($fallback)) {
            $realRoot = realpath($root);
            $realFile = realpath($fallback);
            if ($realRoot && $realFile && str_starts_with($realFile, $realRoot)) {
                $relativeFound = substr($realFile, strlen($realRoot) + 1);
                $relativeFound = preg_replace('/\.md$/i', '', str_replace('\\', '/', $relativeFound));
                return $this->buildPagePayload($scope, $relativeFound, $fallback);
            }
        }

        return null;
    }

    private function buildPagePayload(string $scope, string $path, string $markdownFile): array
    {
        $raw = File::get($markdownFile);
        $meta = $this->renderer->parseFrontMatter($raw);
        $title = $meta['title'] ?? $meta['sidebar_label'] ?? null;
        if (!$title) {
            $body = $this->renderer->stripFrontMatter($raw);
            if (preg_match('/^#\s+(.+)$/m', $body, $m)) {
                $title = trim($m[1]);
            } else {
                $title = $this->humanize(basename($path ?: $markdownFile));
            }
        }
        $imageBase = '/docs/' . $this->urlPrefix($scope);
        $directory = str_replace('\\', '/', dirname($path));
        if ($directory !== '.' && $directory !== '') {
            $imageBase .= '/' . $directory;
        }

        $description = $meta['description'] ?? '';
        if ($description === '') {
            $plain = $this->plainText($raw);
            $description = $plain !== '' ? mb_substr($plain, 0, 180) : '';
        }

        return [
            'type' => 'page',
            'path' => $path,
            'meta' => $meta,
            'title' => $title,
            'description' => $description,
            'html' => $this->renderer->render($raw, $imageBase, dirname($markdownFile)),
        ];
    }

    private function findRecursiveFile(string $dir, string $filename): ?string
    {
        if (!is_dir($dir)) {
            return null;
        }

        foreach (scandir($dir) as $item) {
            if ($item === '.' || $item === '..' || $item === 'img' || $item === '.git' || $this->isHidden($item)) {
                continue;
            }
            $full = $dir . DIRECTORY_SEPARATOR . $item;
            if (is_file($full) && $item === $filename) {
                return $full;
            }
            if (is_dir($full)) {
                $found = $this->findRecursiveFile($full, $filename);
                if ($found) {
                    return $found;
                }
            }
        }

        return null;
    }

    public function tree(string $scope): array
    {
        $root = $this->rootPath($scope);
        if (!is_dir($root)) {
            return [];
        }

        return $this->scanDirectory($scope, $root, '');
    }

    public function categories(string $scope): array
    {
        $root = $this->rootPath($scope);
        if (!is_dir($root)) {
            return [];
        }

        $categories = [];
        foreach (File::directories($root) as $directory) {
            $slug = basename($directory);
            if ($slug === 'img' || $this->isHidden($slug)) {
                continue;
            }
            $meta = $this->categoryMeta($directory);
            $categories[] = [
                'slug' => $slug,
                'path' => $slug,
                'label' => $meta['label'] ?? $this->humanize($slug),
                'position' => $meta['position'] ?? 99,
                'description' => $meta['description'] ?? '',
                'icon' => $meta['icon'] ?? null,
            ];
        }

        usort($categories, fn ($a, $b) => $a['position'] <=> $b['position']);

        return $categories;
    }

    public function allPages(string $scope): array
    {
        return $this->flattenPages($this->tree($scope));
    }

    public function searchIndex(string $scope): array
    {
        $entries = [
            [
                'title' => 'Documentación',
                'path' => '',
                'url' => '/docs',
                'section' => 'Inicio',
                'description' => 'Manuales públicos del panel, de la aplicación y de la API.',
                'text' => 'manuales públicos documentación admin app api',
                'type' => 'home',
            ],
            [
                'title' => $this->scopeTitle($scope),
                'path' => '',
                'url' => '/docs/' . $this->urlPrefix($scope),
                'section' => $this->scopeSection($scope),
                'description' => $this->scopeSearchDescription($scope),
                'text' => $this->scopeSearchText($scope),
                'type' => 'index',
            ],
        ];

        foreach ($this->allPages($scope) as $item) {
            $path = $item['path'] ?? '';
            if ($path === '') {
                continue;
            }

            $isPage = ($item['type'] ?? '') === 'page';
            $raw = '';
            if ($isPage) {
                $file = $this->resolveInside($this->rootPath($scope), $path . '.md');
                if ($file) {
                    $raw = File::get($file);
                }
            }

            $plain = $this->plainText($raw);
            $title = $item['title'] ?? $item['label'] ?? $path;
            $description = $item['description'] ?? '';
            if ($description === '' && $plain !== '') {
                $description = mb_substr($plain, 0, 180);
            }

            $entries[] = [
                'title' => $title,
                'path' => $path,
                'url' => '/docs/' . $this->urlPrefix($scope) . '/' . $path,
                'section' => $this->sectionLabel($scope, $path),
                'description' => $description,
                'text' => $plain,
                'type' => $isPage ? 'page' : 'directory',
            ];
        }

        return $entries;
    }

    public function neighbors(string $scope, string $path): array
    {
        $pages = array_values(array_filter(
            $this->allPages($scope),
            fn ($item) => ($item['type'] ?? '') === 'page'
        ));

        $index = null;
        foreach ($pages as $i => $page) {
            if (($page['path'] ?? '') === $path) {
                $index = $i;
                break;
            }
        }

        if ($index === null) {
            return ['prev' => null, 'next' => null];
        }

        $toLink = function (array $page) use ($scope) {
            $p = ltrim((string) ($page['path'] ?? ''), '/');
            return [
                'title' => $page['title'] ?? $page['label'] ?? $page['path'],
                'url' => url('/docs/' . $this->urlPrefix($scope) . ($p !== '' ? '/' . $p : '')),
            ];
        };

        return [
            'prev' => $index > 0 ? $toLink($pages[$index - 1]) : null,
            'next' => $index < count($pages) - 1 ? $toLink($pages[$index + 1]) : null,
        ];
    }

    public function lastModified(string $scope, string $relative = ''): ?int
    {
        $root = $this->rootPath($scope);
        if ($relative !== '') {
            $file = $this->resolveInside($root, $relative . '.md');
            if ($file) {
                return $this->reviewedAt($file) ?? (filemtime($file) ?: null);
            }
            $dir = $this->resolveInside($root, $relative);
            if ($dir) {
                return filemtime($dir) ?: null;
            }
        }

        $max = null;
        foreach ($this->allPages($scope) as $item) {
            $path = $item['path'] ?? '';
            if ($path === '' || ($item['type'] ?? '') !== 'page') {
                continue;
            }
            $file = $this->resolveInside($root, $path . '.md');
            if (!$file) {
                continue;
            }
            $mtime = filemtime($file);
            if ($mtime && ($max === null || $mtime > $max)) {
                $max = $mtime;
            }
        }

        return $max;
    }

    /**
     * Fecha de revisión que el autor declara en la cabecera (last_update o updated). Es estable
     * entre despliegues; la fecha del archivo cambia cada vez que se copian los archivos y
     * dejaría todo el sitemap con el mismo lastmod, que Google termina ignorando.
     */
    private function reviewedAt(string $file): ?int
    {
        $head = (string) @file_get_contents($file, false, null, 0, 1024);
        if (!preg_match('/^(?:last_update|updated):\s*"?(\d{4}-\d{2}-\d{2})"?\s*$/m', $head, $m)) {
            return null;
        }

        $time = strtotime($m[1] . ' 12:00:00');

        return ($time && $time <= time()) ? $time : null;
    }

    public function renderer(): MarkdownRenderer
    {
        return $this->renderer;
    }

    private function listDirectory(string $scope, string $relative): array
    {
        $root = $this->rootPath($scope);
        $directory = $this->resolveInside($root, $relative);
        if (!$directory || !is_dir($directory)) {
            return [];
        }

        return $this->scanDirectory($scope, $directory, $relative);
    }

    private function scanDirectory(string $scope, string $absolute, string $relative): array
    {
        $items = [];

        foreach (File::directories($absolute) as $directory) {
            $name = basename($directory);
            if ($name === 'img' || $this->isHidden($name)) {
                continue;
            }
            $childRelative = $relative === '' ? $name : "{$relative}/{$name}";
            $meta = $this->categoryMeta($directory);
            $items[] = [
                'type' => 'category',
                'slug' => $name,
                'path' => $childRelative,
                'label' => $meta['label'] ?? $this->humanize($name),
                'position' => $meta['position'] ?? 99,
                'description' => $meta['description'] ?? '',
                'icon' => $meta['icon'] ?? null,
                'collapsible' => $meta['collapsible'] ?? true,
                'children' => $this->scanDirectory($scope, $directory, $childRelative),
            ];
        }

        foreach (File::files($absolute) as $file) {
            if ($file->getExtension() !== 'md') {
                continue;
            }
            $basename = $file->getBasename('.md');
            if ($this->isHidden($basename)) {
                continue;
            }
            $childRelative = $relative === ''
                ? ($basename === 'index' ? '' : $basename)
                : ($basename === 'index' ? $relative : "{$relative}/{$basename}");
            $raw = File::get($file->getRealPath());
            $meta = $this->renderer->parseFrontMatter($raw);
            $items[] = [
                'type' => 'page',
                'icon' => TablerIcons::fromMarkdown($meta, $raw),
                'slug' => $basename,
                'path' => $childRelative,
                'label' => $meta['sidebar_label'] ?? $meta['title'] ?? $this->humanize($basename),
                'title' => $meta['title'] ?? $meta['sidebar_label'] ?? $this->humanize($basename),
                'description' => $meta['description'] ?? '',
                'position' => (int) ($meta['sidebar_position'] ?? 99),
            ];
        }

        usort($items, fn ($a, $b) => ($a['position'] ?? 99) <=> ($b['position'] ?? 99));

        return $items;
    }

    private function flattenPages(array $items): array
    {
        $pages = [];
        foreach ($items as $item) {
            if (($item['type'] ?? '') === 'page') {
                $pages[] = $item;
            }
            if (!empty($item['children'])) {
                $pages = array_merge($pages, $this->flattenPages($item['children']));
            }
            if (($item['type'] ?? '') === 'category') {
                $pages[] = [
                    'type' => 'directory',
                    'path' => $item['path'],
                    'label' => $item['label'],
                    'description' => $item['description'] ?? '',
                ];
            }
        }

        return $pages;
    }

    private function categoryMeta(string $directory): array
    {
        $jsonPath = $directory . '/_category_.json';
        if (!File::exists($jsonPath)) {
            return [];
        }

        $json = json_decode(File::get($jsonPath), true);
        if (!is_array($json)) {
            return [];
        }

        return [
            'label' => $json['label'] ?? null,
            'position' => isset($json['position']) ? (int) $json['position'] : 99,
            'description' => $json['link']['description'] ?? ($json['description'] ?? ''),
            'icon' => $json['icon'] ?? null,
            'collapsible' => array_key_exists('collapsible', $json)
                ? (bool) $json['collapsible']
                : true,
        ];
    }

    private function resolveInside(string $root, string $relative): ?string
    {
        $candidate = $root . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relative);
        $realRoot = realpath($root);
        if ($realRoot === false) {
            return null;
        }

        $realCandidate = realpath($candidate);
        if ($realCandidate === false) {
            return null;
        }

        if (strpos($realCandidate, $realRoot) !== 0) {
            return null;
        }

        return $realCandidate;
    }

    private function humanize(string $slug): string
    {
        $slug = preg_replace('/^\d+-/', '', $slug);

        return ucfirst(str_replace(['-', '_'], ' ', $slug));
    }

    private function sectionLabel(string $scope, string $path): string
    {
        $first = explode('/', $path)[0] ?? '';
        if ($first === '') {
            return $this->scopeSection($scope);
        }

        $directory = $this->rootPath($scope) . DIRECTORY_SEPARATOR . $first;
        if (is_dir($directory)) {
            $meta = $this->categoryMeta($directory);
            if (!empty($meta['label'])) {
                return $meta['label'];
            }
        }

        return $this->humanize($first);
    }

    private function scopeSection(string $scope): string
    {
        return match ($scope) {
            'app' => 'Facturador',
            'usuario' => 'Usuario',
            'mozo' => 'Mozo',
            'vendeya' => 'Vendeya',
            'movil' => 'App Búho',
            'devs' => 'Devs',
            'api-system' => 'API Admin',
            'api-tenant' => 'API Facturador',
            'novedades' => 'Novedades',
            default => 'Admin',
        };
    }

    private function scopeTitle(string $scope): string
    {
        return match ($scope) {
            'app' => 'Manual del facturador',
            'usuario' => 'Manual de usuario',
            'mozo' => 'Manual de mozo',
            'vendeya' => 'Manual de Vendeya',
            'movil' => 'Manual de la app Búho',
            'devs' => 'Desarrolladores y DevOps',
            'api-system' => 'API Administrador',
            'api-tenant' => 'API Facturador',
            'novedades' => 'Novedades de Pro 9',
            default => 'Panel de administración',
        };
    }

    private function scopeSearchDescription(string $scope): string
    {
        return match ($scope) {
            'app' => 'Guía completa del facturador para la empresa.',
            'usuario' => 'Guías paso a paso para cajeros y vendedores.',
            'mozo' => 'Guías paso a paso para mozos, caja y cocina/bar con Mozo.',
            'vendeya' => 'Guías paso a paso para vender rápido con Vendeya: productos, carrito, cobro y ajustes.',
            'movil' => 'Guías paso a paso para vender desde el celular con la app Búho, en sus versiones Lite y Pro.',
            'devs' => 'Guías técnicas, despliegue, operaciones de servidor, DevOps y plugins.',
            'api-system' => 'Referencia de la API central y de administración.',
            'api-tenant' => 'Referencia de la API del facturador: comprobantes, clientes, productos e inventario.',
            'novedades' => 'Novedades, mejoras y cambios recientes en Facturador Pro 9.',
            default => 'Guías para operar el panel reseller.',
        };
    }

    private function scopeSearchText(string $scope): string
    {
        return match ($scope) {
            'app' => 'manual uso facturador ventas compras inventario reportes clientes',
            'usuario' => 'manual usuario cajero vendedor caja pos venta cobro boleta factura nota de venta',
            'mozo' => 'manual mozo mesero restaurante mozo.pe mesas comanda cocina bar pedido cuenta salon',
            'vendeya' => 'manual vendeya vende ya punto de venta pos venta rapida autoservicio caja cobro boleta factura nota de venta',
            'movil' => 'manual app movil celular android iphone buho lite pro vender offline sin internet nota de venta boleta factura caja',
            'devs' => 'desarrolladores devops servidor despliegue docker linux migracion base de datos plugins bash terminal',
            'api-system' => 'api administrador system login tenants planes reseller whatsapp bearer token',
            'api-tenant' => 'api facturador tenant documentos factura boleta guia cotizacion cliente producto inventario bearer',
            'novedades' => 'novedades cambios actualizaciones cronologia mejoras pro9',
            default => 'panel administración reseller empresas planes pagos',
        };
    }

    private function plainText(string $raw): string
    {
        if ($raw === '') {
            return '';
        }

        $body = $this->renderer->stripFrontMatter($raw);
        $body = preg_replace('/:::\w+.*$/m', '', $body);
        $body = preg_replace('/!\[[^\]]*\]\([^)]+\)/', ' ', $body);
        $body = preg_replace('/\[([^\]]+)\]\([^)]+\)/', '$1', $body);
        $body = preg_replace('/^#+\s+/m', '', $body);
        $body = preg_replace('/[`*_>~|-]/', ' ', $body);
        $body = preg_replace('/\s+/', ' ', $body);

        return trim(mb_substr($body, 0, 4000));
    }
}
