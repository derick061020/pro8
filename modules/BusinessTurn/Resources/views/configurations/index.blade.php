@extends('tenant.layouts.app')

@section('content')

    <div class="row row-mx-0">
        <div class="col-xlg-12 col-lg-12 col-md-12">
            @if($has_available_turns)
                <tenant-index-configuration></tenant-index-configuration>
            @else
                <div class="page-header pr-0">
                    <h2><a href="/dashboard"><i class="fas fa-tachometer-alt"></i></a></h2>
                    <ol class="breadcrumbs">
                        <li class="active"><span>Giros de negocio</span></li>
                    </ol>
                </div>
                <div class="card tab-content-default row-new mb-0 mx-0">
                    <div class="card-body">
                        <p class="mb-0">
                            No hay giros de negocio disponibles en tu plan. Cada giro depende de su módulo
                            (Hoteles, Restaurante, Farmacia o Grifos y placas): activarlo sin ese módulo no
                            habilitaría ninguna función. Contacta a tu proveedor para incluirlo.
                        </p>
                    </div>
                </div>
            @endif
        </div>
    </div>

@endsection
