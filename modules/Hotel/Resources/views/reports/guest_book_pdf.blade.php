<html>
<head>@include('hotel::reports._pdf_style')</head>
<body>
@include('hotel::reports._pdf_header')
<div class="title">LIBRO DE HUÉSPEDES — {{ mb_strtoupper($monthText) }}</div>
<div class="period">{{ count($rows) }} huésped(es) en {{ $stays }} estadía(s)</div>

<table class="list">
    <thead>
    <tr>
        <th width="4%">N°</th>
        <th width="7%">Fecha</th>
        <th width="5%">Hora</th>
        <th>Nombre y apellidos</th>
        <th width="11%">Documento</th>
        <th width="8%">Nacionalidad</th>
        <th width="14%">Dirección / procedencia</th>
        <th width="8%">Motivo</th>
        <th width="5%">Hab.</th>
        <th width="5%">Noches</th>
        <th width="11%">Salida</th>
    </tr>
    </thead>
    <tbody>
    @forelse($rows as $i => $row)
        <tr class="{{ $i % 2 ? 'odd' : '' }}">
            <td class="c">{{ $row['n'] }}</td>
            <td class="c">{{ $row['date'] }}</td>
            <td class="c">{{ $row['time'] }}</td>
            <td>@if($row['is_main'])<b>{{ $row['name'] }}</b>@else{{ $row['name'] }} <span class="muted">(acompañante)</span>@endif</td>
            <td class="c">{{ trim($row['doc'] . ' ' . $row['number']) }}</td>
            <td class="c">{{ $row['nationality'] ?? '' }}</td>
            <td>{{ $row['address'] }}</td>
            <td class="c">{{ $row['reason'] }}</td>
            <td class="c">{{ $row['room'] }}</td>
            <td class="c">{{ $row['nights'] }}</td>
            <td class="c">{{ $row['output'] }}</td>
        </tr>
    @empty
        <tr><td colspan="11" class="c muted">No hay ingresos en este mes</td></tr>
    @endforelse
    </tbody>
</table>
</body>
</html>
