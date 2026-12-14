<?php

namespace App\Services\Docs;

use Illuminate\Support\Str;

class MarkdownRenderer
{
    public function parseFrontMatter(string $content): array
    {
        $pattern = '/^---[\s]*[\r\n]+(.*?)[\r\n]+---[\s]*[\r\n]+/s';
        if (!preg_match($pattern, $content, $matches)) {
            return [];
        }

        $data = [];
        foreach (explode("\n", $matches[1]) as $line) {
            if (strpos($line, ':') === false) {
                continue;
            }
            [$key, $value] = explode(':', $line, 2);
            $data[trim($key)] = trim(trim($value), '"\' ');
        }

        return $data;
    }

    public function stripFrontMatter(string $content): string
    {
        return (string) preg_replace('/^---[\s]*[\r\n]+(.*?)[\r\n]+---[\s]*[\r\n]+/s', '', $content);
    }

    /**
     * @param string|null $imageDir carpeta del .md en disco: si se indica, cada imagen de img/
     *                              lleva ?v=<fecha de modificación> para que el navegador no
     *                              muestre una versión vieja en caché al reemplazar la captura
     */
    public function render(string $rawMarkdown, string $imageBaseUrl = '', ?string $imageDir = null): string
    {
        $content = $this->convertAdmonitions($this->stripFrontMatter($rawMarkdown));
        $content = str_replace('className=', 'class=', $content);
        $html = (string) Str::markdown($content, [
            'html_input' => 'allow',
            'allow_unsafe_links' => false,
        ]);

        if ($imageDir !== null) {
            $html = (string) preg_replace_callback('/src=(["\'])img\/([^"\'?#]+)\1/', function ($m) use ($imageDir) {
                $file = rtrim($imageDir, '/\\') . '/img/' . rawurldecode($m[2]);
                $version = is_file($file) ? '?v=' . filemtime($file) : '';

                return 'src=' . $m[1] . 'img/' . $m[2] . $version . $m[1];
            }, $html);
        }

        if ($imageBaseUrl !== '') {
            $base = rtrim($imageBaseUrl, '/') . '/';
            $html = str_replace('src="img/', 'src="' . $base . 'img/', $html);
            $html = str_replace("src='img/", "src='" . $base . 'img/', $html);
        }

        // Reescribir enlaces absolutos de Docusaurus hacia las rutas de la documentación pública
        $html = preg_replace('/href=(["\'])\/novedades(\/[^"\']*)?\1/', 'href=$1/docs/novedades$2$1', $html);
        $html = preg_replace('/href=(["\'])\/sunat-errores(\/[^"\']*)?\1/', 'href=$1/docs/admin/sunat-errores$2$1', $html);

        return $this->faqAccordion($this->addHeadingIds($this->wrapTables($html)));
    }

    /**
     * Envuelve cada <table> para poder hacer scroll horizontal sin poner
     * display:block en la tabla (eso dejaba un hueco vacío a la derecha).
     */
    private function wrapTables(string $html): string
    {
        return (string) preg_replace(
            '/<table\b[^>]*>.*?<\/table>/s',
            '<div class="docs-table-wrap">$0</div>',
            $html
        );
    }

    /**
     * Convierte la sección "Preguntas frecuentes" en acordeón: cada párrafo que empieza con
     * **Pregunta** seguida de un salto de línea y la respuesta pasa a ser un <details>.
     */
    private function faqAccordion(string $html): string
    {
        return (string) preg_replace_callback(
            '/(<h2 id="preguntas-frecuentes">.*?<\/h2>)(.*?)(?=<h2[\s>]|$)/s',
            function ($section) {
                $items = preg_replace(
                    '/<p><strong>((?:(?!<\/strong>).)+)<\/strong>\n(.*?)<\/p>/s',
                    '<details class="docs-faq"><summary>$1</summary><div class="docs-faq__answer"><p>$2</p></div></details>',
                    $section[2]
                );

                return $section[1] . $items;
            },
            $html,
            1
        );
    }

    private function addHeadingIds(string $html): string
    {
        return (string) preg_replace_callback('/<h([2-3])>(.*?)<\/h\1>/s', function ($matches) {
            $text = trim(html_entity_decode(strip_tags($matches[2]), ENT_QUOTES, 'UTF-8'));
            $id = Str::slug($text);
            if ($id === '') {
                return $matches[0];
            }

            return '<h' . $matches[1] . ' id="' . $id . '">' . $matches[2] . '</h' . $matches[1] . '>';
        }, $html);
    }

    public function extractSection(string $markdown, string $sectionTitle): ?string
    {
        $target = strtolower(trim($sectionTitle));
        $targetSlug = Str::slug($target);
        $body = $this->stripFrontMatter($markdown);
        $sections = preg_split('/^##\s+/m', $body);

        foreach ($sections as $section) {
            $lines = explode("\n", ltrim($section));
            $header = trim(array_shift($lines));
            $headerLower = strtolower($header);

            if ($headerLower === $target || Str::slug($headerLower) === $targetSlug) {
                return trim(implode("\n", $lines));
            }
        }

        return null;
    }

    public function convertAdmonitions(string $markdown): string
    {
        $svgIcons = [
            'info' => '<svg class="docs-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
            'tip' => '<svg class="docs-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-7 7c0 2.5 1.5 4.5 3 6h8c1.5-1.5 3-3.5 3-6a7 7 0 0 0-7-7z"/></svg>',
            'warning' => '<svg class="docs-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
            'danger' => '<svg class="docs-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
            'note' => '<svg class="docs-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
        ];

        $pattern = '/(?:^|[\r\n]+):::(\w+)(?:\[(.*?)\]|([^\r\n]*))[\r\n]+(.*?)[\r\n]+[ \t]*:::[ \t]*(?=(?:[\r\n]|$))/su';

        return (string) preg_replace_callback(
            $pattern,
            function ($matches) use ($svgIcons) {
                $type = strtolower($matches[1]);
                $title = trim($matches[2] !== '' ? $matches[2] : ($matches[3] ?? ''));
                $title = trim($title, '[] ');
                $content = trim($matches[4] ?? '');
                $displayTitle = $title !== '' ? $title : ucfirst($type);
                $iconSvg = $svgIcons[$type] ?? $svgIcons['info'];

                return "\n\n<div class=\"admonition admonition-{$type}\">\n<p class=\"admonition-title\">{$iconSvg} <span>{$displayTitle}</span></p>\n\n{$content}\n\n</div>\n\n";
            },
            $markdown
        );
    }
}
