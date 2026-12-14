@extends('docs.layout')

@section('content')
    @php
        $scopeKey = $scope ?? 'admin';
        $scopeUrl = $scopeUrl ?? $scopeKey;
        $scopeLabel = $scopeLabel ?? match ($scopeKey) {
            'app' => 'App',
            'api-system' => 'Administrador',
            'api-tenant' => 'Facturador',
            'novedades' => 'Novedades',
            default => 'Admin',
        };
        $crumbs = [];
        $crumbs[] = ['label' => 'Inicio', 'href' => url('/docs'), 'home' => true];
        if (str_starts_with($scopeKey, 'api-')) {
            $crumbs[] = ['label' => 'API', 'href' => url('/docs/api')];
        }
        $crumbs[] = [
            'label' => $scopeLabel,
            'href' => empty($currentPath) ? null : url('/docs/' . $scopeUrl)
        ];
        if (!empty($currentPath)) {
            $parts = explode('/', $currentPath);
            $accum = '';
            foreach ($parts as $i => $part) {
                $accum = $accum === '' ? $part : $accum . '/' . $part;
                $isLast = $i === count($parts) - 1;
                $crumbs[] = [
                    'label' => $isLast ? ($title ?? $part) : ucfirst(str_replace('-', ' ', $part)),
                    'href' => $isLast ? null : url('/docs/' . $scopeUrl . '/' . $accum),
                ];
            }
        }
    @endphp

    <nav class="docs-breadcrumb" aria-label="Ruta">
        @foreach ($crumbs as $crumb)
            @if (!$loop->first)
                <span class="docs-breadcrumb__sep" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>
                </span>
            @endif
            @if (!empty($crumb['href']))
                <a href="{{ $crumb['href'] }}">
                    @if (!empty($crumb['home']))
                        @include('docs.partials.doc-icon', ['slug' => 'home', 'size' => 14])
                    @else
                        {{ $crumb['label'] }}
                    @endif
                </a>
            @else
                <span>{{ $crumb['label'] }}</span>
            @endif
        @endforeach
    </nav>

    @if ($pageType === 'missing')
        <header class="docs-page-header">
            <h1>{{ $title }}</h1>
            <p class="docs-lead">{{ $description }}</p>
            <a class="docs-card__cta" href="{{ url('/docs/' . ($scopeUrl ?? $scope ?? 'admin')) }}">Volver al índice</a>
        </header>
    @elseif ($pageType === 'page')
        <article class="docs-article markdown-body" id="docs-article">
            {!! $html !!}
        </article>
        @if (!empty($prev) || !empty($next))
            <nav class="docs-pager" aria-label="Páginas relacionadas">
                @if (!empty($prev))
                    <a class="docs-pager__link docs-pager__link--prev" href="{{ $prev['url'] }}">
                        <span>Anterior</span>
                        <strong>{{ $prev['title'] }}</strong>
                    </a>
                @else
                    <span></span>
                @endif
                @if (!empty($next))
                    <a class="docs-pager__link docs-pager__link--next" href="{{ $next['url'] }}">
                        <span>Siguiente</span>
                        <strong>{{ $next['title'] }}</strong>
                    </a>
                @endif
            </nav>
        @endif
    @else
        <header class="docs-page-header">
            <h1>{{ $title }}</h1>
            @if (!empty($description))
                <p class="docs-lead">{{ $description }}</p>
            @endif
        </header>

        @if ($pageType === 'index')
            <div class="docs-card-grid">
                @foreach ($categories as $category)
                    <a class="docs-card" href="{{ url('/docs/' . ($scopeUrl ?? $scope ?? 'admin') . '/' . $category['path']) }}">
                        <div class="docs-card__header">
                            <span class="docs-card__icon">
                                @if ($svg = \App\Services\Docs\TablerIcons::svg($category['icon'] ?? null, 20))
                                    {!! $svg !!}
                                @else
                                    @include('docs.partials.doc-icon', ['slug' => $category['slug'] ?? $category['path'], 'size' => 20])
                                @endif
                            </span>
                            <span class="docs-card__arrow" aria-hidden="true">
                                @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 15])
                            </span>
                        </div>
                        <h2>{{ $category['label'] }}</h2>
                        @if (!empty($category['description']))
                            <p>{{ $category['description'] }}</p>
                        @endif
                    </a>
                @endforeach
            </div>
        @endif

        @if ($pageType === 'directory')
            <div class="docs-card-grid">
                @foreach ($items as $item)
                    <a class="docs-card" href="{{ url('/docs/' . ($scopeUrl ?? $scope ?? 'admin') . '/' . $item['path']) }}">
                        <div class="docs-card__header">
                            <span class="docs-card__icon">
                                @if ($svg = \App\Services\Docs\TablerIcons::svg($item['icon'] ?? null, 20))
                                    {!! $svg !!}
                                @else
                                    @include('docs.partials.doc-icon', [
                                        'slug' => ($item['type'] ?? '') === 'category' ? ($item['slug'] ?? 'folder') : 'page',
                                        'size' => 20
                                    ])
                                @endif
                            </span>
                            <span class="docs-card__arrow" aria-hidden="true">
                                @include('docs.partials.doc-icon', ['slug' => 'arrow-right', 'size' => 15])
                            </span>
                        </div>
                        <h2>{{ $item['title'] ?? $item['label'] }}</h2>
                        @if (!empty($item['description']))
                            <p>{{ $item['description'] }}</p>
                        @endif
                    </a>
                @endforeach
            </div>
        @endif
    @endif
@endsection
