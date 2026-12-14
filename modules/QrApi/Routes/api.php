<?php

use Illuminate\Http\Request;


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth:api', 'locked.tenant'])->group(function () {
            Route::prefix('qrapi')->group(function() {
                Route::post('/send-message', 'QrApiController@sendMessage');
            });
        });
    });