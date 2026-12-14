<?php

use Illuminate\Support\Facades\Route;


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth','check.email.verified'])->group(function () {
            Route::prefix('sire')->group(function() {
                Route::get('/sale', 'SireController@index')->name('tenant.sire.sale')->middleware('redirect.level');
                Route::get('/purchase', 'SireController@index')->name('tenant.sire.purchase')->middleware('redirect.level');

                Route::get('/{type}/tables', 'SireController@tables');
                Route::get('/{type}/{period}/ticket', 'SireController@getTicket');
                Route::post('/{type}/query', 'SireController@queryTicket');
                Route::get('/{type}/{period}/accept', 'SireController@accept');
            });
        });
    });;
