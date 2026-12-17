<html>
<head>@include('hotel::reports._pdf_style')</head>
<body>
@include('hotel::reports._pdf_header')
<div class="title">REPORTE DE DEUDORES</div>
<div class="period">{{ $statusText }}@if($period) · Ingresos del {{ $period }}@endif</div>

<table class="list">
    <thead>
    <tr>
        <th width="4%">#</th>
        <th width="6%">Hab.</th>
        <th>Huésped</th>
        <th width="10%">Celular</th>
        <th width="12%">Ingreso</th>
        <th width="12%">Salida</th>
        <th width="5%">Días</th>
        <th width="8%">Estado</th>
        <th width="8%">Importe</th>
        <th width="8%">Pagado</th>
        <th width="8%">Debe</th>
    </tr>
    </thead>
    <tbody>
    @forelse($rows as $i => $row)
        <tr class="{{ $i % 2 ? 'odd' : '' }}">
            <td class="c">{{ $i + 1 }}</td>
            <td class="c"><b>{{ $row['room'] }}</b></td>
            <td>{{ $row['customer'] }}@if($row['number'])<br><span class="muted">{{ $row['number'] }}</span>@endif</td>
            <td class="c">{{ $row['phone'] }}</td>
            <td class="c">{{ $row['input'] }}</td>
            <td class="c">{{ $row['output'] }}</td>
            <td class="c">{{ $row['days'] }}</td>
            <td class="c">{{ $row['in_house'] ? 'En curso' : 'Finalizada' }}</td>
            <td class="r">{{ number_format($row['total'], 2) }}</td>
            <td class="r">{{ number_format($row['paid'], 2) }}</td>
            <td class="r bad">{{ number_format($row['debt'], 2) }}</td>
        </tr>
    @empty
        <tr><td colspan="11" class="c muted">No hay estadías con deuda</td></tr>
    @endforelse
    </tbody>
</table>

<table class="totals">
    <tr><td class="h">Estadías con deuda</td><td class="h">Importe S/</td><td class="h">Pagado S/</td><td class="h">Deuda total S/</td></tr>
    <tr>
        <td>{{ $totals['count'] }}</td>
        <td>{{ number_format($totals['total'], 2) }}</td>
        <td>{{ number_format($totals['paid'], 2) }}</td>
        <td class="bad">{{ number_format($totals['debt'], 2) }}</td>
    </tr>
</table>
</body>
</html>
