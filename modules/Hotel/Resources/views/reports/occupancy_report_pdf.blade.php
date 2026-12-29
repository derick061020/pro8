<html>
<head>@include('hotel::reports._pdf_style')</head>
<body>
@include('hotel::reports._pdf_header')
<div class="title">REPORTE DE OCUPACIÓN</div>
<div class="period">{{ $monthText }} · {{ $total_rooms }} habitaciones · {{ $totals['available'] }} noches disponibles · No incluye reservas</div>

<table class="totals">
    <tr>
        <td class="h">% Ocupación</td><td class="h">Noches vendidas</td><td class="h">Tarifa prom. (ADR)</td>
        <td class="h">RevPAR</td><td class="h">Ingreso habitaciones</td><td class="h">Ingreso productos</td>
    </tr>
    <tr>
        <td><b>{{ number_format($totals['percent'], 1) }}%</b></td>
        <td>{{ $totals['nights'] }} / {{ $totals['available'] }}</td>
        <td>S/ {{ number_format($totals['adr'], 2) }}</td>
        <td>S/ {{ number_format($totals['revpar'], 2) }}</td>
        <td>S/ {{ number_format($totals['room_revenue'], 2) }}</td>
        <td>S/ {{ number_format($totals['product_revenue'], 2) }}</td>
    </tr>
</table>
<div class="muted" style="font-size: 7.5pt; padding: 3px 0 8px;">
    Estadías que ingresaron: {{ $totals['stays'] }} · Hab. ocupadas por día (prom.): {{ $totals['avg_rooms'] }} · Mejor día: {{ $totals['best'] }}.
    ADR = ingreso de habitaciones / noches vendidas · RevPAR = ingreso de habitaciones / noches disponibles. El ingreso de cada estadía se reparte por noche.
</div>

<table class="list">
    <thead>
    <tr>
        <th width="14%">Día</th>
        <th width="9%">Ocupadas</th>
        <th width="8%">Libres</th>
        <th width="9%">% Ocup.</th>
        <th>Ocupación</th>
        <th width="14%">Ingreso hab. S/</th>
    </tr>
    </thead>
    <tbody>
    @foreach($days as $i => $row)
        @php
            $filled = (int) round($row['percent'] / 5);
            $color = $row['percent'] >= 70 ? '#16a34a' : ($row['percent'] >= 40 ? '#2563eb' : '#f59e0b');
        @endphp
        <tr class="{{ $i % 2 ? 'odd' : '' }}">
            <td>{{ $row['weekday'] }} {{ $row['label'] }}</td>
            <td class="c"><b>{{ $row['occupied'] }}</b></td>
            <td class="c">{{ $row['free'] }}</td>
            <td class="c">{{ number_format($row['percent'], 1) }}%</td>
            <td><span style="color: {{ $color }};">{{ str_repeat('█', $filled) }}</span><span style="color: #e5e7eb;">{{ str_repeat('█', 20 - $filled) }}</span></td>
            <td class="r">{{ number_format($row['revenue'], 2) }}</td>
        </tr>
    @endforeach
    </tbody>
</table>

<div class="title" style="margin-top: 12px;">POR CATEGORÍA</div>
<table class="list">
    <thead>
    <tr>
        <th>Categoría</th><th width="8%">Hab.</th><th width="11%">Noches</th><th width="10%">% Ocup.</th>
        <th width="13%">Ingreso hab. S/</th><th width="10%">ADR S/</th><th width="10%">RevPAR S/</th><th width="12%">Productos S/</th>
    </tr>
    </thead>
    <tbody>
    @foreach($categories as $i => $c)
        <tr class="{{ $i % 2 ? 'odd' : '' }}">
            <td>{{ $c['category'] }}</td>
            <td class="c">{{ $c['rooms'] }}</td>
            <td class="c">{{ $c['nights'] }} / {{ $c['available'] }}</td>
            <td class="c">{{ number_format($c['percent'], 1) }}%</td>
            <td class="r">{{ number_format($c['revenue'], 2) }}</td>
            <td class="r">{{ number_format($c['adr'], 2) }}</td>
            <td class="r">{{ number_format($c['revpar'], 2) }}</td>
            <td class="r">{{ number_format($c['products'], 2) }}</td>
        </tr>
    @endforeach
    </tbody>
</table>

<div class="title" style="margin-top: 12px;">RANKING POR HABITACIÓN</div>
<table class="list">
    <thead>
    <tr>
        <th width="5%">#</th><th>Habitación</th><th>Categoría</th><th width="9%">Estadías</th><th width="9%">Noches</th>
        <th width="9%">% Ocup.</th><th width="13%">Ingreso hab. S/</th><th width="10%">ADR S/</th><th width="12%">Productos S/</th>
    </tr>
    </thead>
    <tbody>
    @foreach($rooms as $i => $r)
        <tr class="{{ $i % 2 ? 'odd' : '' }}">
            <td class="c">{{ $i + 1 }}</td>
            <td>{{ $r['name'] }}</td>
            <td>{{ $r['category'] }}</td>
            <td class="c">{{ $r['stays'] }}</td>
            <td class="c">{{ $r['nights'] }}</td>
            <td class="c">{{ number_format($r['percent'], 1) }}%</td>
            <td class="r">{{ number_format($r['revenue'], 2) }}</td>
            <td class="r">{{ number_format($r['adr'], 2) }}</td>
            <td class="r">{{ number_format($r['products'], 2) }}</td>
        </tr>
    @endforeach
    </tbody>
</table>
</body>
</html>
