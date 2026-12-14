<?php

namespace App\Services\Docs;

use Illuminate\Support\Facades\File;

class DocsHelpMapper
{
    public const LAYERS = [
        'empieza-aqui',
        'ventas',
        'preventa',
        'esenciales',
        'complementarios',
        'configuraciones',
        'rubros',
    ];

    private const OVERRIDES = [
        'documents/create' => 'ventas/emitir-boleta-o-factura',
        'documents/list' => 'ventas/lista-de-boletas-y-facturas',
        'documents/pos' => 'ventas/punto-de-venta',
    ];

    public function resolve(string $mapped): ?string
    {
        $mapped = ltrim(str_replace(['\\', "\0", '..'], '/', $mapped), '/');
        $mapped = preg_replace('#/+#', '/', $mapped);

        if ($mapped === '' || str_contains($mapped, '/_') || str_starts_with($mapped, '_')) {
            return null;
        }

        if (isset(self::OVERRIDES[$mapped])) {
            $override = 'tenant/' . self::OVERRIDES[$mapped];
            if ($this->exists($override)) {
                return $override;
            }
        }

        if (str_starts_with($mapped, 'tenant/')) {
            return $this->exists($mapped) ? $mapped : null;
        }

        foreach (self::LAYERS as $layer) {
            $candidate = 'tenant/' . $layer . '/' . $mapped;
            if ($this->exists($candidate)) {
                return $candidate;
            }
        }

        $fallback = 'tenant/' . $mapped;

        return $this->exists($fallback) ? $fallback : null;
    }

    private function exists(string $relative): bool
    {
        $base = resource_path('docs/' . $relative);

        return File::isFile($base)
            || File::isFile($base . '.md')
            || File::isDirectory($base);
    }
}
