<?php


    Route::middleware('tenant.required')->group(function () {

        Route::middleware(['auth:api', 'locked.tenant'])->group(function () {


            Route::prefix('whatsapp-cloud')->group(function () {

                Route::post('send-message', 'Api\WhatsAppApiController@sendMessage');

            });

        });

    });
