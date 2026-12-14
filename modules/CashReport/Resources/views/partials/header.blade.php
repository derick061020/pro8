{{-- Cabecera común A4. Espera $header (HeaderDataBuilder) y $title --}}
<div class="report-title">{{ $title }}</div>

<table class="report-box">
    <tr>
        <td class="label">Empresa:</td>
        <td class="value" style="text-transform: uppercase">{{ $header['company_name'] }}</td>
        <td class="label">RUC:</td>
        <td class="value">{{ $header['company_number'] }}</td>
    </tr>
    <tr>
        <td class="label">Establecimiento:</td>
        <td class="value" colspan="3">
            {{ $header['establishment_address'] ?? ($header['establishment'] ?? '') }}
            @if(!empty($header['establishment_district_description'])) - {{ $header['establishment_district_description'] }} @endif
            @if(!empty($header['establishment_department_description'])) - {{ $header['establishment_department_description'] }} @endif
        </td>
    </tr>
</table>

@if(!empty($header['daily']))
<table class="report-box">
    <tr>
        <td class="label">Fecha:</td>
        <td class="value">{{ \Carbon\Carbon::parse($header['date'])->format('d/m/Y') }}</td>
        <td class="label">Sucursal:</td>
        <td class="value">{{ $header['establishment'] }}</td>
    </tr>
    <tr>
        <td class="label">Cajas:</td>
        <td class="value">{{ $header['cash_count'] }}@if($header['open_count']) ({{ $header['open_count'] }} abiertas)@endif</td>
        <td class="label">Impreso:</td>
        <td class="value">{{ $header['printed_at'] }}@if(!empty($header['printed_by'])) por {{ $header['printed_by'] }}@endif</td>
    </tr>
</table>
@else
<table class="report-box">
    <tr>
        <td class="label">Caja:</td>
        <td class="value">{{ $header['cash_number'] ?? '-' }} &middot; {{ $header['cash_user_name'] }}</td>
        <td class="label">Estado:</td>
        <td class="value">
            {{ $header['cash_state'] ? 'Aperturada' : 'Cerrada' }}
            @if(!$header['cash_state'] && !empty($header['closed_by'])) por {{ $header['closed_by'] }} @endif
            @if(!$header['cash_state'] && empty($header['has_arqueo'])) (sin arqueo) @endif
        </td>
    </tr>
    <tr>
        <td class="label">Apertura:</td>
        <td class="value">{{ $header['cash_date_opening'] }} {{ $header['cash_time_opening'] }}</td>
        <td class="label">Cierre:</td>
        <td class="value">
            @if($header['cash_state'])
                Caja aperturada
            @else
                {{ $header['cash_date_closed'] }} {{ $header['cash_time_closed'] }}
            @endif
        </td>
    </tr>
    <tr>
        <td class="label">Impreso:</td>
        <td class="value" colspan="3">{{ $header['printed_at'] }}@if(!empty($header['printed_by'])) por {{ $header['printed_by'] }}@endif</td>
    </tr>
</table>
@endif
