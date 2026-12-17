<table>
    <tr><td colspan="11"><b>REPORTE DE DEUDORES - {{ $hotelName }}</b></td></tr>
    <tr><td colspan="11">{{ $statusText }}@if($period) · Ingresos del {{ $period }}@endif · Impreso {{ $printedAt }}</td></tr>
    <tr></tr>
    <tr>
        <th><b>#</b></th><th><b>Habitación</b></th><th><b>Huésped</b></th><th><b>Documento</b></th><th><b>Celular</b></th>
        <th><b>Ingreso</b></th><th><b>Salida</b></th><th><b>Días</b></th><th><b>Estado</b></th>
        <th><b>Importe</b></th><th><b>Pagado</b></th><th><b>Debe</b></th>
    </tr>
    @foreach($rows as $i => $row)
        <tr>
            <td>{{ $i + 1 }}</td><td>{{ $row['room'] }}</td><td>{{ $row['customer'] }}</td><td>{{ $row['number'] }}</td><td>{{ $row['phone'] }}</td>
            <td>{{ $row['input'] }}</td><td>{{ $row['output'] }}</td><td>{{ $row['days'] }}</td><td>{{ $row['in_house'] ? 'En curso' : 'Finalizada' }}</td>
            <td>{{ $row['total'] }}</td><td>{{ $row['paid'] }}</td><td>{{ $row['debt'] }}</td>
        </tr>
    @endforeach
    <tr>
        <td colspan="9"><b>TOTAL ({{ $totals['count'] }} estadías)</b></td>
        <td><b>{{ $totals['total'] }}</b></td><td><b>{{ $totals['paid'] }}</b></td><td><b>{{ $totals['debt'] }}</b></td>
    </tr>
</table>
