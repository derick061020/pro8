@php
    use Illuminate\Support\Str;
    $path = explode('/', request()->path());
    // Para rutas tipo: ecommerce/{slug} → $path[1]
    $currentCategorySlug = $path[1] ?? '';
    if ($currentCategorySlug === 'marca') {
        $currentCategorySlug = '';
    }
    $hasBrand = isset($brand) && $brand;
    $hasCategory = isset($category) && $category;
    $activeFilterType = $hasBrand ? 'brands' : 'categories';
    $brandsList = $brands ?? collect();
@endphp

<style>
.store-filter-nav {
    width: 100%;
}
.store-filter-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
}
.filter-type-tabs {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}
.filter-type-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--title-color, #222529);
    margin: 0;
}
.btn-filter-type {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    font-size: 13px;
    font-weight: 600;
    color: #495057;
    background: #f1f3f5;
    border: 1px solid #dee2e6;
    border-radius: 20px;
    cursor: pointer;
    line-height: 1.4;
    transition: all .2s ease;
    outline: none;
}
.btn-filter-type:hover {
    background: #e9ecef;
    color: #212529;
}
.btn-filter-type.active {
    background: var(--primary-color, #0088cc) !important;
    color: #fff !important;
    border-color: var(--primary-color, #0088cc) !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}
.btn-filter-type svg {
    display: inline-block;
    vertical-align: middle;
}
.brand-logo {
    display: block;
    width: 62px;
    height: 62px;
    margin: 0 auto;
    color: #7f8c8d;
}
</style>

<div class="container">
    <div class="row">
        <nav class="main-nav store-filter-nav flex-grow-1">
            <ul class="all-category store-filter-header my-0 pb-3 mx-0 px-0">
                <li class="filter-type-tabs">
                    <span class="filter-type-title mr-1">Filtrar por:</span>
                    <button type="button" class="btn-filter-type {{ $activeFilterType === 'categories' ? 'active' : '' }}" id="btn-filter-categories" onclick="switchFilterSection('categories')">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>
                        </svg>
                        <span>Categorías</span>
                    </button>
                    @if(count($brandsList) > 0)
                    <button type="button" class="btn-filter-type {{ $activeFilterType === 'brands' ? 'active' : '' }}" id="btn-filter-brands" onclick="switchFilterSection('brands')">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3.5 6.5v4.67a2 2 0 0 0 .59 1.41l7.33 7.33a2.2 2.2 0 0 0 3.11 0l5.06 -5.06a2.2 2.2 0 0 0 0 -3.11l-7.33 -7.33a2 2 0 0 0 -1.41 -.59h-4.67a2.8 2.8 0 0 0 -2.8 2.8z"/><circle cx="7.8" cy="7.8" r="1.3"/>
                        </svg>
                        <span>Marcas</span>
                    </button>
                    @endif
                </li>
                <li style="cursor:pointer;" onclick="window.location='{{ route('tenant.ecommerce.index') }}'">
                    <a href="{{ route('tenant.ecommerce.index') }}" class="{{ (!$hasCategory && !$hasBrand && $currentCategorySlug == '') ? 'bg-success text-light' : '' }}">
                        Ver todos
                    </a>
                </li>
            </ul>

            {{-- Contenedor de Categorías --}}
            <div class="container" id="categoriesContainerWrapper" style="{{ $activeFilterType === 'categories' ? '' : 'display: none;' }}">
                <div class="category-scroller">
                    <button type="button" class="category-scroller__arrow category-scroller__arrow--prev" id="categoryPrevArrow" aria-label="Ver categorías anteriores" disabled>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6l6 6" /></svg>
                    </button>
                    <ul id="scrollContainer" class="menu restaurante sf-arrows sf-js-enabled" style="touch-action: pan-y;">
                    @foreach ($categories_list as $categoryItem)
                        @php $catSlug = \Illuminate\Support\Str::slug($categoryItem->name, '-'); @endphp
                        <li class="menu-item ecommerce {{ $currentCategorySlug == $catSlug ? 'selected-category' : '' }}" style="cursor:pointer;" onclick="window.location='{{ route('tenant.ecommerce.category', $catSlug) }}'">
                            <a href="{{ route('tenant.ecommerce.category', $catSlug) }}" title="{{ $categoryItem->name }}">
                                @if($categoryItem->image && file_exists(public_path('storage/uploads/categories/'. $categoryItem->image)))
                                    <img class="category-logo" src="{{ asset('storage/uploads/categories/'. $categoryItem->image) }}" alt="{{$categoryItem->name}}" draggable="false">
                                @else
                                    <img class="category-logo" src="{{ asset('logo/Image_not_available.png') }}" alt="{{$categoryItem->name}}" draggable="false">
                                @endif
                                <span class="category-name">{{ $categoryItem->name }}</span>
                            </a>
                        </li>
                    @endforeach
                    </ul>
                    <button type="button" class="category-scroller__arrow category-scroller__arrow--next" id="categoryNextArrow" aria-label="Ver más categorías" disabled>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6l-6 6" /></svg>
                    </button>
                </div>
            </div>

            {{-- Contenedor de Marcas --}}
            @if(count($brandsList) > 0)
            <div class="container" id="brandsContainerWrapper" style="{{ $activeFilterType === 'brands' ? '' : 'display: none;' }}">
                <div class="category-scroller">
                    <button type="button" class="category-scroller__arrow category-scroller__arrow--prev" id="brandPrevArrow" aria-label="Ver marcas anteriores" disabled>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6l6 6" /></svg>
                    </button>
                    <ul id="scrollBrandsContainer" class="menu restaurante sf-arrows sf-js-enabled" style="touch-action: pan-y;">
                    @foreach ($brandsList as $brandItem)
                        @php
                            $bSlug = \Illuminate\Support\Str::slug($brandItem->name, '-') ?: 'marca';
                            $isBrandSelected = $hasBrand && $brand->id == $brandItem->id;
                            $brandUrl = route('tenant.ecommerce.brand', ['slug' => $bSlug]);
                        @endphp
                        <li class="menu-item ecommerce {{ $isBrandSelected ? 'selected-category' : '' }}" style="cursor:pointer;" onclick="window.location='{{ $brandUrl }}'">
                            <a href="{{ $brandUrl }}" title="{{ $brandItem->name }}">
                                <svg class="brand-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <path d="M3.5 6.5v4.67a2 2 0 0 0 .59 1.41l7.33 7.33a2.2 2.2 0 0 0 3.11 0l5.06 -5.06a2.2 2.2 0 0 0 0 -3.11l-7.33 -7.33a2 2 0 0 0 -1.41 -.59h-4.67a2.8 2.8 0 0 0 -2.8 2.8z"/>
                                    <circle cx="7.8" cy="7.8" r="1.3"/>
                                    <path d="M13.2 10.4l.8 1.6l1.8 .26l-1.3 1.27l.3 1.77l-1.6 -.84l-1.6 .84l.3 -1.77l-1.3 -1.27l1.8 -.26z"/>
                                </svg>
                                <span class="category-name">{{ $brandItem->name }}</span>
                            </a>
                        </li>
                    @endforeach
                    </ul>
                    <button type="button" class="category-scroller__arrow category-scroller__arrow--next" id="brandNextArrow" aria-label="Ver más marcas" disabled>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6l-6 6" /></svg>
                    </button>
                </div>
            </div>
            @endif
        </nav>
    </div>
</div>

<script>
(function() {
    function initScroller(containerId, prevArrowId, nextArrowId) {
        const container = document.getElementById(containerId);
        const prev = document.getElementById(prevArrowId);
        const next = document.getElementById(nextArrowId);
        if (!container) return function() {};

        let isDragging = false;
        let startX;
        let scrollLeft;

        container.addEventListener('mousedown', (e) => {
            isDragging = true;
            container.classList.add('active');
            startX = e.pageX - container.offsetLeft;
            scrollLeft = container.scrollLeft;
        });

        container.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const x = e.pageX - container.offsetLeft;
            const walk = (x - startX) * 2;
            container.scrollLeft = scrollLeft - walk;
        });

        ['mouseup', 'mouseleave'].forEach(event => {
            container.addEventListener(event, () => {
                isDragging = false;
            });
        });

        const updateArrows = () => {
            if (!prev || !next) return;
            const max = container.scrollWidth - container.clientWidth;
            prev.disabled = container.scrollLeft <= 1;
            next.disabled = container.scrollLeft >= max - 1;
        };
        const step = () => Math.max(container.clientWidth * 0.8, 140);

        if (prev) prev.addEventListener('click', () => container.scrollBy({ left: -step(), behavior: 'smooth' }));
        if (next) next.addEventListener('click', () => container.scrollBy({ left: step(), behavior: 'smooth' }));
        container.addEventListener('scroll', updateArrows, { passive: true });
        window.addEventListener('resize', updateArrows);
        updateArrows();

        return updateArrows;
    }

    const updateCategoryArrows = initScroller('scrollContainer', 'categoryPrevArrow', 'categoryNextArrow');
    const updateBrandArrows = initScroller('scrollBrandsContainer', 'brandPrevArrow', 'brandNextArrow');

    window.switchFilterSection = function(type) {
        var catWrapper = document.getElementById('categoriesContainerWrapper');
        var brandWrapper = document.getElementById('brandsContainerWrapper');
        var btnCat = document.getElementById('btn-filter-categories');
        var btnBrand = document.getElementById('btn-filter-brands');

        if (type === 'brands') {
            if (catWrapper) catWrapper.style.display = 'none';
            if (brandWrapper) {
                brandWrapper.style.display = 'block';
                setTimeout(updateBrandArrows, 50);
            }
            if (btnCat) btnCat.classList.remove('active');
            if (btnBrand) btnBrand.classList.add('active');
        } else {
            if (brandWrapper) brandWrapper.style.display = 'none';
            if (catWrapper) {
                catWrapper.style.display = 'block';
                setTimeout(updateCategoryArrows, 50);
            }
            if (btnBrand) btnBrand.classList.remove('active');
            if (btnCat) btnCat.classList.add('active');
        }
    };
})();
</script>
