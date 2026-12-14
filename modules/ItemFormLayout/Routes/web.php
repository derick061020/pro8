<?php

use Illuminate\Support\Facades\Route;


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth', 'locked.tenant'])->group(function () {
            Route::prefix('item-form-layout')->group(function () {
                Route::get('{variant}', 'ItemFormLayoutController@show')->name('tenant.item-form-layout.show');
                Route::put('{variant}', 'ItemFormLayoutController@update')->name('tenant.item-form-layout.update');
            });
        });
    });
