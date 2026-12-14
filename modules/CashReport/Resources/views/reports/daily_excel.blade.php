@extends('cashreport::layouts.excel')
<?php $title = 'Consolidado de cajas del día'; ?>

@section('content')
<table>
    <tr><td colspan="8"><strong>CAJAS DEL {{ \Carbon\Carbon::parse($header['date'])->format('d/m/Y') }}</strong></td></tr>
    <tr>
        <td><strong>Caja</strong></td><td><strong>Cajero</strong></td><td><strong>Sucursal</strong></td><td><strong>Apertura</strong></td><td><strong>Estado</strong></td><td><strong>Cierre</strong></td>
        <td><strong>Saldo inicial</strong></td><td><strong>Efectivo cobrado</strong></td><td><strong>Egresos efectivo</strong></td><td><strong>Efectivo teórico S/</strong></td><td><strong>Efectivo teórico $</strong></td>
        <td><strong>Contado</strong></td><td><strong>Diferencia</strong></td><td><strong>Fondos fuera de caja</strong></td><td><strong>Total del turno</strong></td>
        <td><strong>Ventas al crédito</strong></td><td><strong>Pendiente de cobro</strong></td><td><strong>Movimientos</strong></td>
    </tr>
    @foreach($rows as $row)
        <tr>
            <td>{{ $row['cash_number'] }}</td><td>{{ $row['user_name'] }}</td><td>{{ $row['establishment'] }}</td><td>{{ $row['opened_at'] }}</td>
            <td>{{ $row['is_open'] ? 'Abierta' : 'Cerrada' }}</td><td>{{ $row['closed_at'] }}</td>
            <td>{{ $row['beginning_balance'] }}</td><td>{{ $row['cash_income'] }}</td><td>{{ $row['cash_egress'] }}</td><td>{{ $row['expected_cash'] }}</td><td>{{ $row['has_usd'] ? $row['expected_cash_usd'] : '' }}</td>
            <td>{{ $row['has_arqueo'] ? $row['counted_amount'] : '' }}</td><td>{{ $row['has_arqueo'] ? $row['difference'] : '' }}</td><td>{{ $row['other_net'] }}</td><td>{{ $row['turn_net'] }}</td>
            <td>{{ $row['credit_issued'] }}</td><td>{{ $row['credit_pending'] }}</td><td>{{ $row['movements'] }}</td>
        </tr>
    @endforeach
    <tr>
        <td colspan="6"><strong>Total del día</strong></td>
        <td><strong>{{ $totals['beginning_balance'] }}</strong></td><td><strong>{{ $totals['cash_income'] }}</strong></td><td><strong>{{ $totals['cash_egress'] }}</strong></td><td><strong>{{ $totals['expected_cash'] }}</strong></td><td><strong>{{ $totals['expected_cash_usd'] }}</strong></td>
        <td><strong>{{ $totals['counted_amount'] }}</strong></td><td><strong>{{ $totals['difference'] }}</strong></td><td><strong>{{ $totals['other_net'] }}</strong></td><td><strong>{{ $totals['turn_net'] }}</strong></td>
        <td><strong>{{ $totals['credit_issued'] }}</strong></td><td><strong>{{ $totals['credit_pending'] }}</strong></td><td><strong>{{ $totals['movements'] }}</strong></td>
    </tr>
    <tr><td colspan="8"></td></tr>
</table>
@if(count($methods) > 0)
<table>
    <tr><td colspan="5"><strong>COBROS POR MEDIO DE PAGO</strong></td></tr>
    <tr><td><strong>Medio de pago</strong></td><td><strong>Efectivo</strong></td><td><strong>Ingresos</strong></td><td><strong>Egresos</strong></td><td><strong>Neto</strong></td></tr>
    @foreach($methods as $method)
        <tr><td>{{ $method['name'] }}</td><td>{{ $method['goes_to_drawer'] ? 'Sí' : 'No' }}</td><td>{{ $method['income'] }}</td><td>{{ $method['egress'] }}</td><td>{{ $method['net'] }}</td></tr>
    @endforeach
</table>
@endif
@endsection
