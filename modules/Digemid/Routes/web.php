<?php

    /*
    |--------------------------------------------------------------------------
    | Web Routes
    |--------------------------------------------------------------------------
    |
    | Here is where you can register web routes for your application. These
    | routes are loaded by the RouteServiceProvider within a group which
    | contains the "web" middleware group. Now create something great!
    |
    */


     use Illuminate\Support\Facades\Route;


        Route::middleware('tenant.required')->group(function () {
            // Farmacia exige el módulo digemid también en ajax (antes bastaba con tener sesión)
            Route::middleware(['auth', 'locked.tenant', 'access:module=digemid'])->group(function () {
                Route::prefix('digemid')->group(function () {
                    Route::get('/', 'DigemidController@index')->name('tenant.digemid.index');
                    Route::post('/update_exportable/{item?}', 'DigemidController@updateExportableItem');
                });
            });
        });
