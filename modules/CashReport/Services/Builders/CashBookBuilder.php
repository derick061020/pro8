<?php

namespace Modules\CashReport\Services\Builders;

use App\Models\Tenant\Cash;
use App\Models\Tenant\CashMovement;
use App\Models\Tenant\Company;
use App\Models\Tenant\PaymentMethodType;
use App\Services\Tenant\CashLedger;
use Illuminate\Support\Collection;
use Modules\CashReport\Services\CashReportRegistry;
use Modules\CashReport\Services\Contracts\CashReportBuilderInterface;
use Modules\CashReport\Services\HeaderDataBuilder;

/**
 * Arma los datos de los cinco reportes de caja a partir del libro.
 *
 * Un método por bloque. Cada bloque es una suma distinta de las mismas filas
 * de CashLedger, así que el detalle siempre cuadra con la cabecera y dos
 * reportes del mismo turno nunca se contradicen. Ningún importe se calcula
 * aquí desde los comprobantes: se le pide al libro.
 */
class CashBookBuilder implements CashReportBuilderInterface
{
    /** Orden de impresión de los bloques opcionales. */
    const SECTIONS = ['arqueo', 'methods', 'concepts', 'doc_types', 'movements', 'voided', 'credit', 'collections', 'payables', 'notes', 'products', 'categories', 'gallons', 'product_lines'];

    /** Conceptos de efectivo que no son venta ni cobranza. */
    const OTHER_INCOME_CONCEPTS = [
        CashMovement::CONCEPT_ADVANCE,
        CashMovement::CONCEPT_TECHNICAL_SERVICE,
        CashMovement::CONCEPT_FINANCE_INCOME,
        // Anular una devolucion de una caja anterior devuelve el dinero al cajon.
        CashMovement::CONCEPT_REVERSAL,
    ];

    /** @var CashLedger */
    private $ledger;

    public function build(Cash $cash, array $options): array
    {
        $this->ledger = app(CashLedger::class);

        // Antes de imprimir, reponer lo que falte: un cobro que no paso por el
        // observador seguiria existiendo y cobrado, pero el arqueo no lo veria.
        $this->ledger->reconcile($cash);

        $type = $options['type'] ?? CashReportRegistry::TYPE_CLOSE;
        $report = CashReportRegistry::reports()[$type] ?? CashReportRegistry::reports()[CashReportRegistry::TYPE_CLOSE];
        $sections = $this->sections($report, $options);

        $balance = $this->ledger->balance($cash);
        $all_rows = $this->ledger->rows($cash);

        $data = [
            'type' => $type,
            'sections' => $sections,
            'strip' => $this->strip($cash, $balance),
            'arqueo' => $this->arqueo($cash, $balance, $all_rows),
            // Los billetes se cuentan en su moneda: una columna por moneda.
            'currency' => $this->arqueoByCurrency($cash, $balance),
            'show_currency' => count($this->arqueoByCurrency($cash, $balance)) > 1,
            'tips' => $this->ledger->tipsSummary($cash),
            'destinations' => $balance['by_destination'],
            'turn_totals' => $this->turnTotals($balance),
            'has_foreign_currency' => $all_rows->contains(fn ($row) => ($row['currency_type_id'] ?: 'PEN') !== 'PEN'),
        ];

        if (in_array('methods', $sections)) {
            $data['methods'] = $this->methods($balance, (bool) ($options['all_methods'] ?? false));
        }

        if (in_array('concepts', $sections)) {
            $data['concepts'] = $this->concepts($balance);
        }

        if (in_array('doc_types', $sections)) {
            $data['doc_types'] = $this->docTypes($cash, $balance);
        }

        if (in_array('movements', $sections)) {
            $data['movements'] = $this->movements($cash, $options);
        }

        if (in_array('voided', $sections)) {
            $data['voided'] = $this->voided($cash);
        }

        if (in_array('credit', $sections)) {
            $data['credit'] = $this->credit($cash, $options, $type);
        }

        if (in_array('collections', $sections)) {
            $data['collections'] = $this->collections($all_rows);
        }

        if (in_array('payables', $sections)) {
            $data['payables'] = $this->payables($cash, $options);
        }

        if (in_array('notes', $sections)) {
            $data['notes'] = $this->notes($cash);
        }

        $product_sections = array_intersect(['products', 'categories', 'gallons', 'product_lines'], $sections);

        if ($product_sections) {
            $data = array_merge($data, $this->productBlocks($cash, $options, $product_sections));
        }

        return [
            'header' => HeaderDataBuilder::build($cash),
            'cash' => $cash,
            'company' => Company::first(),
            'data' => $data,
        ];
    }


    /**
     * Secciones a imprimir: las pedidas más las bloqueadas del reporte; si no
     * se pidió nada, las que el reporte trae por defecto. Excel siempre lleva
     * el detalle por comprobante en Productos.
     *
     * @return array
     */
    private function sections(array $report, array $options)
    {
        $paper = $options['paper'] ?? CashReportRegistry::PAPER_A4;
        $format = $options['format'] ?? CashReportRegistry::FORMAT_PDF;

        // "Solo resumen" de los tickets del cierre: el arqueo y poco más.
        if (!empty($options['summary']) && ($options['type'] ?? null) === CashReportRegistry::TYPE_CLOSE) {
            return ['arqueo', 'methods'];
        }

        $requested = $options['sections'] ?? null;

        if (!is_array($requested) || !$requested) {
            $requested = CashReportRegistry::defaultSections($report, $paper, $format);
        }

        $requested = array_merge($requested, CashReportRegistry::lockedSections($report));

        if ($format === CashReportRegistry::FORMAT_EXCEL && in_array('products', $requested, true)) {
            $requested[] = 'product_lines';
        }

        return array_values(array_intersect(self::SECTIONS, array_unique($requested)));
    }


    /**
     * La franja de cuadre: las seis cifras que se imprimen iguales en todos los
     * reportes de dinero, para que ninguna hoja pueda decir otra cosa.
     *
     * @return array
     */
    private function strip(Cash $cash, array $balance)
    {
        $counted = $cash->hasArqueo() ? round((float) $cash->counted_amount, 2) : null;
        $other_net = round($balance['other_income'] - $balance['other_egress'], 2);
        $usd = $balance['cash_by_currency']['USD'] ?? null;
        $has_usd = $usd !== null || (float) $cash->beginning_balance_usd != 0.0 || $cash->counted_amount_usd !== null;
        // Todo el efectivo, de cualquier moneda, a su equivalente en soles.
        $cash_expected_pen = round((float) collect($balance['cash_by_currency'])->sum('expected_pen'), 2);

        return [
            'beginning_balance' => $balance['opening_balance'],
            // Efectivo teorico en soles: los dolares se cuentan aparte.
            'expected_cash' => $balance['expected_cash'],
            'counted_amount' => $counted,
            'difference' => $counted !== null ? round((float) $cash->difference, 2) : null,
            'difference_label' => $cash->difference_label,
            'has_arqueo' => $cash->hasArqueo(),
            'has_usd' => $has_usd,
            'expected_cash_usd' => $balance['expected_cash_usd'],
            'counted_amount_usd' => $cash->hasArqueoUsd() ? round((float) $cash->counted_amount_usd, 2) : null,
            'difference_usd' => $cash->hasArqueoUsd() ? round((float) $cash->difference_usd, 2) : null,
            'difference_usd_label' => $cash->difference_usd_label,
            'is_open' => (bool) $cash->state,
            'other_net' => $other_net,
            'turn_net' => round(($balance['cash_income_equiv'] - $balance['cash_egress_equiv']) + $other_net, 2),
            // Efectivo teórico (todas las monedas, en soles) más lo cobrado
            // fuera: el antiguo "saldo final", rotulado como suma.
            'turn_balance' => round($cash_expected_pen + $other_net, 2),
            'movements_count' => $balance['movements_count'],
            'voided_count' => $balance['voided_count'],
            'closing_notes' => $cash->closing_notes,
            'closed_by' => optional($cash->closed_by)->name,
        ];
    }


    /**
     * El arqueo completo: de dónde vino y a dónde fue cada sol de efectivo.
     *
     * La partición sale de las filas del libro, no de los agregados, porque es
     * la única forma de separar "venta de hoy" de "cobranza de un comprobante
     * anterior" concepto por concepto.
     *
     * @return array
     */
    private function arqueo(Cash $cash, array $balance, Collection $rows)
    {
        // Solo soles: los dolares tienen su propia columna en 'currencies'.
        $cash_rows = $rows->where('nature', CashMovement::NATURE_CASH)
            ->where('concept', '!=', CashMovement::CONCEPT_OPENING_BALANCE)
            ->filter(fn ($row) => ($row['currency_type_id'] ?: 'PEN') === 'PEN');
        $income = $cash_rows->where('type_transaction', CashMovement::DIRECTION_INCOME);
        $egress = $cash_rows->where('type_transaction', CashMovement::DIRECTION_EGRESS);
        $today = $income->where('is_prior_collection', false);
        $sum = fn ($set) => round((float) $set->sum('payment'), 2);

        $counted = $cash->hasArqueo() ? round((float) $cash->counted_amount, 2) : null;
        $cash_income = round($balance['cash_income'] - $balance['opening_balance'], 2);
        $currencies = $this->arqueoByCurrency($cash, $balance);

        return [
            'currencies' => $currencies,
            'has_foreign' => count($currencies) > 1,
            'beginning_balance' => $balance['opening_balance'],
            'cash_income' => $cash_income,
            'cash_income_today' => round($cash_income - $balance['prior_collections_cash'], 2),
            'cash_income_prior' => $balance['prior_collections_cash'],
            'sales' => $sum($today->where('concept', CashMovement::CONCEPT_CASH_SALE)),
            'credit_collections' => $sum($today->where('concept', CashMovement::CONCEPT_CREDIT_COLLECTION)),
            'other_income' => $sum($today->whereIn('concept', self::OTHER_INCOME_CONCEPTS)),
            'unclassified_income' => $sum($today->whereNotIn('concept', array_merge(
                [CashMovement::CONCEPT_CASH_SALE, CashMovement::CONCEPT_CREDIT_COLLECTION],
                self::OTHER_INCOME_CONCEPTS
            ))),
            'cash_egress' => $balance['cash_egress'],
            'purchases' => $sum($egress->where('concept', CashMovement::CONCEPT_PURCHASE)),
            'expenses' => $sum($egress->where('concept', CashMovement::CONCEPT_EXPENSE)),
            'other_egress' => $sum($egress->whereNotIn('concept', [CashMovement::CONCEPT_PURCHASE, CashMovement::CONCEPT_EXPENSE])),
            'expected_cash' => $balance['expected_cash'],
            'counted_amount' => $counted,
            'difference' => $counted !== null ? round((float) $cash->difference, 2) : null,
            'difference_label' => $cash->difference_label,
            'has_arqueo' => $cash->hasArqueo(),
            'is_open' => (bool) $cash->state,
            'closing_notes' => $cash->closing_notes,
            'closed_by' => optional($cash->closed_by)->name,
        ];
    }


    /**
     * Arqueo de cada moneda, en su moneda.
     *
     * Soles va siempre. Dolares, si hubo dolares en efectivo, si se abrio con
     * dolares o si se contaron al cerrar.
     *
     * @return array
     */
    private function arqueoByCurrency(Cash $cash, array $balance)
    {
        $by_currency = $balance['cash_by_currency'] ?? [];
        $empty = ['opening' => 0.0, 'income_today' => 0.0, 'income_prior' => 0.0, 'egress' => 0.0, 'expected' => 0.0, 'expected_pen' => 0.0];

        $has_usd = isset($by_currency['USD'])
            || (float) $cash->beginning_balance_usd != 0.0
            || $cash->counted_amount_usd !== null;

        $columns = [];

        foreach (['PEN', 'USD'] as $currency) {
            if ($currency === 'USD' && !$has_usd) {
                continue;
            }

            $totals = $by_currency[$currency] ?? $empty;
            $is_usd = $currency === 'USD';
            $has_count = $is_usd ? $cash->hasArqueoUsd() : $cash->hasArqueo();

            $columns[] = [
                'currency_type_id' => $currency,
                'symbol' => $is_usd ? '$' : 'S/',
                'label' => $is_usd ? 'Dólares' : 'Soles',
                'beginning_balance' => $totals['opening'],
                'cash_income_today' => $totals['income_today'],
                'cash_income_prior' => $totals['income_prior'],
                'cash_egress' => $totals['egress'],
                'expected_cash' => $totals['expected'],
                'expected_pen' => $totals['expected_pen'] ?? $totals['expected'],
                'has_count' => $has_count,
                'counted_amount' => $has_count
                    ? round((float) ($is_usd ? $cash->counted_amount_usd : $cash->counted_amount), 2)
                    : null,
                'difference' => $has_count
                    ? round((float) ($is_usd ? $cash->difference_usd : $cash->difference), 2)
                    : null,
                'difference_label' => $has_count
                    ? ($is_usd ? $cash->difference_usd_label : $cash->difference_label)
                    : null,
            ];
        }

        return $columns;
    }


    /**
     * Cierre de las dos mitades: lo que entró a la caja y lo que no.
     *
     * Todo en soles: el efectivo de cualquier moneda, a su equivalente. El
     * detalle por moneda va aparte, en by_currency. Sobre la misma base que el
     * arqueo (sin el saldo inicial, que no es un cobro).
     *
     * @return array
     */
    public function turnTotals(array $balance)
    {
        $cash_income = $balance['cash_income_equiv'] ?? round($balance['cash_income'] - $balance['opening_balance'], 2);
        $cash_egress = $balance['cash_egress_equiv'] ?? $balance['cash_egress'];

        return [
            'cash' => [
                'income' => $cash_income,
                'egress' => $cash_egress,
                'net' => round($cash_income - $cash_egress, 2),
            ],
            'other' => [
                'income' => $balance['other_income'],
                'egress' => $balance['other_egress'],
                'net' => round($balance['other_income'] - $balance['other_egress'], 2),
            ],
            'total' => [
                'income' => round($cash_income + $balance['other_income'], 2),
                'egress' => round($cash_egress + $balance['other_egress'], 2),
                'net' => round(($cash_income - $cash_egress) + ($balance['other_income'] - $balance['other_egress']), 2),
            ],
            'by_currency' => array_values($balance['totals_by_currency'] ?? []),
            'has_foreign' => count($balance['totals_by_currency'] ?? []) > 1,
        ];
    }


    /**
     * Cómo pagó el cliente. Con all_methods imprime todo el catálogo, también
     * lo que quedó en cero, como lista de verificación.
     *
     * @return array{rows: array, totals: array}
     */
    private function methods(array $balance, bool $all_methods)
    {
        $rows = [];
        $seen = [];

        foreach (PaymentMethodType::ordered()->get() as $method) {
            $totals = $balance['by_method'][$method->id] ?? null;
            $seen[] = (string) $method->id;

            if (!$all_methods && (!$totals || ($totals['income'] == 0 && $totals['egress'] == 0))) {
                continue;
            }

            if ($all_methods && !$method->is_active && !$totals) {
                continue;
            }

            $rows[] = [
                'id' => $method->id,
                'name' => $method->description.($method->is_active ? '' : ' (inactivo)'),
                'income' => $totals['income'] ?? 0.0,
                'egress' => $totals['egress'] ?? 0.0,
                'net' => $totals['net'] ?? 0.0,
                'goes_to_drawer' => $method->goesToCashDrawer(),
            ];
        }

        // Movimientos sin medio o con un medio fuera del catálogo: se imprimen
        // para que la tabla sume, no se esconden.
        foreach ($balance['by_method'] as $id => $totals) {
            if (in_array((string) $id, $seen, true) || ($totals['income'] == 0 && $totals['egress'] == 0)) {
                continue;
            }

            $rows[] = [
                'id' => $id,
                'name' => $id === '' || $id === null ? 'Sin medio (dato incompleto)' : "Medio {$id} (fuera del catálogo)",
                'income' => $totals['income'],
                'egress' => $totals['egress'],
                'net' => $totals['net'],
                'goes_to_drawer' => $totals['cash'] != 0,
            ];
        }

        return [
            'rows' => $rows,
            'totals' => [
                'income' => round((float) collect($rows)->sum('income'), 2),
                'egress' => round((float) collect($rows)->sum('egress'), 2),
                'net' => round((float) collect($rows)->sum('net'), 2),
            ],
        ];
    }


    /**
     * Concepto x canal, sin el saldo inicial, para que el total sea el total
     * del turno.
     *
     * @return array{kinds: array, income: array, egress: array, totals: array}
     */
    private function concepts(array $balance)
    {
        $rows = collect($balance['by_concept_kind'])
            ->where('concept', '!=', CashMovement::CONCEPT_OPENING_BALANCE);

        $kinds = $this->activeKinds($rows);

        $income = $rows->where('direction', CashMovement::DIRECTION_INCOME)->sortByDesc('total_income')->values()->all();
        $egress = $rows->where('direction', CashMovement::DIRECTION_EGRESS)->sortByDesc('total_egress')->values()->all();

        $by_kind = fn ($set, $side) => collect($kinds)->mapWithKeys(fn ($kind) => [
            $kind => round((float) collect($set)->sum(fn ($row) => $row[$side][$kind]), 2),
        ])->all();

        $income_by_kind = $by_kind($income, 'income');
        $egress_by_kind = $by_kind($egress, 'egress');

        return [
            'kinds' => $kinds,
            'kind_labels' => CashLedger::KIND_LABELS,
            'income' => $income,
            'egress' => $egress,
            'totals' => [
                'income' => $income_by_kind,
                'egress' => $egress_by_kind,
                'net' => collect($kinds)->mapWithKeys(fn ($kind) => [
                    $kind => round($income_by_kind[$kind] - $egress_by_kind[$kind], 2),
                ])->all(),
                'total_income' => round(array_sum($income_by_kind), 2),
                'total_egress' => round(array_sum($egress_by_kind), 2),
                'total_net' => round(array_sum($income_by_kind) - array_sum($egress_by_kind), 2),
            ],
        ];
    }


    /**
     * Canales con algún importe, siempre con el efectivo primero.
     *
     * @return array
     */
    private function activeKinds(Collection $rows)
    {
        return array_values(array_filter(CashLedger::KINDS, function ($kind) use ($rows) {
            return $kind === 'cash' || $rows->contains(fn ($row) => $row['income'][$kind] != 0 || $row['egress'][$kind] != 0);
        }));
    }


    /**
     * Cobrado por tipo de comprobante y canal, más lo emitido al crédito.
     *
     * @return array
     */
    private function docTypes(Cash $cash, array $balance)
    {
        $turn = collect($balance['by_doc_type_kind']);
        $prior = collect($balance['by_doc_type_kind_prior']);
        $kinds = $this->activeKinds($turn->concat($prior));

        $credit = $this->ledger->creditDocuments($cash)
            ->groupBy('document_type_description')
            ->map(fn ($group) => round((float) $group->sum('total_pen'), 2));

        $rows = [];

        foreach ($turn as $row) {
            $issued = (float) ($credit[$row['label']] ?? 0);

            $rows[] = $row + [
                'credit_issued' => $issued,
                'total' => round($row['total_income'] + $issued, 2),
            ];

            $credit->forget($row['label']);
        }

        // Tipos que solo se fiaron y no cobraron nada en el turno.
        foreach ($credit as $label => $issued) {
            $rows[] = [
                'label' => $label,
                'document_type_description' => $label,
                'movements' => 0,
                'income' => array_fill_keys(CashLedger::KINDS, 0.0),
                'egress' => array_fill_keys(CashLedger::KINDS, 0.0),
                'total_income' => 0.0,
                'total_egress' => 0.0,
                'net' => 0.0,
                'credit_issued' => (float) $issued,
                'total' => (float) $issued,
            ];
        }

        // Lo devuelto sobre notas de credito resta de las ventas del turno.
        foreach ($balance['refunds_by_doc_type'] ?? [] as $refund) {
            $rows[] = array_merge($refund, [
                'income' => array_map(fn ($amount) => -$amount, $refund['egress']),
                'total_income' => -$refund['total_egress'],
                'credit_issued' => 0.0,
                'total' => -$refund['total_egress'],
            ]);
        }

        $is_cpe = fn ($label) => (bool) preg_match('/FACTURA|BOLETA/i', (string) $label);
        $is_sale_note = fn ($label) => (bool) preg_match('/NOTA DE VENTA/i', (string) $label);

        $totals = function ($set) use ($kinds) {
            return [
                'movements' => (int) collect($set)->sum('movements'),
                'income' => collect($kinds)->mapWithKeys(fn ($kind) => [$kind => round((float) collect($set)->sum(fn ($r) => $r['income'][$kind]), 2)])->all(),
                'total_income' => round((float) collect($set)->sum('total_income'), 2),
                'credit_issued' => round((float) collect($set)->sum('credit_issued'), 2),
                'total' => round((float) collect($set)->sum('total'), 2),
            ];
        };

        return [
            'kinds' => $kinds,
            'kind_labels' => CashLedger::KIND_LABELS,
            'rows' => $rows,
            'prior_rows' => $prior->values()->all(),
            'totals' => $totals($rows),
            'cpe' => $totals(array_filter($rows, fn ($r) => $is_cpe($r['label']))),
            'sale_notes' => $totals(array_filter($rows, fn ($r) => $is_sale_note($r['label']))),
            'prior_totals' => $totals($prior->all()),
        ];
    }


    /**
     * El detalle pago por pago, en bloques y grupos según las opciones.
     *
     * @return array
     */
    private function movements(Cash $cash, array $options)
    {
        $filters = [
            'sort' => !empty($options['sort_desc']) ? 'desc' : 'asc',
            'direction' => $options['direction'] ?? null,
        ];

        if (!empty($options['only_cash'])) {
            $filters['nature'] = CashMovement::NATURE_CASH;
        }

        // El saldo inicial va en el arqueo, no es un movimiento del turno.
        $rows = $this->ledger->rows($cash, $filters)
            ->where('concept', '!=', CashMovement::CONCEPT_OPENING_BALANCE)
            ->values();

        $turn = $rows->where('is_prior_collection', false)->values();
        $prior = $rows->where('is_prior_collection', true)->values();

        $blocks = [];

        if (!empty($options['by_currency'])) {
            foreach ($turn->groupBy(fn ($row) => $row['currency_type_id'] ?: 'PEN')->sortKeys() as $currency => $set) {
                $blocks[] = $this->movementBlock($set->values(), $options, $currency);
            }
        } else {
            $blocks[] = $this->movementBlock($turn, $options, null);
        }

        return [
            'blocks' => $blocks,
            'prior' => $prior->all(),
            'prior_totals' => $this->rowTotals($prior),
            'turn_totals' => $this->rowTotals($turn),
            'totals' => $this->rowTotals($rows),
            'count' => $rows->count(),
            'group_by' => $options['group_by'] ?? 'none',
            'only_cash' => !empty($options['only_cash']),
            'direction' => $options['direction'] ?? null,
        ];
    }


    /**
     * @return array
     */
    private function movementBlock(Collection $rows, array $options, $currency)
    {
        $group_by = $options['group_by'] ?? 'none';
        $separate = !empty($options['separate_directions']);
        $groups = [];

        if ($group_by === 'method') {
            $order = PaymentMethodType::ordered()->pluck('description', 'id');

            foreach ($rows->groupBy(fn ($row) => (string) $row['payment_method_type_id']) as $method => $set) {
                $groups[] = $this->movementGroup(
                    $method === '' ? 'Sin medio' : ($order[$method] ?? "Medio {$method}"),
                    $set, $separate
                );
            }
        } elseif ($group_by === 'document_type') {
            foreach ($rows->groupBy(fn ($row) => $row['document_type_description'] ?: 'Otros') as $type => $set) {
                $groups[] = $this->movementGroup($type, $set, $separate);
            }

            usort($groups, fn ($a, $b) => $this->docTypeRank($a['label']) <=> $this->docTypeRank($b['label']));
        } else {
            $groups[] = $this->movementGroup(null, $rows, $separate);
        }

        // Las vistas reciben una lista plana: con ingresos y egresos por
        // separado, cada grupo se abre en dos.
        $flat = [];

        foreach ($groups as $group) {
            if (isset($group['children'])) {
                foreach ($group['children'] as $child) {
                    $flat[] = $child;
                }
            } else {
                $flat[] = $group;
            }
        }

        return [
            'currency_type_id' => $currency,
            'groups' => $flat,
            'totals' => $this->rowTotals($rows),
        ];
    }


    /**
     * Un grupo de filas con su subtotal; con separate_directions, dos
     * subgrupos (ingresos y egresos).
     *
     * @return array
     */
    private function movementGroup($label, Collection $rows, bool $separate)
    {
        if ($separate) {
            $children = [];

            foreach ([CashMovement::DIRECTION_INCOME => 'Ingresos', CashMovement::DIRECTION_EGRESS => 'Egresos'] as $direction => $name) {
                $set = $rows->where('type_transaction', $direction)->values();

                if ($set->isEmpty()) {
                    continue;
                }

                $children[] = [
                    'label' => trim(($label ? $label.' · ' : '').$name),
                    'rows' => $set->all(),
                    'totals' => $this->rowTotals($set),
                ];
            }

            return ['label' => $label, 'children' => $children, 'rows' => [], 'totals' => $this->rowTotals($rows)];
        }

        return [
            'label' => $label,
            'rows' => $rows->values()->all(),
            'totals' => $this->rowTotals($rows),
        ];
    }


    /**
     * Orden fijo de los tipos de comprobante en las agrupaciones.
     *
     * @return int
     */
    private function docTypeRank($label)
    {
        $label = mb_strtoupper((string) $label);

        foreach (['FACTURA' => 1, 'BOLETA' => 2, 'NOTA DE VENTA' => 3, 'COTIZACI' => 4, 'SERVICIO' => 5, 'COMPRA' => 8, 'GASTO' => 9] as $needle => $rank) {
            if (str_contains($label, $needle)) {
                return $rank;
            }
        }

        return 6;
    }


    /**
     * @return array
     */
    private function rowTotals(Collection $rows)
    {
        $income = $rows->where('type_transaction', CashMovement::DIRECTION_INCOME);
        $egress = $rows->where('type_transaction', CashMovement::DIRECTION_EGRESS);

        return [
            'count' => $rows->count(),
            'income' => round((float) $income->sum('payment'), 2),
            'egress' => round((float) $egress->sum('payment'), 2),
            'net' => round((float) $income->sum('payment') - (float) $egress->sum('payment'), 2),
            'income_pen' => round((float) $income->sum('payment_pen'), 2),
            'egress_pen' => round((float) $egress->sum('payment_pen'), 2),
            'net_pen' => round((float) $income->sum('payment_pen') - (float) $egress->sum('payment_pen'), 2),
            'cash_pen' => round((float) $income->where('nature', CashMovement::NATURE_CASH)->sum('payment_pen')
                - (float) $egress->where('nature', CashMovement::NATURE_CASH)->sum('payment_pen'), 2),
            'other_pen' => round((float) $income->where('nature', CashMovement::NATURE_OTHER)->sum('payment_pen')
                - (float) $egress->where('nature', CashMovement::NATURE_OTHER)->sum('payment_pen'), 2),
        ];
    }


    /**
     * Movimientos anulados en el turno. Memo: no suman en ningún lado.
     *
     * @return array
     */
    private function voided(Cash $cash)
    {
        $rows = $this->ledger->rows($cash, ['include_voided' => true])
            ->where('status', CashMovement::STATUS_VOIDED)
            ->values();

        return [
            'rows' => $rows->all(),
            'totals' => $this->rowTotals($rows),
        ];
    }


    /**
     * Ventas al crédito del turno: totales siempre, lista cuando el reporte o
     * la opción lo piden.
     *
     * @return array
     */
    private function credit(Cash $cash, array $options, string $type)
    {
        $documents = $this->ledger->creditDocuments($cash);

        if (!empty($options['only_pending'])) {
            $documents = $documents->where('is_settled', false)->values();
        }

        $variant = ($type === CashReportRegistry::TYPE_CREDIT || !empty($options['credit_list'])) ? 'list' : 'totals';

        return [
            'variant' => $variant,
            'summary' => $this->ledger->creditSummary($cash),
            'documents' => $variant === 'list' ? $documents->all() : [],
            'by_currency' => $documents->groupBy('currency_type_id')->map(function ($group, $currency) {
                return [
                    'currency_type_id' => $currency,
                    'count' => $group->count(),
                    'total' => round((float) $group->sum('total'), 2),
                    'collected_here' => round((float) $group->sum('collected_here'), 2),
                    'collected_elsewhere' => round((float) $group->sum('collected_elsewhere'), 2),
                    'off_ledger' => round((float) $group->sum('off_ledger'), 2),
                    'pending' => round((float) $group->sum('pending'), 2),
                ];
            })->values()->all(),
            'only_pending' => !empty($options['only_pending']),
        ];
    }


    /**
     * Cobranzas de créditos recibidas en el turno: del turno y anteriores.
     *
     * @return array
     */
    private function collections(Collection $rows)
    {
        $set = $rows->where('concept', CashMovement::CONCEPT_CREDIT_COLLECTION)->values();

        return [
            'rows' => $set->all(),
            'turn' => $set->where('is_prior_collection', false)->values()->all(),
            'prior' => $set->where('is_prior_collection', true)->values()->all(),
            'totals' => $this->rowTotals($set),
            'turn_totals' => $this->rowTotals($set->where('is_prior_collection', false)),
            'prior_totals' => $this->rowTotals($set->where('is_prior_collection', true)),
        ];
    }


    /**
     * @return array
     */
    private function payables(Cash $cash, array $options)
    {
        $payables = $this->ledger->payablesSummary($cash);

        if (!empty($options['only_pending'])) {
            $payables['rows'] = array_values(array_filter($payables['rows'], fn ($row) => $row['pending'] > 0));
        }

        return $payables;
    }


    /**
     * @return array
     */
    private function notes(Cash $cash)
    {
        $rows = $this->ledger->notesForCash($cash);

        return [
            'rows' => $rows,
            'totals' => [
                'credit' => round((float) collect($rows)->where('type', 'NC')->sum('total'), 2),
                'debit' => round((float) collect($rows)->where('type', 'ND')->sum('total'), 2),
            ],
        ];
    }


    /**
     * Productos, categorías, galones y detalle, desde las mismas líneas.
     *
     * @return array
     */
    private function productBlocks(Cash $cash, array $options, array $sections)
    {
        $lines = app(ProductsBuilder::class)->lines($cash, [
            'garage' => !empty($options['garage']),
            'include_voided' => !empty($options['include_voided_products']),
        ]);

        $by_currency = fn ($set) => $set->groupBy('currency_type_id')->map(fn ($g, $c) => [
            'currency_type_id' => $c,
            'quantity' => round((float) $g->sum('quantity'), 4),
            'subtotal' => round((float) $g->sum('subtotal'), 2),
            'total' => round((float) $g->sum('total'), 2),
        ])->values()->all();

        $blocks = [
            'product_totals' => $by_currency($lines),
            'products_include_voided' => !empty($options['include_voided_products']),
            'is_garage' => !empty($options['garage']),
        ];

        if (in_array('products', $sections, true)) {
            $blocks['products'] = $lines->groupBy(fn ($l) => $l['item_id'].'|'.$l['currency_type_id'])->map(function ($group) {
                $last = $group->sortByDesc('date_of_issue')->first();

                return [
                    'item_id' => $last['item_id'],
                    'internal_id' => $last['internal_id'],
                    'description' => $last['description'],
                    'unit_type_id' => $last['unit_type_id'],
                    'category' => $last['category'],
                    'quantity' => round((float) $group->sum('quantity'), 4),
                    'last_unit_value' => round((float) $last['unit_value'], 4),
                    'currency_type_id' => $last['currency_type_id'],
                    'subtotal' => round((float) $group->sum('subtotal'), 2),
                    'total' => round((float) $group->sum('total'), 2),
                    'voided_lines' => $group->where('is_voided', true)->count(),
                ];
            })->sortByDesc('total')->values()->all();
        }

        if (in_array('categories', $sections, true)) {
            $blocks['categories'] = $lines->groupBy(fn ($l) => $l['category'].'|'.$l['currency_type_id'])->map(fn ($group) => [
                'category' => $group->first()['category'],
                'currency_type_id' => $group->first()['currency_type_id'],
                'quantity' => round((float) $group->sum('quantity'), 4),
                'total' => round((float) $group->sum('total'), 2),
            ])->sortByDesc('total')->values()->all();
        }

        if (in_array('gallons', $sections, true)) {
            $gallons = $lines->filter(fn ($l) => strtoupper((string) $l['unit_type_id']) === 'GLL');

            $blocks['gallons'] = $gallons->groupBy(fn ($l) => $l['description'].'|'.$l['currency_type_id'])->map(fn ($group) => [
                'description' => $group->first()['description'],
                'currency_type_id' => $group->first()['currency_type_id'],
                'quantity' => round((float) $group->sum('quantity'), 4),
                'total' => round((float) $group->sum('total'), 2),
            ])->sortByDesc('quantity')->values()->all();
            $blocks['gallon_totals'] = $by_currency($gallons);
        }

        if (in_array('product_lines', $sections, true)) {
            $blocks['product_lines'] = $lines->sortBy([['date_of_issue', 'asc'], ['number_full', 'asc']])->values()->all();
        }

        return $blocks;
    }
}
