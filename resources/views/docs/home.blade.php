@extends('docs.layout')

@section('content')
    <div class="docs-hero">
        <p class="docs-kicker">Documentación</p>
        <h1>Centro de ayuda</h1>
        <p class="docs-lead">Encuentra la guía que necesitas según tu rol, con la marca de tu instalación.</p>

        <button type="button" class="docs-home-search" data-docs-search-open aria-haspopup="dialog" aria-controls="docs-search">
            @include('docs.partials.doc-icon', ['slug' => 'search', 'size' => 18])
            <span class="docs-home-search__label">Buscar en la documentación…</span>
            <kbd class="docs-kbd" data-docs-hotkey>Ctrl K</kbd>
        </button>

        <div class="docs-home-quick">
            <span class="docs-home-quick__label">Lo más buscado:</span>
            @foreach (['Abrir caja', 'Anular boleta', 'Nota de crédito', 'Crear producto', 'Series', 'Cerrar caja'] as $query)
                <button type="button" class="docs-home-quick__chip" data-docs-search-open data-docs-search-query="{{ $query }}">{{ $query }}</button>
            @endforeach
        </div>

        {{-- Usuario final: cajeros y vendedores --}}
        <section class="docs-home-group">
            <h2 class="docs-home-group__title">Para tu equipo de ventas</h2>
            @if (!empty($appEnabled))
                <div class="docs-card docs-card--featured">
                    <a class="docs-card__cover" href="{{ url('/docs/usuario') }}" aria-label="Abrir el Manual de usuario"></a>
                    <div class="docs-card__header">
                        <span class="docs-card__icon" aria-hidden="true">
                            @include('docs.partials.doc-icon', ['slug' => 'usuario', 'size' => 24])
                        </span>
                        @if (count($userGuides ?? []))
                            <span class="docs-card__count">{{ count($userGuides) }} guías</span>
                        @endif
                        <span class="docs-card__arrow" aria-hidden="true">
                            @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 16])
                        </span>
                    </div>
                    <h3>Manual de usuario</h3>
                    <p>Guías paso a paso para cajeros y vendedores, en el orden de tu turno de trabajo.</p>
                    @if (count($userGuides ?? []))
                        <ol class="docs-steps">
                            @foreach ($userGuides as $guide)
                                <li>
                                    <a class="docs-steps__item" href="{{ $guide['url'] }}">
                                        <span class="docs-steps__num">{{ $loop->iteration }}</span>
                                        <span class="docs-steps__label">{{ $guide['label'] }}</span>
                                    </a>
                                </li>
                            @endforeach
                        </ol>
                    @endif
                </div>
            @else
                <div class="docs-card docs-card--featured docs-card--disabled" aria-disabled="true">
                    <div class="docs-card__header">
                        <span class="docs-card__icon" aria-hidden="true">
                            @include('docs.partials.doc-icon', ['slug' => 'usuario', 'size' => 24])
                        </span>
                    </div>
                    <h3>Manual de usuario</h3>
                    <p>Guías paso a paso para cajeros y vendedores: abrir caja, vender, cobrar y emitir comprobantes.</p>
                    <span class="docs-card__soon">No disponible en este dominio</span>
                </div>
            @endif

            @foreach ([
                ['scope' => 'mozo', 'title' => 'Manual de mozo', 'text' => 'Para quienes atienden el salón con Mozo: mesas, comandas y cobro.', 'guides' => $mozoGuides ?? [], 'href' => url('/docs/mozo')],
                ['scope' => 'vendeya', 'title' => 'Manual de Vendeya', 'text' => 'Para quienes venden en mostrador con Vendeya: productos, carrito y cobro.', 'guides' => $vendeyaGuides ?? [], 'href' => url('/docs/vendeya')],
                [
                    'scope' => 'vendeya-escritorio',
                    'icon' => 'device-desktop',
                    'title' => 'Manual de Vendeya Escritorio',
                    'text' => 'Vendeya instalada en Windows para vender sin internet y enviar todo al facturador al cerrar caja.',
                    'guides' => $vendeyaEscritorioGuides ?? [],
                    'href' => url('/docs/vendeya/escritorio'),
                    'plain' => true,
                ],
                ['scope' => 'movil', 'title' => 'Manual de la app Búho', 'text' => 'Para quienes venden desde el celular con la app Búho, Lite o Pro.', 'guides' => $movilGuides ?? [], 'href' => url('/docs/movil')],
            ] as $appCard)
                @if (!empty($appEnabled) && count($appCard['guides']))
                    @if (!empty($appCard['plain']))
                        <a class="docs-card docs-card--app docs-card--app-plain docs-card--{{ $appCard['scope'] }}" href="{{ $appCard['href'] }}">
                            <div class="docs-app__intro">
                                <span class="docs-card__icon" aria-hidden="true">
                                    @if ($svg = \App\Services\Docs\TablerIcons::svg($appCard['icon'] ?? null, 24))
                                        {!! $svg !!}
                                    @else
                                        @include('docs.partials.doc-icon', ['slug' => $appCard['scope'], 'size' => 24])
                                    @endif
                                </span>
                                <h3>{{ $appCard['title'] }}</h3>
                                <p>{{ $appCard['text'] }}</p>
                            </div>
                        </a>
                    @else
                        <div class="docs-card docs-card--app docs-card--{{ $appCard['scope'] }}">
                            <a class="docs-card__cover" href="{{ $appCard['href'] }}" aria-label="Abrir el {{ $appCard['title'] }}"></a>
                            <div class="docs-app__intro">
                                <span class="docs-card__icon" aria-hidden="true">
                                    @include('docs.partials.doc-icon', ['slug' => $appCard['scope'], 'size' => 24])
                                </span>
                                <h3>{{ $appCard['title'] }}</h3>
                                <p>{{ $appCard['text'] }}</p>
                                <span class="docs-app__link">Ver las {{ count($appCard['guides']) }} guías
                                    @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 14])
                                </span>
                            </div>
                            <ol class="docs-app__list">
                                @foreach ($appCard['guides'] as $guide)
                                    <li>
                                        <a class="docs-app__item" href="{{ $guide['url'] }}">
                                            <span class="docs-app__num">{{ $loop->iteration }}</span>
                                            <span>{{ $guide['label'] }}</span>
                                        </a>
                                    </li>
                                @endforeach
                            </ol>
                        </div>
                    @endif
                @endif
            @endforeach
        </section>

        {{-- Empresa cliente y reseller --}}
        <section class="docs-home-group">
            <h2 class="docs-home-group__title">Para la empresa y el administrador</h2>
            <div class="docs-card-grid docs-card-grid--home">
                @if (!empty($appEnabled))
                    <a class="docs-card" href="{{ url('/docs/app') }}">
                        <div class="docs-card__header">
                            <span class="docs-card__icon" aria-hidden="true">
                                @include('docs.partials.doc-icon', ['slug' => 'app', 'size' => 24])
                            </span>
                            @if (!empty($guideCounts['app']))
                                <span class="docs-card__count">{{ $guideCounts['app'] }} guías</span>
                            @endif
                            <span class="docs-card__arrow" aria-hidden="true">
                                @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 16])
                            </span>
                        </div>
                        <h3>Manual del facturador</h3>
                        <p>Guía completa para la empresa: ventas, compras, inventario, reportes y configuración.</p>
                    </a>
                @else
                    <div class="docs-card docs-card--disabled" aria-disabled="true">
                        <div class="docs-card__header">
                            <span class="docs-card__icon" aria-hidden="true">
                                @include('docs.partials.doc-icon', ['slug' => 'app', 'size' => 24])
                            </span>
                        </div>
                        <h3>Manual del facturador</h3>
                        <p>Guía completa para la empresa: ventas, compras, inventario, reportes y configuración.</p>
                        <span class="docs-card__soon">No disponible en este dominio</span>
                    </div>
                @endif
                <a class="docs-card" href="{{ url('/docs/admin') }}">
                    <div class="docs-card__header">
                        <span class="docs-card__icon" aria-hidden="true">
                            @include('docs.partials.doc-icon', ['slug' => 'admin', 'size' => 24])
                        </span>
                        @if (!empty($guideCounts['admin']))
                            <span class="docs-card__count">{{ $guideCounts['admin'] }} guías</span>
                        @endif
                        <span class="docs-card__arrow" aria-hidden="true">
                            @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 16])
                        </span>
                    </div>
                    <h3>Panel de administración</h3>
                    <p>Panel reseller: empresas, planes, pagos, actualizaciones y configuración.</p>
                </a>
            </div>
        </section>

        <a class="docs-home-banner" href="{{ url('/docs/novedades') }}">
            <span class="docs-card__icon" aria-hidden="true">
                @include('docs.partials.doc-icon', ['slug' => 'novedades', 'size' => 20])
            </span>
            <span class="docs-home-banner__text">
                <strong>Novedades @if (!empty($guideCounts['novedades']))<em class="docs-card__count">{{ $guideCounts['novedades'] }} publicaciones</em>@endif</strong>
                <span>Todo lo nuevo, mejoras y cambios recientes publicados en Pro 9.</span>
            </span>
            <span class="docs-card__arrow" aria-hidden="true">
                @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 16])
            </span>
        </a>

        {{-- Técnico --}}
        <section class="docs-home-group">
            <h2 class="docs-home-group__title">Para desarrolladores</h2>
            <div class="docs-card-grid docs-card-grid--home">
                <a class="docs-card docs-card--compact" href="{{ url('/docs/devs') }}">
                    <span class="docs-card__icon" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'devs', 'size' => 20])
                    </span>
                    <span class="docs-card__body">
                        <h3>Devs</h3>
                        <p>Despliegue, servidor, Docker, DevOps, plugins y errores del servidor.</p>
                    </span>
                    <span class="docs-card__arrow" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 16])
                    </span>
                </a>
                <a class="docs-card docs-card--compact" href="{{ url('/docs/api') }}">
                    <span class="docs-card__icon" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'api', 'size' => 20])
                    </span>
                    <span class="docs-card__body">
                        <h3>API</h3>
                        <p>Referencia de la API Administrador y del facturador.</p>
                    </span>
                    <span class="docs-card__arrow" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 16])
                    </span>
                </a>
            </div>
        </section>
    </div>
@endsection
