<?php


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth', 'locked.tenant','check.email.verified'])->group(function () {
            Route::prefix('order-notes')->group(function () {
                Route::post('update/state', 'OrderNoteController@updateState');
            });
        });
    });