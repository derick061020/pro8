@extends('cashreport::layouts.a4')
<?php
use App\CoreFacturalo\Helpers\Functions\GeneralPdfHelper;
$title = $report['title'] ?? 'Reporte de caja';
$type = $data['type'];
$sections = $data['sections'];
$strip = $data['strip'];
$arqueo = $data['arqueo'];
$n = fn ($v) => GeneralPdfHelper::setNumberFormat($v);
$sym = fn ($c) => ($c ?: 'PEN') === 'USD' ? '$' : 'S/';
$money = fn ($v, $c = 'PEN') => $sym($c).' '.GeneralPdfHelper::setNumberFormat($v);
$signed = fn ($row) => ($row['type_transaction'] === 'egress' ? '−' : '').GeneralPdfHelper::setNumberFormat($row['payment']);
$signed_pen = fn ($row) => ($row['type_transaction'] === 'egress' ? '−' : '').GeneralPdfHelper::setNumberFormat($row['payment_pen']);
$diff_class = fn ($d) => $d == 0 ? 'diff-ok' : ($d < 0 ? 'diff-short' : 'diff-over');
$foreign = !empty($data['has_foreign_currency']);
$is_close = $type === 'cash_close';
$is_products = $type === 'cash_products';
$kinds = fn ($block) => $block['kinds'] ?? [];
$multi = !empty($arqueo['has_foreign']);
$cur = fn ($v, $c) => $sym($c).' '.GeneralPdfHelper::setNumberFormat($v);
?>

@section('styles')
        .box { width: 100%; border: 1px solid #444; border-collapse: collapse; margin-bottom: 12px; }
        .box td { padding: 4px 9px; font-size: 10.5px; border-bottom: 1px solid #e0e0e0; }
        .box tr:last-child td { border-bottom: 0; }
        .box .label { color: #555; }
        .box .value { text-align: right; font-weight: bold; white-space: nowrap; }
        .box .indent { padding-left: 22px; color: #666; }
        .section-title {
            background: #2c3e50; color: #fff; font-size: 11px; font-weight: bold;
            padding: 5px 9px; text-transform: uppercase; letter-spacing: .05em;
        }
        .subtitle { font-size: 10px; color: #666; padding: 3px 9px 2px; font-style: italic; }
        .total-row td { border-top: 1.5px solid #222 !important; font-size: 12px; }
        .diff-ok { color: #1b6349; }
        .diff-short { color: #a52218; }
        .diff-over { color: #8a5a06; }
        table.grid { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        table.grid th { background: #2c3e50; color: #fff; font-size: 9px; padding: 4px 5px; text-align: left; }
        table.grid th.head { font-size: 11px; }
        table.grid td { font-size: 9px; padding: 3px 5px; border: 1px solid #e6e6e6; vertical-align: top; }
        table.grid .num { text-align: right; white-space: nowrap; }
        table.grid .ctr { text-align: center; }
        table.grid tfoot td, table.grid tr.sub td { font-weight: bold; }
        table.grid tfoot td { border-top: 1.5px solid #222; }
        table.grid tr.sub td { border-top: 1px solid #bbb; background: #f6f7f9; }
        table.grid tr.grand td { border-top: 1.5px solid #222; background: #eef1f4; font-weight: bold; }
        table.grid tr.group td { background: #e9ecef; font-weight: bold; font-size: 9.5px; }
        table.strip { width: 100%; border: 1px solid #444; border-collapse: collapse; margin-bottom: 12px; }
        table.strip td { padding: 5px 8px; font-size: 9.5px; border-right: 1px solid #e0e0e0; text-align: center; }
        table.strip td:last-child { border-right: 0; }
        table.strip .k { color: #666; font-size: 8.5px; text-transform: uppercase; letter-spacing: .04em; margin: 0; }
        table.strip .v { font-weight: bold; font-size: 11px; margin: 2px 0 0; }
        .muted { color: #777; }
        .small { font-size: 8.5px; }
        .note { font-size: 9.5px; color: #555; margin: 2px 0 12px; }
        .notice { border: 1px solid #b8860b; background: #fff8e1; padding: 6px 9px; font-size: 9.5px; color: #5d4a00; margin-bottom: 12px; }
        .voided td { color: #8a8a8a; text-decoration: line-through; }
@endsection

@section('content')

    {{-- =========================== CIERRE: ARQUEO COMPLETO =========================== --}}
    @if($is_close)
        <table class="box">
            <tr><td class="section-title" colspan="2">Arqueo de caja</td></tr>
            <tr><td class="subtitle" colspan="2">Efectivo{{ $multi ? ' en soles' : '' }}</td></tr>
            <tr><td class="label">Saldo inicial</td><td class="value">{{ $money($arqueo['beginning_balance']) }}</td></tr>
            <tr><td class="label">(+) Ventas al contado cobradas en efectivo</td><td class="value">{{ $money($arqueo['sales']) }}</td></tr>
            @if($arqueo['credit_collections'] != 0)
                <tr><td class="label">(+) Cobranzas de crédito del turno</td><td class="value">{{ $money($arqueo['credit_collections']) }}</td></tr>
            @endif
            @if($arqueo['other_income'] != 0)
                <tr><td class="label">(+) Otros ingresos en efectivo</td><td class="value">{{ $money($arqueo['other_income']) }}</td></tr>
            @endif
            @if($arqueo['unclassified_income'] != 0)
                <tr><td class="label">(+) Otros ingresos</td><td class="value">{{ $money($arqueo['unclassified_income']) }}</td></tr>
            @endif
            @if($arqueo['cash_income_prior'] != 0)
                <tr><td class="label">(+) Cobranzas de comprobantes de turnos anteriores</td><td class="value">{{ $money($arqueo['cash_income_prior']) }}</td></tr>
            @endif
            @if($arqueo['purchases'] != 0)
                <tr><td class="label">(&minus;) Compras pagadas en efectivo</td><td class="value">&minus; {{ $money($arqueo['purchases']) }}</td></tr>
            @endif
            <tr><td class="label">(&minus;) Gastos y otros egresos en efectivo</td><td class="value">&minus; {{ $money($arqueo['expenses'] + $arqueo['other_egress']) }}</td></tr>
            <tr class="total-row"><td class="label"><strong>Efectivo teórico</strong></td><td class="value">{{ $money($arqueo['expected_cash']) }}</td></tr>

            @if($arqueo['has_arqueo'])
                <tr><td class="label">Efectivo contado</td><td class="value">{{ $money($arqueo['counted_amount']) }}</td></tr>
                <tr class="total-row">
                    <td class="label"><strong class="{{ $diff_class($arqueo['difference']) }}">{{ $arqueo['difference_label'] }}</strong></td>
                    <td class="value {{ $diff_class($arqueo['difference']) }}">{{ $money($arqueo['difference']) }}</td>
                </tr>
                @if($arqueo['closing_notes'])
                    <tr><td class="label" colspan="2"><em>{{ $arqueo['closing_notes'] }}</em></td></tr>
                @endif
            @elseif($arqueo['is_open'])
                <tr><td class="label" colspan="2"><em>Caja abierta: el efectivo teórico puede variar hasta el cierre.</em></td></tr>
            @else
                <tr><td class="label" colspan="2"><em>Cierre sin conteo de efectivo declarado.</em></td></tr>
            @endif
        </table>

        @if($multi)
            <?php $cols = count($arqueo['currencies']) + 1; ?>
            <table class="grid">
                <thead>
                    <tr><th colspan="{{ $cols }}" class="head">EFECTIVO POR MONEDA</th></tr>
                    <tr><th></th>@foreach($arqueo['currencies'] as $column)<th class="num">{{ $column['label'] }}</th>@endforeach</tr>
                </thead>
                <tbody>
                    <tr><td>Saldo inicial</td>@foreach($arqueo['currencies'] as $column)<td class="num">{{ $cur($column['beginning_balance'], $column['currency_type_id']) }}</td>@endforeach</tr>
                    <tr><td>(+) Cobrado en efectivo</td>@foreach($arqueo['currencies'] as $column)<td class="num">{{ $cur($column['cash_income_today'] + $column['cash_income_prior'], $column['currency_type_id']) }}</td>@endforeach</tr>
                    <tr><td>(&minus;) Egresos en efectivo</td>@foreach($arqueo['currencies'] as $column)<td class="num">{{ $cur($column['cash_egress'], $column['currency_type_id']) }}</td>@endforeach</tr>
                    <tr class="sub"><td>Efectivo teórico</td>@foreach($arqueo['currencies'] as $column)<td class="num">{{ $cur($column['expected_cash'], $column['currency_type_id']) }}</td>@endforeach</tr>
                    @if(collect($arqueo['currencies'])->contains('has_count', true))
                        <tr><td>Efectivo contado</td>@foreach($arqueo['currencies'] as $column)<td class="num">{{ $column['has_count'] ? $cur($column['counted_amount'], $column['currency_type_id']) : 'sin contar' }}</td>@endforeach</tr>
                        <tr class="sub"><td>Diferencia</td>@foreach($arqueo['currencies'] as $column)<td class="num {{ $column['has_count'] ? $diff_class($column['difference']) : 'muted' }}">{{ $column['has_count'] ? $column['difference_label'].' '.$cur($column['difference'], $column['currency_type_id']) : '—' }}</td>@endforeach</tr>
                    @endif
                    <tr><td class="muted">Equivalente en soles</td>@foreach($arqueo['currencies'] as $column)<td class="num muted">{{ $money($column['expected_pen']) }}</td>@endforeach</tr>
                </tbody>
            </table>
            <p class="note">El efectivo en moneda extranjera se arquea en su propia moneda. El equivalente en soles se utiliza únicamente para el total del turno.</p>
        @endif
    @elseif($is_products)
        <div class="notice">
            Artículos vendidos según los comprobantes del turno, incluidas las ventas al crédito. Los importes corresponden a los
            comprobantes y no representan dinero en caja. El arqueo se encuentra en el Cierre de caja.
        </div>
    @else
        {{-- =========================== FRANJA DE CUADRE =========================== --}}
        <table class="strip">
            <tr>
                <td><div class="k">Saldo inicial</div><div class="v">{{ $money($strip['beginning_balance']) }}</div></td>
                <td><div class="k">Efectivo teórico{{ $strip['has_usd'] ? ' S/' : '' }}</div><div class="v">{{ $money($strip['expected_cash']) }}</div></td>
                @if($strip['has_usd'])<td><div class="k">Efectivo teórico $</div><div class="v">$ {{ $n($strip['expected_cash_usd']) }}@if($strip['counted_amount_usd'] !== null) <span class="muted small">/ contado $ {{ $n($strip['counted_amount_usd']) }}</span>@endif</div></td>@endif
                <td>
                    <div class="k">Efectivo contado</div>
                    <div class="v">{{ $strip['has_arqueo'] ? $money($strip['counted_amount']) : ($strip['is_open'] ? 'Caja abierta' : 'Sin conteo') }}</div>
                </td>
                <td>
                    <div class="k">Diferencia</div>
                    <div class="v {{ $strip['has_arqueo'] ? $diff_class($strip['difference']) : 'muted' }}">
                        {{ $strip['has_arqueo'] ? $strip['difference_label'].' '.$money($strip['difference']) : '—' }}
                    </div>
                </td>
                <td><div class="k">Fondos fuera de caja</div><div class="v">{{ $money($strip['other_net']) }}</div></td>
                <td><div class="k">Total del turno</div><div class="v">{{ $money($strip['turn_net']) }}</div></td>
                <td><div class="k">Movimientos</div><div class="v">{{ $strip['movements_count'] }}@if($strip['voided_count']) <span class="muted small">/ {{ $strip['voided_count'] }} anulados</span>@endif</div></td>
            </tr>
        </table>
    @endif

    {{-- =========================== PROPINAS (memo) =========================== --}}
    @if(!$is_products && ($data['tips']['count'] ?? 0) > 0)
        <table class="grid">
            <thead><tr><th colspan="4" class="head">PROPINAS</th></tr>
                <tr><th class="num">Registradas ({{ $data['tips']['count'] }})</th><th class="num">Cobradas con la venta, en efectivo</th><th class="num">Cobradas con la venta, por otros medios</th><th class="num">No cobradas por caja</th></tr></thead>
            <tbody><tr>
                <td class="num">{{ $n($data['tips']['registered']) }}</td>
                <td class="num">{{ $n($data['tips']['with_sale_cash']) }}</td>
                <td class="num">{{ $n($data['tips']['with_sale_other']) }}</td>
                <td class="num">{{ $n($data['tips']['in_hand']) }}</td>
            </tr></tbody>
        </table>
        <p class="note">Las propinas cobradas están incluidas en el efectivo teórico o en los fondos fuera de caja. No forman parte de las ventas.</p>
    @endif

    {{-- =========================== DÓNDE QUEDÓ EL DINERO (solo cierre) =========================== --}}
    @if($is_close)
        <table class="grid">
            <thead>
                <tr><th colspan="4" class="head">FONDOS DEL TURNO POR DESTINO</th></tr>
                <tr><th>Destino</th><th class="num">Ingresos</th><th class="num">Egresos</th><th class="num">Neto</th></tr>
            </thead>
            <tbody>
                <tr>
                    <td><strong>Efectivo en caja</strong> <span class="muted">sin saldo inicial</span></td>
                    <td class="num">{{ $n($data['turn_totals']['cash']['income']) }}</td>
                    <td class="num">{{ $n($data['turn_totals']['cash']['egress']) }}</td>
                    <td class="num">{{ $n($data['turn_totals']['cash']['net']) }}</td>
                </tr>
                @foreach($data['destinations'] as $destination)
                    <tr>
                        <td><strong>{{ $destination['name'] }}</strong> <span class="muted">&mdash; {{ $destination['reconciles_with'] ?: $destination['kind_label'] }}</span></td>
                        <td class="num">{{ $data['turn_totals']['has_foreign'] ? $cur($destination['income'], $destination['currency_type_id'] ?? 'PEN') : $n($destination['income']) }}</td>
                        <td class="num">{{ $data['turn_totals']['has_foreign'] ? $cur($destination['egress'], $destination['currency_type_id'] ?? 'PEN') : $n($destination['egress']) }}</td>
                        <td class="num">{{ $data['turn_totals']['has_foreign'] ? $cur($destination['net'], $destination['currency_type_id'] ?? 'PEN') : $n($destination['net']) }}</td>
                    </tr>
                @endforeach
                @if(count($data['destinations']) > 0)
                    <tr class="sub">
                        <td>Subtotal fuera de caja</td>
                        <td class="num">{{ $n($data['turn_totals']['other']['income']) }}</td>
                        <td class="num">{{ $n($data['turn_totals']['other']['egress']) }}</td>
                        <td class="num">{{ $n($data['turn_totals']['other']['net']) }}</td>
                    </tr>
                @endif
            </tbody>
            <tfoot>
                <tr class="grand">
                    <td>TOTAL DEL TURNO{{ $data['turn_totals']['has_foreign'] ? ' (en soles)' : '' }}</td>
                    <td class="num">{{ $n($data['turn_totals']['total']['income']) }}</td>
                    <td class="num">{{ $n($data['turn_totals']['total']['egress']) }}</td>
                    <td class="num">{{ $n($data['turn_totals']['total']['net']) }}</td>
                </tr>
                <tr>
                    <td colspan="3">Saldo del turno (efectivo teórico más fondos fuera de caja)</td>
                    <td class="num">{{ $n($strip['turn_balance']) }}</td>
                </tr>
            </tfoot>
        </table>
        <p class="note">
            Cada destino se concilia con su propio estado de cuenta. Los importes de pasarelas corresponden a lo cobrado,
            no a lo depositado, que llega neto de comisiones.
        </p>

        @if($data['turn_totals']['has_foreign'])
            <table class="grid">
                <thead>
                    <tr><th colspan="4" class="head">TOTAL DEL TURNO POR MONEDA</th></tr>
                    <tr><th>Moneda</th><th class="num">En su moneda</th><th class="num">Tipo de cambio</th><th class="num">En soles</th></tr>
                </thead>
                <tbody>
                    @foreach($data['turn_totals']['by_currency'] as $row)
                        <tr>
                            <td>{{ $row['currency_type_id'] === 'USD' ? 'Dólares' : 'Soles' }}</td>
                            <td class="num">{{ $cur($row['net'], $row['currency_type_id']) }}</td>
                            <td class="num">{{ $row['currency_type_id'] === 'PEN' ? '—' : number_format((float) $row['rate'], 3) }}</td>
                            <td class="num">{{ $money($row['net_pen']) }}</td>
                        </tr>
                    @endforeach
                </tbody>
                <tfoot><tr class="grand"><td colspan="3">Total en soles</td><td class="num">{{ $money($data['turn_totals']['total']['net']) }}</td></tr></tfoot>
            </table>
            <p class="note">Cada cobro en moneda extranjera se convierte al tipo de cambio venta del día del cobro. El tipo de cambio mostrado es el promedio ponderado.</p>
        @endif
    @endif

    {{-- =========================== MÉTODOS =========================== --}}
    @if(in_array('methods', $sections) && isset($data['methods']))
        <table class="grid">
            <thead>
                <tr><th colspan="6" class="head">COBROS POR MEDIO DE PAGO</th></tr>
                <tr><th>#</th><th>Medio de pago</th><th class="ctr">Efectivo</th><th class="num">Ingresos</th><th class="num">Egresos</th><th class="num">Neto</th></tr>
            </thead>
            <tbody>
                @forelse($data['methods']['rows'] as $i => $method)
                    <tr>
                        <td>{{ $i + 1 }}</td>
                        <td>{{ $method['name'] }}</td>
                        <td class="ctr muted">{{ $method['goes_to_drawer'] ? 'Sí' : 'No' }}</td>
                        <td class="num">{{ $n($method['income']) }}</td>
                        <td class="num">{{ $n($method['egress']) }}</td>
                        <td class="num">{{ $n($method['net']) }}</td>
                    </tr>
                @empty
                    <tr><td colspan="6" class="muted">Sin movimientos en el turno.</td></tr>
                @endforelse
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="3">Total del turno</td>
                    <td class="num">{{ $n($data['methods']['totals']['income']) }}</td>
                    <td class="num">{{ $n($data['methods']['totals']['egress']) }}</td>
                    <td class="num">{{ $n($data['methods']['totals']['net']) }}</td>
                </tr>
            </tfoot>
        </table>
        @if(isset($data['credit']['summary']) && $data['credit']['summary']['issued'] > 0)
            <p class="note">Ventas al crédito del turno, no incluidas en los cobros: {{ $money($data['credit']['summary']['issued']) }}.</p>
        @else
            <p class="note">El saldo inicial no se incluye: no corresponde a ningún medio de pago.</p>
        @endif
    @endif

    {{-- =========================== CONCEPTO × CANAL =========================== --}}
    @if(in_array('concepts', $sections) && isset($data['concepts']))
        <?php $c = $data['concepts']; $ck = $kinds($c); ?>
        <table class="grid">
            <thead>
                <tr><th colspan="{{ count($ck) + 3 }}" class="head">OPERACIONES POR CONCEPTO Y CANAL</th></tr>
                <tr>
                    <th>Concepto</th><th class="num">N°</th>
                    @foreach($ck as $k)<th class="num">{{ $c['kind_labels'][$k] }}</th>@endforeach
                    <th class="num">Total</th>
                </tr>
            </thead>
            <tbody>
                <tr class="group"><td colspan="{{ count($ck) + 3 }}">Ingresos</td></tr>
                @forelse($c['income'] as $row)
                    <tr>
                        <td>{{ $row['label'] }}</td><td class="num">{{ $row['movements'] }}</td>
                        @foreach($ck as $k)<td class="num">{{ $n($row['income'][$k]) }}</td>@endforeach
                        <td class="num">{{ $n($row['total_income']) }}</td>
                    </tr>
                @empty
                    <tr><td colspan="{{ count($ck) + 3 }}" class="muted">Sin ingresos.</td></tr>
                @endforelse
                <tr class="sub">
                    <td colspan="2">Total ingresos</td>
                    @foreach($ck as $k)<td class="num">{{ $n($c['totals']['income'][$k]) }}</td>@endforeach
                    <td class="num">{{ $n($c['totals']['total_income']) }}</td>
                </tr>
                <tr class="group"><td colspan="{{ count($ck) + 3 }}">Egresos</td></tr>
                @forelse($c['egress'] as $row)
                    <tr>
                        <td>{{ $row['label'] }}</td><td class="num">{{ $row['movements'] }}</td>
                        @foreach($ck as $k)<td class="num">{{ $n($row['egress'][$k]) }}</td>@endforeach
                        <td class="num">{{ $n($row['total_egress']) }}</td>
                    </tr>
                @empty
                    <tr><td colspan="{{ count($ck) + 3 }}" class="muted">Sin egresos.</td></tr>
                @endforelse
                <tr class="sub">
                    <td colspan="2">Total egresos</td>
                    @foreach($ck as $k)<td class="num">{{ $n($c['totals']['egress'][$k]) }}</td>@endforeach
                    <td class="num">{{ $n($c['totals']['total_egress']) }}</td>
                </tr>
            </tbody>
            <tfoot>
                <tr class="grand">
                    <td colspan="2">Neto del turno por canal</td>
                    @foreach($ck as $k)<td class="num">{{ $n($c['totals']['net'][$k]) }}</td>@endforeach
                    <td class="num">{{ $n($c['totals']['total_net']) }}</td>
                </tr>
            </tfoot>
        </table>
        <p class="note">El canal Efectivo corresponde a la caja; los demás canales, al destino donde quedó el dinero. Sin saldo inicial.</p>
    @endif

    {{-- =========================== TIPO DE COMPROBANTE × CANAL =========================== --}}
    @if(in_array('doc_types', $sections) && isset($data['doc_types']))
        <?php $d = $data['doc_types']; $dk = $kinds($d); ?>
        <table class="grid">
            <thead>
                <tr><th colspan="{{ count($dk) + 5 }}" class="head">COBRADO POR TIPO DE COMPROBANTE</th></tr>
                <tr>
                    <th>Tipo</th><th class="num">N° cobros</th>
                    @foreach($dk as $k)<th class="num">{{ $d['kind_labels'][$k] }}</th>@endforeach
                    <th class="num">Cobrado al contado</th><th class="num">Emitido al crédito</th><th class="num">Total</th>
                </tr>
            </thead>
            <tbody>
                @forelse($d['rows'] as $row)
                    <tr>
                        <td>{{ $row['label'] }}</td><td class="num">{{ $row['movements'] }}</td>
                        @foreach($dk as $k)<td class="num">{{ $n($row['income'][$k]) }}</td>@endforeach
                        <td class="num">{{ $n($row['total_income']) }}</td>
                        <td class="num">{{ $n($row['credit_issued']) }}</td>
                        <td class="num">{{ $n($row['total']) }}</td>
                    </tr>
                @empty
                    <tr><td colspan="{{ count($dk) + 5 }}" class="muted">Sin cobros en el turno.</td></tr>
                @endforelse
                @if($d['cpe']['total'] != 0 || $d['sale_notes']['total'] != 0)
                    <tr class="sub">
                        <td colspan="2">Subtotal comprobantes electrónicos</td>
                        @foreach($dk as $k)<td class="num">{{ $n($d['cpe']['income'][$k]) }}</td>@endforeach
                        <td class="num">{{ $n($d['cpe']['total_income']) }}</td><td class="num">{{ $n($d['cpe']['credit_issued']) }}</td><td class="num">{{ $n($d['cpe']['total']) }}</td>
                    </tr>
                    <tr class="sub">
                        <td colspan="2">Subtotal notas de venta</td>
                        @foreach($dk as $k)<td class="num">{{ $n($d['sale_notes']['income'][$k]) }}</td>@endforeach
                        <td class="num">{{ $n($d['sale_notes']['total_income']) }}</td><td class="num">{{ $n($d['sale_notes']['credit_issued']) }}</td><td class="num">{{ $n($d['sale_notes']['total']) }}</td>
                    </tr>
                @endif
            </tbody>
            <tfoot>
                <tr class="grand">
                    <td colspan="2">Total del turno</td>
                    @foreach($dk as $k)<td class="num">{{ $n($d['totals']['income'][$k]) }}</td>@endforeach
                    <td class="num">{{ $n($d['totals']['total_income']) }}</td><td class="num">{{ $n($d['totals']['credit_issued']) }}</td><td class="num">{{ $n($d['totals']['total']) }}</td>
                </tr>
            </tfoot>
        </table>
        @if(count($d['prior_rows']) > 0)
            <table class="grid">
                <thead>
                    <tr><th colspan="{{ count($dk) + 3 }}" class="head">COBRANZAS DE COMPROBANTES DE TURNOS ANTERIORES</th></tr>
                    <tr><th>Tipo</th><th class="num">N° cobros</th>@foreach($dk as $k)<th class="num">{{ $d['kind_labels'][$k] }}</th>@endforeach<th class="num">Total</th></tr>
                </thead>
                <tbody>
                    @foreach($d['prior_rows'] as $row)
                        <tr>
                            <td>{{ $row['label'] }}</td><td class="num">{{ $row['movements'] }}</td>
                            @foreach($dk as $k)<td class="num">{{ $n($row['income'][$k]) }}</td>@endforeach
                            <td class="num">{{ $n($row['total_income']) }}</td>
                        </tr>
                    @endforeach
                </tbody>
                <tfoot>
                    <tr><td colspan="2">Total cobranzas anteriores</td>@foreach($dk as $k)<td class="num">{{ $n($d['prior_totals']['income'][$k]) }}</td>@endforeach<td class="num">{{ $n($d['prior_totals']['total_income']) }}</td></tr>
                </tfoot>
            </table>
        @endif
        <p class="note">Lo emitido al crédito se informa para completar las ventas del turno; no constituye cobro.</p>
    @endif

    {{-- =========================== MOVIMIENTOS =========================== --}}
    @if(in_array('movements', $sections) && isset($data['movements']))
        <?php
            $m = $data['movements'];
            $cols = 12 + ($foreign ? 1 : 0);
            $row_html = function ($i, $row) use ($n, $signed, $signed_pen, $foreign) {
                $html = '<tr class="'.($row['status'] === 'voided' ? 'voided' : '').'">';
                $html .= '<td>'.$i.'</td>';
                $html .= '<td>'.e($row['date_of_payment']).'<br><span class="muted small">'.e($row['registered_time']).'</span></td>';
                $html .= '<td>'.e($row['concept_label']).'</td>';
                $html .= '<td>'.e($row['document_type_description']).'</td>';
                $html .= '<td>'.e($row['number_full']).'</td>';
                $html .= '<td>'.e($row['date_of_issue']).'</td>';
                $html .= '<td>'.e($row['acquirer_name']).($row['acquirer_number'] !== '-' ? '<br><span class="muted small">'.e($row['acquirer_number']).'</span>' : '').'</td>';
                $html .= '<td>'.e($row['nature'] === 'cash' ? 'Efectivo' : GeneralPdfHelper::getPaymentMethodTypeDescription($row['payment_method_type_id'])).'</td>';
                $html .= '<td>'.e($row['destination_name'] ?: '-').'</td>';
                $html .= '<td class="ctr">'.e($row['currency_type_id']).'</td>';
                $html .= '<td class="num muted">'.($row['total'] ? $n($row['total']) : '').'</td>';
                $html .= '<td class="num">'.$signed($row).'</td>';
                if ($foreign) {
                    $fx = '';
                    if (($row['currency_type_id'] ?: 'PEN') !== 'PEN' && $row['is_prior_collection'] && abs($row['exchange_difference']) >= 0.01) {
                        $fx = '<br><span class="muted small">dif. cambio '.($row['exchange_difference'] >= 0 ? '+' : '−').$n(abs($row['exchange_difference'])).'</span>';
                    }
                    $html .= '<td class="num">'.$signed_pen($row).$fx.'</td>';
                }
                return $html.'</tr>';
            };
            $head = '<tr><th>#</th><th>Fecha de pago</th><th>Concepto</th><th>Comprobante</th><th>N°</th><th>Emisión</th><th>Cliente / Proveedor</th><th>Medio de pago</th><th>Destino</th><th class="ctr">Moneda</th><th class="num">Total del comprobante</th><th class="num">Importe</th>'.($foreign ? '<th class="num">Importe S/</th>' : '').'</tr>';
        ?>
        @foreach($m['blocks'] as $block)
            <table class="grid">
                <thead>
                    <tr><th colspan="{{ $cols }}" class="head">
                        MOVIMIENTOS DEL TURNO ({{ $block['totals']['count'] }})
                        @if($block['currency_type_id']) &mdash; {{ $block['currency_type_id'] }} @endif
                        @if($m['only_cash']) · solo efectivo @endif
                        @if($m['direction'] === 'income') · solo ingresos @elseif($m['direction'] === 'egress') · solo egresos @endif
                    </th></tr>
                    {!! $head !!}
                </thead>
                <tbody>
                    <?php $i = 0; ?>
                    @forelse($block['groups'] as $group)
                        @if($group['label'])
                            <tr class="group"><td colspan="{{ $cols }}">{{ $group['label'] }} ({{ $group['totals']['count'] }})</td></tr>
                        @endif
                        @foreach($group['rows'] as $row)
                            {!! $row_html(++$i, $row) !!}
                        @endforeach
                        @if($group['label'] || count($block['groups']) > 1)
                            <tr class="sub">
                                <td colspan="{{ $cols - ($foreign ? 2 : 1) }}">Subtotal {{ $group['label'] ?: '' }}: ingresos {{ $n($group['totals']['income']) }}, egresos {{ $n($group['totals']['egress']) }}</td>
                                <td class="num">{{ $n($group['totals']['net']) }}</td>
                                @if($foreign)<td class="num">{{ $n($group['totals']['net_pen']) }}</td>@endif
                            </tr>
                        @endif
                    @empty
                        <tr><td colspan="{{ $cols }}" class="muted">Sin movimientos.</td></tr>
                    @endforelse
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="{{ $cols - ($foreign ? 2 : 1) }}">Total del turno: ingresos {{ $n($block['totals']['income']) }}, egresos {{ $n($block['totals']['egress']) }} (efectivo {{ $n($block['totals']['cash_pen']) }}, otros medios {{ $n($block['totals']['other_pen']) }})</td>
                        <td class="num">{{ $n($block['totals']['net']) }}</td>
                        @if($foreign)<td class="num">{{ $n($block['totals']['net_pen']) }}</td>@endif
                    </tr>
                </tfoot>
            </table>
        @endforeach

        @if(count($m['prior']) > 0)
            <table class="grid">
                <thead>
                    <tr><th colspan="{{ $cols }}" class="head">COBRANZAS DE COMPROBANTES DE TURNOS ANTERIORES ({{ count($m['prior']) }})</th></tr>
                    {!! $head !!}
                </thead>
                <tbody>
                    @foreach($m['prior'] as $i => $row)
                        {!! $row_html($i + 1, $row) !!}
                    @endforeach
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="{{ $cols - ($foreign ? 2 : 1) }}">Total cobranzas de turnos anteriores: efectivo {{ $n($m['prior_totals']['cash_pen']) }}, otros medios {{ $n($m['prior_totals']['other_pen']) }}</td>
                        <td class="num">{{ $n($m['prior_totals']['net']) }}</td>
                        @if($foreign)<td class="num">{{ $n($m['prior_totals']['net_pen']) }}</td>@endif
                    </tr>
                </tfoot>
            </table>
        @endif
        <p class="note">
            Cuando el importe difiere del total del comprobante, el pago fue parcial o mixto.
            Los movimientos anulados no se incluyen en los totales{{ in_array('voided', $sections) ? '; se presentan en su propio cuadro' : '' }}.
        </p>
    @endif

    {{-- =========================== ANULADOS =========================== --}}
    @if(in_array('voided', $sections) && isset($data['voided']))
        <table class="grid">
            <thead>
                <tr><th colspan="9" class="head">MOVIMIENTOS ANULADOS ({{ count($data['voided']['rows']) }})</th></tr>
                <tr><th>#</th><th>Fecha de pago</th><th>Concepto</th><th>Comprobante</th><th>N°</th><th>Cliente / Proveedor</th><th class="ctr">Moneda</th><th class="num">Importe original</th><th>Anulación</th></tr>
            </thead>
            <tbody>
                @forelse($data['voided']['rows'] as $i => $row)
                    <tr>
                        <td>{{ $i + 1 }}</td><td>{{ $row['date_of_payment'] }}</td><td>{{ $row['concept_label'] }}</td><td>{{ $row['document_type_description'] }}</td>
                        <td>{{ $row['number_full'] }}</td><td>{{ $row['acquirer_name'] }}</td><td class="ctr">{{ $row['currency_type_id'] }}</td>
                        <td class="num muted">({{ $n($row['payment']) }})</td>
                        <td>{{ $row['voided_at'] }}<br><span class="muted small">{{ $row['voided_reason'] }}</span></td>
                    </tr>
                @empty
                    <tr><td colspan="9" class="muted">Sin anulaciones en el turno.</td></tr>
                @endforelse
            </tbody>
        </table>
        <p class="note">Informativo. Los importes anulados no afectan ningún total.</p>
    @endif

    {{-- =========================== CRÉDITO =========================== --}}
    @if(in_array('credit', $sections) && isset($data['credit']))
        <?php $cr = $data['credit']; $cs = $cr['summary']; ?>
        @if($cr['variant'] === 'list')
            <table class="grid">
                <thead>
                    <tr><th colspan="12" class="head">VENTAS AL CRÉDITO DEL TURNO ({{ count($cr['documents']) }})</th></tr>
                    <tr><th>#</th><th>Comprobante</th><th>N°</th><th>Emisión</th><th>Cliente</th><th>N° Doc.</th><th class="ctr">Moneda</th><th class="num">Total</th><th class="num">Cobrado en este turno</th><th class="num">Cobrado en otros turnos</th><th class="num">Pendiente</th><th>Estado</th></tr>
                </thead>
                <tbody>
                    @forelse($cr['documents'] as $i => $row)
                        <tr>
                            <td>{{ $i + 1 }}</td><td>{{ $row['document_type_description'] }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['date_of_issue'] }}</td>
                            <td>{{ $row['customer_name'] }}</td><td>{{ $row['customer_number'] }}</td><td class="ctr">{{ $row['currency_type_id'] }}</td>
                            <td class="num">{{ $n($row['total']) }}</td><td class="num">{{ $n($row['collected_here']) }}</td>
                            <td class="num">{{ $n($row['collected_elsewhere']) }}@if($row['off_ledger'] > 0)<br><span class="muted small">+ {{ $n($row['off_ledger']) }} fuera de caja</span>@endif</td>
                            <td class="num">{{ $n($row['pending']) }}</td><td>{{ $row['is_settled'] ? 'Saldado' : 'Pendiente' }}</td>
                        </tr>
                    @empty
                        <tr><td colspan="12" class="muted">{{ $cr['only_pending'] ? 'Ningún crédito pendiente.' : 'No se emitieron ventas al crédito en el turno.' }}</td></tr>
                    @endforelse
                </tbody>
                <tfoot>
                    @foreach($cr['by_currency'] as $t)
                        <tr>
                            <td colspan="7">Total {{ $t['currency_type_id'] }} ({{ $t['count'] }})</td>
                            <td class="num">{{ $n($t['total']) }}</td><td class="num">{{ $n($t['collected_here']) }}</td><td class="num">{{ $n($t['collected_elsewhere']) }}</td><td class="num">{{ $n($t['pending']) }}</td><td></td>
                        </tr>
                    @endforeach
                </tfoot>
            </table>
            <p class="note">Lo cobrado en este turno está incluido en el total del turno como cobranza de crédito. Los pagos registrados sin caja abierta no figuran en ningún cierre.</p>
        @else
            <table class="box">
                <tr><td class="section-title" colspan="2">Ventas al crédito del turno</td></tr>
                <tr><td class="label">Comprobantes al crédito</td><td class="value">{{ $cs['count'] }}</td></tr>
                <tr><td class="label">Emitido al crédito (S/)</td><td class="value">{{ $money($cs['issued']) }}</td></tr>
                <tr><td class="label">Cobrado en este turno</td><td class="value">{{ $money($cs['collected_here']) }}</td></tr>
                @if($cs['collected_elsewhere'] > 0)
                    <tr><td class="label">Cobrado en otros turnos</td><td class="value">{{ $money($cs['collected_elsewhere']) }}</td></tr>
                @endif
                <tr class="total-row"><td class="label"><strong>Pendiente de cobro</strong></td><td class="value">{{ $money($cs['pending']) }}</td></tr>
            </table>
        @endif
    @endif

    {{-- =========================== COBRANZAS RECIBIDAS =========================== --}}
    @if(in_array('collections', $sections) && isset($data['collections']))
        <?php $co = $data['collections']; ?>
        <table class="grid">
            <thead>
                <tr><th colspan="12" class="head">COBRANZAS DE CRÉDITO RECIBIDAS ({{ count($co['rows']) }})</th></tr>
                <tr><th>#</th><th>Fecha de pago</th><th>Comprobante</th><th>N°</th><th>Emisión</th><th>Cliente</th><th>Medio de pago</th><th>Destino</th><th class="ctr">Moneda</th><th class="num">Importe</th><th class="num">Importe S/</th><th class="ctr">Turno anterior</th></tr>
            </thead>
            <tbody>
                @forelse($co['rows'] as $i => $row)
                    <tr>
                        <td>{{ $i + 1 }}</td><td>{{ $row['date_of_payment'] }}</td><td>{{ $row['document_type_description'] }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['date_of_issue'] }}</td>
                        <td>{{ $row['acquirer_name'] }}</td>
                        <td>{{ $row['nature'] === 'cash' ? 'Efectivo' : GeneralPdfHelper::getPaymentMethodTypeDescription($row['payment_method_type_id']) }}</td>
                        <td>{{ $row['destination_name'] }}</td><td class="ctr">{{ $row['currency_type_id'] }}</td>
                        <td class="num">{{ $n($row['payment']) }}</td><td class="num">{{ $n($row['payment_pen']) }}</td>
                        <td class="ctr">{{ $row['is_prior_collection'] ? 'Sí' : 'No' }}</td>
                    </tr>
                @empty
                    <tr><td colspan="12" class="muted">No se cobraron créditos en el turno.</td></tr>
                @endforelse
            </tbody>
            <tfoot>
                <tr><td colspan="10">Créditos emitidos en este turno: efectivo {{ $n($co['turn_totals']['cash_pen']) }}, otros medios {{ $n($co['turn_totals']['other_pen']) }}</td><td class="num">{{ $n($co['turn_totals']['net_pen']) }}</td><td></td></tr>
                <tr><td colspan="10">Comprobantes de turnos anteriores: efectivo {{ $n($co['prior_totals']['cash_pen']) }}, otros medios {{ $n($co['prior_totals']['other_pen']) }}</td><td class="num">{{ $n($co['prior_totals']['net_pen']) }}</td><td></td></tr>
                <tr class="grand"><td colspan="10">Total cobranzas de crédito</td><td class="num">{{ $n($co['totals']['net_pen']) }}</td><td></td></tr>
            </tfoot>
        </table>
    @endif

    {{-- =========================== COMPRAS POR PAGAR =========================== --}}
    @if(in_array('payables', $sections) && isset($data['payables']))
        <?php $pa = $data['payables']; ?>
        <table class="grid">
            <thead>
                <tr><th colspan="11" class="head">COMPRAS DEL TURNO Y CUENTAS POR PAGAR</th></tr>
                <tr><th>#</th><th>Proveedor</th><th>RUC</th><th>Comprobante</th><th>Emisión</th><th>Condición</th><th class="ctr">Moneda</th><th class="num">Total</th><th class="num">Pagado en este turno</th><th class="num">Pagado en otros turnos</th><th class="num">Pendiente</th></tr>
            </thead>
            <tbody>
                @forelse($pa['rows'] as $i => $row)
                    <tr>
                        <td>{{ $i + 1 }}</td><td>{{ $row['supplier_name'] }}</td><td>{{ $row['supplier_number'] }}</td><td>{{ $row['document_type_description'] }} {{ $row['number_full'] }}</td><td>{{ $row['date_of_issue'] }}</td>
                        <td>{{ $row['condition'] }}</td><td class="ctr">{{ $row['currency_type_id'] }}</td>
                        <td class="num">{{ $n($row['total']) }}</td><td class="num">{{ $n($row['paid_here']) }}</td><td class="num">{{ $n($row['paid_elsewhere']) }}</td><td class="num">{{ $n($row['pending']) }}</td>
                    </tr>
                @empty
                    <tr><td colspan="11" class="muted">Sin compras registradas en el turno.</td></tr>
                @endforelse
            </tbody>
            <tfoot>
                <tr><td colspan="7">Comprado al crédito en el turno ({{ $pa['totals']['credit_count'] }})</td><td class="num">{{ $n($pa['totals']['credit_total']) }}</td><td class="num">{{ $n($pa['totals']['amortized_here']) }}</td><td></td><td class="num">{{ $n($pa['totals']['pending']) }}</td></tr>
            </tfoot>
        </table>
        <p class="note">Los pagos en efectivo figuran en el arqueo como compras. Este cuadro presenta el saldo pendiente con proveedores.</p>
    @endif

    {{-- =========================== NOTAS =========================== --}}
    @if(in_array('notes', $sections) && isset($data['notes']) && count($data['notes']['rows']) > 0)
        <table class="grid">
            <thead>
                <tr><th colspan="8" class="head">NOTAS DE CRÉDITO Y DÉBITO</th></tr>
                <tr><th>#</th><th>Nota</th><th>Tipo</th><th>Motivo</th><th>Comprobante afectado</th><th>Emisión</th><th class="ctr">Moneda</th><th class="num">Importe</th></tr>
            </thead>
            <tbody>
                @foreach($data['notes']['rows'] as $i => $row)
                    <tr>
                        <td>{{ $i + 1 }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['type'] }}</td><td>{{ $row['motive'] }}</td><td>{{ $row['affects'] }}</td><td>{{ $row['date_of_issue'] }}</td>
                        <td class="ctr">{{ $row['currency_type_id'] }}</td><td class="num">{{ $n($row['total']) }}</td>
                    </tr>
                @endforeach
            </tbody>
            <tfoot>
                <tr><td colspan="7">Total notas de crédito {{ $n($data['notes']['totals']['credit']) }} &middot; notas de débito {{ $n($data['notes']['totals']['debit']) }}</td><td></td></tr>
            </tfoot>
        </table>
        <p class="note">Las notas no generan movimiento de caja por sí mismas. Una devolución en efectivo figura como egreso en el libro de caja cuando se registra.</p>
    @endif

    {{-- =========================== PRODUCTOS =========================== --}}
    @if(in_array('products', $sections) && isset($data['products']))
        <table class="grid">
            <thead>
                <tr><th colspan="9" class="head">PRODUCTOS VENDIDOS ({{ count($data['products']) }})@if(!empty($data['products_include_voided'])) · incluye anulados @endif</th></tr>
                <tr><th>#</th><th>Código</th><th>Producto</th><th>Categoría</th><th>Unidad</th><th class="num">Cantidad</th><th class="num">Último valor unitario</th><th class="ctr">Moneda</th><th class="num">Total</th></tr>
            </thead>
            <tbody>
                @forelse($data['products'] as $i => $item)
                    <tr>
                        <td>{{ $i + 1 }}</td><td>{{ $item['internal_id'] }}</td><td>{{ $item['description'] }}@if($item['voided_lines']) <span class="muted small">({{ $item['voided_lines'] }} anulado)</span>@endif</td>
                        <td>{{ $item['category'] }}</td><td>{{ $item['unit_type_id'] }}</td>
                        <td class="num">{{ rtrim(rtrim(number_format($item['quantity'], 4, '.', ''), '0'), '.') }}</td>
                        <td class="num">{{ $n($item['last_unit_value']) }}</td><td class="ctr">{{ $item['currency_type_id'] }}</td><td class="num">{{ $n($item['total']) }}</td>
                    </tr>
                @empty
                    <tr><td colspan="9" class="muted">Sin productos vendidos en el turno.</td></tr>
                @endforelse
            </tbody>
            <tfoot>
                @foreach($data['product_totals'] as $t)
                    <tr><td colspan="7">Total {{ $t['currency_type_id'] }} (incluye IGV)</td><td></td><td class="num">{{ $sym($t['currency_type_id']) }} {{ $n($t['total']) }}</td></tr>
                @endforeach
            </tfoot>
        </table>
    @endif

    @if(in_array('categories', $sections) && isset($data['categories']))
        <table class="grid">
            <thead>
                <tr><th colspan="5" class="head">VENTAS POR CATEGORÍA</th></tr>
                <tr><th>#</th><th>Categoría</th><th class="num">Cantidad</th><th class="ctr">Moneda</th><th class="num">Total</th></tr>
            </thead>
            <tbody>
                @forelse($data['categories'] as $i => $row)
                    <tr><td>{{ $i + 1 }}</td><td>{{ $row['category'] }}</td><td class="num">{{ rtrim(rtrim(number_format($row['quantity'], 4, '.', ''), '0'), '.') }}</td><td class="ctr">{{ $row['currency_type_id'] }}</td><td class="num">{{ $n($row['total']) }}</td></tr>
                @empty
                    <tr><td colspan="5" class="muted">Sin datos.</td></tr>
                @endforelse
            </tbody>
        </table>
    @endif

    @if(in_array('gallons', $sections) && isset($data['gallons']))
        <table class="grid">
            <thead>
                <tr><th colspan="5" class="head">GALONES DESPACHADOS</th></tr>
                <tr><th>#</th><th>Producto</th><th class="num">Galones</th><th class="ctr">Moneda</th><th class="num">Importe</th></tr>
            </thead>
            <tbody>
                @forelse($data['gallons'] as $i => $row)
                    <tr><td>{{ $i + 1 }}</td><td>{{ $row['description'] }}</td><td class="num">{{ number_format($row['quantity'], 4, '.', '') }}</td><td class="ctr">{{ $row['currency_type_id'] }}</td><td class="num">{{ $n($row['total']) }}</td></tr>
                @empty
                    <tr><td colspan="5" class="muted">No se vendieron productos en galones.</td></tr>
                @endforelse
            </tbody>
            <tfoot>
                @foreach($data['gallon_totals'] ?? [] as $t)
                    <tr><td colspan="2">Total {{ $t['currency_type_id'] }}</td><td class="num">{{ number_format($t['quantity'], 4, '.', '') }}</td><td></td><td class="num">{{ $n($t['total']) }}</td></tr>
                @endforeach
            </tfoot>
        </table>
    @endif

    @if(in_array('product_lines', $sections) && isset($data['product_lines']))
        <table class="grid">
            <thead>
                <tr><th colspan="12" class="head">DETALLE POR COMPROBANTE ({{ count($data['product_lines']) }} líneas)</th></tr>
                <tr><th>#</th><th>Comprobante</th><th>Fecha</th><th>Tipo</th><th>Condición</th><th>Producto</th><th>Unidad</th><th class="num">Cantidad</th><th class="num">Valor unitario sin IGV</th><th class="num">Subtotal</th><th class="ctr">Moneda</th><th class="num">Total</th></tr>
            </thead>
            <tbody>
                @foreach($data['product_lines'] as $i => $row)
                    <tr class="{{ $row['is_voided'] ? 'voided' : '' }}">
                        <td>{{ $i + 1 }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['date_of_issue'] }}</td><td>{{ $row['document_type_description'] }}</td><td>{{ $row['condition'] }}</td>
                        <td>{{ $row['description'] }}</td><td>{{ $row['unit_type_id'] }}</td>
                        <td class="num">{{ rtrim(rtrim(number_format($row['quantity'], 4, '.', ''), '0'), '.') }}</td>
                        <td class="num">{{ $n($row['unit_value']) }}</td><td class="num">{{ $n($row['subtotal']) }}</td><td class="ctr">{{ $row['currency_type_id'] }}</td><td class="num">{{ $n($row['total']) }}</td>
                    </tr>
                @endforeach
            </tbody>
            <tfoot>
                @foreach($data['product_totals'] as $t)
                    <tr><td colspan="9">Total {{ $t['currency_type_id'] }}</td><td class="num">{{ $n($t['subtotal']) }}</td><td></td><td class="num">{{ $n($t['total']) }}</td></tr>
                @endforeach
            </tfoot>
        </table>
    @endif

@endsection
