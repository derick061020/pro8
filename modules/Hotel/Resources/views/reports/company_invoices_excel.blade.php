<table>
    <tr><td colspan="13"><b>FACTURAS A EMPRESAS - {{ $hotelName }}</b></td></tr>
    <tr><td colspan="13">Ingresos del {{ $periodText }} · Impreso {{ $printedAt }}</td></tr>
    <tr></tr>
    <tr>
        <th><b>#</b></th><th><b>Sucursal</b></th><th><b>Hab.</b></th><th><b>Ingreso</b></th><th><b>Salida</b></th><th><b>Huésped</b></th>
        <th><b>Empresa</b></th><th><b>RUC</b></th><th><b>Monto acordado S/</b></th><th><b>Celular</b></th><th><b>Observación</b></th>
        <th><b>Estado</b></th><th><b>Comprobantes</b></th>
    </tr>
    @foreach($rows as $r)
        <tr>
            <td>{{ $r['n'] }}</td><td>{{ $r['branch'] }}</td><td>{{ $r['room'] }}</td><td>{{ $r['input'] }}</td><td>{{ $r['output'] }}</td>
            <td>{{ $r['guest'] }}</td><td>{{ $r['company'] }}</td><td>{{ $r['ruc'] }}</td><td>{{ $r['amount'] }}</td><td>{{ $r['phone'] }}</td>
            <td>{{ $r['note'] }}</td><td>{{ $r['invoiced'] ? 'Facturado' : 'Pendiente' }}</td><td>{{ $r['documents'] }}</td>
        </tr>
    @endforeach
    <tr></tr>
    <tr><td colspan="6"><b>POR EMPRESA</b></td></tr>
    <tr><th><b>Empresa</b></th><th><b>RUC</b></th><th><b>Estadías</b></th><th><b>Monto acordado S/</b></th><th><b>Facturado S/</b></th><th><b>Pendientes</b></th></tr>
    @foreach($by_company as $c)
        <tr><td>{{ $c['company'] }}</td><td>{{ $c['ruc'] }}</td><td>{{ $c['stays'] }}</td><td>{{ $c['amount'] }}</td><td>{{ $c['invoiced'] }}</td><td>{{ $c['pending'] }}</td></tr>
    @endforeach
</table>
