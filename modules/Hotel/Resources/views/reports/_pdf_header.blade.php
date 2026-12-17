<htmlpagefooter name="footer">
    <div style="font-size: 7.5pt; color: #6b7280; text-align: right;">
        Impreso el {{ $printedAt }} por {{ $userName }} · Página {PAGENO} de {nbpg}
    </div>
</htmlpagefooter>
<sethtmlpagefooter name="footer" value="on" />
<div class="company">{{ optional($company)->trade_name ?: optional($company)->name }}</div>
<div class="muted">{{ $hotelName }} · RUC {{ optional($company)->number }}</div>
