<?php

use Illuminate\Support\Facades\Route;


  Route::middleware('tenant.required')->group(function () {

    // Web pública de reservas (sin autenticación). Cada tenant resuelve su
    // propia base de datos por el dominio, así que la misma web sirve a todos
    // mostrando sus propias habitaciones.
    //
    // Vive en la raíz del dominio: la portada es "/" y el blog "/blog". Los
    // usuarios autenticados que entran a "/" van a su panel. (La ruta "/" del
    // módulo Dashboard se retiró para que no la pise.)
    Route::get('/', 'HotelLandingController@home')->name('tenant.hotels.home');
    Route::get('blog', 'HotelLandingController@blog')->name('tenant.hotels.blog');
    Route::get('blog/{slug}', 'HotelLandingController@blogPost')->name('tenant.hotels.blog.post');

    // Endpoints internos de la web (AJAX del buscador y de la reserva).
    Route::post('reservas/search', 'HotelLandingController@searchAvailability');
    Route::get('reservas/room/{id}', 'HotelLandingController@roomDetail');
    Route::get('reservas/document/{type}/{number}', 'HotelLandingController@documentLookup');
    Route::post('reservas/store', 'HotelLandingController@store');

    // Asistente de WhatsApp: Evolution avisa aquí los mensajes (token secreto en la URL)
    Route::post('hotel-bot/webhook/{token}', 'HotelGuestBotController@webhook')
      ->withoutMiddleware([\App\Http\Middleware\VerifyCsrfToken::class]);

    // Avisos de Yape: el celular del hotel manda aquí las notificaciones (token en la URL)
    Route::post('hotel-yape/webhook/{token}', 'HotelYapeController@webhook')
      ->withoutMiddleware([\App\Http\Middleware\VerifyCsrfToken::class])
      ->middleware('throttle:60,1');

    // Direcciones antiguas (/reservas...) -> raíz, para no romper los enlaces
    // ya compartidos ni lo que tenga indexado el buscador.
    Route::get('reservas', function () { return redirect('/', 301); })->name('tenant.hotels.landing');
    Route::get('reservas/blog', function () { return redirect('/blog', 301); });
    Route::get('reservas/blog/{slug}', function ($slug) { return redirect('/blog/'.$slug, 301); });

    Route::middleware(['auth', 'redirect.module', \Modules\Hotel\Http\Middleware\EnsureHotelAccess::class, 'locked.tenant','check.email.verified'])
      ->prefix('hotels')
      ->group(function () {
        // Tarifas
        Route::get('rates', 'HotelRateController@index');
        Route::post('rates/store', 'HotelRateController@store');
        Route::put('rates/{id}/update', 'HotelRateController@update');
        Route::delete('rates/{id}/delete', 'HotelRateController@destroy');
        // Categorías
        Route::get('categories', 'HotelCategoryController@index');
        Route::post('categories/store', 'HotelCategoryController@store');
        Route::put('categories/{id}/update', 'HotelCategoryController@update');
        Route::delete('categories/{id}/delete', 'HotelCategoryController@destroy');
        // Blog
        Route::get('blog', 'HotelBlogController@index');
        Route::post('blog/store', 'HotelBlogController@store');
        Route::put('blog/{id}/update', 'HotelBlogController@update');
        Route::delete('blog/{id}/delete', 'HotelBlogController@destroy');
        // Personalización de la web pública (landing)
        Route::get('landing-settings', 'HotelLandingSettingController@index');
        Route::get('landing-settings/data', 'HotelLandingSettingController@get');
        Route::post('landing-settings/update', 'HotelLandingSettingController@update');
        // Pisos
        Route::get('floors', 'HotelFloorController@index');
        Route::post('floors/store', 'HotelFloorController@store');
        Route::put('floors/{id}/update', 'HotelFloorController@update');
        Route::delete('floors/{id}/delete', 'HotelFloorController@destroy');
        // Habitaciones
        Route::get('rooms', 'HotelRoomController@index');
        Route::post('rooms/store', 'HotelRoomController@store');
        Route::put('rooms/{id}/update', 'HotelRoomController@update');
        Route::delete('rooms/{id}/delete', 'HotelRoomController@destroy');
        Route::post('rooms/{id}/change-status', 'HotelRoomController@changeRoomStatus');
        Route::delete('rooms/{id}/delete-record', 'HotelRoomController@deleteRecord');

        Route::get('rooms/tables/{id}', 'HotelRoomController@tables');

        Route::get('rooms/{id}/rates', 'HotelRoomController@myRates');
        Route::post('rooms/{id}/rates/store', 'HotelRoomController@addRateToRoom');
        Route::delete('rooms/{id}/rates/{rateId}/delete', 'HotelRoomController@deleteRoomRate');

        // Configuración → Hotel: ingreso de madrugada (salida el mismo día)
        Route::get('settings/dawn-checkin', 'HotelCheckinSettingsController@record');
        Route::post('settings/dawn-checkin', 'HotelCheckinSettingsController@store');
        // Opciones del hotel (hora de salida, aviso de caja, WhatsApp) y tarifas automáticas
        // Asistente de WhatsApp (bot con IA)
        Route::get('settings/bot', 'HotelGuestBotController@record');
        Route::post('settings/bot', 'HotelGuestBotController@store');
        Route::post('settings/bot/activate', 'HotelGuestBotController@activate');
        Route::post('settings/bot/test-key', 'HotelGuestBotController@testKey');
        Route::post('settings/bot/contacts', 'HotelGuestBotController@importContacts');
        Route::post('settings/bot/contacts/clear', 'HotelGuestBotController@clearContacts');
        Route::get('settings/bot/chats', 'HotelGuestBotController@chats');
        Route::get('settings/bot/chats/{id}', 'HotelGuestBotController@chatMessages');
        Route::post('settings/bot/chats/{id}', 'HotelGuestBotController@chatAction');
        Route::get('settings/general', 'HotelSettingsController@record');
        Route::post('settings/general', 'HotelSettingsController@store');
        Route::get('settings/whatsapp-groups', 'HotelSettingsController@whatsappGroups');
        Route::get('settings/rate-rules', 'HotelRateRulesController@index');
        Route::post('settings/rate-rules', 'HotelRateRulesController@store');
        Route::post('settings/rate-rules/{id}', 'HotelRateRulesController@store');
        Route::delete('settings/rate-rules/{id}', 'HotelRateRulesController@destroy');

        Route::prefix('reception')->group(function () {
            /**
            hotels/reception
            hotels/reception/search/
            hotels/reception/tables
            hotels/reception/tables/customers
            hotels/reception/{roomId}/rent
            hotels/reception/{roomId}/rent/store
            hotels/reception/{id}/rent/products
            hotels/reception/{id}/rent/products/store
            hotels/reception/{id}/rent/checkout
            hotels/reception/{id}/rent/finalized
            hotels/reception/{id}/rent/extend-stay
            hotels/reception/{id}/rent/save-payment
            hotels/reception/{id}/rent/extend-time
            hotels/reception/{id}/rent/get-item
            hotels/reception/{id}/rent/observations
              */
            Route::get('', 'HotelReceptionController@index')->name('tenant.hotels.index');
            // Ocupadas desde que se abrió la caja, pagado / debe
            Route::get('occupied-summary', 'HotelReceptionController@occupiedSummary');
            Route::get('occupied-summary/pdf', 'HotelReceptionController@occupiedSummaryPdf');
            // Aviso de caja abierta, deudores y libro de huéspedes
            Route::get('cash-alert', 'HotelExtrasController@cashAlert');
            Route::get('debtors', 'HotelExtrasController@debtors');
            Route::get('guest-book', 'HotelExtrasController@guestBook');
            Route::get('occupancy', 'HotelExtrasController@occupancy');
            Route::get('/data', 'HotelReceptionController@data');
            Route::post('/search', 'HotelReceptionController@searchRooms');
            Route::get('/tables', 'HotelRentController@tables');
            Route::get('/tables/customers', 'HotelRentController@searchCustomers');
            Route::get('/{roomId}/rent', 'HotelRentController@rent');
            Route::post('/{roomId}/rent/validate', 'HotelRentController@validateRent');
            Route::post('/{roomId}/rent/store', 'HotelRentController@store');
            Route::get('/{id}/rent/products', 'HotelRentController@showFormAddProduct');
            Route::post('/{id}/rent/products/validate', 'HotelRentController@validateProducts');
            Route::post('/{id}/rent/products/store', 'HotelRentController@addProductsToRoom');
            Route::get('/{id}/rent/checkout', 'HotelRentController@showFormChekout');
            Route::get('/{id}/rent/checkout-data', 'HotelRentController@getCheckoutData');
            Route::post('/{id}/rent/finalized', 'HotelRentController@finalizeRent');
            Route::get('/points/customer/{customerId}', 'HotelRentController@customerPoints');
            Route::get('/customer-history/{customerId}', 'HotelRentController@customerHistory');
            Route::post('/{id}/rent/change-rate', 'HotelRentController@changeRate');
            // Ficha de registro firmada con el dedo (Junior 29/12)
            Route::get('/{id}/registration-card', 'HotelRegistrationCardController@data');
            Route::post('/{id}/registration-card/sign', 'HotelRegistrationCardController@sign');
            Route::get('/{id}/registration-card/pdf', 'HotelRegistrationCardController@pdf');
            Route::get('/{id}/rent/points', 'HotelParkingController@points');
            Route::post('/{id}/rent/points/redeem', 'HotelParkingController@redeem');
            Route::post('/{id}/rent/points/undo', 'HotelParkingController@undoRedeem');
            Route::post('/{id}/rent/mark-items-invoiced', 'HotelRentController@markItemsInvoiced');
            Route::get('/{id}/rent/invoices-history', 'HotelRentController@invoicesHistory');
            Route::post('/{id}/rent/sale-note', 'HotelRentController@generateSaleNoteFromRent');
            Route::post('/{id}/rent/extend-stay', 'HotelRentController@extendStay');
            Route::post('/{id}/rent/save-payment', 'HotelRentController@savePayment');
            Route::post('/{id}/reverse-payment', 'HotelRentController@reversePayment');
            Route::post('/{id}/rent/extend-time', 'HotelRentController@extendTime');
            Route::get('/{id}/rent/get-item', 'HotelReceptionController@getItem');
            Route::put('/{id}/observations', 'HotelRentController@updateObservations');
            // Hilo de observaciones de la habitación (mensajes con autor y fecha).
            Route::get('/{id}/observations/notes', 'HotelRentController@observationNotes');
            Route::post('/{id}/observations/notes', 'HotelRentController@storeObservationNote');
            Route::put('/{id}/observations/notes/{noteId}', 'HotelRentController@updateObservationNote');
            Route::delete('/{id}/observations/notes/{noteId}', 'HotelRentController@destroyObservationNote');
            Route::get('checkout-tables', 'HotelRentController@checkoutTables');
            Route::get('rent-products-tables', 'HotelRentController@rentProductsTables');
            Route::get('report/{start}/{end}/{establishment_id}', 'HotelRentController@report');
            Route::get('cleaning-report/{start}/{end}/{establishment_id}', 'HotelCleaningController@report');
            Route::post('change-user-establishment', 'HotelReceptionController@changeUserEstablishment');
            Route::get('cleaners', 'HotelCleaningController@getCleaners');
            Route::post('start-cleaning', 'HotelCleaningController@startQuickCleaning');
            Route::post('assign-cleaner-start', 'HotelCleaningController@assignCleanerAndStart');
            Route::post('reassign-cleaner', 'HotelCleaningController@reassignCleaner');
            Route::post('complete-cleaning/{id}', 'HotelCleaningController@completeCleaning');
            // Checklist de la limpieza (qué se puso y qué se cambió, con su hora).
            Route::get('cleaning/{id}/checklist', 'HotelCleaningController@cleaningChecklist');
            Route::put('cleaning/{id}/checklist/{itemId}', 'HotelCleaningController@toggleChecklistItem');
            Route::get('active-cleanings', 'HotelCleaningController@getActiveCleanings');
            Route::get('room-cleaning-history/{roomId}', 'HotelCleaningController@getRoomCleaningHistory');
            Route::get('cleaner-assignments/{cleanerId}', 'HotelCleaningController@getCleanerAssignments');
            Route::get('available-rooms', 'HotelReceptionController@getAvailableRooms');
            Route::post('{id}/change-room', 'HotelRentController@changeRoom');
            Route::post('{id}/edit-dates', 'HotelReceptionController@editDates');
            Route::get('{id}/room-history', 'HotelReceptionController@getRoomHistory');
            Route::get('rooms/{id}', 'HotelReceptionController@getRoom');
            Route::post('{id}/record-change', 'HotelReceptionController@recordChangePublic');
            Route::post('{id}/history/{changeId}/revert', 'HotelReceptionController@revertChange');
            Route::delete('{id}/history/{changeId}', 'HotelReceptionController@deleteChange');

        });

        // Ingresos diarios por turno de caja y método de pago (sólo administradores)
        // Cochera (estacionamientos asignados a una estadía)
        Route::get('cash-status', 'HotelSettingsController@cashStatus');
        // Bandeja de mensajes de WhatsApp de los clientes (Junior 31/12)
        Route::get('whatsapp-inbox', 'HotelWhatsappInboxController@index')->name('tenant.hotels.whatsapp-inbox');
        Route::get('whatsapp-inbox/settings', 'HotelWhatsappInboxController@settings');
        Route::post('whatsapp-inbox/settings', 'HotelWhatsappInboxController@saveSettings');
        Route::get('whatsapp-inbox/chats', 'HotelWhatsappInboxController@chats');
        Route::get('whatsapp-inbox/unread', 'HotelWhatsappInboxController@unread');
        Route::get('whatsapp-inbox/{id}/messages', 'HotelWhatsappInboxController@messages')->where('id', '[0-9]+');
        Route::post('whatsapp-inbox/{id}/send', 'HotelWhatsappInboxController@send')->where('id', '[0-9]+');
        Route::delete('whatsapp-inbox/{id}', 'HotelWhatsappInboxController@destroy')->where('id', '[0-9]+');
        // Asistencia del personal (Junior 01/01/2027)
        Route::get('attendance', 'HotelAttendanceController@index')->name('tenant.hotels.attendance');
        Route::get('attendance/kiosk', 'HotelAttendanceController@kiosk')->name('tenant.hotels.attendance.kiosk');
        Route::get('attendance/device-status', 'HotelAttendanceController@deviceStatus');
        Route::post('attendance/mark', 'HotelAttendanceController@mark')->middleware('throttle:30,1');
        Route::get('attendance/staff', 'HotelAttendanceController@staff');
        Route::post('attendance/staff', 'HotelAttendanceController@saveStaff');
        Route::delete('attendance/staff/{id}', 'HotelAttendanceController@deleteStaff')->where('id', '[0-9]+');
        Route::get('attendance/devices', 'HotelAttendanceController@devices');
        Route::post('attendance/devices', 'HotelAttendanceController@authorizeDevice');
        Route::delete('attendance/devices/{id}', 'HotelAttendanceController@revokeDevice')->where('id', '[0-9]+');
        Route::get('attendance/report', 'HotelAttendanceController@report');
        Route::get('attendance/export', 'HotelAttendanceController@export');
        Route::post('attendance/marks', 'HotelAttendanceController@addMark');
        Route::delete('attendance/marks/{id}', 'HotelAttendanceController@deleteMark')->where('id', '[0-9]+');
        Route::get('yape', 'HotelYapeController@index')->name('tenant.hotels.yape');
        Route::get('yape/data', 'HotelYapeController@data');
        Route::get('yape/latest', 'HotelYapeController@latest');
        Route::get('yape/reconcile', 'HotelYapeController@reconcile');
        Route::post('yape/{id}/check', 'HotelYapeController@check');
        Route::post('yape/regenerate', 'HotelYapeController@regenerate');
        Route::post('yape/test', 'HotelYapeController@test');
        Route::get('parking', 'HotelParkingController@index')->name('tenant.hotels.parking');
        Route::get('parking/data', 'HotelParkingController@data');
        Route::post('parking/configure', 'HotelParkingController@configure');
        Route::post('parking/{id}/assign', 'HotelParkingController@assign');
        Route::post('parking/{id}/release', 'HotelParkingController@release');
        Route::post('parking/{id}/rename', 'HotelParkingController@rename');

        Route::get('income-report', 'HotelIncomeReportController@index')->name('tenant.hotels.income_report');
        Route::get('income-report/data', 'HotelIncomeReportController@data');
        Route::get('income-report/export', 'HotelIncomeReportController@export');
        Route::post('income-report/payments/{globalId}/remove', 'HotelIncomeReportController@removePayment');

        // Reporte de ocupación por mes (estadías: % ocupación, ADR, RevPAR, ranking)
        Route::get('occupancy-report', 'HotelOccupancyController@index')->name('tenant.hotels.occupancy_report');
        Route::get('occupancy-report/data', 'HotelOccupancyController@data');
        Route::get('occupancy-report/export', 'HotelOccupancyController@export');
        // Facturas a empresas (Junior 29/12)
        Route::get('company-invoices', 'HotelCompanyInvoiceController@index')->name('tenant.hotels.company_invoices');
        Route::get('company-invoices/data', 'HotelCompanyInvoiceController@data');
        Route::get('company-invoices/export', 'HotelCompanyInvoiceController@export');

        // Calendario de Reservas
        Route::prefix('reservations')->group(function () {
            Route::get('calendar', 'HotelReservationCalendarController@index')->name('tenant.hotels.calendar');
            Route::get('calendar/events', 'HotelReservationCalendarController@getCalendarEvents');
            Route::get('calendar/rooms', 'HotelReservationCalendarController@getRooms');
            Route::get('calendar/categories', 'HotelReservationCalendarController@getCategories');
            Route::get('calendar/{id}/details', 'HotelReservationCalendarController@getReservationDetails');
            Route::get('calendar/{id}/voucher', 'HotelReservationCalendarController@reservationVoucher');
            Route::post('calendar/{id}/voucher/whatsapp', 'HotelReservationCalendarController@sendVoucherWhatsapp');
            Route::put('calendar/{id}/status', 'HotelReservationCalendarController@updateReservationStatus');
            Route::get('calendar/range', 'HotelReservationCalendarController@getReservationsByDateRange');
            // Página del reporte de reservas (filtros + tabla en pantalla) y sus
            // datos. Las descargas usan la misma consulta.
            Route::get('report', 'HotelReservationCalendarController@report')->name('tenant.hotels.report');
            Route::get('report/data', 'HotelReservationCalendarController@reportData');
            // Relación de reservas: varias reservas marcadas en una sola lista (PDF/Excel)
            Route::get('relation', 'HotelReservationRelationController@index')->name('tenant.hotels.relation');
            Route::get('relation/records', 'HotelReservationRelationController@records');
            Route::get('relation/download', 'HotelReservationRelationController@download');
            // Exportación del reporte de reservas (por día o por rango, con filtros)
            Route::get('calendar/export', 'HotelReservationCalendarController@exportReservations');
            // CRUD de reservas desde el calendario
            Route::get('calendar/form-tables', 'HotelReservationCalendarController@getFormTables');
            Route::get('calendar/search-customers', 'HotelReservationCalendarController@searchCustomers');
            Route::get('calendar/room/{roomId}', 'HotelReservationCalendarController@getRoomForForm');
            Route::post('calendar/store', 'HotelReservationCalendarController@storeReservation');
            Route::put('calendar/{id}/update', 'HotelReservationCalendarController@updateReservation');
            Route::delete('calendar/{id}/delete', 'HotelReservationCalendarController@deleteReservation');
            Route::get('calendar/daily-sales-total', 'HotelReservationCalendarController@getDailySalesTotal');
            Route::get('calendar/category-daily-sales-total', 'HotelReservationCalendarController@getCategoryDailySalesTotal');
            // Totales de ventas de todo el rango en una sola petición (reemplaza el fan-out anterior)
            Route::get('calendar/sales-totals', 'HotelReservationCalendarController@getSalesTotals');
            // Mantenimiento de habitaciones desde el calendario
            Route::get('calendar/maintenance', 'HotelReservationCalendarController@getMaintenances');
            Route::post('calendar/maintenance/store', 'HotelReservationCalendarController@storeMaintenance');
            Route::delete('calendar/maintenance/{id}/delete', 'HotelReservationCalendarController@deleteMaintenance');
        });
    });
  });
