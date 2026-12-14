<?php

namespace Modules\CashReport\Services;

use App\Models\Tenant\Configuration;

/**
 * Catálogo de reportes de caja.
 *
 * Cinco reportes, una sola fuente: el libro de caja. Cada reporte responde una
 * pregunta distinta con bloques del mismo libro, así que dos hojas del mismo
 * turno nunca se contradicen. Los nueve tipos anteriores siguen resolviéndose
 * como alias, porque la app móvil y varias rutas heredadas los invocan por
 * nombre.
 */
class CashReportRegistry
{
    const FORMAT_PDF = 'pdf';
    const FORMAT_EXCEL = 'excel';

    const PAPER_A4 = 'a4';
    const PAPER_TICKET_80 = 'ticket80';
    const PAPER_TICKET_58 = 'ticket58';

    const TYPE_CLOSE = 'cash_close';
    const TYPE_MOVEMENTS = 'cash_movements';
    const TYPE_OPERATIONS = 'cash_operations';
    const TYPE_CREDIT = 'cash_credit';
    const TYPE_PRODUCTS = 'cash_products';

    /** Clave del reporte único de la versión anterior de esta rama. */
    const LEGACY_TYPE_CASH = 'cash';

    const TICKET_PAPERS = [self::PAPER_TICKET_80, self::PAPER_TICKET_58];

    public static function categories(): array
    {
        return [
            'cash' => [
                'label' => 'Caja',
                'description' => 'Reportes del libro de caja. Todos comparten las mismas cifras.',
            ],
        ];
    }

    /**
     * Bloques que el reporte sabe imprimir. Cada reporte ofrece un subconjunto;
     * los alias heredados pueden pedir cualquiera.
     */
    public static function sections(): array
    {
        return [
            'arqueo' => ['label' => 'Arqueo de efectivo', 'description' => 'Saldo inicial, ingresos y egresos en efectivo, efectivo teórico y contado.'],
            'methods' => ['label' => 'Cobros por medio de pago', 'description' => 'Ingresos y egresos por cada medio de pago.'],
            'concepts' => ['label' => 'Operaciones por concepto y canal', 'description' => 'Ventas, cobranzas, compras y gastos según el canal por el que se movió el dinero.'],
            'doc_types' => ['label' => 'Cobros por tipo de comprobante', 'description' => 'Importes cobrados por factura, boleta, nota de venta y otros documentos.'],
            'movements' => ['label' => 'Detalle de movimientos', 'description' => 'Cada ingreso y egreso del turno. Las cobranzas de turnos anteriores se presentan por separado.'],
            'voided' => ['label' => 'Movimientos anulados', 'description' => 'Operaciones anuladas durante el turno. Informativo; no afectan los totales.'],
            'credit' => ['label' => 'Ventas al crédito', 'description' => 'Comprobantes emitidos al crédito en el turno y su saldo pendiente.'],
            'collections' => ['label' => 'Cobranzas de crédito', 'description' => 'Cobros de créditos recibidos en el turno, de este turno o de anteriores.'],
            'payables' => ['label' => 'Compras y cuentas por pagar', 'description' => 'Compras registradas en el turno y su saldo pendiente con proveedores.'],
            'notes' => ['label' => 'Notas de crédito y débito', 'description' => 'Notas emitidas en el turno o que modifican comprobantes del turno.'],
            'products' => ['label' => 'Productos vendidos', 'description' => 'Cantidad y valor vendido por producto.'],
            'categories' => ['label' => 'Ventas por categoría', 'description' => 'Cantidad y valor vendido por categoría de producto.'],
            'gallons' => ['label' => 'Galones despachados', 'description' => 'Productos vendidos en galones, para conciliar con el contómetro.'],
            'product_lines' => ['label' => 'Detalle por comprobante', 'description' => 'Cada línea vendida con el comprobante que la respalda.'],
        ];
    }

    public static function reports(): array
    {
        $views = [
            'pdf' => 'cashreport::reports.cash_book_a4',
            'ticket' => 'cashreport::reports.cash_book_ticket',
            'excel' => 'cashreport::reports.cash_book_excel',
        ];
        $all_papers = [self::PAPER_A4, self::PAPER_TICKET_80, self::PAPER_TICKET_58];
        $formats = [self::FORMAT_PDF, self::FORMAT_EXCEL];

        return [
            self::TYPE_CLOSE => [
                'label' => 'Cierre de caja',
                'question' => 'Arqueo del turno: efectivo teórico frente al contado y fondos por destino.',
                'description' => 'Arqueo de efectivo, fondos por destino, cobros por medio de pago y ventas al crédito del turno.',
                'audience' => ['Caja', 'Administración'],
                'category' => 'cash',
                'builder' => Builders\CashBookBuilder::class,
                'views' => $views,
                'formats' => $formats,
                'papers' => $all_papers,
                'toggleable' => false,
                'sections' => [
                    'arqueo' => ['locked' => true],
                    'methods' => ['default' => true],
                    'credit' => ['default' => true],
                ],
                'options' => [
                    ['key' => 'summary', 'label' => 'Versión resumida', 'type' => 'checkbox', 'papers' => self::TICKET_PAPERS],
                    ['key' => 'all_methods', 'label' => 'Incluir medios de pago sin movimiento', 'type' => 'checkbox'],
                ],
            ],
            self::TYPE_MOVEMENTS => [
                'label' => 'Libro de caja',
                'question' => 'Detalle de cada ingreso y egreso del turno, con medio de pago, destino y comprobante.',
                'description' => 'Registro cronológico de los movimientos del turno, con medio de pago, destino, moneda y comprobante.',
                'audience' => ['Administración', 'Contabilidad'],
                'category' => 'cash',
                'builder' => Builders\CashBookBuilder::class,
                'views' => $views,
                'formats' => $formats,
                'papers' => $all_papers,
                'toggleable' => true,
                'legacy_consumers' => 'La aplicación móvil y los enlaces existentes continúan generándolo.',
                'sections' => [
                    'concepts' => ['default' => true, 'papers' => [self::PAPER_A4]],
                    'methods' => ['default' => false],
                    'movements' => ['locked' => true],
                    'voided' => ['default' => false],
                ],
                'options' => [
                    ['key' => 'only_cash', 'label' => 'Solo movimientos en efectivo', 'type' => 'checkbox'],
                    ['key' => 'separate_directions', 'label' => 'Separar ingresos y egresos', 'type' => 'checkbox',
                     'default_from' => 'separate_cash_transactions'],
                    ['key' => 'group_by', 'label' => 'Agrupar por', 'type' => 'select', 'papers' => [self::PAPER_A4],
                     'values' => [
                         ['value' => 'none', 'label' => 'Sin agrupación'],
                         ['value' => 'method', 'label' => 'Medio de pago'],
                         ['value' => 'document_type', 'label' => 'Tipo de comprobante'],
                     ],
                     'default' => 'none', 'default_from' => 'order_cash_income', 'default_from_value' => 'document_type'],
                    ['key' => 'by_currency', 'label' => 'Separar por moneda', 'type' => 'checkbox', 'papers' => [self::PAPER_A4]],
                    ['key' => 'sort_desc', 'label' => 'Orden descendente por fecha', 'type' => 'checkbox'],
                ],
            ],
            self::TYPE_OPERATIONS => [
                'label' => 'Resumen de operaciones',
                'question' => 'Totales del turno por tipo de comprobante, concepto y canal de cobro.',
                'description' => 'Resumen ejecutivo del turno: ventas por tipo de comprobante, operaciones por canal, compras, gastos, créditos y notas.',
                'audience' => ['Administración', 'Contabilidad'],
                'category' => 'cash',
                'builder' => Builders\CashBookBuilder::class,
                'views' => $views,
                'formats' => $formats,
                'papers' => [self::PAPER_A4],
                'toggleable' => true,
                'legacy_consumers' => 'El enlace "Resumen de operaciones diarias" continúa generándolo.',
                'sections' => [
                    'doc_types' => ['default' => true],
                    'concepts' => ['default' => true],
                    'credit' => ['default' => true],
                    'payables' => ['default' => false],
                    'notes' => ['default' => true],
                ],
                'options' => [
                    ['key' => 'credit_list', 'label' => 'Detalle por comprobante de crédito', 'type' => 'checkbox'],
                    ['key' => 'only_pending', 'label' => 'Solo saldos pendientes', 'type' => 'checkbox'],
                ],
            ],
            self::TYPE_CREDIT => [
                'label' => 'Créditos y cobranzas',
                'question' => 'Ventas al crédito emitidas en el turno y cobranzas de crédito recibidas.',
                'description' => 'Comprobantes al crédito del turno con su saldo pendiente, y las cobranzas de crédito recibidas.',
                'audience' => ['Administración', 'Cobranzas'],
                'category' => 'cash',
                'builder' => Builders\CashBookBuilder::class,
                'views' => $views,
                'formats' => $formats,
                'papers' => $all_papers,
                'toggleable' => true,
                'sections' => [
                    'credit' => ['locked' => true],
                    'collections' => ['locked' => true],
                ],
                'options' => [
                    ['key' => 'only_pending', 'label' => 'Solo saldos pendientes', 'type' => 'checkbox'],
                ],
            ],
            self::TYPE_PRODUCTS => [
                'label' => 'Productos vendidos',
                'question' => 'Cantidad y valor de los artículos vendidos en el turno.',
                'description' => 'Artículos vendidos por producto, categoría y comprobante. No representa dinero en caja.',
                'audience' => ['Administración', 'Almacén'],
                'category' => 'cash',
                'builder' => Builders\CashBookBuilder::class,
                'views' => $views,
                'formats' => $formats,
                'papers' => [self::PAPER_A4],
                'toggleable' => true,
                'legacy_consumers' => 'La aplicación móvil y el módulo de restaurante continúan generándolo.',
                'sections' => [
                    'products' => ['locked' => true],
                    'categories' => ['default' => true],
                    'gallons' => ['default' => false],
                    'product_lines' => ['default' => false, 'formats' => [self::FORMAT_PDF]],
                ],
                'options' => [
                    ['key' => 'garage', 'label' => 'Despacho de combustible (galones)', 'type' => 'checkbox'],
                    ['key' => 'include_voided_products', 'label' => 'Incluir comprobantes anulados', 'type' => 'checkbox'],
                ],
            ],
        ];
    }

    /**
     * Tipos antiguos => reporte y opciones que reproducen lo que imprimía cada
     * botón. Un resolutor recibe las opciones de la petición (paper, format,
     * summary, sections) porque un mismo tipo antiguo imprimía cosas distintas
     * según el papel.
     *
     * Los alias pueden pedir secciones que el reporte no ofrece en el modal
     * (p. ej. productos dentro del Cierre): el builder las imprime igual.
     */
    public static function aliases(): array
    {
        $ticket = fn (array $o) => in_array($o['paper'] ?? self::PAPER_A4, self::TICKET_PAPERS, true);
        $excel = fn (array $o) => ($o['format'] ?? self::FORMAT_PDF) === self::FORMAT_EXCEL;

        return [
            'cash_summary' => function (array $o) use ($ticket) {
                if ($ticket($o) && !empty($o['summary'])) {
                    return [self::TYPE_CLOSE, ['sections' => ['arqueo', 'methods']]];
                }

                if ($ticket($o)) {
                    return [self::TYPE_MOVEMENTS, ['sections' => ['methods', 'movements']]];
                }

                return [self::TYPE_MOVEMENTS, ['sections' => ['methods', 'concepts', 'movements', 'credit']]];
            },
            'cash_simple' => fn (array $o) => [self::TYPE_CLOSE, ['paper' => self::PAPER_A4, 'sections' => ['arqueo', 'methods', 'credit', 'products', 'categories']]],
            'summary_daily_operations' => fn (array $o) => [self::TYPE_OPERATIONS, ['sections' => ['concepts', 'doc_types', 'credit', 'payables'], 'credit_list' => 1, 'only_pending' => 1]],
            'general_with_payments' => fn (array $o) => [self::TYPE_MOVEMENTS, ['sections' => ['methods', 'movements'], 'group_by' => 'method', 'sort_desc' => 1]],
            'income_egress' => fn (array $o) => [self::TYPE_MOVEMENTS, ['sections' => ['concepts', 'movements'], 'only_cash' => 1]],
            'payments_associated' => function (array $o) use ($excel) {
                if ($excel($o)) {
                    return [self::TYPE_MOVEMENTS, ['sections' => ['movements'], 'only_cash' => 1, 'by_currency' => 1]];
                }

                return [self::TYPE_MOVEMENTS, ['sections' => ['movements'], 'only_cash' => 1, 'direction' => 'income', 'sort_desc' => 1]];
            },
            'income_summary' => fn (array $o) => [self::TYPE_MOVEMENTS, ['sections' => ['doc_types', 'movements', 'credit'], 'group_by' => 'document_type', 'direction' => 'income']],
            'products' => fn (array $o) => [self::TYPE_PRODUCTS, ['sections' => ['products', 'categories']]],
            'products_garage' => fn (array $o) => [self::TYPE_PRODUCTS, ['sections' => ['products', 'gallons', 'categories'], 'garage' => 1]],
            // El reporte único de la versión anterior: sus secciones eran
            // arqueo, methods, movements, credit y products.
            self::LEGACY_TYPE_CASH => function (array $o) {
                $sections = static::sectionList($o['sections'] ?? null);

                if (!$sections) {
                    return [self::TYPE_MOVEMENTS, ['sections' => ['methods', 'movements', 'credit']]];
                }

                if (in_array('movements', $sections, true)) {
                    return [self::TYPE_MOVEMENTS, ['sections' => array_values(array_diff($sections, ['arqueo']))]];
                }

                return [self::TYPE_CLOSE, ['sections' => $sections]];
            },
        ];
    }

    /**
     * Definición del reporte para un tipo pedido, resolviendo alias.
     *
     * @param  string $type     tipo canónico o alias heredado
     * @param  array  $options  opciones de la petición (paper, format, summary, sections)
     * @return array|null       definición + 'type' (canónico), 'requested_type' y 'defaults'
     */
    public static function resolve(string $type, array $options = []): ?array
    {
        $requested = $type;
        $defaults = [];
        $aliases = static::aliases();

        if (isset($aliases[$type])) {
            [$type, $defaults] = $aliases[$type]($options);
        }

        $report = static::reports()[$type] ?? null;

        if (! $report) {
            return null;
        }

        return array_merge($report, [
            'type' => $type,
            'requested_type' => $requested,
            'defaults' => $defaults,
        ]);
    }

    /**
     * Compatibilidad con el nombre anterior.
     */
    public static function get(string $type): ?array
    {
        return static::resolve($type);
    }

    public static function isAlias(string $type): bool
    {
        return isset(static::aliases()[$type]);
    }

    /**
     * Lista de secciones a partir de "a,b,c" o de un array, filtrada contra el
     * catálogo global.
     *
     * @param  string|array|null $sections
     * @return array
     */
    public static function sectionList($sections): array
    {
        if (is_string($sections)) {
            $sections = explode(',', $sections);
        }

        if (! is_array($sections)) {
            return [];
        }

        $known = array_keys(static::sections());

        return array_values(array_intersect($known, array_map('trim', $sections)));
    }

    /**
     * Secciones que imprime un reporte si no se pide nada: las bloqueadas y
     * las que están por defecto, respetando papel y formato.
     */
    public static function defaultSections(array $report, string $paper, string $format): array
    {
        $result = [];

        foreach ($report['sections'] as $key => $rule) {
            $enabled = ! empty($rule['locked']) || ! empty($rule['default']);

            if (isset($rule['papers']) && $format === self::FORMAT_PDF && ! in_array($paper, $rule['papers'], true)) {
                $enabled = false;
            }

            if (isset($rule['formats']) && ! in_array($format, $rule['formats'], true)) {
                // La sección no se ofrece en este formato (Excel siempre lleva
                // el detalle por comprobante, por ejemplo): no cuenta aquí.
                $enabled = false;
            }

            if ($enabled) {
                $result[] = $key;
            }
        }

        return $result;
    }

    /**
     * Secciones bloqueadas de un reporte: van siempre.
     */
    public static function lockedSections(array $report): array
    {
        return array_keys(array_filter($report['sections'], fn ($rule) => ! empty($rule['locked'])));
    }

    /**
     * Valor inicial de una opción cuando no viene en la petición: el fijo, o el
     * que marque una configuración del tenant.
     *
     * @return mixed
     */
    public static function optionDefault(array $option, ?Configuration $configuration = null)
    {
        $default = $option['default'] ?? ($option['type'] === 'select' ? null : false);

        if (empty($option['default_from'])) {
            return $default;
        }

        $configuration = $configuration ?: static::configuration();
        $flag = $configuration ? (bool) $configuration->{$option['default_from']} : false;

        if (! $flag) {
            return $default;
        }

        return $option['type'] === 'select' ? ($option['default_from_value'] ?? $default) : true;
    }

    /**
     * Tipos que el administrador ocultó (configurations.disabled_cash_reports).
     *
     * Ocultar no es desactivar: el alias y la ruta siguen respondiendo, porque
     * la app móvil y los enlaces guardados los invocan por nombre. Solo dejan de
     * ofrecerse en el selector. El Cierre de caja nunca se oculta: es el
     * sustento del arqueo y lo imprime el flujo de cierre.
     */
    public static function disabledTypes(): array
    {
        $configuration = static::configuration();
        $types = $configuration ? $configuration->disabled_cash_reports : null;
        $reports = static::reports();

        return array_values(array_filter(is_array($types) ? $types : [], function ($type) use ($reports) {
            return is_string($type) && isset($reports[$type]) && ($reports[$type]['toggleable'] ?? true);
        }));
    }

    public static function isEnabled(string $type): bool
    {
        return ! in_array($type, static::disabledTypes(), true);
    }

    /**
     * Estructura pública para el selector del frontend y para la pantalla de
     * configuración.
     *
     * @param  bool $include_disabled  true para configuración, que necesita
     *                                 verlos todos con su estado.
     */
    public static function catalog(bool $include_disabled = false): array
    {
        $catalog = [];
        $disabled = static::disabledTypes();
        $configuration = static::configuration();
        $sections = static::sections();

        foreach (static::categories() as $key => $category) {
            $catalog[$key] = array_merge(['key' => $key, 'reports' => []], $category);
        }

        foreach (static::reports() as $type => $report) {
            if (! isset($catalog[$report['category']])) {
                continue;
            }

            $enabled = ! in_array($type, $disabled, true);

            if (! $enabled && ! $include_disabled) {
                continue;
            }

            $catalog[$report['category']]['reports'][] = [
                'type' => $type,
                'enabled' => $enabled,
                'toggleable' => $report['toggleable'] ?? true,
                'label' => $report['label'],
                'question' => $report['question'] ?? '',
                'description' => $report['description'] ?? '',
                'audience' => $report['audience'] ?? [],
                'legacy_consumers' => $report['legacy_consumers'] ?? null,
                'formats' => $report['formats'],
                'papers' => $report['papers'] ?? [self::PAPER_A4],
                'sections' => collect($report['sections'])->map(function ($rule, $key) use ($sections) {
                    return [
                        'key' => $key,
                        'label' => $sections[$key]['label'],
                        'description' => $sections[$key]['description'],
                        'locked' => ! empty($rule['locked']),
                        'default' => ! empty($rule['locked']) || ! empty($rule['default']),
                        'papers' => $rule['papers'] ?? null,
                        'formats' => $rule['formats'] ?? null,
                    ];
                })->values()->all(),
                'options' => collect($report['options'] ?? [])->map(function ($option) use ($configuration) {
                    return [
                        'key' => $option['key'],
                        'label' => $option['label'],
                        'type' => $option['type'],
                        'values' => $option['values'] ?? null,
                        'papers' => $option['papers'] ?? null,
                        'formats' => $option['formats'] ?? null,
                        'default' => static::optionDefault($option, $configuration),
                    ];
                })->values()->all(),
            ];
        }

        return array_values($catalog);
    }

    /**
     * @return Configuration|null
     */
    protected static function configuration()
    {
        try {
            return Configuration::select('disabled_cash_reports', 'separate_cash_transactions', 'order_cash_income')->first();
        } catch (\Throwable $e) {
            return null;
        }
    }
}
