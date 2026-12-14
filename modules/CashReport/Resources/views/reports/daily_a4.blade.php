@extends('cashreport::layouts.a4')
<?php
use App\CoreFacturalo\Helpers\Functions\GeneralPdfHelper;
$title = 'Consolidado de cajas del día';
$n = fn ($v) => GeneralPdfHelper::setNumberFormat($v);
$diff_class = fn ($d) => $d == 0 ? 'diff-ok' : ($d < 0 ? 'diff-short' : 'diff-over');
$cols = 13 + ($has_usd ? 1 : 0);
?>

@section('styles')
        table.grid { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        table.grid th { background: #2c3e50; color: #fff; font-size: 8.5px; padding: 4px 4px; text-align: left; }
        table.grid th.head { font-size: 11px; }
        table.grid td { font-size: 8.5px; padding: 3px 4px; border: 1px solid #e6e6e6; vertical-align: top; }
        table.grid .num { text-align: right; white-space: nowrap; }
        table.grid tfoot td { font-weight: bold; border-top: 1.5px solid #222; background: #eef1f4; }
        .diff-ok { color: #1b6349; } .diff-short { color: #a52218; } .diff-over { color: #8a5a06; }
        .muted { color: #777; } .small { font-size: 8px; }
        .note { font-size: 9.5px; color: #555; margin: 2px 0 12px; }
@endsection

@section('content')
    <table class="grid">
        <thead>
            <tr><th colspan="{{ $cols }}" class="head">CAJAS DEL {{ \Carbon\Carbon::parse($header['date'])->format('d/m/Y') }} ({{ count($rows) }})</th></tr>
            <tr>
                <th>Caja</th><th>Cajero</th><th>Sucursal</th><th>Apertura</th><th>Estado</th>
                <th class="num">Saldo inicial</th><th class="num">Efectivo cobrado</th><th class="num">Egresos efectivo</th>
                <th class="num">Efectivo teórico S/</th>
                @if($has_usd)<th class="num">Efectivo teórico $</th>@endif
                <th class="num">Contado</th><th class="num">Diferencia</th><th class="num">Fondos fuera de caja</th><th class="num">Total del turno</th>
            </tr>
        </thead>
        <tbody>
            @forelse($rows as $row)
                <tr>
                    <td>{{ $row['cash_number'] }}</td>
                    <td>{{ $row['user_name'] }}</td>
                    <td>{{ $row['establishment'] }}</td>
                    <td>{{ $row['opened_at'] }}</td>
                    <td>{{ $row['is_open'] ? 'Abierta' : 'Cerrada '.$row['closed_at'] }}</td>
                    <td class="num">{{ $n($row['beginning_balance']) }}</td>
                    <td class="num">{{ $n($row['cash_income']) }}</td>
                    <td class="num">{{ $n($row['cash_egress']) }}</td>
                    <td class="num">{{ $n($row['expected_cash']) }}</td>
                    @if($has_usd)<td class="num">{{ $row['has_usd'] ? '$ '.$n($row['expected_cash_usd']) : '' }}</td>@endif
                    <td class="num">{{ $row['has_arqueo'] ? $n($row['counted_amount']) : ($row['is_open'] ? '—' : 'sin conteo') }}</td>
                    <td class="num {{ $row['has_arqueo'] ? $diff_class($row['difference']) : 'muted' }}">{{ $row['has_arqueo'] ? $row['difference_label'].' '.$n($row['difference']) : '—' }}</td>
                    <td class="num">{{ $n($row['other_net']) }}</td>
                    <td class="num">{{ $n($row['turn_net']) }}</td>
                </tr>
            @empty
                <tr><td colspan="{{ $cols }}" class="muted">No se abrieron cajas en esta fecha.</td></tr>
            @endforelse
        </tbody>
        <tfoot>
            <tr>
                <td colspan="5">Total del día</td>
                <td class="num">{{ $n($totals['beginning_balance']) }}</td>
                <td class="num">{{ $n($totals['cash_income']) }}</td>
                <td class="num">{{ $n($totals['cash_egress']) }}</td>
                <td class="num">{{ $n($totals['expected_cash']) }}</td>
                @if($has_usd)<td class="num">$ {{ $n($totals['expected_cash_usd']) }}</td>@endif
                <td class="num">{{ $n($totals['counted_amount']) }}</td>
                <td class="num {{ $diff_class($totals['difference']) }}">{{ $n($totals['difference']) }}</td>
                <td class="num">{{ $n($totals['other_net']) }}</td>
                <td class="num">{{ $n($totals['turn_net']) }}</td>
            </tr>
        </tfoot>
    </table>
    <p class="note">
        Cada fila coincide con el Cierre de caja correspondiente. El efectivo cobrado y los egresos son del turno, sin saldo inicial.
        El total del turno suma el efectivo (en soles) y los fondos fuera de caja. Las cajas abiertas pueden variar hasta su cierre.
    </p>

    @if(count($methods) > 0)
        <table class="grid" style="width: 60%;">
            <thead>
                <tr><th colspan="5" class="head">COBROS POR MEDIO DE PAGO</th></tr>
                <tr><th>Medio de pago</th><th>Efectivo</th><th class="num">Ingresos</th><th class="num">Egresos</th><th class="num">Neto</th></tr>
            </thead>
            <tbody>
                @foreach($methods as $method)
                    <tr>
                        <td>{{ $method['name'] }}</td>
                        <td class="muted">{{ $method['goes_to_drawer'] ? 'Sí' : 'No' }}</td>
                        <td class="num">{{ $n($method['income']) }}</td>
                        <td class="num">{{ $n($method['egress']) }}</td>
                        <td class="num">{{ $n($method['net']) }}</td>
                    </tr>
                @endforeach
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="2">Total</td>
                    <td class="num">{{ $n(collect($methods)->sum('income')) }}</td>
                    <td class="num">{{ $n(collect($methods)->sum('egress')) }}</td>
                    <td class="num">{{ $n(collect($methods)->sum('net')) }}</td>
                </tr>
            </tfoot>
        </table>
    @endif

    @if($totals['credit_count'] > 0)
        <table class="grid" style="width: 60%;">
            <thead><tr><th colspan="3" class="head">VENTAS AL CRÉDITO DEL DÍA</th></tr>
                <tr><th class="num">Comprobantes</th><th class="num">Emitido al crédito</th><th class="num">Pendiente de cobro</th></tr></thead>
            <tbody><tr>
                <td class="num">{{ $totals['credit_count'] }}</td>
                <td class="num">{{ $n($totals['credit_issued']) }}</td>
                <td class="num">{{ $n($totals['credit_pending']) }}</td>
            </tr></tbody>
        </table>
        <p class="note">Las ventas al crédito no forman parte del efectivo. El detalle por comprobante está en el reporte Créditos y cobranzas de cada caja.</p>
    @endif
@endsection
