<?php

namespace Modules\DocumentFormLayout\Http\Controllers;

use Illuminate\Routing\Controller;
use Modules\DocumentFormLayout\Models\DocumentItemSetting;
use Modules\DocumentFormLayout\Http\Requests\UpdateDocumentItemSettingRequest;

class DocumentItemSettingController extends Controller
{
    public function show($variant)
    {
        if (! in_array($variant, DocumentItemSetting::ALLOWED_VARIANTS, true)) {
            return response()->json([
                'success' => false,
                'message' => 'Variante no válida.',
            ], 422);
        }

        $record = DocumentItemSetting::where('variant', $variant)->first();

        return [
            'success' => true,
            'data' => [
                'variant'  => $variant,
                'settings' => $record ? ($record->settings ?? []) : [],
            ],
        ];
    }

    public function update(UpdateDocumentItemSettingRequest $request, $variant)
    {
        $current = optional(DocumentItemSetting::where('variant', $variant)->first())->settings ?? [];

        $settings = array_merge($current, $this->normalize($request->input('settings', [])));

        $record = DocumentItemSetting::updateOrCreate(
            ['variant' => $variant],
            [
                'settings'           => $settings,
                'updated_by_user_id' => optional(auth()->user())->id,
            ]
        );

        return [
            'success' => true,
            'message' => 'Configuración guardada con éxito',
            'data' => [
                'variant'  => $record->variant,
                'settings' => $record->settings,
            ],
        ];
    }

    protected function normalize(array $settings): array
    {
        $normalized = [];

        foreach (['columns', 'totals'] as $section) {
            if (array_key_exists($section, $settings)) {
                $normalized[$section] = $this->normalizeVisibility($settings[$section]);
            }
        }

        return $normalized;
    }

    protected function normalizeVisibility($section): array
    {
        $normalized = [];

        foreach ((array) $section as $key => $visible) {
            if (preg_match('/^[a-z0-9_]{1,64}$/', (string) $key)) {
                $normalized[$key] = (bool) $visible;
            }
        }

        return $normalized;
    }
}
