<html>
<head>
<style>
    body { font-family: dejavusanscondensed, sans-serif; font-size: 10pt; color: #222; }
    .hotel { font-size: 13pt; font-weight: bold; }
    .muted { color: #666; }
    .small { font-size: 8.5pt; }
    .title { font-size: 15pt; font-weight: bold; text-align: center; letter-spacing: 1px; }
    .code { font-size: 9pt; text-align: center; color: #666; }
    .section { font-size: 10.5pt; font-weight: bold; background-color: #eef2f7; padding: 4px 6px; margin-top: 12px; }
    table.data { border-collapse: collapse; }
    table.data td { border: 1px solid #cfd6df; padding: 5px 6px; vertical-align: top; }
    td.label { color: #555; background-color: #f8fafc; font-size: 8.5pt; }
    td.value { font-weight: bold; }
    table.list { border-collapse: collapse; }
    table.list th { background-color: #f1f5f9; border: 1px solid #cfd6df; padding: 4px 6px; font-size: 8.5pt; text-align: left; }
    table.list td { border: 1px solid #cfd6df; padding: 4px 6px; }
    .terms { font-size: 8.5pt; line-height: 1.5; margin-top: 10px; text-align: justify; }
</style>
</head>
<body>

<table width="100%" cellspacing="0" cellpadding="0">
    <tr>
        <td width="65%" style="vertical-align: top;">
            @if($logoPath)
                <img src="{{ $logoPath }}" style="max-height: 50px; max-width: 190px;"><br>
            @endif
            <span class="hotel">{{ optional($company)->trade_name ?: $hotelName }}</span><br>
            <span class="small">
                @if(optional($company)->number) <b>RUC {{ $company->number }}</b><br> @endif
                @foreach($branches as $b)
                    <b>{{ $b['label'] }}:</b> {{ $b['address'] }} <span class="muted">({{ $b['name'] }})</span><br>
                @endforeach
                @if($establishment && $establishment->telephone && $establishment->telephone !== '-') Tel.: {{ $establishment->telephone }} @endif
                @if($establishment && $establishment->email && $establishment->email !== '-') · {{ $establishment->email }} @endif
            </span>
        </td>
        <td width="35%" style="vertical-align: top; text-align: right;">
            <div class="title">FICHA DE REGISTRO</div>
            <div class="code">{{ $code }} · Hab. {{ $card['room'] }}</div>
        </td>
    </tr>
</table>

<div class="section">Datos del huésped</div>
<table class="data" width="100%">
    <tr>
        <td class="label" width="18%">Nombres y apellidos</td>
        <td class="value" colspan="3">{{ $card['name'] }}</td>
    </tr>
    <tr>
        <td class="label">{{ $card['doc'] }}</td>
        <td class="value" width="32%">{{ $card['number'] }}</td>
        <td class="label" width="18%">Nacionalidad</td>
        <td class="value" width="32%">{{ $card['nationality'] ?: '-' }}</td>
    </tr>
    <tr>
        <td class="label">Dirección</td>
        <td class="value" colspan="3">{{ $card['address'] ?: '-' }}</td>
    </tr>
    <tr>
        <td class="label">Celular</td>
        <td class="value">{{ $card['phone'] ?: '-' }}</td>
        <td class="label">Correo</td>
        <td class="value">{{ $card['email'] ?: '-' }}</td>
    </tr>
    <tr>
        <td class="label">Motivo de viaje</td>
        <td class="value">{{ $card['reason'] ?: '-' }}</td>
        <td class="label">Placa del vehículo</td>
        <td class="value">{{ $card['plate'] ?: '-' }}</td>
    </tr>
</table>

<div class="section">Estadía</div>
<table class="data" width="100%">
    <tr>
        <td class="label" width="18%">Habitación</td>
        <td class="value" width="32%">{{ $card['room'] }}{{ $card['category'] ? ' (' . $card['category'] . ')' : '' }}</td>
        <td class="label" width="18%">Duración</td>
        <td class="value" width="32%">{{ $card['duration'] }}</td>
    </tr>
    <tr>
        <td class="label">Ingreso</td>
        <td class="value">{{ $card['input'] }}</td>
        <td class="label">Salida</td>
        <td class="value">{{ $card['output'] }}</td>
    </tr>
    <tr>
        <td class="label">Adultos</td>
        <td class="value">{{ $card['adults'] }}</td>
        <td class="label">Niños</td>
        <td class="value">{{ $card['children'] }}</td>
    </tr>
</table>

@if(count($card['companions']))
<div class="section">Acompañantes</div>
<table class="list" width="100%">
    <tr><th width="6%">#</th><th width="54%">Nombre</th><th width="40%">Documento</th></tr>
    @foreach($card['companions'] as $i => $g)
        <tr><td>{{ $i + 1 }}</td><td>{{ $g['name'] }}</td><td>{{ $g['doc'] }} {{ $g['number'] }}</td></tr>
    @endforeach
</table>
@endif

<div class="terms">
    Declaro que los datos consignados son verdaderos y me comprometo a respetar el reglamento interno del establecimiento,
    la hora de salida indicada y a responder por los daños ocasionados a la habitación o a los bienes del hotel durante mi estadía.
    El hotel no se responsabiliza por objetos de valor no declarados en recepción.
</div>

<table width="100%" style="margin-top: 18px;">
    <tr>
        <td width="50%" style="text-align: center; vertical-align: bottom;">
            @if($signaturePath)
                <img src="{{ $signaturePath }}" style="height: 70px;"><br>
            @else
                <br><br><br><br>
            @endif
            ______________________________<br>
            <b>Firma del huésped</b><br>
            <span class="small muted">{{ $card['name'] }} @if($signedAt) · firmado el {{ $signedAt }} @endif</span>
        </td>
        <td width="50%" style="text-align: center; vertical-align: bottom;">
            <br><br><br><br>
            ______________________________<br>
            <b>Recepción</b>
        </td>
    </tr>
</table>

<div class="small muted" style="margin-top: 14px; text-align: right;">Impreso el {{ $printedAt }}</div>
</body>
</html>
