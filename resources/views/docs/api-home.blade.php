@extends('docs.layout')

@section('content')
    <div class="docs-hero">
        <p class="docs-kicker">API</p>
        <h1>Referencia de API</h1>
        <p class="docs-lead">Elige la API según el panel que vas a integrar: el administrador central o el facturador de cada empresa.</p>
        <div class="docs-card-grid docs-card-grid--home">
            <a class="docs-card" href="{{ url('/docs/api/system') }}">
                <div class="docs-card__header">
                    <span class="docs-card__icon" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'admin', 'size' => 24])
                    </span>
                    <span class="docs-card__arrow" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 16])
                    </span>
                </div>
                <h2>Administrador</h2>
                <p>API central: autenticación, tenants, planes, revendedores y WhatsApp.</p>
            </a>
            <a class="docs-card" href="{{ url('/docs/api/tenant') }}">
                <div class="docs-card__header">
                    <span class="docs-card__icon" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'app', 'size' => 24])
                    </span>
                    <span class="docs-card__arrow" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 16])
                    </span>
                </div>
                <h2>Facturador</h2>
                <p>API de cada empresa: comprobantes, clientes, productos, inventario y guías.</p>
            </a>
        </div>
    </div>
@endsection
