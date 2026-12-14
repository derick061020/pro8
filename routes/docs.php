<?php

use Illuminate\Support\Facades\Route;

Route::get('robots.txt', 'PublicDocsController@robots')->name('public.docs.robots');
Route::get('docs', 'PublicDocsController@home')->name('public.docs.home');
Route::get('docs/sitemap.xml', 'PublicDocsController@sitemap')->name('public.docs.sitemap');
Route::get('docs/search.json', 'PublicDocsController@searchIndex')->name('public.docs.search');
Route::get('docs/4.X/{page?}', 'PublicDocsController@legacyRedirect')
    ->where('page', '.*')
    ->name('public.docs.legacy');
Route::get('docs/api', 'PublicDocsController@apiHome')->name('public.docs.api.home');
// Especificación OpenAPI de la API del facturador (la usan los bloques "Pruébalo" de cada página).
// Van antes de la ruta genérica de páginas de la API.
Route::get('docs/api/tenant/openapi.json', 'PublicDocsController@apiTenantOpenApi')->name('public.docs.api.tenant.openapi');
Route::redirect('docs/api/tenant/swagger', '/docs/api/tenant/introduccion', 301);
Route::get('docs/api/{audience}/{path?}', 'PublicDocsController@showApi')
    ->where('audience', 'system|tenant')
    ->where('path', '.*')
    ->name('public.docs.api.show');
Route::get('docs/api/{path}', 'PublicDocsController@apiLegacyRedirect')
    ->where('path', '.*')
    ->name('public.docs.api.legacy');
Route::get('docs/{scope}/{path?}', 'PublicDocsController@show')
    ->where('scope', 'admin|app|usuario|mozo|vendeya|movil|devs|novedades')
    ->where('path', '.*')
    ->name('public.docs.show');
