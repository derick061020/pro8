<?php

use Illuminate\Support\Facades\Route;


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth', 'locked.tenant'])->group(function () {
            Route::prefix('document-form-layout')->group(function () {
                Route::get('{variant}', 'DocumentFormLayoutController@show')->name('tenant.document-form-layout.show');
                Route::put('{variant}', 'DocumentFormLayoutController@update')->name('tenant.document-form-layout.update');
            });
            Route::prefix('document-item-settings')->group(function () {
                Route::get('{variant}', 'DocumentItemSettingController@show')->name('tenant.document-item-settings.show');
                Route::put('{variant}', 'DocumentItemSettingController@update')->name('tenant.document-item-settings.update');
            });
        });
    });
