<?php

namespace App\Console\Commands;

use App\Services\Docs\DocsRepository;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class LintDocsCommand extends Command
{
    protected $signature = 'docs:lint {scope?* : Manuales a revisar (admin, app, devs…). Sin valor revisa todos}';

    protected $description = 'Revisa las guías del manual público: front matter, enlaces internos, anclas, imágenes y dominios retirados';

    // Dominios que ya no deben aparecer en las guías
    private const RETIRED_HOSTS = ['manual.pro8.uio.la'];

    private array $headingCache = [];

    public function handle(): int
    {
        $scopes = $this->argument('scope') ?: array_keys($this->markdownScopes());
        $issues = [];

        foreach ($scopes as $scope) {
            if (!isset($this->markdownScopes()[$scope])) {
                $this->error("Manual desconocido: {$scope}");
                return 1;
            }

            $root = resource_path('docs/' . $this->markdownScopes()[$scope]);
            foreach (File::allFiles($root) as $file) {
                $relative = str_replace('\\', '/', $file->getRelativePathname());
                if ($file->getExtension() !== 'md' || $this->isHiddenDoc($relative)) {
                    continue;
                }
                foreach ($this->lintFile($file->getRealPath()) as $problem) {
                    $issues[] = [$scope . '/' . $relative, $problem];
                }
            }
        }

        if ($issues === []) {
            $this->info('Sin problemas.');
            return 0;
        }

        $this->table(['Guía', 'Problema'], $issues);
        $this->error(count($issues) . ' problemas.');

        return 1;
    }

    private function lintFile(string $path): array
    {
        $raw = File::get($path);
        $problems = [];

        $frontMatter = preg_match('/\A---\R(.*?)\R---/s', $raw, $m) ? $m[1] : null;
        if ($frontMatter === null || !preg_match('/^title:\s*\S/m', $frontMatter)) {
            $problems[] = 'Falta title en el front matter';
        }
        if ($frontMatter === null || !preg_match('/^description:\s*\S/m', $frontMatter)) {
            $problems[] = 'Falta description en el front matter';
        }

        // Los bloques de código pueden mostrar enlaces o rutas de ejemplo: no se revisan
        $body = preg_replace('/^(```|~~~).*?^\1/ms', '', $raw);

        foreach (self::RETIRED_HOSTS as $host) {
            if (str_contains($body, $host)) {
                $problems[] = "Enlace a dominio retirado: {$host}";
            }
        }

        preg_match_all('/\]\(([^)\s]+)(?:\s+"[^"]*")?\)|src="([^"]+)"/', $body, $links, PREG_SET_ORDER);
        foreach ($links as $link) {
            $target = html_entity_decode($link[1] !== '' ? $link[1] : $link[2]);
            if ($problem = $this->checkTarget($target, $path)) {
                $problems[] = $problem;
            }
        }

        return array_values(array_unique($problems));
    }

    private function checkTarget(string $target, string $sourcePath): ?string
    {
        if (preg_match('#^(https?:|mailto:|tel:|data:)#', $target)) {
            return null;
        }

        if (str_starts_with($target, '#')) {
            return $this->hasAnchor($sourcePath, substr($target, 1)) ? null : "Ancla inexistente: {$target}";
        }

        if (preg_match('#^(\./)?img/([^?\#]+)#', $target, $m)) {
            return is_file(dirname($sourcePath) . '/img/' . rawurldecode($m[2])) ? null : "Imagen inexistente: {$target}";
        }

        if (!str_starts_with($target, '/docs/')) {
            return str_ends_with(strtok($target, '#'), '.md') ? "Enlace relativo a .md (usar /docs/...): {$target}" : null;
        }

        [$url, $anchor] = array_pad(explode('#', $target, 2), 2, null);
        $parts = explode('/', trim($url, '/'), 3);
        $scope = $parts[1] ?? '';
        $page = $parts[2] ?? '';

        // La API y las rutas que no son de un manual en Markdown se sirven aparte
        if (!isset($this->markdownScopes()[$scope])) {
            return null;
        }

        $file = $this->resolvePage($scope, $page);
        if ($file === null) {
            return "Enlace roto: {$target}";
        }

        if ($anchor !== null && $anchor !== '' && !$this->hasAnchor($file, $anchor)) {
            return "Ancla inexistente: {$target}";
        }

        return null;
    }

    private function resolvePage(string $scope, string $page): ?string
    {
        $root = resource_path('docs/' . $this->markdownScopes()[$scope]);
        $page = trim($page, '/');

        if (preg_match('/\.(png|jpe?g|gif|svg|webp)$/i', $page)) {
            return is_file($root . '/' . rawurldecode($page)) ? $root . '/' . $page : null;
        }

        $candidates = $page === ''
            ? [$root . '/index.md']
            : [$root . '/' . $page . '.md', $root . '/' . $page . '/index.md'];

        foreach ($candidates as $candidate) {
            if (is_file($candidate)) {
                return $candidate;
            }
        }

        // Una carpeta sin index.md se muestra como listado de sus guías
        return ($page === '' || is_dir($root . '/' . $page)) ? $root : null;
    }

    private function hasAnchor(string $file, string $anchor): bool
    {
        if (is_dir($file)) {
            return false;
        }

        if (!isset($this->headingCache[$file])) {
            $raw = File::get($file);
            preg_match_all('/^#{1,6}\s+(.+)$/m', $raw, $headings);
            preg_match_all('/id="([^"]+)"/', $raw, $ids);
            $slugs = array_map(fn ($h) => Str::slug(strip_tags($h)), $headings[1]);
            $this->headingCache[$file] = array_flip(array_merge($slugs, $ids[1]));
        }

        return isset($this->headingCache[$file][rawurldecode($anchor)]);
    }

    private function isHiddenDoc(string $relative): bool
    {
        foreach (explode('/', $relative) as $segment) {
            if (str_starts_with($segment, '_')) {
                return true;
            }
        }

        return false;
    }

    private function markdownScopes(): array
    {
        return array_filter(DocsRepository::SCOPES, fn ($folder) => !str_starts_with($folder, 'api/'));
    }
}
