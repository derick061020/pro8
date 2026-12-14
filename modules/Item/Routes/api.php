<?php


    Route::middleware('tenant.required')->group(function () {

        Route::middleware(['auth:api', 'locked.tenant'])->group(function () {

            Route::prefix('items')->group(function () {

                // Route::post('update', 'Api\ItemController@update');
                Route::get('export/stock', 'ItemController@ItemExportStock');

            });

        });
    });