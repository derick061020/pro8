<html>
<head>
<style>
    body { font-family: dejavusanscondensed, sans-serif; font-size: 9pt; color: #1f2937; }
    .company { font-size: 13pt; font-weight: bold; color: #14295b; }
    .muted { color: #6b7280; }
    .title { background: #14295b; color: #fff; font-size: 11pt; font-weight: bold; text-align: center; padding: 6px; margin-top: 6px; }
    .period { text-align: center; font-size: 9pt; color: #14295b; padding: 4px 0 8px; }
    table.list { border-collapse: collapse; width: 100%; }
    table.list th { background: #14295b; color: #fff; font-size: 8.5pt; padding: 5px 3px; border: 1px solid #0d1d42; text-align: center; }
    table.list td { border: 1px solid #c7d2e3; padding: 5px 4px; font-size: 8.5pt; vertical-align: middle; }
    tr.odd td { background: #eef3fa; }
    td.c { text-align: center; }
    td.r { text-align: right; }
    .ok { color: #15803d; font-weight: bold; }
    .bad { color: #b91c1c; font-weight: bold; }
    table.totals { border-collapse: collapse; width: 100%; margin-top: 10px; }
    table.totals td { border: 1px solid #c7d2e3; padding: 6px; font-size: 9pt; text-align: center; }
    table.totals td.h { background: #14295b; color: #fff; font-weight: bold; }
</style>
</head>
<body>
<htmlpagefooter name="footer">
    <div style="font-size: 7.5pt; color: #6b7280; text-align: right;">
        Impreso el {{ $printed_at }} por {{ $user_name }} · Página {PAGENO} de {nbpg}
    </div>
</htmlpagefooter>
<sethtmlpagefooter name="footer" value="on" />

<div class="company">{{ optional($company)->trade_name ?: optional($company)->name }}</div>
<div class="muted">
    {{ optional($establishment)->description }}@if(optional($company)->number) · RUC {{ $company->number }}@endif
</div>

<div class="title">{{ mb_strtoupper($title) }}</div>
<div class="period">
    @if($mode === 'current')
        Habitaciones ocupadas al {{ $printed_at }} (pagadas y con deuda)
    @elseif($mode === 'dates')
        Ingresos del {{ $since }}
    @else
        Desde la apertura de caja: {{ $since }}
    @endif
</div>

<table class="list">
    <thead>
    <tr>
        <th width="5%">#</th>
        <th width="7%">Hab.</th>
        <th>Huésped</th>
        <th width="13%">Ingreso</th>
        <th width="6%">Días</th>
        <th width="9%">Estado</th>
        <th width="9%">Importe</th>
        <th width="9%">Pagado</th>
        <th width="9%">Debe</th>
        <th width="8%"></th>
    </tr>
    </thead>
    <tbody>
    @forelse($rows as $i => $row)
        <tr class="{{ $i % 2 ? 'odd' : '' }}">
            <td class="c">{{ $i + 1 }}</td>
            <td class="c"><b>{{ $row['room'] }}</b></td>
            <td>{{ $row['customer'] }}@if($row['number'])<br><span class="muted">{{ $row['number'] }}</span>@endif</td>
            <td class="c">{{ $row['input'] }}</td>
            <td class="c">{{ $row['days_in'] === 0 ? 'Hoy' : $row['days_in'] }}</td>
            <td class="c">{{ $row['in_house'] ? 'En curso' : 'Salió' }}</td>
            <td class="r">{{ number_format($row['total'], 2) }}</td>
            <td class="r">{{ number_format($row['paid'], 2) }}</td>
            <td class="r {{ $row['debt'] > 0 ? 'bad' : '' }}">{{ number_format($row['debt'], 2) }}</td>
            <td class="c {{ $row['is_paid'] ? 'ok' : 'bad' }}">{{ $row['is_paid'] ? 'Pagado' : 'Debe' }}</td>
        </tr>
    @empty
        <tr><td colspan="10" class="c muted">No hay habitaciones</td></tr>
    @endforelse
    </tbody>
</table>

<table class="totals">
    <tr>
        <td class="h">Habitaciones</td>
        <td class="h">Pagadas</td>
        <td class="h">Con deuda</td>
        <td class="h">Importe S/</td>
        <td class="h">Pagado S/</td>
        <td class="h">Debe S/</td>
    </tr>
    <tr>
        <td>{{ $totals['rooms'] }}</td>
        <td class="ok">{{ $totals['paid_rooms'] }}</td>
        <td class="bad">{{ $totals['rooms'] - $totals['paid_rooms'] }}</td>
        <td>{{ number_format($totals['total'], 2) }}</td>
        <td>{{ number_format($totals['paid'], 2) }}</td>
        <td class="bad">{{ number_format($totals['debt'], 2) }}</td>
    </tr>
</table>
</body>
</html>
