<?php

use Illuminate\Support\Facades\Route;


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth', 'locked.tenant'])->group(function () {
            Route::prefix('services')->group(function () {
                Route::get('exchange/{date}', 'ServiceController@exchange');
            });
        });
    });
