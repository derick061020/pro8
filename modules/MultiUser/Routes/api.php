<?php


    Route::middleware('tenant.required')->group(function () {

        Route::middleware(['auth:api', 'locked.tenant'])->group(function () {

            Route::prefix('multi-users')->group(function () {
                
                Route::get('records', 'Tenant\Api\MultiUserController@records');
                Route::post('change-client', 'Tenant\Api\MultiUserController@changeClient');
                
            });
            
        });
    });
