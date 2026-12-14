<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Configuration;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Modules\CashReport\Services\CashReportRegistry;

/**
 * Opciones del flujo de caja (columnas de configurations). Solo administradores.
 *
 *   GET        /api/cash-settings
 *   PUT|PATCH  /api/cash-settings   (parcial: lo que no se envía se conserva)
 *
 * Son los mismos switches de Configuración del panel web
 * (Tenant\ConfigurationController@store), que guarda con fill() + save().
 * Configuration cachea por petición (CachesCatalogQueries) y el guardado
 * Eloquent invalida esa caché; el store web además borra caché que no depende
 * de estos campos (token de SUNAT, listado de productos), por eso aquí no se
 * replica.
 */
class CashSettingsController extends CrudController
{
    /** Campos booleanos que se exponen */
    protected const BOOLEANS = [
        'destination_sale',
        'separate_cash_transactions',
        'order_cash_income',
        'available_cash_report_seller',
        'seller_does_cash_count',
        'seller_can_view_cash_balances',
    ];

    public function __construct()
    {
        $this->adminOnly();
    }

    public function show()
    {
        return $this->ok($this->present($this->configuration()));
    }

    public function update(Request $request)
    {
        $rules = [];
        foreach (self::BOOLEANS as $field) {
            $rules[$field] = ['sometimes', 'required', 'boolean'];
        }
        $rules['disabled_cash_reports'] = ['sometimes', 'nullable', 'array'];
        $rules['disabled_cash_reports.*'] = ['string', Rule::in($this->toggleableTypes())];

        $data = $request->validate($rules, [
            'disabled_cash_reports.*.in' => 'Tipo de reporte no válido. Valores permitidos: '
                . implode(', ', $this->toggleableTypes()) . ' (el Cierre de caja no se puede ocultar).',
        ]);

        if (!$data) {
            return $this->fail('Envía al menos uno de los campos: ' . implode(', ', array_merge(self::BOOLEANS, ['disabled_cash_reports'])) . '.', 422);
        }

        $configuration = $this->configuration();

        foreach (self::BOOLEANS as $field) {
            if (array_key_exists($field, $data)) {
                $configuration->{$field} = filter_var($data[$field], FILTER_VALIDATE_BOOLEAN);
            }
        }

        if (array_key_exists('disabled_cash_reports', $data)) {
            $configuration->disabled_cash_reports = array_values(array_unique($data['disabled_cash_reports'] ?: []));
        }

        $configuration->save();

        return $this->ok($this->present($configuration->fresh()), 'Configuración actualizada');
    }

    // ------------------------------------------------------------------ internos

    protected function configuration(): Configuration
    {
        $configuration = Configuration::query()->orderBy('id')->first();

        if (!$configuration) {
            $this->abortWith('La empresa no tiene configuración registrada.', 404);
        }

        return $configuration;
    }

    /**
     * Tipos de reporte que el administrador puede ocultar (todos menos el
     * Cierre de caja, que respalda el arqueo).
     */
    protected function toggleableTypes(): array
    {
        return array_keys(array_filter(CashReportRegistry::reports(), fn ($report) => $report['toggleable'] ?? true));
    }

    protected function present(Configuration $configuration): array
    {
        $data = [];
        foreach (self::BOOLEANS as $field) {
            $data[$field] = (bool) $configuration->{$field};
        }

        $disabled = $configuration->disabled_cash_reports;
        $data['disabled_cash_reports'] = is_array($disabled) ? array_values($disabled) : [];

        // Valores permitidos de disabled_cash_reports, con su nombre
        $data['cash_report_types'] = collect(CashReportRegistry::reports())
            ->map(fn ($report, $type) => [
                'type' => $type,
                'label' => $report['label'],
                'toggleable' => $report['toggleable'] ?? true,
                'enabled' => !in_array($type, $data['disabled_cash_reports'], true),
            ])
            ->values()
            ->all();

        return $data;
    }
}
