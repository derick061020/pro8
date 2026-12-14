<?php

use Illuminate\Support\Facades\Route;


    $app_url = config('tenant.system_domain');

    Route::domain($app_url)->group(function () {

        Route::middleware(['auth:admin', 'reseller.system.admin'])->group(function () {

            Route::prefix('multi-users')->group(function () {

                Route::get('', 'System\MultiUserController@index')->name('system.multi-users.index');
                Route::get('columns', 'System\MultiUserController@columns');
                Route::get('records', 'System\MultiUserController@records');
                Route::get('tables', 'System\MultiUserController@tables');
                Route::post('', 'System\MultiUserController@store');
                Route::get('{id}/can-delete', 'System\MultiUserController@canDelete');
                Route::delete('{id}', 'System\MultiUserController@delete');

            });

        });
    });

    Route::middleware('tenant.required')->group(function () {

        Route::middleware([ 'auth', 'redirect.module', 'locked.tenant'])->group(function () {

            Route::prefix('multi-users')->group(function () {

                Route::get('records', 'Tenant\MultiUserController@records');
                Route::post('', 'Tenant\MultiUserController@changeClient');

            });

        });


        Route::middleware(['tenant.auto.login'])->group(function () {
            Route::get('auto-login/{fqdn}', 'Tenant\AutoLoginController@autoLogin');
        });

    });
