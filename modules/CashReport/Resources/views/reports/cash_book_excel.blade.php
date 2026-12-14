@extends('cashreport::layouts.excel')
<?php
$title = $report['title'] ?? 'Reporte de caja';
$type = $data['type'];
$sections = $data['sections'];
$strip = $data['strip'];
$arqueo = $data['arqueo'];
$is_close = $type === 'cash_close';
$is_products = $type === 'cash_products';
$sgn = fn ($row, $key) => $row['type_transaction'] === 'egress' ? -$row[$key] : $row[$key];
$method = fn ($row) => $row['nature'] === 'cash' ? 'Efectivo' : \App\CoreFacturalo\Helpers\Functions\GeneralPdfHelper::getPaymentMethodTypeDescription($row['payment_method_type_id']);
?>

@section('content')

<table>
    <tr><td colspan="8"><strong>Estado:</strong> {{ $header['cash_state'] ? 'Aperturada' : 'Cerrada' }}@if(!empty($header['closed_by'])) por {{ $header['closed_by'] }}@endif</td></tr>
    <tr><td colspan="8"><strong>Caja:</strong> {{ $header['cash_number'] ?? '-' }} &middot; <strong>Impreso:</strong> {{ $header['printed_at'] }} {{ $header['printed_by'] ?? '' }}</td></tr>
    <tr><td colspan="8"></td></tr>
</table>

@if($is_close)
<table>
    <tr><td colspan="8"><strong>ARQUEO DE CAJA</strong> - efectivo{{ !empty($arqueo['has_foreign']) ? ' en soles' : '' }}</td></tr>
    <tr><td>Saldo inicial</td><td>{{ $arqueo['beginning_balance'] }}</td></tr>
    <tr><td>(+) Ventas al contado cobradas en efectivo</td><td>{{ $arqueo['sales'] }}</td></tr>
    <tr><td>(+) Cobranzas de crédito del turno</td><td>{{ $arqueo['credit_collections'] }}</td></tr>
    <tr><td>(+) Otros ingresos en efectivo</td><td>{{ $arqueo['other_income'] + $arqueo['unclassified_income'] }}</td></tr>
    <tr><td>(+) Cobranzas de comprobantes de turnos anteriores</td><td>{{ $arqueo['cash_income_prior'] }}</td></tr>
    <tr><td>(-) Compras pagadas en efectivo</td><td>{{ -$arqueo['purchases'] }}</td></tr>
    <tr><td>(-) Gastos y otros egresos en efectivo</td><td>{{ -($arqueo['expenses'] + $arqueo['other_egress']) }}</td></tr>
    <tr><td><strong>Efectivo teórico</strong></td><td><strong>{{ $arqueo['expected_cash'] }}</strong></td></tr>
    @if($arqueo['has_arqueo'])
        <tr><td>Efectivo contado</td><td>{{ $arqueo['counted_amount'] }}</td></tr>
        <tr><td><strong>{{ $arqueo['difference_label'] }}</strong></td><td><strong>{{ $arqueo['difference'] }}</strong></td></tr>
        @if($arqueo['closing_notes'])<tr><td>Observaciones</td><td colspan="7">{{ $arqueo['closing_notes'] }}</td></tr>@endif
    @else
        <tr><td colspan="8">{{ $arqueo['is_open'] ? 'Caja abierta: el efectivo teórico puede variar hasta el cierre.' : 'Cierre sin conteo de efectivo declarado.' }}</td></tr>
    @endif
    <tr><td colspan="8"></td></tr>
    @if(!empty($arqueo['has_foreign']))
        @foreach($arqueo['currencies'] as $column)
            @continue($column['currency_type_id'] === 'PEN')
            <tr><td colspan="8"><strong>EFECTIVO EN {{ mb_strtoupper($column['label']) }}</strong> - arqueo en su propia moneda</td></tr>
            <tr><td>Saldo inicial ({{ $column['currency_type_id'] }})</td><td>{{ $column['beginning_balance'] }}</td></tr>
            <tr><td>Cobrado en efectivo ({{ $column['currency_type_id'] }})</td><td>{{ $column['cash_income_today'] + $column['cash_income_prior'] }}</td></tr>
            <tr><td>Egresos en efectivo ({{ $column['currency_type_id'] }})</td><td>{{ -$column['cash_egress'] }}</td></tr>
            <tr><td><strong>Efectivo teórico ({{ $column['currency_type_id'] }})</strong></td><td><strong>{{ $column['expected_cash'] }}</strong></td></tr>
            @if($column['has_count'])
                <tr><td>Efectivo contado ({{ $column['currency_type_id'] }})</td><td>{{ $column['counted_amount'] }}</td></tr>
                <tr><td><strong>{{ $column['difference_label'] }} ({{ $column['currency_type_id'] }})</strong></td><td><strong>{{ $column['difference'] }}</strong></td></tr>
            @endif
            <tr><td>Equivalente en soles</td><td>{{ $column['expected_pen'] }}</td></tr>
            <tr><td colspan="8"></td></tr>
        @endforeach
    @endif
    <tr><td colspan="8"><strong>FONDOS DEL TURNO POR DESTINO</strong></td></tr>
    <tr><td><strong>Destino</strong></td><td><strong>Ingresos</strong></td><td><strong>Egresos</strong></td><td><strong>Neto</strong></td><td><strong>Moneda</strong></td><td><strong>Neto S/</strong></td><td colspan="2"><strong>Se concilia con</strong></td></tr>
    <tr><td>Efectivo en caja (sin saldo inicial, en soles)</td><td>{{ $data['turn_totals']['cash']['income'] }}</td><td>{{ $data['turn_totals']['cash']['egress'] }}</td><td>{{ $data['turn_totals']['cash']['net'] }}</td><td>PEN</td><td>{{ $data['turn_totals']['cash']['net'] }}</td><td colspan="2">El conteo del cajón</td></tr>
    @foreach($data['destinations'] as $destination)
        <tr><td>{{ $destination['name'] }}</td><td>{{ $destination['income'] }}</td><td>{{ $destination['egress'] }}</td><td>{{ $destination['net'] }}</td><td>{{ $destination['currency_type_id'] ?? 'PEN' }}</td><td>{{ $destination['net_pen'] ?? $destination['net'] }}</td><td colspan="2">{{ $destination['reconciles_with'] ?: $destination['kind_label'] }}</td></tr>
    @endforeach
    <tr><td><strong>Subtotal fuera de caja</strong></td><td>{{ $data['turn_totals']['other']['income'] }}</td><td>{{ $data['turn_totals']['other']['egress'] }}</td><td><strong>{{ $data['turn_totals']['other']['net'] }}</strong></td></tr>
    <tr><td><strong>TOTAL DEL TURNO</strong></td><td>{{ $data['turn_totals']['total']['income'] }}</td><td>{{ $data['turn_totals']['total']['egress'] }}</td><td><strong>{{ $data['turn_totals']['total']['net'] }}</strong></td></tr>
    <tr><td>Saldo del turno (efectivo teórico más fondos fuera de caja)</td><td></td><td></td><td>{{ $strip['turn_balance'] }}</td></tr>
    @if($data['turn_totals']['has_foreign'] ?? false)
        <tr><td colspan="8"></td></tr>
        <tr><td colspan="8"><strong>TOTAL DEL TURNO POR MONEDA</strong></td></tr>
        <tr><td><strong>Moneda</strong></td><td><strong>En su moneda</strong></td><td><strong>Tipo de cambio</strong></td><td><strong>En soles</strong></td></tr>
        @foreach($data['turn_totals']['by_currency'] as $row)
            <tr><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['net'] }}</td><td>{{ $row['currency_type_id'] === 'PEN' ? '' : $row['rate'] }}</td><td>{{ $row['net_pen'] }}</td></tr>
        @endforeach
    @endif
    <tr><td colspan="8"></td></tr>
</table>
@elseif($is_products)
<table>
    <tr><td colspan="8">Artículos vendidos según los comprobantes del turno, incluidas las ventas al crédito. No representa dinero en caja.</td></tr>
    <tr><td colspan="8"></td></tr>
</table>
@else
<table>
    <tr><td colspan="8"><strong>CUADRE</strong></td></tr>
    <tr><td>Saldo inicial</td><td>{{ $strip['beginning_balance'] }}</td></tr>
    <tr><td>Efectivo teórico{{ $strip['has_usd'] ? ' (S/)' : '' }}</td><td>{{ $strip['expected_cash'] }}</td></tr>
    @if($strip['has_usd'])<tr><td>Efectivo teórico ($)</td><td>{{ $strip['expected_cash_usd'] }}</td><td>Contado ($)</td><td>{{ $strip['counted_amount_usd'] }}</td><td>Diferencia ($)</td><td>{{ $strip['difference_usd'] }}</td></tr>@endif
    <tr><td>Efectivo contado</td><td>{{ $strip['has_arqueo'] ? $strip['counted_amount'] : ($strip['is_open'] ? 'Caja abierta' : 'Sin conteo') }}</td></tr>
    <tr><td>Diferencia</td><td>{{ $strip['has_arqueo'] ? $strip['difference'] : '' }}</td><td>{{ $strip['has_arqueo'] ? $strip['difference_label'] : '' }}</td></tr>
    <tr><td>Fondos fuera de caja</td><td>{{ $strip['other_net'] }}</td></tr>
    <tr><td><strong>Total del turno</strong></td><td><strong>{{ $strip['turn_net'] }}</strong></td></tr>
    <tr><td>Movimientos</td><td>{{ $strip['movements_count'] }}</td><td>Anulados</td><td>{{ $strip['voided_count'] }}</td></tr>
    <tr><td colspan="8"></td></tr>
</table>
@endif

@if(!$is_products && ($data['tips']['count'] ?? 0) > 0)
<table>
    <tr><td colspan="8"><strong>PROPINAS</strong></td></tr>
    <tr><td>Registradas ({{ $data['tips']['count'] }})</td><td>{{ $data['tips']['registered'] }}</td></tr>
    <tr><td>Cobradas con la venta, en efectivo</td><td>{{ $data['tips']['with_sale_cash'] }}</td></tr>
    <tr><td>Cobradas con la venta, por otros medios</td><td>{{ $data['tips']['with_sale_other'] }}</td></tr>
    <tr><td>No cobradas por caja</td><td>{{ $data['tips']['in_hand'] }}</td></tr>
    <tr><td colspan="8"></td></tr>
</table>
@endif

@if(in_array('methods', $sections) && isset($data['methods']))
<table>
    <tr><td colspan="6"><strong>COBROS POR MEDIO DE PAGO</strong></td></tr>
    <tr><td><strong>#</strong></td><td><strong>Medio de pago</strong></td><td><strong>Efectivo</strong></td><td><strong>Ingresos</strong></td><td><strong>Egresos</strong></td><td><strong>Neto</strong></td></tr>
    @foreach($data['methods']['rows'] as $i => $row)
        <tr><td>{{ $i + 1 }}</td><td>{{ $row['name'] }}</td><td>{{ $row['goes_to_drawer'] ? 'Sí' : 'No' }}</td><td>{{ $row['income'] }}</td><td>{{ $row['egress'] }}</td><td>{{ $row['net'] }}</td></tr>
    @endforeach
    <tr><td></td><td><strong>Total del turno</strong></td><td></td><td>{{ $data['methods']['totals']['income'] }}</td><td>{{ $data['methods']['totals']['egress'] }}</td><td><strong>{{ $data['methods']['totals']['net'] }}</strong></td></tr>
    <tr><td colspan="6"></td></tr>
</table>
@endif

@if(in_array('concepts', $sections) && isset($data['concepts']))
<?php $c = $data['concepts']; $ck = $c['kinds']; ?>
<table>
    <tr><td colspan="{{ count($ck) + 3 }}"><strong>OPERACIONES POR CONCEPTO Y CANAL</strong></td></tr>
    <tr><td><strong>Concepto</strong></td><td><strong>N°</strong></td>@foreach($ck as $k)<td><strong>{{ $c['kind_labels'][$k] }}</strong></td>@endforeach<td><strong>Total</strong></td></tr>
    <tr><td colspan="{{ count($ck) + 3 }}"><strong>Ingresos</strong></td></tr>
    @foreach($c['income'] as $row)
        <tr><td>{{ $row['label'] }}</td><td>{{ $row['movements'] }}</td>@foreach($ck as $k)<td>{{ $row['income'][$k] }}</td>@endforeach<td>{{ $row['total_income'] }}</td></tr>
    @endforeach
    <tr><td><strong>Total ingresos</strong></td><td></td>@foreach($ck as $k)<td>{{ $c['totals']['income'][$k] }}</td>@endforeach<td><strong>{{ $c['totals']['total_income'] }}</strong></td></tr>
    <tr><td colspan="{{ count($ck) + 3 }}"><strong>Egresos</strong></td></tr>
    @foreach($c['egress'] as $row)
        <tr><td>{{ $row['label'] }}</td><td>{{ $row['movements'] }}</td>@foreach($ck as $k)<td>{{ $row['egress'][$k] }}</td>@endforeach<td>{{ $row['total_egress'] }}</td></tr>
    @endforeach
    <tr><td><strong>Total egresos</strong></td><td></td>@foreach($ck as $k)<td>{{ $c['totals']['egress'][$k] }}</td>@endforeach<td><strong>{{ $c['totals']['total_egress'] }}</strong></td></tr>
    <tr><td><strong>Neto del turno por canal</strong></td><td></td>@foreach($ck as $k)<td>{{ $c['totals']['net'][$k] }}</td>@endforeach<td><strong>{{ $c['totals']['total_net'] }}</strong></td></tr>
    <tr><td colspan="{{ count($ck) + 3 }}"></td></tr>
</table>
@endif

@if(in_array('doc_types', $sections) && isset($data['doc_types']))
<?php $d = $data['doc_types']; $dk = $d['kinds']; ?>
<table>
    <tr><td colspan="{{ count($dk) + 5 }}"><strong>COBRADO POR TIPO DE COMPROBANTE</strong></td></tr>
    <tr><td><strong>Tipo</strong></td><td><strong>N° cobros</strong></td>@foreach($dk as $k)<td><strong>{{ $d['kind_labels'][$k] }}</strong></td>@endforeach<td><strong>Cobrado al contado</strong></td><td><strong>Emitido al crédito</strong></td><td><strong>Total</strong></td></tr>
    @foreach($d['rows'] as $row)
        <tr><td>{{ $row['label'] }}</td><td>{{ $row['movements'] }}</td>@foreach($dk as $k)<td>{{ $row['income'][$k] }}</td>@endforeach<td>{{ $row['total_income'] }}</td><td>{{ $row['credit_issued'] }}</td><td>{{ $row['total'] }}</td></tr>
    @endforeach
    <tr><td><strong>Subtotal comprobantes electrónicos</strong></td><td>{{ $d['cpe']['movements'] }}</td>@foreach($dk as $k)<td>{{ $d['cpe']['income'][$k] }}</td>@endforeach<td>{{ $d['cpe']['total_income'] }}</td><td>{{ $d['cpe']['credit_issued'] }}</td><td>{{ $d['cpe']['total'] }}</td></tr>
    <tr><td><strong>Subtotal notas de venta</strong></td><td>{{ $d['sale_notes']['movements'] }}</td>@foreach($dk as $k)<td>{{ $d['sale_notes']['income'][$k] }}</td>@endforeach<td>{{ $d['sale_notes']['total_income'] }}</td><td>{{ $d['sale_notes']['credit_issued'] }}</td><td>{{ $d['sale_notes']['total'] }}</td></tr>
    <tr><td><strong>Total del turno</strong></td><td>{{ $d['totals']['movements'] }}</td>@foreach($dk as $k)<td>{{ $d['totals']['income'][$k] }}</td>@endforeach<td><strong>{{ $d['totals']['total_income'] }}</strong></td><td><strong>{{ $d['totals']['credit_issued'] }}</strong></td><td><strong>{{ $d['totals']['total'] }}</strong></td></tr>
    @if(count($d['prior_rows']) > 0)
        <tr><td colspan="{{ count($dk) + 5 }}"><strong>Cobranzas de comprobantes de turnos anteriores</strong></td></tr>
        @foreach($d['prior_rows'] as $row)
            <tr><td>{{ $row['label'] }}</td><td>{{ $row['movements'] }}</td>@foreach($dk as $k)<td>{{ $row['income'][$k] }}</td>@endforeach<td>{{ $row['total_income'] }}</td></tr>
        @endforeach
        <tr><td><strong>Total cobranzas de turnos anteriores</strong></td><td>{{ $d['prior_totals']['movements'] }}</td>@foreach($dk as $k)<td>{{ $d['prior_totals']['income'][$k] }}</td>@endforeach<td><strong>{{ $d['prior_totals']['total_income'] }}</strong></td></tr>
    @endif
    <tr><td colspan="{{ count($dk) + 5 }}"></td></tr>
</table>
@endif

@if(in_array('movements', $sections) && isset($data['movements']))
<?php $m = $data['movements']; ?>
<table>
    <tr><td colspan="20"><strong>MOVIMIENTOS DEL TURNO</strong>@if($m['only_cash']) - solo efectivo @endif</td></tr>
    <tr>
        <td><strong>#</strong></td><td><strong>Fecha de pago</strong></td><td><strong>Registrado</strong></td><td><strong>Concepto</strong></td><td><strong>Tipo de comprobante</strong></td><td><strong>N°</strong></td><td><strong>Emisión</strong></td>
        <td><strong>Cliente / Proveedor</strong></td><td><strong>N° Doc.</strong></td><td><strong>Medio de pago</strong></td><td><strong>Destino</strong></td><td><strong>Moneda</strong></td><td><strong>T/C</strong></td>
        <td><strong>Total del comprobante</strong></td><td><strong>Importe</strong></td><td><strong>Importe S/</strong></td><td><strong>Turno anterior</strong></td><td><strong>Usuario</strong></td><td><strong>T/C al emitirse</strong></td><td><strong>Diferencia de cambio S/</strong></td>
    </tr>
    <?php $i = 0; ?>
    @foreach($m['blocks'] as $block)
        @if($block['currency_type_id'])<tr><td colspan="18"><strong>Moneda {{ $block['currency_type_id'] }}</strong></td></tr>@endif
        @foreach($block['groups'] as $group)
            @if($group['label'])<tr><td colspan="18"><strong>{{ $group['label'] }}</strong></td></tr>@endif
            @foreach($group['rows'] as $row)
                <tr>
                    <td>{{ ++$i }}</td><td>{{ $row['date_of_payment'] }}</td><td>{{ $row['registered_at'] }}</td><td>{{ $row['concept_label'] }}</td><td>{{ $row['document_type_description'] }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['date_of_issue'] }}</td>
                    <td>{{ $row['acquirer_name'] }}</td><td>{{ $row['acquirer_number'] }}</td><td>{{ $method($row) }}</td><td>{{ $row['destination_name'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['exchange_rate'] }}</td>
                    <td>{{ $row['total'] }}</td><td>{{ $sgn($row, 'payment') }}</td><td>{{ $sgn($row, 'payment_pen') }}</td><td>No</td><td>{{ $row['user_name'] }}</td><td>{{ $row['currency_type_id'] === 'PEN' ? '' : $row['document_exchange_rate'] }}</td><td></td>
                </tr>
            @endforeach
            @if($group['label'])
                <tr><td colspan="14"><strong>Subtotal {{ $group['label'] }}</strong></td><td>{{ $group['totals']['net'] }}</td><td>{{ $group['totals']['net_pen'] }}</td><td></td><td></td></tr>
            @endif
        @endforeach
        @if($block['currency_type_id'])
            <tr><td colspan="14"><strong>Total {{ $block['currency_type_id'] }}</strong> (ingresos {{ $block['totals']['income'] }}, egresos {{ $block['totals']['egress'] }})</td><td>{{ $block['totals']['net'] }}</td><td>{{ $block['totals']['net_pen'] }}</td><td></td><td></td></tr>
        @endif
    @endforeach
    @foreach($m['prior'] as $row)
        <tr>
            <td>{{ ++$i }}</td><td>{{ $row['date_of_payment'] }}</td><td>{{ $row['registered_at'] }}</td><td>{{ $row['concept_label'] }}</td><td>{{ $row['document_type_description'] }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['date_of_issue'] }}</td>
            <td>{{ $row['acquirer_name'] }}</td><td>{{ $row['acquirer_number'] }}</td><td>{{ $method($row) }}</td><td>{{ $row['destination_name'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['exchange_rate'] }}</td>
            <td>{{ $row['total'] }}</td><td>{{ $sgn($row, 'payment') }}</td><td>{{ $sgn($row, 'payment_pen') }}</td><td>Sí</td><td>{{ $row['user_name'] }}</td><td>{{ $row['currency_type_id'] === 'PEN' ? '' : $row['document_exchange_rate'] }}</td><td>{{ $row['currency_type_id'] === 'PEN' ? '' : $row['exchange_difference'] }}</td>
        </tr>
    @endforeach
    <tr><td colspan="14"><strong>Total del turno</strong> (ingresos {{ $m['turn_totals']['income_pen'] }}, egresos {{ $m['turn_totals']['egress_pen'] }})</td><td></td><td><strong>{{ $m['turn_totals']['net_pen'] }}</strong></td><td></td><td></td></tr>
    @if(count($m['prior']) > 0)
        <tr><td colspan="14"><strong>Total cobranzas de turnos anteriores</strong></td><td></td><td><strong>{{ $m['prior_totals']['net_pen'] }}</strong></td><td></td><td></td></tr>
    @endif
    <tr><td colspan="14"><strong>Total general en soles</strong> (en efectivo {{ $m['totals']['cash_pen'] }}, otros medios {{ $m['totals']['other_pen'] }})</td><td></td><td><strong>{{ $m['totals']['net_pen'] }}</strong></td><td></td><td></td></tr>
    <tr><td colspan="18"></td></tr>
</table>
@endif

@if(in_array('voided', $sections) && isset($data['voided']))
<table>
    <tr><td colspan="10"><strong>MOVIMIENTOS ANULADOS</strong> - informativo, no afectan los totales</td></tr>
    <tr><td><strong>#</strong></td><td><strong>Fecha de pago</strong></td><td><strong>Concepto</strong></td><td><strong>Tipo</strong></td><td><strong>N°</strong></td><td><strong>Cliente / Proveedor</strong></td><td><strong>Moneda</strong></td><td><strong>Importe original</strong></td><td><strong>Anulado el</strong></td><td><strong>Motivo</strong></td></tr>
    @forelse($data['voided']['rows'] as $i => $row)
        <tr><td>{{ $i + 1 }}</td><td>{{ $row['date_of_payment'] }}</td><td>{{ $row['concept_label'] }}</td><td>{{ $row['document_type_description'] }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['acquirer_name'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['payment'] }}</td><td>{{ $row['voided_at'] }}</td><td>{{ $row['voided_reason'] }}</td></tr>
    @empty
        <tr><td colspan="10">Sin anulaciones en el turno.</td></tr>
    @endforelse
    <tr><td colspan="10"></td></tr>
</table>
@endif

@if(in_array('credit', $sections) && isset($data['credit']))
<?php $cr = $data['credit']; $cs = $cr['summary']; ?>
<table>
    <tr><td colspan="12"><strong>VENTAS AL CRÉDITO DEL TURNO</strong></td></tr>
    <tr><td>Comprobantes al crédito</td><td>{{ $cs['count'] }}</td></tr>
    <tr><td>Emitido al crédito (S/)</td><td>{{ $cs['issued'] }}</td></tr>
    <tr><td>Cobrado en este turno</td><td>{{ $cs['collected_here'] }}</td></tr>
    <tr><td>Cobrado en otros turnos</td><td>{{ $cs['collected_elsewhere'] }}</td></tr>
    <tr><td><strong>Pendiente de cobro</strong></td><td><strong>{{ $cs['pending'] }}</strong></td></tr>
    @if($cr['variant'] === 'list')
        <tr><td colspan="12"></td></tr>
        <tr><td><strong>#</strong></td><td><strong>Tipo</strong></td><td><strong>N°</strong></td><td><strong>Emisión</strong></td><td><strong>Cliente</strong></td><td><strong>N° Doc.</strong></td><td><strong>Moneda</strong></td><td><strong>Total</strong></td><td><strong>Cobrado en este turno</strong></td><td><strong>Cobrado en otros turnos</strong></td><td><strong>Pendiente</strong></td><td><strong>Estado</strong></td></tr>
        @foreach($cr['documents'] as $i => $row)
            <tr><td>{{ $i + 1 }}</td><td>{{ $row['document_type_description'] }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['date_of_issue'] }}</td><td>{{ $row['customer_name'] }}</td><td>{{ $row['customer_number'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['total'] }}</td><td>{{ $row['collected_here'] }}</td><td>{{ $row['collected_elsewhere'] + $row['off_ledger'] }}</td><td>{{ $row['pending'] }}</td><td>{{ $row['is_settled'] ? 'Saldado' : 'Pendiente' }}</td></tr>
        @endforeach
    @endif
    <tr><td colspan="12"></td></tr>
</table>
@endif

@if(in_array('collections', $sections) && isset($data['collections']))
<?php $co = $data['collections']; ?>
<table>
    <tr><td colspan="12"><strong>COBRANZAS DE CRÉDITO RECIBIDAS</strong></td></tr>
    <tr><td><strong>#</strong></td><td><strong>Fecha de pago</strong></td><td><strong>Tipo</strong></td><td><strong>N°</strong></td><td><strong>Emisión</strong></td><td><strong>Cliente</strong></td><td><strong>Medio de pago</strong></td><td><strong>Destino</strong></td><td><strong>Moneda</strong></td><td><strong>Importe</strong></td><td><strong>Importe S/</strong></td><td><strong>Turno anterior</strong></td></tr>
    @foreach($co['rows'] as $i => $row)
        <tr><td>{{ $i + 1 }}</td><td>{{ $row['date_of_payment'] }}</td><td>{{ $row['document_type_description'] }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['date_of_issue'] }}</td><td>{{ $row['acquirer_name'] }}</td><td>{{ $method($row) }}</td><td>{{ $row['destination_name'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['payment'] }}</td><td>{{ $row['payment_pen'] }}</td><td>{{ $row['is_prior_collection'] ? 'Sí' : 'No' }}</td></tr>
    @endforeach
    <tr><td colspan="10"><strong>Total cobranzas</strong> (en efectivo {{ $co['totals']['cash_pen'] }}, otros medios {{ $co['totals']['other_pen'] }})</td><td><strong>{{ $co['totals']['net_pen'] }}</strong></td><td></td></tr>
    <tr><td colspan="12"></td></tr>
</table>
@endif

@if(in_array('payables', $sections) && isset($data['payables']))
<?php $pa = $data['payables']; ?>
<table>
    <tr><td colspan="11"><strong>COMPRAS DEL TURNO Y CUENTAS POR PAGAR</strong></td></tr>
    <tr><td><strong>#</strong></td><td><strong>Proveedor</strong></td><td><strong>RUC</strong></td><td><strong>Comprobante</strong></td><td><strong>Emisión</strong></td><td><strong>Condición</strong></td><td><strong>Moneda</strong></td><td><strong>Total</strong></td><td><strong>Pagado en este turno</strong></td><td><strong>Pagado en otros turnos</strong></td><td><strong>Pendiente</strong></td></tr>
    @foreach($pa['rows'] as $i => $row)
        <tr><td>{{ $i + 1 }}</td><td>{{ $row['supplier_name'] }}</td><td>{{ $row['supplier_number'] }}</td><td>{{ $row['document_type_description'] }} {{ $row['number_full'] }}</td><td>{{ $row['date_of_issue'] }}</td><td>{{ $row['condition'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['total'] }}</td><td>{{ $row['paid_here'] }}</td><td>{{ $row['paid_elsewhere'] }}</td><td>{{ $row['pending'] }}</td></tr>
    @endforeach
    <tr><td colspan="7"><strong>Comprado al crédito en el turno ({{ $pa['totals']['credit_count'] }})</strong></td><td>{{ $pa['totals']['credit_total'] }}</td><td>{{ $pa['totals']['amortized_here'] }}</td><td></td><td><strong>{{ $pa['totals']['pending'] }}</strong></td></tr>
    <tr><td colspan="11"></td></tr>
</table>
@endif

@if(in_array('notes', $sections) && isset($data['notes']) && count($data['notes']['rows']) > 0)
<table>
    <tr><td colspan="8"><strong>NOTAS DE CRÉDITO Y DÉBITO</strong></td></tr>
    <tr><td><strong>#</strong></td><td><strong>Nota</strong></td><td><strong>Tipo</strong></td><td><strong>Motivo</strong></td><td><strong>Comprobante afectado</strong></td><td><strong>Emisión</strong></td><td><strong>Moneda</strong></td><td><strong>Importe</strong></td></tr>
    @foreach($data['notes']['rows'] as $i => $row)
        <tr><td>{{ $i + 1 }}</td><td>{{ $row['number_full'] }}</td><td>{{ $row['type'] }}</td><td>{{ $row['motive'] }}</td><td>{{ $row['affects'] }}</td><td>{{ $row['date_of_issue'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['total'] }}</td></tr>
    @endforeach
    <tr><td colspan="6"><strong>Total notas de crédito</strong></td><td></td><td>{{ $data['notes']['totals']['credit'] }}</td></tr>
    <tr><td colspan="6"><strong>Total notas de débito</strong></td><td></td><td>{{ $data['notes']['totals']['debit'] }}</td></tr>
    <tr><td colspan="8"></td></tr>
</table>
@endif

@if(in_array('products', $sections) && isset($data['products']))
<table>
    <tr><td colspan="9"><strong>PRODUCTOS VENDIDOS</strong></td></tr>
    <tr><td><strong>#</strong></td><td><strong>Código</strong></td><td><strong>Producto</strong></td><td><strong>Categoría</strong></td><td><strong>Unidad</strong></td><td><strong>Cantidad</strong></td><td><strong>Último valor unitario</strong></td><td><strong>Moneda</strong></td><td><strong>Total</strong></td></tr>
    @foreach($data['products'] as $i => $item)
        <tr><td>{{ $i + 1 }}</td><td>{{ $item['internal_id'] }}</td><td>{{ $item['description'] }}</td><td>{{ $item['category'] }}</td><td>{{ $item['unit_type_id'] }}</td><td>{{ $item['quantity'] }}</td><td>{{ $item['last_unit_value'] }}</td><td>{{ $item['currency_type_id'] }}</td><td>{{ $item['total'] }}</td></tr>
    @endforeach
    @foreach($data['product_totals'] as $t)
        <tr><td colspan="7"><strong>Total {{ $t['currency_type_id'] }} (incluye IGV)</strong></td><td></td><td><strong>{{ $t['total'] }}</strong></td></tr>
    @endforeach
    <tr><td colspan="9"></td></tr>
</table>
@endif

@if(in_array('categories', $sections) && isset($data['categories']))
<table>
    <tr><td colspan="5"><strong>VENTAS POR CATEGORÍA</strong></td></tr>
    <tr><td><strong>#</strong></td><td><strong>Categoría</strong></td><td><strong>Cantidad</strong></td><td><strong>Moneda</strong></td><td><strong>Total</strong></td></tr>
    @foreach($data['categories'] as $i => $row)
        <tr><td>{{ $i + 1 }}</td><td>{{ $row['category'] }}</td><td>{{ $row['quantity'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['total'] }}</td></tr>
    @endforeach
    <tr><td colspan="5"></td></tr>
</table>
@endif

@if(in_array('gallons', $sections) && isset($data['gallons']))
<table>
    <tr><td colspan="5"><strong>GALONES DESPACHADOS</strong></td></tr>
    <tr><td><strong>#</strong></td><td><strong>Producto</strong></td><td><strong>Galones</strong></td><td><strong>Moneda</strong></td><td><strong>Importe</strong></td></tr>
    @foreach($data['gallons'] as $i => $row)
        <tr><td>{{ $i + 1 }}</td><td>{{ $row['description'] }}</td><td>{{ $row['quantity'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['total'] }}</td></tr>
    @endforeach
    <tr><td colspan="5"></td></tr>
</table>
@endif

@if(in_array('product_lines', $sections) && isset($data['product_lines']))
<table>
    <tr><td colspan="13"><strong>DETALLE POR COMPROBANTE</strong></td></tr>
    <tr><td><strong>#</strong></td><td><strong>Comprobante</strong></td><td><strong>Fecha</strong></td><td><strong>Tipo</strong></td><td><strong>Condición</strong></td><td><strong>Código</strong></td><td><strong>Producto</strong></td><td><strong>Unidad</strong></td><td><strong>Cantidad</strong></td><td><strong>Valor unitario sin IGV</strong></td><td><strong>Subtotal</strong></td><td><strong>Moneda</strong></td><td><strong>Total</strong></td></tr>
    @foreach($data['product_lines'] as $i => $row)
        <tr><td>{{ $i + 1 }}</td><td>{{ $row['number_full'] }}{{ $row['is_voided'] ? ' (anulado)' : '' }}</td><td>{{ $row['date_of_issue'] }}</td><td>{{ $row['document_type_description'] }}</td><td>{{ $row['condition'] }}</td><td>{{ $row['internal_id'] }}</td><td>{{ $row['description'] }}</td><td>{{ $row['unit_type_id'] }}</td><td>{{ $row['quantity'] }}</td><td>{{ $row['unit_value'] }}</td><td>{{ $row['subtotal'] }}</td><td>{{ $row['currency_type_id'] }}</td><td>{{ $row['total'] }}</td></tr>
    @endforeach
    @foreach($data['product_totals'] as $t)
        <tr><td colspan="10"><strong>Total {{ $t['currency_type_id'] }}</strong></td><td>{{ $t['subtotal'] }}</td><td></td><td><strong>{{ $t['total'] }}</strong></td></tr>
    @endforeach
</table>
@endif

@endsection
