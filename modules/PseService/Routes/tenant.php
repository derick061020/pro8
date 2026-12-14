<?php

use Illuminate\Support\Facades\Route;

    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth', 'locked.tenant'])->group(function () {
            Route::prefix('pseservice')->group(function() {

                Route::get('/test', 'PseServiceController@index');
            });
        });
    });;