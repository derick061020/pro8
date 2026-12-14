<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="Content-Type" content="application/pdf; charset=utf-8" />
        <meta http-equiv="X-UA-Compatible" content="ie=edge">
        <title>Reporte Hoteles</title>
        <style>
            html {
                font-family: sans-serif;
                font-size: 9px;
            }

            table {
                width: 100%;
                border-spacing: 0;
                border: 1px solid black;
            }

            .celda {
                text-align: center;
                padding: 3px;
                border: 0.1px solid black;
            }

            th {
                padding: 3px;
                text-align: center;
                border-color: #0088cc;
                border: 0.1px solid black;
            }

            .title {
                font-weight: bold;
                padding: 5px;
                font-size: 20px !important;
                text-decoration: underline;
            }

            p>strong {
                margin-left: 5px;
                font-size: 12px;
            }

            thead {
                font-weight: bold;
                background: #0088cc;
                color: white;
                text-align: center;
            }
        </style>
    </head>
    <body>
        <div>
            <p align="center" class="title"><strong>Reporte Hoteles</strong></p>
        </div>
        <div style="margin-top:20px; margin-bottom:20px;">
            <table>
                <tr>
                    <td>
                        <p><strong>Empresa: </strong>{{$company->name}}</p>
                    </td>
                    <td>
                        <p><strong>Fecha: </strong>{{date('Y-m-d')}}</p>
                    </td>
                </tr>
                <tr>
                    <td>
                        <p><strong>Ruc: </strong>{{ optional($company)->number }}</p>
                    </td>
                </tr>
            </table>
        </div>
        @if(count($records) > 0)
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Nombres y Apellidos</th>
                        <th>Tipo doc. Identidad</th>
                        <th>Número</th>
                        <th>Sexo</th>
                        <th>Ocupación</th>
                        <th>Edad</th>
                        <th>E. Civil</th>
                        <th>Nacionalidad</th>
                        <th>Procedencia</th>
                        <th>N° Habitación</th>
                        <th>F. Ingreso</th>
                        <th>H. Ingreso</th>
                        <th>F. Salida</th>
                        <th>H. Salida</th>
                        <th>Comprobante</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($records as $value)
                        <tr>
                            <td class="celda">{{ $loop->iteration }}</td>
                            <td class="celda">{{ $value['name'] }}</td>
                            <td class="celda">{{ $value['identity_document_type_description'] }}</td>
                            <td class="celda">{{ $value['number'] }}</td>
                            <td class="celda">{{ $value['sex'] }}</td>
                            <td class="celda">{{ $value['ocupation'] }}</td>
                            <td class="celda">{{ $value['age'] }}</td>
                            <td class="celda">{{ $value['civil_status'] }}</td>
                            <td class="celda">{{ $value['nacionality'] }}</td>
                            <td class="celda">{{ $value['origin'] }}</td>
                            <td class="celda">{{ $value['room_number'] }}</td>
                            <td class="celda">{{ $value['date_entry'] }}</td>
                            <td class="celda">{{ $value['time_entry'] }}</td>
                            <td class="celda">{{ $value['date_exit'] }}</td>
                            <td class="celda">{{ $value['time_exit'] }}</td>
                            <td class="celda">{{ $value['document'] }}</td>
                            <td class="celda">{{ $value['total'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <div class="callout callout-info">
                <p>No se encontraron registros.</p>
            </div>
        @endif
    </body>
</html>
