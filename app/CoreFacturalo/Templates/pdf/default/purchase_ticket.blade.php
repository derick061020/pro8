@php
    $establishment = $document->establishment;
    $supplier = $document->supplier;
    $payments = $document->payments;
    $tittle = $document->series.'-'.str_pad($document->number, 8, '0', STR_PAD_LEFT);

    $logo = "storage/uploads/logos/{$company->logo}";
    if($establishment->logo) {
        $logo = "{$establishment->logo}";
    }

    $supplierAddress = [];
    if ($supplier && !empty($supplier->address) && $supplier->address !== '-') {
        $supplierAddress[] = $supplier->address;
    }
    if ($supplier && !empty($supplier->district_id) && $supplier->district_id !== '-' && !empty(optional($supplier->district)->description)) {
        $supplierAddress[] = $supplier->district->description;
    }
    if ($supplier && !empty($supplier->province_id) && $supplier->province_id !== '-' && !empty(optional($supplier->province)->description)) {
        $supplierAddress[] = $supplier->province->description;
    }
    if ($supplier && !empty($supplier->department_id) && $supplier->department_id !== '-' && !empty(optional($supplier->department)->description)) {
        $supplierAddress[] = $supplier->department->description;
    }
@endphp
<html>
<head>
</head>
<body>

@if($company->logo)
    <div class="text-center company_logo_box pt-5">
        <img src="{{ \App\CoreFacturalo\Helpers\Template\TemplateHelper::dataUri("{$logo}") }}" alt="{{ \App\CoreFacturalo\Helpers\CompanyDocumentDisplay::logoAlt($company) }}" class="company_logo_ticket contain">
    </div>
@endif
<table class="full-width">
    <tr>
        <td class="text-center">@include('pdf.partials.company_document_header_names')</td>
    </tr>
    <tr>
        <td class="text-center"><h5>{{ 'RUC '.$company->number }}</h5></td>
    </tr>
    <tr>
        <td class="text-center" style="text-transform: uppercase;">
            {{ ($establishment->address !== '-')? $establishment->address : '' }}
            {{ ($establishment->district_id !== '-')? ', '.$establishment->district->description : '' }}
            {{ ($establishment->province_id !== '-')? ', '.$establishment->province->description : '' }}
            {{ ($establishment->department_id !== '-')? '- '.$establishment->department->description : '' }}
        </td>
    </tr>
    <tr>
        <td class="text-center">{{ ($establishment->email !== '-')? $establishment->email : '' }}</td>
    </tr>
    <tr>
        <td class="text-center pb-3">{{ ($establishment->telephone !== '-')? $establishment->telephone : '' }}</td>
    </tr>
    <tr>
        <td class="text-center pt-3 border-top"><h4>{{ $document->document_type->description }}</h4></td>
    </tr>
    <tr>
        <td class="text-center pb-3 border-bottom"><h3>{{ $tittle }}</h3></td>
    </tr>
</table>
<table class="full-width">
    <tr>
        <td class="pt-3"><p class="desc">F. Emisión:</p></td>
        <td class="pt-3"><p class="desc">{{ $document->date_of_issue->format('Y-m-d') }}@if($document->time_of_issue) / {{ $document->time_of_issue }}@endif</p></td>
    </tr>
    @if ($document->date_of_due)
        <tr>
            <td class="pt-3"><p class="desc">F. Vencimiento:</p></td>
            <td class="pt-3"><p class="desc">{{ $document->date_of_due->format('Y-m-d') }}</p></td>
        </tr>
    @endif
    @if ($supplier)
        <tr>
            <td class="align-top"><p class="desc">Proveedor:</p></td>
            <td><p class="desc">{{ $supplier->name }}</p></td>
        </tr>
        <tr>
            <td><p class="desc">{{ optional($supplier->identity_document_type)->description }}:</p></td>
            <td><p class="desc">{{ $supplier->number }}</p></td>
        </tr>
        @if (count($supplierAddress))
            <tr>
                <td class="align-top"><p class="desc">Dirección:</p></td>
                <td><p class="desc">{{ strtoupper(implode(', ', $supplierAddress)) }}</p></td>
            </tr>
        @endif
        @if (!empty($supplier->telephone))
            <tr>
                <td><p class="desc">Teléfono:</p></td>
                <td><p class="desc">{{ $supplier->telephone }}</p></td>
            </tr>
        @endif
    @endif
    @if ($document->user)
        <tr>
            <td><p class="desc">Usuario:</p></td>
            <td><p class="desc">{{ $document->user->name }}</p></td>
        </tr>
    @endif
    @if ($document->purchase_order)
        <tr>
            <td><p class="desc">O. Compra:</p></td>
            <td><p class="desc">{{ $document->purchase_order->number_full }}</p></td>
        </tr>
    @endif
    @if ($document->observation)
        <tr>
            <td class="align-top"><p class="desc">Observación:</p></td>
            <td><p class="desc">{{ $document->observation }}</p></td>
        </tr>
    @endif
</table>

<table class="full-width mt-10 mb-10">
    <thead>
    <tr>
        <th class="border-top-bottom desc-9 text-left">CANT.</th>
        <th class="border-top-bottom desc-9 text-left">UNIDAD</th>
        <th class="border-top-bottom desc-9 text-left">DESCRIPCIÓN</th>
        <th class="border-top-bottom desc-9 text-right">P.UNIT</th>
        <th class="border-top-bottom desc-9 text-right">TOTAL</th>
    </tr>
    </thead>
    <tbody>
    @foreach($document->items as $row)
        <tr>
            <td class="text-center desc-9 align-top">
                @if(((int)$row->quantity != $row->quantity))
                    {{ $row->quantity }}
                @else
                    {{ number_format($row->quantity, 0) }}
                @endif
            </td>
            <td class="text-center desc-9 align-top">{{ func_unit_type_display($row->item->unit_type_id) }}</td>
            <td class="text-left desc-9 align-top">
                @if(!empty($row->item->internal_id))
                    <span style="font-size: 7px;">{{ $row->item->internal_id }}</span>
                @endif
                @if($row->name_product_pdf)
                    {!! \App\CoreFacturalo\Helpers\Template\TemplateHelper::formatNameProductPdfForTicket($row->name_product_pdf) !!}
                @else
                    {!! $row->item->description !!}
                @endif
                @if (!empty($row->item->presentation)) {!! $row->item->presentation->description !!} @endif
                @if($row->total_isc > 0)
                    <br/><span style="font-size: 9px">ISC : {{ $row->total_isc }} ({{ $row->percentage_isc }}%)</span>
                @endif
                @if($row->attributes)
                    @foreach($row->attributes as $attr)
                        <br/>{!! $attr->description !!} : {{ $attr->value }}
                    @endforeach
                @endif
                @if($row->discounts)
                    @foreach($row->discounts as $dtos)
                        @if(!($dtos->from_global_distribution ?? false))
                            <br/><small>{{ ($dtos->is_amount ?? false) ? '' : (($dtos->factor ?? 0) * 100).'%' }} {{ $dtos->description }}</small>
                        @endif
                    @endforeach
                @endif
            </td>
            <td class="text-right desc-9 align-top">{{ number_format($row->unit_price, 2) }}</td>
            <td class="text-right desc-9 align-top">{{ number_format($row->total, 2) }}</td>
        </tr>
        <tr>
            <td colspan="5" class="border-bottom"></td>
        </tr>
    @endforeach
    @if($document->purchaseSupplies && $document->purchaseSupplies->count() > 0)
        @foreach($document->purchaseSupplies as $supply)
            <tr>
                <td class="text-center desc-9 align-top">
                    @if(((int)$supply->quantity != $supply->quantity))
                        {{ $supply->quantity }}
                    @else
                        {{ number_format($supply->quantity, 0) }}
                    @endif
                </td>
                <td class="text-center desc-9 align-top">{{ func_unit_type_display(optional($supply->supply)->unit_type_id) }}</td>
                <td class="text-left desc-9 align-top">
                    {{ optional($supply->supply)->name }}
                    <br/><span style="font-size: 9px">Insumo</span>
                </td>
                <td class="text-right desc-9 align-top">{{ number_format($supply->cost, 2) }}</td>
                <td class="text-right desc-9 align-top">{{ number_format($supply->quantity * $supply->cost, 2) }}</td>
            </tr>
            <tr>
                <td colspan="5" class="border-bottom"></td>
            </tr>
        @endforeach
    @endif

        @if($document->total_exportation > 0)
            <tr>
                <td colspan="4" class="text-right font-bold desc">OP. EXPORTACIÓN: {{ $document->currency_type->symbol }}</td>
                <td class="text-right font-bold desc">{{ number_format($document->total_exportation, 2) }}</td>
            </tr>
        @endif
        @if($document->total_free > 0)
            <tr>
                <td colspan="4" class="text-right font-bold desc">OP. GRATUITAS: {{ $document->currency_type->symbol }}</td>
                <td class="text-right font-bold desc">{{ number_format($document->total_free, 2) }}</td>
            </tr>
        @endif
        @if($document->total_unaffected > 0)
            <tr>
                <td colspan="4" class="text-right font-bold desc">OP. INAFECTAS: {{ $document->currency_type->symbol }}</td>
                <td class="text-right font-bold desc">{{ number_format($document->total_unaffected, 2) }}</td>
            </tr>
        @endif
        @if($document->total_exonerated > 0)
            <tr>
                <td colspan="4" class="text-right font-bold desc">OP. EXONERADAS: {{ $document->currency_type->symbol }}</td>
                <td class="text-right font-bold desc">{{ number_format($document->total_exonerated, 2) }}</td>
            </tr>
        @endif
        @if($document->total_taxed > 0)
            <tr>
                <td colspan="4" class="text-right font-bold desc">OP. GRAVADAS: {{ $document->currency_type->symbol }}</td>
                <td class="text-right font-bold desc">{{ number_format($document->total_taxed, 2) }}</td>
            </tr>
        @endif
        @if($document->total_discount > 0)
            <tr>
                <td colspan="4" class="text-right font-bold desc">DESCUENTO: {{ $document->currency_type->symbol }}</td>
                <td class="text-right font-bold desc">{{ number_format($document->total_discount, 2) }}</td>
            </tr>
        @endif
        <tr>
            <td colspan="4" class="text-right font-bold desc">IGV: {{ $document->currency_type->symbol }}</td>
            <td class="text-right font-bold desc">{{ number_format($document->total_igv, 2) }}</td>
        </tr>
        @if($document->total_isc > 0)
            <tr>
                <td colspan="4" class="text-right font-bold desc">ISC: {{ $document->currency_type->symbol }}</td>
                <td class="text-right font-bold desc">{{ number_format($document->total_isc, 2) }}</td>
            </tr>
        @endif
        <tr>
            <td colspan="4" class="text-right font-bold desc">TOTAL A PAGAR: {{ $document->currency_type->symbol }}</td>
            <td class="text-right font-bold desc">{{ number_format($document->total, 2) }}</td>
        </tr>
    </tbody>
</table>

@if(count((array) $document->legends))
<table class="full-width">
    @foreach(array_reverse((array) $document->legends) as $row)
        <tr>
            @if ($row->code == "1000")
                <td class="desc pt-3" style="text-transform: uppercase;">Son: <span class="font-bold">{{ $row->value }} {{ $document->currency_type->description }}</span></td>
            @else
                <td class="desc pt-3">{{ $row->code }}: {{ $row->value }}</td>
            @endif
        </tr>
    @endforeach
</table>
@endif

@if($document->payment_condition_id && ($payments->count() || $document->fee->count()))
<table class="full-width">
    <tr>
        <td class="desc pt-3"><strong>CONDICIÓN DE PAGO: {{ optional($document->payment_condition)->name }}</strong></td>
    </tr>
</table>
@endif

@if($payments->count())
<table class="full-width">
    <tr><td class="desc pt-3"><strong>PAGOS:</strong></td></tr>
    @php
        $payment = 0;
    @endphp
    @foreach($payments as $row)
        <tr>
            <td class="desc">- {{ $row->date_of_payment->format('d/m/Y') }} - {{ $row->payment_method_type->description }} - {{ $row->reference ? $row->reference.' - ':'' }} {{ $document->currency_type->symbol }} {{ number_format($row->payment, 2) }}</td>
        </tr>
        @php
            $payment += (float) $row->payment;
        @endphp
    @endforeach
    <tr><td class="desc pb-10"><strong>SALDO:</strong> {{ $document->currency_type->symbol }} {{ number_format($document->total - $payment, 2) }}</td></tr>
</table>
@endif

@if($document->fee->count())
<table class="full-width">
    @foreach($document->fee as $key => $quote)
        <tr>
            <td class="desc">&#8226; {{ (empty($quote->getStringPaymentMethodType()) ? 'Cuota #'.($key + 1) : $quote->getStringPaymentMethodType()) }} / Fecha: {{ $quote->date->format('d-m-Y') }} / Monto: {{ $quote->currency_type->symbol }}{{ $quote->amount }}</td>
        </tr>
    @endforeach
</table>
@endif
<br>
</body>
</html>
