<?php

use Illuminate\Support\Facades\Route;

$app_url = config('tenant.system_domain');


// Rutas para el system
Route::domain($app_url)->group(function () {
    Route::middleware('auth:admin')->group(function () {
        Route::prefix('extra-services')->group(function () {

            Route::get('/', 'ExtraServicesController@index')->name('system.services');
            Route::get('/records', 'ExtraServicesController@records');
            Route::post('/store', 'ExtraServicesController@store');

            Route::prefix('apidocs')->group(function () {
                Route::get('/usage/records', 'ClientUsageApidocsController@records');
            });
            
        });
    });
});

// Rutas para el tenant
    Route::middleware('tenant.required')->group(function () {
        Route::prefix('extra-services')->group(function () {
            
        });
    });