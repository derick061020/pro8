<?php

//Route::get('generate_token', 'ServiceController@dispatch');
//Route::get('generate_token', 'ServiceDispatchController@generateToken');
//Route::get('status_ticket/{ticket}', 'ServiceDispatchController@statusTicket');

use Illuminate\Support\Facades\Route;


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth:api'])->group(function () {
            Route::prefix('service')->group(function () {
                Route::get('{type}/{number}', 'ServiceController@service');
            });
        });
    });
