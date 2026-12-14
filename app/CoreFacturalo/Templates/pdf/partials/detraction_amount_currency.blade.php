@if ($document->detraction)
<td width="130px" style="vertical-align: top;">
    MONTO DETRACCIÓN {{ $document->currency_type->id == 'USD' ? 'SOLES' : '' }}<br>
    MONEDA
</td>
<td width="8px" style="vertical-align: top;">:<br>:</td>
<td width="155px" style="vertical-align: top;">
    S/ {{ $document->detraction->amount }}<br>
    @if($document->currency_type_id == 'PEN')
        Soles
    @elseif($document->currency_type_id == 'USD')
        Dolares
    @endif
</td>
@endif
