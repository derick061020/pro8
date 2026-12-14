<?php


    Route::middleware('tenant.required')->group(function () {
        Route::middleware(['auth', 'locked.tenant'])->group(function () {

            Route::prefix('cash-reports')->group(function () {
                Route::get('catalog', 'CashReportController@catalog');
                Route::get('daily', 'CashReportController@daily');
                Route::get('generate/{type}/{cash}', 'CashReportController@generate');
            });

        });
    });
