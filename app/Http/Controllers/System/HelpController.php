<?php

namespace App\Http\Controllers\System;

use App\CoreFacturalo\Helpers\Storage\StoragePermission;
use App\Http\Controllers\Controller;
use App\Models\System\Configuration;
use App\Services\Docs\MarkdownRenderer;
use App\Services\Docs\TablerIcons;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class HelpController extends Controller
{
    public function __construct(private MarkdownRenderer $renderer)
    {
    }

    /**
     * Devuelve el contenido de la ayuda contextual renderizado en HTML para el sistema central.
     *
     * @param string $topic Ruta relativa al archivo Markdown
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Request $request, $topic)
    {
        $configuration = Configuration::first();

        if (!$configuration || !$configuration->enable_help_center) {
            return response()->json([
                'success' => false,
                'message' => 'El Centro de Ayuda está deshabilitado.'
            ], 403);
        }

        $topic = str_replace('..', '', $topic);

        if ($topic === 'novedades') {
            return $this->news($configuration);
        }

        $mappings = [
            'dashboard' => 'system/panel-admin/dashboard',
            'clients' => 'system/panel-admin/crear-empresa',
            'clients/create' => 'system/panel-admin/crear-empresa',
            'admin-reseller' => 'system/panel-admin/administradores',
            'admin-reseller/administrators' => 'system/panel-admin/administradores',
            'administrators' => 'system/panel-admin/administradores',
            'payment-orders' => 'system/panel-admin/pagos',
            'multi-users' => 'system/panel-admin/multi-usuario',
            'plans' => 'system/panel-admin/planes',
            'business-turns' => 'system/panel-admin/giros-de-negocio',
            'massive-invoice' => 'system/panel-admin/facturacion-masiva',
            'storage-management' => 'system/panel-admin/gestion-almacenamiento',
            'auto-update' => 'system/panel-admin/actualizacion',
            'backup' => 'system/panel-admin/backup',
            'information' => 'system/panel-admin/informacion',
            'logs' => 'system/panel-admin/logs',
            'configurations' => 'system/panel-admin/configuracion',
            'configurations/mozo' => 'system/panel-admin/configuracion/mozo',
            'configurations/vendeya' => 'system/panel-admin/configuracion/mozo',
            'extra-services' => 'system/panel-admin/servicios-extra',
            'marketplace' => 'system/panel-admin/marketplace',
            'marketplace/admin' => 'system/panel-admin/marketplace',
            'reports' => 'system/panel-admin/reportes',
            'reports/list' => 'system/panel-admin/reportes',
            'list-reports' => 'system/panel-admin/reportes',
            'reports/report-login-lockout' => 'system/panel-admin/reportes',
            'reports/user-not-change-password' => 'system/panel-admin/reportes',
            'accounting' => 'system/panel-admin/reportes',
        ];

        $mappedTopic = $mappings[$topic] ?? $topic;

        if (strpos($mappedTopic, 'system') !== 0) {
            $mappedTopic = 'system/' . ltrim($mappedTopic, '/');
        }

        if (str_contains($mappedTopic, '/_') || str_starts_with($mappedTopic, '_')) {
            return response()->json(['success' => false, 'message' => 'Topic not found'], 404);
        }

        if (preg_match('/\.(png|jpg|jpeg|gif|svg)$/i', $mappedTopic)) {
            $imgPath = resource_path("docs/{$mappedTopic}");
            if (File::exists($imgPath)) {
                StoragePermission::ensureReadable($imgPath, resource_path('docs'));
                $mimeType = File::mimeType($imgPath);
                return StoragePermission::file($imgPath, ['Content-Type' => $mimeType], resource_path('docs'));
            }
            return response()->json(['success' => false, 'message' => 'Image not found'], 404);
        }

        $path = resource_path("docs/{$mappedTopic}.md");

        if (File::exists($path)) {
            if ($request->has('section')) {
                return $this->renderMarkdownSection($path, $mappedTopic, $request->input('section'));
            }
            return $this->renderMarkdown($path, $mappedTopic);
        }

        $dirPath = resource_path("docs/{$mappedTopic}");

        if (File::isDirectory($dirPath)) {
            $files = File::files($dirPath);
            $manuals = [];

            $subdirs = File::directories($dirPath);
            foreach ($subdirs as $subdir) {
                $dirName = basename($subdir);
                if ($dirName === 'img' || str_starts_with($dirName, '_')) {
                    continue;
                }

                $catTitle = ucfirst($dirName);
                $catPos = 99;
                $catJson = [];
                $catJsonPath = $subdir . '/_category_.json';
                if (File::exists($catJsonPath)) {
                    $catJson = json_decode(File::get($catJsonPath), true);
                    if (isset($catJson['label'])) {
                        $catTitle = $catJson['label'];
                    }
                    if (isset($catJson['position'])) {
                        $catPos = (int) $catJson['position'];
                    }
                }

                $manuals[] = [
                    'title' => $catTitle,
                    'label' => $catTitle,
                    'is_folder' => true,
                    'icon' => TablerIcons::svg($catJson['icon'] ?? 'folder'),
                    'description' => $catJson['link']['description'] ?? null,
                    'position' => $catPos,
                    'topic' => "{$mappedTopic}/{$dirName}"
                ];
            }

            foreach ($files as $file) {
                if ($file->getExtension() === 'md') {
                    $basename = $file->getBasename('.md');
                    if (str_starts_with($basename, '_')) {
                        continue;
                    }

                    $content = File::get($file->getRealPath());
                    $meta = $this->renderer->parseFrontMatter($content);

                    $manuals[] = [
                        'title' => $meta['title'] ?? $basename,
                        'label' => $meta['sidebar_label'] ?? $meta['title'] ?? $basename,
                        'icon' => TablerIcons::svg(TablerIcons::fromMarkdown($meta, $content) ?? 'file-text'),
                        'description' => $meta['description'] ?? null,
                        'position' => (int) ($meta['sidebar_position'] ?? 99),
                        'topic' => "{$mappedTopic}/{$basename}"
                    ];
                }
            }

            usort($manuals, function ($a, $b) {
                return $a['position'] <=> $b['position'];
            });

            return response()->json([
                'success' => true,
                'type' => 'directory',
                'manuals' => $manuals,
                'topic' => $topic
            ]);
        }

        $fallbackContent = "### ¡Hola! \n\nTodavía no hemos creado la guía para esta sección del sistema (`{$topic}`). \n\nSi necesitas asistencia urgente, por favor contacta con soporte.";

        return response()->json([
            'success' => true,
            'html' => (string) Str::markdown($fallbackContent),
            'topic' => $topic
        ]);
    }

    private function renderMarkdownSection($path, $topic, $sectionTitle)
    {
        $markdownContent = File::get($path);
        $sectionContent = $this->renderer->extractSection($markdownContent, $sectionTitle);

        if (!$sectionContent) {
            return response()->json([
                'success' => true,
                'html' => "<p>Sección no encontrada: {$sectionTitle}</p>",
                'topic' => $topic
            ]);
        }

        return response()->json([
            'success' => true,
            'type' => 'section',
            'html' => (string) Str::markdown($sectionContent),
            'topic' => $topic,
            'section' => $sectionTitle
        ]);
    }

    private function renderMarkdown($path, $topic)
    {
        $topicDir = dirname($topic);
        if ($topicDir === '.') {
            $topicDir = '';
        }

        $imageBase = '/api/help-center/' . ($topicDir !== '' ? $topicDir : rtrim($topic, '/'));

        return response()->json([
            'success' => true,
            'type' => 'file',
            'html' => $this->renderer->render(File::get($path), $imageBase),
            'topic' => $topic
        ]);
    }

    /**
     * Resumen de novedades para el Centro de Ayuda: las últimas funciones y lo más destacado de cada mes.
     */
    private function news($configuration)
    {
        $dataPath = resource_path('docs/novedades/_data');
        $features = File::exists("{$dataPath}/nuevas-funciones.json")
            ? json_decode(File::get("{$dataPath}/nuevas-funciones.json"), true)
            : [];
        $months = File::exists("{$dataPath}/meses.json")
            ? json_decode(File::get("{$dataPath}/meses.json"), true)
            : [];

        $monthNames = [
            1 => 'enero', 2 => 'febrero', 3 => 'marzo', 4 => 'abril', 5 => 'mayo', 6 => 'junio',
            7 => 'julio', 8 => 'agosto', 9 => 'septiembre', 10 => 'octubre', 11 => 'noviembre', 12 => 'diciembre',
        ];

        $features = collect($features ?: [])->sortByDesc('date')->take(5)->map(function ($row) use ($monthNames) {
            $image = $row['image'] ?? null;
            if ($image && !str_starts_with($image, '/') && !str_starts_with($image, 'http')) {
                $image = '/docs/novedades/' . $image;
            }
            $date = \Carbon\Carbon::parse($row['date']);

            return [
                'title' => $row['title'],
                'text' => $row['text'] ?? '',
                'date' => $date->day . ' de ' . $monthNames[$date->month] . ' de ' . $date->year,
                'image' => $image,
                'guide' => $row['guide'] ?? null,
            ];
        })->values();

        $months = collect($months ?: [])->sortKeysDesc()->take(3)->map(function ($top, $key) use ($monthNames) {
            [$year, $month] = explode('-', $key);

            return [
                'label' => ucfirst($monthNames[(int) $month]) . ' ' . $year,
                'items' => $top,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'type' => 'news',
            'features' => $features,
            'months' => $months,
            'url' => $configuration->enable_public_docs ? '/docs/novedades' : null,
            'topic' => 'novedades',
        ]);
    }
}
