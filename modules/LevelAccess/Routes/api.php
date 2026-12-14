<?php


    Route::middleware('tenant.required')->group(function () {

        Route::middleware(['auth:api', 'locked.tenant'])->group(function () {
            
            Route::get('user-permissions/{id}', 'Api\UserPermissionController@getWebUserPermissions');

        });

    });

