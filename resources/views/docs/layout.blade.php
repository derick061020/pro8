<!DOCTYPE html>
<html lang="es-PE">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <script>
        (function () {
            try {
                var stored = localStorage.getItem('docs-theme');
                var theme = (stored === 'light' || stored === 'dark')
                    ? stored
                    : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
                document.documentElement.setAttribute('data-theme', theme);
            } catch (e) {
                document.documentElement.setAttribute('data-theme', 'light');
            }
        })();
    </script>
    <title>{{ $seo['title'] }}</title>
    <meta name="description" content="{{ $seo['description'] }}">
    <meta name="robots" content="{{ $seo['robots'] }}">
    <link rel="canonical" href="{{ $seo['canonical'] }}">
    <link rel="sitemap" type="application/xml" title="Sitemap" href="{{ url('/docs/sitemap.xml') }}">
    @if (!empty($seo['prev']))
        <link rel="prev" href="{{ $seo['prev'] }}">
    @endif
    @if (!empty($seo['next']))
        <link rel="next" href="{{ $seo['next'] }}">
    @endif
    <meta name="theme-color" id="docs-theme-color" content="#ffffff">
    <script>
        (function () {
            var meta = document.getElementById('docs-theme-color');
            if (meta && document.documentElement.getAttribute('data-theme') === 'dark') {
                meta.content = '#09090b';
            }
        })();
    </script>
    <meta name="color-scheme" content="light dark">
    <meta property="og:type" content="{{ $seo['og_type'] ?? 'website' }}">
    <meta property="og:locale" content="{{ $seo['locale'] ?? 'es_PE' }}">
    <meta property="og:site_name" content="{{ $seo['site_name'] ?? $branding['name'] }}">
    <meta property="og:title" content="{{ $seo['title'] }}">
    <meta property="og:description" content="{{ $seo['description'] }}">
    <meta property="og:url" content="{{ $seo['canonical'] }}">
    @if (!empty($seo['modified']))
        <meta property="og:updated_time" content="{{ $seo['modified'] }}">
        <meta property="article:modified_time" content="{{ $seo['modified'] }}">
    @endif
    <meta name="twitter:card" content="{{ $seo['twitter_card'] ?? 'summary' }}">
    <meta name="twitter:title" content="{{ $seo['title'] }}">
    <meta name="twitter:description" content="{{ $seo['description'] }}">
    @if (!empty($seo['image'] ?? $branding['logo']))
        <meta property="og:image" content="{{ $seo['image'] ?? $branding['logo'] }}">
        <meta property="og:image:alt" content="{{ $seo['image_alt'] ?? $branding['name'] }}">
        <meta name="twitter:image" content="{{ $seo['image'] ?? $branding['logo'] }}">
    @endif
    @if (!empty($branding['logo']))
        <link rel="icon" href="{{ $branding['logo'] }}">
    @endif
    @if (!empty($seo['json_ld']))
        <script type="application/ld+json">{!! json_encode($seo['json_ld'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) !!}</script>
    @endif
    @stack('head')
    <link rel="stylesheet" href="{{ asset('css/public-docs.css') }}?v={{ file_exists(public_path('css/public-docs.css')) ? filemtime(public_path('css/public-docs.css')) : time() }}">
</head>
<body class="docs-body{{ !empty($showSidebar) ? ' docs-body--with-sidebar' : ' docs-body--home' }}{{ ($pageType ?? '') === 'page' ? ' docs-body--article' : '' }}">
    <a class="docs-skip" href="#docs-main">Saltar al contenido</a>
    <header class="docs-navbar">
        <div class="docs-navbar__inner">
            <a class="docs-brand" href="{{ url('/docs') }}">
                @if (!empty($branding['logo']))
                    <img class="docs-brand__logo" src="{{ $branding['logo'] }}" alt="{{ $branding['name'] }}">
                @endif
                <span class="docs-brand__name">{{ $branding['name'] }}</span>
            </a>
            <nav class="docs-nav" aria-label="Secciones">
                <a class="docs-nav__link{{ request()->is('docs') && !request()->is('docs/*') ? ' is-active' : '' }}" href="{{ url('/docs') }}">
                    @include('docs.partials.doc-icon', ['slug' => 'home', 'size' => 16])
                    <span>Inicio</span>
                </a>
                @if (!empty($appEnabled) || in_array($scope ?? '', ['app', 'usuario'], true))
                    <a class="docs-nav__link{{ request()->is('docs/usuario') || request()->is('docs/usuario/*') ? ' is-active' : '' }}" href="{{ url('/docs/usuario') }}">
                        @include('docs.partials.doc-icon', ['slug' => 'usuario', 'size' => 16])
                        <span>Usuario</span>
                    </a>
                    <a class="docs-nav__link{{ request()->is('docs/app') || request()->is('docs/app/*') ? ' is-active' : '' }}" href="{{ url('/docs/app') }}">
                        @include('docs.partials.doc-icon', ['slug' => 'app', 'size' => 16])
                        <span>Facturador</span>
                    </a>
                @endif
                @if (!empty($appEnabled) || ($scope ?? '') === 'movil')
                    <a class="docs-nav__link{{ request()->is('docs/movil') || request()->is('docs/movil/*') ? ' is-active' : '' }}" href="{{ url('/docs/movil') }}">
                        @include('docs.partials.doc-icon', ['slug' => 'movil', 'size' => 16])
                        <span>App Búho</span>
                    </a>
                @endif
                <a class="docs-nav__link{{ request()->is('docs/admin') || request()->is('docs/admin/*') ? ' is-active' : '' }}" href="{{ url('/docs/admin') }}">
                    @include('docs.partials.doc-icon', ['slug' => 'admin', 'size' => 16])
                    <span>Admin</span>
                </a>
                <a class="docs-nav__link{{ request()->is('docs/devs') || request()->is('docs/devs/*') ? ' is-active' : '' }}" href="{{ url('/docs/devs') }}">
                    @include('docs.partials.doc-icon', ['slug' => 'devs', 'size' => 16])
                    <span>Devs</span>
                </a>
                <a class="docs-nav__link{{ request()->is('docs/api') || request()->is('docs/api/*') ? ' is-active' : '' }}" href="{{ url('/docs/api') }}">
                    @include('docs.partials.doc-icon', ['slug' => 'api', 'size' => 16])
                    <span>API</span>
                </a>
                <a class="docs-nav__link{{ request()->is('docs/novedades') || request()->is('docs/novedades/*') ? ' is-active' : '' }}" href="{{ url('/docs/novedades') }}">
                    @include('docs.partials.doc-icon', ['slug' => 'novedades', 'size' => 16])
                    <span>Novedades</span>
                </a>
            </nav>
            <div class="docs-navbar__actions">
                <button type="button" class="docs-search-btn" id="docs-search-open" aria-haspopup="dialog" aria-controls="docs-search">
                    @include('docs.partials.doc-icon', ['slug' => 'search', 'size' => 16])
                    <span class="docs-search-btn__label">Buscar</span>
                    <kbd class="docs-kbd" data-docs-hotkey>Ctrl K</kbd>
                </button>
                <button type="button" class="docs-icon-btn" id="docs-theme-toggle" aria-label="Cambiar tema">
                    <span class="docs-theme-icon docs-theme-icon--sun" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'sun', 'size' => 18])
                    </span>
                    <span class="docs-theme-icon docs-theme-icon--moon" aria-hidden="true">
                        @include('docs.partials.doc-icon', ['slug' => 'moon', 'size' => 18])
                    </span>
                </button>
                @if (!empty($showSidebar))
                    <button type="button" class="docs-menu-toggle" id="docs-menu-toggle" aria-label="Abrir menú" aria-expanded="false">
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                @endif
            </div>
        </div>
    </header>

    <div class="docs-shell">
        @if (!empty($showSidebar))
            <div class="docs-sidebar-backdrop" id="docs-sidebar-backdrop" hidden></div>
            @include('docs.partials.sidebar')
        @endif
        <div class="docs-content">
            <main class="docs-main" id="docs-main">
                @yield('content')
            </main>
            @if (($pageType ?? '') === 'page')
                <aside class="docs-toc" id="docs-toc" hidden>
                    <p class="docs-toc__title">En esta página</p>
                    <nav id="docs-toc-nav" aria-label="En esta página"></nav>
                </aside>
            @endif
        </div>
    </div>

    <footer class="docs-footer">
        <div class="docs-footer__inner">
            Documentación {{ $branding['name'] }} · {{ date('Y') }}
        </div>
    </footer>

    <div class="docs-search" id="docs-search" hidden>
        <div class="docs-search__backdrop" data-docs-search-close></div>
        <div class="docs-search__dialog" role="dialog" aria-modal="true" aria-labelledby="docs-search-title">
            <h2 id="docs-search-title" class="docs-sr-only">Buscar documentación</h2>
            <label class="docs-search__field">
                @include('docs.partials.doc-icon', ['slug' => 'search', 'size' => 18])
                <input type="search" id="docs-search-input" placeholder="Buscar en la documentación…" autocomplete="off" spellcheck="false">
                <kbd class="docs-kbd">Esc</kbd>
            </label>
            <div class="docs-search__results" id="docs-search-results" role="listbox" aria-label="Resultados"></div>
            <p class="docs-search__footer">
                <span>↑↓ navegar</span>
                <span>↵ abrir</span>
                <span>esc cerrar</span>
            </p>
        </div>
    </div>

    <script src="{{ asset('js/public-docs.js') }}?v={{ file_exists(public_path('js/public-docs.js')) ? filemtime(public_path('js/public-docs.js')) : time() }}" defer></script>
</body>
</html>
