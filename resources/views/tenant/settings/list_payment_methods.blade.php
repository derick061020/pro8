@extends('tenant.layouts.app')

@section('content')
<div class="page-header pr-0">
    <h2><a href="/dashboard"><i class="fas fa-tachometer-alt"></i></a></h2>
    <ol class="breadcrumbs">
        <li class="active"><span> Métodos de pago </span></li>
    </ol>
    <div class="right-wrapper pull-right">
        <button type="button" class="btn btn-custom btn-sm mt-2 me-2"
                onclick="if (window.$eventHub) { window.$eventHub.$emit('paymentMethodTypesCreate'); } return false;">
            <i class="fa fa-plus-circle"></i> Nuevo
        </button>
    </div>
</div>
<div class="row tab-content-default row-new bg-transparent" style="background: transparent !important;">
    {{-- El catálogo de métodos de gasto se retiró: ahora es el mismo de abajo,
         con la casilla "para pagar". Tener dos listas casi iguales obligaba a
         mantenerlas en paralelo y escribían en la misma columna del libro con
         códigos de otra serie, así que un gasto contaba en el arqueo pero
         salía en cero en el desglose por método del mismo reporte. --}}
    <div class="col-12 ui-sortable">
        <tenant-payment-method-types-index :type-user="{{json_encode(Auth::user()->type)}}" ></tenant-payment-method-types-index>
    </div>
</div>
@endsection
