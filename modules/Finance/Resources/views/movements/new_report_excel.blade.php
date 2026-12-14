<?php
$balance = 0;
$final_balance = 0;
$total_input = 0;
$total_output = 0;
$i = 0
?>
    <!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type"
          content="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet; charset=utf-8"/>
    <meta http-equiv="X-UA-Compatible"
          content="ie=edge">
    {{-- <title>Movimientos de ingresos y egresos</title> --}}
</head>
<body>
<div>
    <h3 align="center"
        class="title"><strong>Movimientos de ingresos y egresos</strong></h3>
</div>
<br>
<div style="margin-top:20px; margin-bottom:15px;">
    <table>
        <tr>
            <td>
                <p><b>Empresa: </b></p>
            </td>
            <td align="center">
                <p>@include('partials.report_company_header', ['showEmpresaLabel' => false])</p>
            </td>
            <td>
                <p><strong>Fecha: </strong></p>
            </td>
            <td align="center">
                <p><strong>{{date('Y-m-d')}}</strong></p>
            </td>
        </tr>
        <tr>
            <td>
                <p><strong>Ruc: </strong></p>
            </td>
            <td align="center">{{$company->number}}</td>
            <td>
                <p><strong>Establecimiento: </strong></p>
            </td>
            <td align="center">{{$establishment->address}} - {{$establishment->department->description}}
                                                           - {{$establishment->district->description}}</td>
        </tr>
    </table>
</div>
<br>
@if(!empty($records))
    <div class="">
        <div class=" ">
            <table class="">
                <thead>
                <tr>
                    <!--                    <th class="">#</th>-->
                    <th class="">Fecha</th>
                    <th class="">Adquiriente</th>
                    <th class="">N° Doc. Identidad</th>
                    <th class="">Tipo documento</th>
                    <th class="">Documento/Transacción</th>
                    <th class="">Detalle</th>
                    <th class="">Moneda</th>
                    <th class="">Referencia</th>
                    <th class="">Destino</th>
                    <th class="">Cod.</th>
                    <th class="">Tipo</th>
                    <th class="">Ingresos</th>
                    <th class="">Gastos</th>
                    <th class="">Saldo</th>
                </tr>
                </thead>
                <tbody>
                @foreach($records as $key => $value)
                    <tr>
                    <?php
                    $i++;
                    $document_type = '';
                    $items = [];
                    $document_type = $value['document_type'] ?? '';
                    $destination_array = $value['destination_array'] ?? [];

                    $destination_name = $value['destination_name'] ?? '';
                    $reference = $value['reference'] ?? '';
                    $payments = !isset($value['payments']) ? 0 : (float)$value['payments'];
                    $type_movement = $value['type_movement'] ?? '';
                    $destination = $value['destination_description'] ?? '';
                    // Ingresos y gastos ya vienen en soles, y en el orden de fecha del listado
                    $input = (isset($value['input']) && $value['input'] !== '-') ? (float)$value['input'] : 0;
                    $output = (isset($value['output']) && $value['output'] !== '-') ? (float)$value['output'] : 0;
                    $balance += $input - $output;
                    $total_input += $input;
                    $total_output += $output;
                    /*

                    if(in_array($value->instance_type, ['expense', 'income'])){

                        $items = $value->payment->associated_record_payment->items->transform(function($row, $key) {
                            return [
                                'description' => $row->description
                            ];
                        });
                    }
                    */
                    ?>


                    <!--                        <td class="celda">{{$i}}</td>-->
                        <td class="celda">{{$value['date_of_payment']}}</td>
                        <td class="celda">{{$value['person_name']}}</td>
                        <td class="celda">{{$value['person_number']}}</td>
                        <td class="celda">{{ $document_type }}</td>
                        <td class="celda">{{$value['number_full']}}</td>
                        <td class="celda">
                            @foreach ($items as $item)
                                <p>- {{ $item['description'] }}</p>
                            @endforeach
                        </td>
                        <td class="celda">{{$value['currency_type_id']}}</td>
                        <td class="celda">{{ $reference }}</td>
                        <td class="celda">{{ $destination_name }}</td>
                        <td class="celda"> {{$destination_array['cci'] . " "}} &nbsp;</td>
                        <td class="celda">{{$value['instance_type_description']}}</td>

                        <td class="celda"> {{ $input ? "S/".number_format($input, 2, ".", "") : '-' }}</td>
                        <td class="celda"> {{ $output ? "S/".number_format($output, 2, ".", "") : '-' }}</td>
                        <td class="celda">S/{{ number_format($balance, 2, ".", "") }}</td>
                    </tr>


                @endforeach
                </tbody>
                <tfoot>
                <tr>
                    <td colspan="11"
                        class="celda"></td>
                    <td class="celda">S/{{ number_format($total_input, 2, ".", "") }}</td>
                    <td class="celda">S/{{ number_format($total_output, 2, ".", "") }}</td>
                    <td class="celda">S/{{ number_format($total_input - $total_output, 2, ".", "") }}</td>
                </tr>
                </tfoot>
            </table>
        </div>
    </div>
@else
    <div>
        <p>No se encontraron registros.</p>
    </div>
@endif
</body>
</html>
