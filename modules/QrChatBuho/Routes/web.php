<?php

use Illuminate\Support\Facades\Route;


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth'])->group(function () {
            Route::prefix('qrchat')->group(function() {
                Route::get('/configuration', 'QrChatBuhoController@getConfig')->name('tenant.qrchat.configuration');
                Route::post('/configuration/update', 'QrChatBuhoController@updateConfig');
            });
        });
    });;