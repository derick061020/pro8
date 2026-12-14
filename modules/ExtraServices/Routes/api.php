<?php

use Illuminate\Support\Facades\Route;

$app_url = config('tenant.system_domain');


// Rutas para el system
Route::domain($app_url)->group(function () {
    Route::middleware(['auth:system_api'])->group(function() {
        Route::prefix('extra-services')->group(function () {
            Route::get('/client-usage-apidocs', 'ClientUsageApidocsController@records');
        });
    });
});

// Rutas para el tenant
    Route::middleware('tenant.required')->group(function () {
        Route::prefix('extra-services')->group(function () {

        });
    });