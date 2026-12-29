<table>
    <tr><td colspan="9"><b>REPORTE DE OCUPACIÓN - {{ $hotelName }}</b></td></tr>
    <tr><td colspan="9">{{ $monthText }} · {{ $total_rooms }} habitaciones · {{ $totals['available'] }} noches disponibles · Impreso {{ $printedAt }}</td></tr>
    <tr></tr>
    <tr>
        <th><b>% Ocupación</b></th><th><b>Noches vendidas</b></th><th><b>Noches disponibles</b></th><th><b>ADR S/</b></th>
        <th><b>RevPAR S/</b></th><th><b>Ingreso habitaciones S/</b></th><th><b>Ingreso productos S/</b></th><th><b>Estadías</b></th><th><b>Mejor día</b></th>
    </tr>
    <tr>
        <td>{{ $totals['percent'] }}</td><td>{{ $totals['nights'] }}</td><td>{{ $totals['available'] }}</td><td>{{ $totals['adr'] }}</td>
        <td>{{ $totals['revpar'] }}</td><td>{{ $totals['room_revenue'] }}</td><td>{{ $totals['product_revenue'] }}</td><td>{{ $totals['stays'] }}</td><td>{{ $totals['best'] }}</td>
    </tr>
    <tr></tr>
    <tr><td colspan="6"><b>OCUPACIÓN POR DÍA</b></td></tr>
    <tr>
        <th><b>Día</b></th><th><b>Fecha</b></th><th><b>Ocupadas</b></th><th><b>Libres</b></th><th><b>% Ocupación</b></th><th><b>Ingreso hab. S/</b></th>
    </tr>
    @foreach($days as $row)
        <tr>
            <td>{{ $row['weekday'] }}</td><td>{{ \Carbon\Carbon::parse($row['date'])->format('d/m/Y') }}</td><td>{{ $row['occupied'] }}</td>
            <td>{{ $row['free'] }}</td><td>{{ $row['percent'] }}</td><td>{{ $row['revenue'] }}</td>
        </tr>
    @endforeach
    <tr></tr>
    <tr><td colspan="9"><b>POR CATEGORÍA</b></td></tr>
    <tr>
        <th><b>Categoría</b></th><th><b>Habitaciones</b></th><th><b>Noches</b></th><th><b>Disponibles</b></th><th><b>% Ocupación</b></th>
        <th><b>Ingreso hab. S/</b></th><th><b>ADR S/</b></th><th><b>RevPAR S/</b></th><th><b>Productos S/</b></th>
    </tr>
    @foreach($categories as $c)
        <tr>
            <td>{{ $c['category'] }}</td><td>{{ $c['rooms'] }}</td><td>{{ $c['nights'] }}</td><td>{{ $c['available'] }}</td><td>{{ $c['percent'] }}</td>
            <td>{{ $c['revenue'] }}</td><td>{{ $c['adr'] }}</td><td>{{ $c['revpar'] }}</td><td>{{ $c['products'] }}</td>
        </tr>
    @endforeach
    <tr></tr>
    <tr><td colspan="9"><b>RANKING POR HABITACIÓN</b></td></tr>
    <tr>
        <th><b>#</b></th><th><b>Habitación</b></th><th><b>Categoría</b></th><th><b>Estadías</b></th><th><b>Noches</b></th>
        <th><b>% Ocupación</b></th><th><b>Ingreso hab. S/</b></th><th><b>ADR S/</b></th><th><b>Productos S/</b></th>
    </tr>
    @foreach($rooms as $i => $r)
        <tr>
            <td>{{ $i + 1 }}</td><td>{{ $r['name'] }}</td><td>{{ $r['category'] }}</td><td>{{ $r['stays'] }}</td><td>{{ $r['nights'] }}</td>
            <td>{{ $r['percent'] }}</td><td>{{ $r['revenue'] }}</td><td>{{ $r['adr'] }}</td><td>{{ $r['products'] }}</td>
        </tr>
    @endforeach
</table>
