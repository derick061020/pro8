<table>
    <tr><td colspan="13"><b>LIBRO DE HUÉSPEDES - {{ $hotelName }} - {{ $monthText }}</b></td></tr>
    <tr><td colspan="13">{{ count($rows) }} huésped(es) en {{ $stays }} estadía(s) · Impreso {{ $printedAt }}</td></tr>
    <tr></tr>
    <tr>
        <th><b>N°</b></th><th><b>Fecha ingreso</b></th><th><b>Hora</b></th><th><b>Nombre y apellidos</b></th><th><b>Tipo</b></th>
        <th><b>Documento</b></th><th><b>Nacionalidad</b></th><th><b>Dirección / procedencia</b></th><th><b>Celular</b></th><th><b>Motivo de viaje</b></th>
        <th><b>Habitación</b></th><th><b>Noches</b></th><th><b>Salida</b></th>
    </tr>
    @foreach($rows as $row)
        <tr>
            <td>{{ $row['n'] }}</td><td>{{ $row['date'] }}</td><td>{{ $row['time'] }}</td>
            <td>{{ $row['name'] }}{{ $row['is_main'] ? '' : ' (acompañante)' }}</td><td>{{ $row['doc'] }}</td><td>{{ $row['number'] }}</td>
            <td>{{ $row['nationality'] ?? '' }}</td><td>{{ $row['address'] }}</td><td>{{ $row['phone'] }}</td><td>{{ $row['reason'] }}</td>
            <td>{{ $row['room'] }}</td><td>{{ $row['nights'] }}</td><td>{{ $row['output'] }}</td>
        </tr>
    @endforeach
</table>
