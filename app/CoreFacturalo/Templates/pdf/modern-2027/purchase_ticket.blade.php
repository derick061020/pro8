@php
    $establishment = $document->establishment;
    $supplier = $document->supplier;
    $payments = $document->payments;
    $tittle = $document->series.'-'.str_pad($document->number, 8, '0', STR_PAD_LEFT);

    $logo = "storage/uploads/logos/{$company->logo}";
    if($establishment->logo) {
        $logo = "{$establishment->logo}";
    }

    $max_chars_description = config('tenant.enabled_template_ticket_80') ? 30 : 28;
    $m27_user = strtoupper(optional($document->user)->name ?? '');
    $m27_igv_percentage = collect($document->items)
        ->map(function ($it) { return (float) ($it->percentage_igv ?? 0); })
        ->filter()
        ->max();
    $m27_igv_percentage = $m27_igv_percentage ? rtrim(rtrim(number_format($m27_igv_percentage, 2, '.', ''), '0'), '.') : null;
    $m27_total_products = rtrim(rtrim(number_format(collect($document->items)->sum(function ($item) {
        return (float) data_get($item, 'quantity', 0);
    }), 2, '.', ''), '0'), '.');
    $m27_barcode = preg_replace('/[^0-9A-Za-z\-]/', '', $tittle);

    $supplierAddress = [];
    if ($supplier && !empty($supplier->address) && $supplier->address !== '-') {
        $supplierAddress[] = strtoupper($supplier->address);
    }
    if ($supplier && !empty($supplier->district_id) && $supplier->district_id !== '-' && !empty(optional($supplier->district)->description)) {
        $supplierAddress[] = strtoupper($supplier->district->description);
    }
    if ($supplier && !empty($supplier->province_id) && $supplier->province_id !== '-' && !empty(optional($supplier->province)->description)) {
        $supplierAddress[] = strtoupper($supplier->province->description);
    }
    if ($supplier && !empty($supplier->department_id) && $supplier->department_id !== '-' && !empty(optional($supplier->department)->description)) {
        $supplierAddress[] = strtoupper($supplier->department->description);
    }
@endphp
<html>
<head></head>
<body class="ticket">

<table class="full-width">
    @if($company->logo)
        <tr>
            <td class="text-center pt-3 pb-2">
                <img src="{{ \App\CoreFacturalo\Helpers\Template\TemplateHelper::dataUri("{$logo}") }}"
                     alt="{{ \App\CoreFacturalo\Helpers\CompanyDocumentDisplay::logoAlt($company) }}" class="m27-logo contain">
            </td>
        </tr>
    @endif
    <tr>
        <td class="m27-company">@include('pdf.partials.company_document_header_names', [
            'tagPrimary' => 'div',
            'tagLegal' => 'div',
            'primaryClass' => 'm27-company',
            'legalClass' => 'm27-company-legal',
            'legalLineStyle' => '',
        ])</td>
    </tr>
    <tr>
        <td class="m27-head-line">RUC: {{ $company->number }}</td>
    </tr>
    <tr>
        <td class="m27-head-line" style="text-transform: uppercase;">
            {{ ($establishment->address !== '-')? $establishment->address : '' }}
            {{ ($establishment->district_id !== '-')? ', '.$establishment->district->description : '' }}
            {{ ($establishment->province_id !== '-')? ', '.$establishment->province->description : '' }}
            {{ ($establishment->department_id !== '-')? '- '.$establishment->department->description : '' }}
        </td>
    </tr>
    @if($establishment->telephone !== '-' && $establishment->telephone !== '')
        <tr>
            <td class="m27-head-line">Telf: {{ $establishment->telephone }}</td>
        </tr>
    @endif
    @if($establishment->email !== '-' && $establishment->email !== '')
        <tr>
            <td class="m27-head-line">{{ $establishment->email }}</td>
        </tr>
    @endif
    <tr>
        <td class="m27-gap"></td>
    </tr>
    <tr>
        <td class="m27-doc-type">{{ $document->document_type->description }}</td>
    </tr>
    <tr>
        <td class="m27-gap"></td>
    </tr>
    <tr>
        <td class="m27-doc-number">{{ $tittle }}</td>
    </tr>
    <tr>
        <td class="m27-gap"></td>
    </tr>
</table>
@include('pdf.modern-2027.partials.rule')

<table class="full-width">
    <tr>
        <td colspan="2" class="m27-gap"></td>
    </tr>
    <tr>
        <td width="38%" class="m27-label">Fecha:</td>
        <td class="m27-value">{{ $document->date_of_issue->format('d/m/Y') }} {{ $document->time_of_issue }}</td>
    </tr>
    @if ($document->date_of_due)
        <tr>
            <td class="m27-label">F. Vencimiento:</td>
            <td class="m27-value">{{ $document->date_of_due->format('d/m/Y') }}</td>
        </tr>
    @endif
    @if ($supplier)
        <tr>
            <td class="m27-label align-top">Proveedor:</td>
            <td class="m27-value">{{ $supplier->name }}</td>
        </tr>
        <tr>
            <td class="m27-label">{{ optional($supplier->identity_document_type)->description }}:</td>
            <td class="m27-value">{{ $supplier->number }}</td>
        </tr>
        @if (count($supplierAddress))
            <tr>
                <td class="m27-label align-top">Dirección:</td>
                <td class="m27-value">{{ implode(', ', $supplierAddress) }}</td>
            </tr>
        @endif
        @if (!empty($supplier->telephone))
            <tr>
                <td class="m27-label">Teléfono:</td>
                <td class="m27-value">{{ $supplier->telephone }}</td>
            </tr>
        @endif
    @endif
    @if ($m27_user !== '')
        <tr>
            <td class="m27-label">Usuario:</td>
            <td class="m27-value">{{ $m27_user }}</td>
        </tr>
    @endif
    @if ($document->purchase_order)
        <tr>
            <td class="m27-label">O. Compra:</td>
            <td class="m27-value">{{ $document->purchase_order->number_full }}</td>
        </tr>
    @endif
    @if ($document->observation)
        <tr>
            <td class="m27-label align-top">Observación:</td>
            <td class="m27-value">{{ $document->observation }}</td>
        </tr>
    @endif
</table>

@include('pdf.modern-2027.partials.rule')
<table class="full-width mt-10 mb-10">
    <thead>
    <tr>
        <th class="m27-th m27-th-line text-left" width="13%">Cant</th>
        <th class="m27-th m27-th-line text-left" width="59%">Descripción</th>
        <th class="m27-th m27-th-line text-right" width="28%">Total</th>
    </tr>
    </thead>
    <tbody>
    @foreach($document->items as $row)
        @php
            $internal_id = $row->item->internal_id ?? '';
            $item_quantity = ((int)$row->quantity != $row->quantity) ? $row->quantity : number_format($row->quantity, 0);
            $use_name_product_pdf = !empty($row->name_product_pdf);
            $item_description = null;
            if (!$use_name_product_pdf) {
                $item_description = trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags((string) $row->item->description))));
                if (!empty($row->item->presentation)) {
                    $item_description .= ' '.strip_tags((string) $row->item->presentation->description);
                }
                $item_description = \App\CoreFacturalo\Helpers\Template\TemplateHelper::stripLeadingItemCode($item_description, $internal_id);
                if (mb_strlen($item_description) > $max_chars_description) {
                    $item_description = rtrim(mb_substr($item_description, 0, max($max_chars_description - 1, 1))).'.';
                }
            }
            $item_unit_label = ($row->item->unit_type_id ?? '') !== 'NIU' ? func_unit_type_display($row->item->unit_type_id).' x ' : '';
            $item_code_label = trim((string) $internal_id);
            $item_sub_line = ($item_code_label !== '' ? $item_code_label.' ' : '')
                .'('.$item_unit_label.$document->currency_type->symbol.' '.number_format($row->unit_price, 2).')';
        @endphp
        <tr>
            <td class="m27-item text-left">{{ $item_quantity }}</td>
            <td class="m27-item text-left">
                @if($use_name_product_pdf)
                    {!! \App\CoreFacturalo\Helpers\Template\TemplateHelper::stripLeadingItemCode(\App\CoreFacturalo\Helpers\Template\TemplateHelper::formatNameProductPdfForTicket($row->name_product_pdf), $internal_id) !!}
                @else
                    {{ $item_description }}
                @endif
            </td>
            <td class="m27-item text-right font-bold">{{ number_format($row->total, 2) }}</td>
        </tr>
        <tr>
            <td></td>
            <td colspan="2" class="m27-item-sub text-left">{{ $item_sub_line }}</td>
        </tr>
    @endforeach
    @if($document->purchaseSupplies && $document->purchaseSupplies->count() > 0)
        @foreach($document->purchaseSupplies as $supply)
            @php
                $supply_quantity = ((int)$supply->quantity != $supply->quantity) ? $supply->quantity : number_format($supply->quantity, 0);
            @endphp
            <tr>
                <td class="m27-item text-left">{{ $supply_quantity }}</td>
                <td class="m27-item text-left">{{ optional($supply->supply)->name }}</td>
                <td class="m27-item text-right font-bold">{{ number_format($supply->quantity * $supply->cost, 2) }}</td>
            </tr>
            <tr>
                <td></td>
                <td colspan="2" class="m27-item-sub text-left">Insumo ({{ $document->currency_type->symbol }} {{ number_format($supply->cost, 2) }})</td>
            </tr>
        @endforeach
    @endif
    </tbody>
</table>
@include('pdf.modern-2027.partials.rule')
<table class="full-width">
    <tbody>
    <tr>
        <td class="m27-colspec" width="16%"></td>
        <td class="m27-colspec" width="56%"></td>
        <td class="m27-colspec" width="28%"></td>
    </tr>
    <tr>
        <td colspan="3" class="m27-gap"></td>
    </tr>
    @if($document->total_taxed > 0)
        <tr>
            <td colspan="2" class="m27-total-label">Op. gravadas:</td>
            <td class="m27-total-value">{{ $document->currency_type->symbol }} {{ number_format($document->total_taxed, 2) }}</td>
        </tr>
    @endif
    @if($document->total_exonerated > 0)
        <tr>
            <td colspan="2" class="m27-total-label">Op. exoneradas:</td>
            <td class="m27-total-value">{{ $document->currency_type->symbol }} {{ number_format($document->total_exonerated, 2) }}</td>
        </tr>
    @endif
    @if($document->total_unaffected > 0)
        <tr>
            <td colspan="2" class="m27-total-label">Op. inafectas:</td>
            <td class="m27-total-value">{{ $document->currency_type->symbol }} {{ number_format($document->total_unaffected, 2) }}</td>
        </tr>
    @endif
    @if($document->total_discount > 0)
        <tr>
            <td colspan="2" class="m27-total-label">Descuento:</td>
            <td class="m27-total-value">{{ $document->currency_type->symbol }} {{ number_format($document->total_discount, 2) }}</td>
        </tr>
    @endif
    <tr>
        <td colspan="2" class="m27-total-label">IGV{{ $m27_igv_percentage ? ' ('.$m27_igv_percentage.'%)' : '' }}:</td>
        <td class="m27-total-value">{{ $document->currency_type->symbol }} {{ number_format($document->total_igv, 2) }}</td>
    </tr>
    </tbody>
</table>
@include('pdf.modern-2027.partials.rule')
<table class="full-width">
    <tbody>
    <tr>
        <td class="m27-colspec" width="16%"></td>
        <td class="m27-colspec" width="56%"></td>
        <td class="m27-colspec" width="28%"></td>
    </tr>
    <tr>
        <td class="m27-item-sub align-bottom" style="white-space: nowrap;">{{ $m27_total_products }} und.</td>
        <td class="m27-grand-label">TOTAL:</td>
        <td class="m27-grand-value">{{ $document->currency_type->symbol }} {{ number_format($document->total, 2) }}</td>
    </tr>
    </tbody>
</table>
@include('pdf.modern-2027.partials.rule')

@if(count((array) $document->legends))
<table class="full-width">
    @foreach(array_reverse((array) $document->legends) as $row)
        <tr>
            @if ($row->code == "1000")
                <td class="m27-value pt-2">Son: <span class="font-bold">{{ $row->value }} {{ $document->currency_type->description }}</span></td>
            @else
                <td class="m27-value pt-2">{{ $row->code }}: {{ $row->value }}</td>
            @endif
        </tr>
    @endforeach
</table>
@include('pdf.modern-2027.partials.rule')
@endif

@if($payments->count())
    @php $payment = 0; @endphp
    <table class="full-width">
        <tr>
            <td class="m27-label pt-2">Pagos:</td>
        </tr>
        @foreach($payments as $row)
            <tr>
                <td class="m27-value">&#8226; {{ $row->date_of_payment->format('d/m/Y') }} - {{ $row->payment_method_type->description }} {{ $row->reference ? '- '.$row->reference.' ':'' }}- {{ $document->currency_type->symbol }} {{ number_format($row->payment, 2) }}</td>
            </tr>
            @php $payment += (float) $row->payment; @endphp
        @endforeach
        <tr>
            <td class="m27-value"><span class="font-bold">SALDO:</span> {{ $document->currency_type->symbol }} {{ number_format($document->total - $payment, 2) }}</td>
        </tr>
    </table>
@endif

@if($m27_barcode)
<table class="full-width">
    <tr>
        <td class="m27-barcode pt-3">
            <barcode code="{{ $m27_barcode }}" type="C128B" size="0.9" height="0.9"/>
        </td>
    </tr>
    <tr>
        <td class="m27-barcode-text">{{ $m27_barcode }}</td>
    </tr>
</table>
@endif
</body>
</html>
