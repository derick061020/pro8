@php
    $current = $currentPath ?? '';
@endphp
<ul class="docs-menu">
    @foreach ($items as $item)
        @php
            $itemPath = $item['path'] ?? '';
            $isCurrent = $current !== '' && ($current === $itemPath || str_starts_with($current, $itemPath . '/'));
            $isExact = $current === $itemPath;
            $href = url('/docs/' . ($scopeUrl ?? $scope ?? 'admin') . '/' . $itemPath);
            $children = $item['children'] ?? [];
            $isCategory = ($item['type'] ?? '') === 'category';
            $hasChildren = $isCategory && count($children) > 0;
            $collapsible = ($item['collapsible'] ?? true) !== false;
            $slug = $item['slug'] ?? '';
            $httpMethod = null;
            $httpPath = $item['label'] ?? '';
            if (!$isCategory && preg_match('/^(GET|POST|PUT|PATCH|DELETE)\s+(.+)$/i', $httpPath, $httpMatch)) {
                $httpMethod = strtoupper($httpMatch[1]);
                $httpPath = $httpMatch[2];
            }
        @endphp
        <li class="docs-menu__item{{ $isCategory ? ' docs-menu__item--category' : ' docs-menu__item--page' }}{{ $isCurrent ? ' is-current is-open' : '' }}{{ $isExact ? ' is-active' : '' }}"
            data-docs-item
            data-docs-label="{{ \Illuminate\Support\Str::lower(\Illuminate\Support\Str::ascii($item['label'] ?? '')) }}"
            data-docs-search="{{ \Illuminate\Support\Str::lower(\Illuminate\Support\Str::ascii($isCategory ? ($item['label'] ?? '') : implode(' ', [$item['label'] ?? '', $item['title'] ?? '', $item['description'] ?? '']))) }}">
            @if ($hasChildren && $collapsible)
                <div class="docs-menu__row">
                    <a class="docs-menu__link{{ $isExact ? ' is-active' : '' }}" href="{{ $href }}">
                        @if ($tabler = \App\Services\Docs\TablerIcons::svg($item['icon'] ?? null, 18))
                            {!! $tabler !!}
                        @else
                            @include('docs.partials.doc-icon', ['slug' => $slug])
                        @endif
                        <span>{{ $item['label'] }}</span>
                    </a>
                    <button type="button"
                            class="docs-menu__chevron"
                            aria-label="Desplegar {{ $item['label'] }}"
                            aria-expanded="{{ $isCurrent ? 'true' : 'false' }}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
                    </button>
                </div>
                <div class="docs-menu__children" data-docs-children @if(!$isCurrent) hidden @endif>
                    @include('docs.partials.sidebar-tree', ['items' => $children])
                </div>
            @elseif ($hasChildren)
                {{-- collapsible: false → sin flecha; hijas solo visibles cuando estás dentro del módulo --}}
                <a class="docs-menu__link{{ $isExact ? ' is-active' : '' }}" href="{{ $href }}">
                    @if ($tabler = \App\Services\Docs\TablerIcons::svg($item['icon'] ?? null, 18))
                        {!! $tabler !!}
                    @else
                        @include('docs.partials.doc-icon', ['slug' => $slug])
                    @endif
                    <span>{{ $item['label'] }}</span>
                </a>
                @if ($isCurrent)
                    <div class="docs-menu__children" data-docs-children>
                        @include('docs.partials.sidebar-tree', ['items' => $children])
                    </div>
                @endif
            @else
                <a class="docs-menu__link{{ $isExact ? ' is-active' : '' }}" href="{{ $href }}">
                    @if ($isCategory)
                        @if ($tabler = \App\Services\Docs\TablerIcons::svg($item['icon'] ?? null, 18))
                            {!! $tabler !!}
                        @else
                            @include('docs.partials.doc-icon', ['slug' => $slug])
                        @endif
                    @endif
                    @if ($httpMethod)
                        <span class="docs-http-method docs-http-method--{{ strtolower($httpMethod) }}">{{ $httpMethod }}</span>
                        <span class="docs-http-path">{{ $httpPath }}</span>
                    @else
                        <span>{{ $item['label'] }}</span>
                    @endif
                </a>
            @endif
        </li>
    @endforeach
</ul>
