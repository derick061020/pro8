<html>
<head>@include('hotel::reports._pdf_style')</head>
<body>
@include('hotel::reports._pdf_header')
<div class="title">ESTADÍSTICA DE OCUPACIÓN</div>
<div class="period">Del {{ $period }} · {{ $total_rooms }} habitaciones · Según boletas y facturas emitidas en el día</div>

<table class="list">
    <thead>
    <tr>
        <th width="13%">Fecha</th>
        <th width="9%">Ocupadas</th>
        <th width="8%">Libres</th>
        <th width="8%">% Ocup.</th>
        <th>Ocupación</th>
        <th width="8%">Boletas</th>
        <th width="8%">Facturas</th>
        <th width="11%">Monto S/</th>
    </tr>
    </thead>
    <tbody>
    @foreach($rows as $i => $row)
        @php($filled = (int) round($row['percent'] / 5))
        <tr class="{{ $i % 2 ? 'odd' : '' }}">
            <td>{{ $row['weekday'] }} {{ $row['date'] }}</td>
            <td class="c"><b>{{ $row['occupied'] }}</b></td>
            <td class="c">{{ $row['free'] }}</td>
            <td class="c">{{ number_format($row['percent'], 1) }}%</td>
            <td><span style="color: {{ $row['percent'] >= 70 ? '#16a34a' : ($row['percent'] >= 40 ? '#2563eb' : '#f59e0b') }};">{{ str_repeat('█', $filled) }}</span><span style="color: #e5e7eb;">{{ str_repeat('█', 20 - $filled) }}</span></td>
            <td class="c">{{ $row['boletas'] }}</td>
            <td class="c">{{ $row['facturas'] }}</td>
            <td class="r">{{ number_format($row['amount'], 2) }}</td>
        </tr>
    @endforeach
    </tbody>
</table>

<table class="totals">
    <tr><td class="h">Ocupación promedio</td><td class="h">Hab. por día (prom.)</td><td class="h">Mejor día</td><td class="h">Boletas</td><td class="h">Facturas</td><td class="h">Monto S/</td></tr>
    <tr>
        <td>{{ number_format($totals['percent'], 1) }}%</td>
        <td>{{ $totals['avg_rooms'] }}</td>
        <td>{{ $totals['best'] }}</td>
        <td>{{ $totals['boletas'] }}</td>
        <td>{{ $totals['facturas'] }}</td>
        <td>{{ number_format($totals['amount'], 2) }}</td>
    </tr>
</table>
</body>
</html>
