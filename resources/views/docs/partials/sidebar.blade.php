<aside class="docs-sidebar" id="docs-sidebar">
    <div class="docs-sidebar__top">
        <label class="docs-sidebar__search">
            <span class="docs-sidebar__search-icon" aria-hidden="true">
                @include('docs.partials.doc-icon', ['slug' => 'search', 'size' => 15])
            </span>
            <input type="search" id="docs-sidebar-filter" placeholder="Filtrar menú…" autocomplete="off">
        </label>
        <button type="button" class="docs-sidebar__collapse" id="docs-sidebar-collapse" aria-label="Ocultar menú" title="Ocultar menú lateral">
            @include('docs.partials.doc-icon', ['slug' => 'panel-left-close', 'size' => 16])
        </button>
    </div>
    <nav class="docs-sidebar__nav" aria-label="Documentación">
        @include('docs.partials.sidebar-tree', ['items' => $tree ?? []])
    </nav>
</aside>
<button type="button" class="docs-sidebar__expand" id="docs-sidebar-expand" hidden aria-label="Mostrar menú" title="Mostrar menú lateral">
    @include('docs.partials.doc-icon', ['slug' => 'panel-left-open', 'size' => 16])
    <span class="docs-sidebar__expand-text">Menú</span>
</button>
