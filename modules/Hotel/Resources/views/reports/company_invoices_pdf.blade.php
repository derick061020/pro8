<html>
<head>
<style>
    body { font-family: dejavusanscondensed, sans-serif; font-size: 8.5pt; color: #222; }
    h1 { font-size: 13pt; margin: 0; }
    .muted { color: #666; }
    table.list { border-collapse: collapse; margin-top: 8px; }
    table.list th { background-color: #eef2f7; border: 1px solid #cfd6df; padding: 4px; text-align: left; font-size: 8pt; }
    table.list td { border: 1px solid #cfd6df; padding: 4px; vertical-align: top; }
    .pending { color: #b45309; font-weight: bold; }
    .ok { color: #15803d; font-weight: bold; }
    .right { text-align: right; }
    .section { font-size: 10pt; font-weight: bold; margin-top: 14px; }
</style>
</head>
<body>
<h1>Facturas a empresas · {{ $hotelName }}</h1>
<div class="muted">Ingresos del {{ $periodText }} · {{ $totals['stays'] }} estadías · {{ $totals['pending'] }} pendientes de facturar · Impreso {{ $printedAt }}</div>

<table class="list" width="100%">
    <tr>
        <th width="3%">#</th><th width="6%">Hab.</th><th width="10%">Ingreso / salida</th><th width="13%">Huésped</th>
        <th width="16%">Empresa</th><th width="9%">RUC</th><th width="7%" class="right">Monto S/</th><th width="8%">Celular</th>
        <th width="11%">Observación</th><th width="17%">Estado</th>
    </tr>
    @foreach($rows as $r)
        <tr>
            <td>{{ $r['n'] }}</td>
            <td>{{ $r['room'] }}<br><span class="muted">{{ $r['branch'] }}</span></td>
            <td>{{ $r['input'] }}<br>{{ $r['output'] }}</td>
            <td>{{ $r['guest'] }}</td>
            <td>{{ $r['company'] }}</td>
            <td>{{ $r['ruc'] }}</td>
            <td class="right">{{ $r['amount'] !== null ? number_format($r['amount'], 2) : '-' }}</td>
            <td>{{ $r['phone'] }}</td>
            <td>{{ $r['note'] }}</td>
            <td>
                @if($r['invoiced'])
                    <span class="ok">Facturado</span>
                @else
                    <span class="pending">Pendiente</span>
                @endif
                @if($r['documents'])
                    <br><span class="muted">{{ $r['documents'] }}</span>
                @endif
            </td>
        </tr>
    @endforeach
    @if(!count($rows))
        <tr><td colspan="10" class="muted">No hay estadías con factura a empresa en este periodo.</td></tr>
    @endif
</table>

@if(count($by_company))
<div class="section">Resumen por empresa</div>
<table class="list" width="70%">
    <tr><th>Empresa</th><th>RUC</th><th class="right">Estadías</th><th class="right">Monto acordado S/</th><th class="right">Facturado S/</th><th class="right">Pendientes</th></tr>
    @foreach($by_company as $c)
        <tr>
            <td>{{ $c['company'] }}</td><td>{{ $c['ruc'] }}</td><td class="right">{{ $c['stays'] }}</td>
            <td class="right">{{ number_format($c['amount'], 2) }}</td><td class="right">{{ number_format($c['invoiced'], 2) }}</td>
            <td class="right">{{ $c['pending'] }}</td>
        </tr>
    @endforeach
    <tr>
        <td colspan="2"><b>Total</b></td><td class="right"><b>{{ $totals['stays'] }}</b></td>
        <td class="right"><b>{{ number_format($totals['amount'], 2) }}</b></td><td class="right"><b>{{ number_format($totals['invoiced_total'], 2) }}</b></td>
        <td class="right"><b>{{ $totals['pending'] }}</b></td>
    </tr>
</table>
@endif
</body>
</html>
