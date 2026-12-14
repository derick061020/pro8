<?php

use Illuminate\Support\Facades\Route;


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth:api', 'locked.tenant'])->group(function () {
            Route::prefix('store')->group(function () {
                Route::post('get_igv', 'StoreController@getIgv');
            });
        });
    });