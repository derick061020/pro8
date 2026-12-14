@php
    $faviconUrl = optional(\App\Models\System\Configuration::query()->select(['favicon', 'updated_at'])->first())->favicon_url;
@endphp

@if ($faviconUrl)
    <link rel="icon" href="{{ $faviconUrl }}">
@endif
