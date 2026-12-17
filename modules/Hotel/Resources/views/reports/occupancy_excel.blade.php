<table>
    <tr><td colspan="8"><b>ESTADÍSTICA DE OCUPACIÓN - {{ $hotelName }}</b></td></tr>
    <tr><td colspan="8">Del {{ $period }} · {{ $total_rooms }} habitaciones · Según boletas y facturas emitidas en el día · Impreso {{ $printedAt }}</td></tr>
    <tr></tr>
    <tr>
        <th><b>Día</b></th><th><b>Fecha</b></th><th><b>Ocupadas</b></th><th><b>Libres</b></th><th><b>% Ocupación</b></th>
        <th><b>Boletas</b></th><th><b>Facturas</b></th><th><b>Monto S/</b></th>
    </tr>
    @foreach($rows as $row)
        <tr>
            <td>{{ $row['weekday'] }}</td><td>{{ $row['date'] }}</td><td>{{ $row['occupied'] }}</td><td>{{ $row['free'] }}</td>
            <td>{{ $row['percent'] }}</td><td>{{ $row['boletas'] }}</td><td>{{ $row['facturas'] }}</td><td>{{ $row['amount'] }}</td>
        </tr>
    @endforeach
    <tr>
        <td colspan="2"><b>TOTAL / PROMEDIO</b></td><td><b>{{ $totals['occupied'] }}</b></td><td></td>
        <td><b>{{ $totals['percent'] }}</b></td><td><b>{{ $totals['boletas'] }}</b></td><td><b>{{ $totals['facturas'] }}</b></td><td><b>{{ $totals['amount'] }}</b></td>
    </tr>
</table>
