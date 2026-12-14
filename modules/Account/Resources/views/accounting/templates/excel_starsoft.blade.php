<table>
    <thead>
        <tr>
            <td>CTA CONTABLE</td>
            <td>AÑO Y MES PROCESO</td>
            <td>SUBDIARIO</td>
            <td>COMPROBANTE</td>
            <td>FECHA REGISTRO</td>
            <td>TIPO ANEXO</td>
            <td>CODIGO CLIENTE</td>
            <td>TIPO DOCUMENTO</td>
            <td>NRO DOCUMENTO</td>
            <td>NRO DOC FINAL</td>
            <td>FECHA EMISION</td>
            <td>DOC REFERENCIA</td>
            <td>NRO DOC REF</td>
            <td>IGV</td>
            <td>VALOR ISC</td>
            <td>OTROS TRIB</td>
            <td>TASA IGV</td>
            <td>IMPORTE</td>
            <td>CONV</td>
            <td>TIPO CAMBIO</td>
            <td>GLOSA</td>
            <td>GLOSA MOVIMIENTO</td>
            <td>DOCUMENTO ANULADO</td>
            <td>DEBE / HABER</td>
            <td>RUC CLIENTE</td>
            <td>RAZON SOCIAL</td>
            <td>CENTRO DE COSTOS</td>
            <td>FECHA VENCIMIENTO</td>
            <td>FECHA DOC REFERENCIA</td>
            <td>EXPORTACION</td>
            <td>NRO FILE</td>
            <td>EXONERADO</td>
            <td>OTROS CARGOS</td>
            <td>IMP BOLSA</td>
        </tr>
    </thead>
    <tbody>
        @foreach($records as $row)
            <tr>
                @foreach ($row as $item)
                    <td>{{ $item }}</td>
                @endforeach
            </tr>
        @endforeach
    </tbody>
</table>
