@extends('cashreport::layouts.ticket')
<?php
use App\CoreFacturalo\Helpers\Functions\GeneralPdfHelper;
$title = $report['title'] ?? 'Reporte de caja';
$type = $data['type'];
$sections = $data['sections'];
$strip = $data['strip'];
$arqueo = $data['arqueo'];
$n = fn ($v) => GeneralPdfHelper::setNumberFormat($v);
$sym = fn ($c) => ($c ?: 'PEN') === 'USD' ? '$' : 'S/';
$is_close = $type === 'cash_close';
$is_products = $type === 'cash_products';
$multi = !empty($data['has_foreign_currency']);
$method = fn ($row) => $row['nature'] === 'cash' ? 'Efectivo' : GeneralPdfHelper::getPaymentMethodTypeDescription($row['payment_method_type_id']);
?>

@section('styles')
    table.kv { width: 100%; }
    table.kv td { padding: 1px 0; font-size: 8.5px; }
    table.kv td.v { text-align: right; font-weight: bold; white-space: nowrap; }
    table.kv tr.total td { border-top: 1px solid #000; font-size: 9.5px; padding-top: 2px; }
    .diff { font-weight: bold; }
    .em { font-style: italic; font-size: 8px; }
    .muted { color: #555; }
    table.grid td.w { word-break: break-all; }
@endsection

@section('content')

    @if($is_close)
        <h3 class="section">Arqueo &mdash; efectivo{{ !empty($arqueo['has_foreign']) ? ' en soles' : '' }}</h3>
        <table class="kv">
            <tr><td>Saldo inicial</td><td class="v">{{ $n($arqueo['beginning_balance']) }}</td></tr>
            <tr><td>(+) Ventas al contado efvo.</td><td class="v">{{ $n($arqueo['sales']) }}</td></tr>
            @if($arqueo['credit_collections'] != 0)<tr><td>(+) Cobranzas de crédito</td><td class="v">{{ $n($arqueo['credit_collections']) }}</td></tr>@endif
            @if($arqueo['other_income'] + $arqueo['unclassified_income'] != 0)<tr><td>(+) Otros ingresos efvo.</td><td class="v">{{ $n($arqueo['other_income'] + $arqueo['unclassified_income']) }}</td></tr>@endif
            @if($arqueo['cash_income_prior'] != 0)<tr><td>(+) Cobranzas turnos ant.</td><td class="v">{{ $n($arqueo['cash_income_prior']) }}</td></tr>@endif
            @if($arqueo['purchases'] != 0)<tr><td>(&minus;) Compras efvo.</td><td class="v">-{{ $n($arqueo['purchases']) }}</td></tr>@endif
            <tr><td>(&minus;) Gastos y otros egresos</td><td class="v">-{{ $n($arqueo['expenses'] + $arqueo['other_egress']) }}</td></tr>
            <tr class="total"><td>EFECTIVO TEÓRICO</td><td class="v">{{ $n($arqueo['expected_cash']) }}</td></tr>
            @if($arqueo['has_arqueo'])
                <tr><td>Efectivo contado</td><td class="v">{{ $n($arqueo['counted_amount']) }}</td></tr>
                <tr class="total"><td class="diff">{{ strtoupper($arqueo['difference_label']) }}</td><td class="v diff">{{ $n($arqueo['difference']) }}</td></tr>
            @endif
        </table>
        @if(!$arqueo['has_arqueo'])
            <p class="em">{{ $arqueo['is_open'] ? 'Caja abierta: el efectivo teórico puede variar hasta el cierre.' : 'Cierre sin conteo de efectivo declarado.' }}</p>
        @elseif($arqueo['closing_notes'])
            <p class="em">{{ $arqueo['closing_notes'] }}</p>
        @endif

        @if(!empty($arqueo['has_foreign']))
            @foreach($arqueo['currencies'] as $column)
                @continue($column['currency_type_id'] === 'PEN')
                <h3 class="section">Arqueo &mdash; efectivo en {{ mb_strtolower($column['label']) }}</h3>
                <table class="kv">
                    <tr><td>Saldo inicial</td><td class="v">{{ $column['symbol'] }} {{ $n($column['beginning_balance']) }}</td></tr>
                    <tr><td>Cobrado efvo.</td><td class="v">{{ $column['symbol'] }} {{ $n($column['cash_income_today'] + $column['cash_income_prior']) }}</td></tr>
                    <tr><td>Egresos efectivo</td><td class="v">-{{ $column['symbol'] }} {{ $n($column['cash_egress']) }}</td></tr>
                    <tr class="total"><td>TEÓRICO</td><td class="v">{{ $column['symbol'] }} {{ $n($column['expected_cash']) }}</td></tr>
                    @if($column['has_count'])
                        <tr><td>Contado</td><td class="v">{{ $column['symbol'] }} {{ $n($column['counted_amount']) }}</td></tr>
                        <tr class="total"><td class="diff">{{ mb_strtoupper($column['difference_label']) }}</td><td class="v diff">{{ $column['symbol'] }} {{ $n($column['difference']) }}</td></tr>
                    @endif
                </table>
            @endforeach
        @endif

        <h3 class="section">Fondos por destino</h3>
        <table class="grid">
            <tbody>
                <tr><td>Efectivo en caja</td><td class="text-end">{{ $n($data['turn_totals']['cash']['net']) }}</td></tr>
                @foreach($data['destinations'] as $destination)
                    <tr><td>{{ $destination['name'] }}</td><td class="text-end">{{ $n($destination['net']) }}</td></tr>
                @endforeach
                @if(count($data['destinations']) > 0)
                    <tr><td class="muted">Subtotal fuera de caja</td><td class="text-end">{{ $n($data['turn_totals']['other']['net']) }}</td></tr>
                @endif
                <tr class="total"><td>TOTAL DEL TURNO{{ ($data['turn_totals']['has_foreign'] ?? false) ? ' (S/)' : '' }}</td><td class="text-end">{{ $n($data['turn_totals']['total']['net']) }}</td></tr>
                @if($data['turn_totals']['has_foreign'] ?? false)
                    @foreach($data['turn_totals']['by_currency'] as $row)
                        @continue($row['currency_type_id'] === 'PEN')
                        <tr><td class="em">incluye $ {{ $n($row['net']) }} al {{ number_format((float) $row['rate'], 3) }}</td><td class="text-end em">S/ {{ $n($row['net_pen']) }}</td></tr>
                    @endforeach
                @endif
                <tr><td class="muted">Saldo del turno</td><td class="text-end">{{ $n($strip['turn_balance']) }}</td></tr>
            </tbody>
        </table>
    @elseif($is_products)
        <p class="em">Artículos vendidos según los comprobantes del turno. No representa dinero en caja.</p>
    @else
        <h3 class="section">Cuadre</h3>
        <table class="kv">
            <tr><td>Saldo inicial</td><td class="v">{{ $n($strip['beginning_balance']) }}</td></tr>
            <tr><td>Efectivo teórico{{ $strip['has_usd'] ? ' S/' : '' }}</td><td class="v">{{ $n($strip['expected_cash']) }}</td></tr>
            @if($strip['has_usd'])<tr><td>Efectivo teórico $</td><td class="v">$ {{ $n($strip['expected_cash_usd']) }}</td></tr>@endif
            @if($strip['has_arqueo'])
                <tr><td>Efectivo contado</td><td class="v">{{ $n($strip['counted_amount']) }}</td></tr>
                <tr><td class="diff">{{ strtoupper($strip['difference_label']) }}</td><td class="v diff">{{ $n($strip['difference']) }}</td></tr>
            @else
                <tr><td colspan="2" class="em">{{ $strip['is_open'] ? 'Caja abierta' : 'Cierre sin conteo' }}</td></tr>
            @endif
            <tr><td>Fondos fuera de caja</td><td class="v">{{ $n($strip['other_net']) }}</td></tr>
            <tr class="total"><td>TOTAL DEL TURNO</td><td class="v">{{ $n($strip['turn_net']) }}</td></tr>
        </table>
    @endif

    @if(!$is_products && ($data['tips']['count'] ?? 0) > 0)
        <h3 class="section">Propinas</h3>
        <table class="kv">
            <tr><td>Registradas ({{ $data['tips']['count'] }})</td><td class="v">{{ $n($data['tips']['registered']) }}</td></tr>
            <tr><td>Cobradas en efectivo</td><td class="v">{{ $n($data['tips']['with_sale_cash']) }}</td></tr>
            <tr><td>Cobradas por otros medios</td><td class="v">{{ $n($data['tips']['with_sale_other']) }}</td></tr>
            <tr><td>No cobradas por caja</td><td class="v">{{ $n($data['tips']['in_hand']) }}</td></tr>
        </table>
    @endif

    @if(in_array('methods', $sections) && isset($data['methods']))
        <h3 class="section">Cobros por medio de pago</h3>
        <table class="grid">
            <tbody>
                @forelse($data['methods']['rows'] as $row)
                    <tr><td>{{ $row['name'] }}{{ $row['goes_to_drawer'] ? ' *' : '' }}</td><td class="text-end">{{ $n($row['net']) }}</td></tr>
                @empty
                    <tr><td colspan="2" class="em">Sin movimientos.</td></tr>
                @endforelse
                <tr class="total"><td>Total del turno</td><td class="text-end">{{ $n($data['methods']['totals']['net']) }}</td></tr>
            </tbody>
        </table>
        <p class="em">* efectivo en caja</p>
    @endif

    @if(in_array('concepts', $sections) && isset($data['concepts']))
        <h3 class="section">Operaciones por concepto</h3>
        <table class="grid">
            <thead><tr><th>Concepto</th><th class="text-end">Efvo.</th><th class="text-end">Total</th></tr></thead>
            <tbody>
                @foreach($data['concepts']['income'] as $row)
                    <tr><td>{{ $row['label'] }}</td><td class="text-end">{{ $n($row['income']['cash']) }}</td><td class="text-end">{{ $n($row['total_income']) }}</td></tr>
                @endforeach
                @foreach($data['concepts']['egress'] as $row)
                    <tr><td>{{ $row['label'] }}</td><td class="text-end">-{{ $n($row['egress']['cash']) }}</td><td class="text-end">-{{ $n($row['total_egress']) }}</td></tr>
                @endforeach
                <tr class="total"><td>Neto del turno</td><td class="text-end">{{ $n($data['concepts']['totals']['net']['cash']) }}</td><td class="text-end">{{ $n($data['concepts']['totals']['total_net']) }}</td></tr>
            </tbody>
        </table>
    @endif

    @if(in_array('doc_types', $sections) && isset($data['doc_types']))
        <h3 class="section">Cobros por tipo de comprobante</h3>
        <table class="grid">
            <thead><tr><th>Tipo</th><th class="text-end">Cobrado</th><th class="text-end">Crédito</th></tr></thead>
            <tbody>
                @foreach($data['doc_types']['rows'] as $row)
                    <tr><td>{{ $row['label'] }}</td><td class="text-end">{{ $n($row['total_income']) }}</td><td class="text-end">{{ $n($row['credit_issued']) }}</td></tr>
                @endforeach
                <tr class="total"><td>Total</td><td class="text-end">{{ $n($data['doc_types']['totals']['total_income']) }}</td><td class="text-end">{{ $n($data['doc_types']['totals']['credit_issued']) }}</td></tr>
            </tbody>
        </table>
    @endif

    @if(in_array('movements', $sections) && isset($data['movements']))
        <?php $m = $data['movements']; ?>
        @foreach($m['blocks'] as $block)
            <h3 class="section">Movimientos ({{ $block['totals']['count'] }}){{ $block['currency_type_id'] ? ' '.$block['currency_type_id'] : '' }}{{ $m['only_cash'] ? ' · efectivo' : '' }}</h3>
            <table class="grid">
                <thead><tr><th>Comprobante</th><th>Concepto / medio</th>@if($multi)<th>Mon.</th>@endif<th class="text-end">Importe</th></tr></thead>
                <tbody>
                    @foreach($block['groups'] as $group)
                        @if($group['label'])<tr class="total"><td colspan="{{ $multi ? 4 : 3 }}">{{ $group['label'] }}</td></tr>@endif
                        @foreach($group['rows'] as $row)
                            <tr>
                                <td class="w">{{ $row['number_full'] }}</td>
                                <td>{{ $row['concept_label'] }}<br><span class="muted">{{ $method($row) }}</span></td>
                                @if($multi)<td>{{ $row['currency_type_id'] }}</td>@endif
                                <td class="text-end">{{ $row['type_transaction'] === 'egress' ? '-' : '' }}{{ $n($row['payment']) }}</td>
                            </tr>
                        @endforeach
                    @endforeach
                    @foreach($m['prior'] as $row)
                        <tr>
                            <td class="w">{{ $row['number_full'] }}</td>
                            <td>{{ $row['concept_label'] }} (ant.)<br><span class="muted">{{ $method($row) }}</span></td>
                            @if($multi)<td>{{ $row['currency_type_id'] }}</td>@endif
                            <td class="text-end">{{ $n($row['payment']) }}</td>
                        </tr>
                    @endforeach
                    @if(count($m['prior']) > 0)
                        <tr><td colspan="{{ $multi ? 3 : 2 }}" class="muted">Cobranzas de turnos anteriores</td><td class="text-end">{{ $n($m['prior_totals']['net_pen']) }}</td></tr>
                    @endif
                    <tr class="total"><td colspan="{{ $multi ? 3 : 2 }}">Total (S/)</td><td class="text-end">{{ $n($m['totals']['net_pen']) }}</td></tr>
                </tbody>
            </table>
        @endforeach
    @endif

    @if(in_array('voided', $sections) && isset($data['voided']) && count($data['voided']['rows']) > 0)
        <h3 class="section">Movimientos anulados</h3>
        <table class="grid">
            <tbody>
                @foreach($data['voided']['rows'] as $row)
                    <tr><td class="w">{{ $row['number_full'] }}</td><td>{{ $row['concept_label'] }}</td><td class="text-end">({{ $n($row['payment']) }})</td></tr>
                @endforeach
            </tbody>
        </table>
    @endif

    @if(in_array('credit', $sections) && isset($data['credit']))
        <h3 class="section">Ventas al crédito</h3>
        <table class="kv">
            <tr><td>Comprobantes al crédito</td><td class="v">{{ $data['credit']['summary']['count'] }}</td></tr>
            <tr><td>Emitido al crédito</td><td class="v">{{ $n($data['credit']['summary']['issued']) }}</td></tr>
            <tr><td>Cobrado en este turno</td><td class="v">{{ $n($data['credit']['summary']['collected_here']) }}</td></tr>
            <tr class="total"><td>Pendiente de cobro</td><td class="v">{{ $n($data['credit']['summary']['pending']) }}</td></tr>
        </table>
    @endif

    @if(in_array('collections', $sections) && isset($data['collections']))
        <h3 class="section">Cobranzas de crédito</h3>
        <table class="kv">
            <tr><td>Créditos del turno</td><td class="v">{{ $n($data['collections']['turn_totals']['net_pen']) }}</td></tr>
            <tr><td>Turnos anteriores</td><td class="v">{{ $n($data['collections']['prior_totals']['net_pen']) }}</td></tr>
            <tr><td class="muted">en efectivo</td><td class="v">{{ $n($data['collections']['totals']['cash_pen']) }}</td></tr>
            <tr><td class="muted">otros medios</td><td class="v">{{ $n($data['collections']['totals']['other_pen']) }}</td></tr>
            <tr class="total"><td>Total cobranzas</td><td class="v">{{ $n($data['collections']['totals']['net_pen']) }}</td></tr>
        </table>
    @endif

    @if(in_array('products', $sections) && isset($data['products']))
        <h3 class="section">Productos vendidos</h3>
        <table class="grid">
            <thead><tr><th>Producto</th><th class="text-end">Cant.</th><th class="text-end">Total</th></tr></thead>
            <tbody>
                @foreach($data['products'] as $item)
                    <tr><td>{{ $item['description'] }}</td><td class="text-end">{{ rtrim(rtrim(number_format($item['quantity'], 4, '.', ''), '0'), '.') }}</td><td class="text-end">{{ $sym($item['currency_type_id']) }} {{ $n($item['total']) }}</td></tr>
                @endforeach
                @foreach($data['product_totals'] as $t)
                    <tr class="total"><td colspan="2">Total {{ $t['currency_type_id'] }}</td><td class="text-end">{{ $n($t['total']) }}</td></tr>
                @endforeach
            </tbody>
        </table>
    @endif

    @if(in_array('categories', $sections) && isset($data['categories']))
        <h3 class="section">Ventas por categoría</h3>
        <table class="grid">
            <tbody>
                @foreach($data['categories'] as $row)
                    <tr><td>{{ $row['category'] }}</td><td class="text-end">{{ rtrim(rtrim(number_format($row['quantity'], 4, '.', ''), '0'), '.') }}</td><td class="text-end">{{ $n($row['total']) }}</td></tr>
                @endforeach
            </tbody>
        </table>
    @endif

@endsection
