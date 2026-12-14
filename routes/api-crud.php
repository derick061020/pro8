<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API CRUD (/api/{recurso})
|--------------------------------------------------------------------------
|
| CRUD que la API no tenía respecto del panel web, con formato estándar
| (Tenant\Api\Crud\CrudController): {success, data, pagination} y códigos HTTP
| reales (404, 403, 409, 422).
|
| Se carga desde RouteServiceProvider::mapApiRoutes() después de
| routes/api.php y ANTES de las rutas de los módulos. Por eso:
|  - ninguna URI+método de aquí puede repetir una existente (pisaría a la de
|    api.php o la de un módulo la pisaría a ella);
|  - todo {id} es numérico: así /api/purchases/{id} no captura
|    /api/purchases/records ni /api/order-notes/{id} captura lists o tables,
|    que registran los módulos más tarde.
|
| Rutas que ya existían y por eso no se registran aquí: POST /api/categories
| (MobileApp), POST /api/purchases, POST /api/quotations, POST /api/order-notes,
| y crear/anular gastos e ingresos (/api/finances/*).
*/

Route::middleware('tenant.required')->group(function () {
    Route::middleware(['auth:api', 'locked.tenant'])
        ->namespace('Tenant\Api\Crud')
        ->name('api.crud.')
        ->where(['id' => '[0-9]+'])
        ->group(function () {

            /**
             * Registra listar/ver/crear/editar/eliminar con {id} numérico.
             * $only limita los verbos (index, show, store, update, destroy).
             */
            $crud = function (string $uri, string $controller, array $only = ['index', 'show', 'store', 'update', 'destroy']) {
                $name = str_replace('/', '.', $uri);

                if (in_array('index', $only, true)) {
                    Route::get($uri, "{$controller}@index")->name("{$name}.index");
                }
                if (in_array('store', $only, true)) {
                    Route::post($uri, "{$controller}@store")->name("{$name}.store");
                }
                if (in_array('show', $only, true)) {
                    Route::get("{$uri}/{id}", "{$controller}@show")->name("{$name}.show");
                }
                if (in_array('update', $only, true)) {
                    Route::match(['put', 'patch'], "{$uri}/{id}", "{$controller}@update")->name("{$name}.update");
                }
                if (in_array('destroy', $only, true)) {
                    Route::delete("{$uri}/{id}", "{$controller}@destroy")->name("{$name}.destroy");
                }
            };

            // ── Configuración (solo administradores) ─────────────────────
            $crud('establishments', 'EstablishmentController');
            Route::post('establishments/{id}/logo', 'EstablishmentController@uploadLogo')->name('establishments.logo.store');
            Route::delete('establishments/{id}/logo', 'EstablishmentController@deleteLogo')->name('establishments.logo.destroy');

            $crud('series', 'SeriesController');

            $crud('users', 'UserController', ['index', 'show', 'store', 'update']);
            Route::post('users/{id}/toggle', 'UserController@toggle')->name('users.toggle');

            $crud('warehouses', 'WarehouseController', ['index', 'show', 'store', 'update']);

            $crud('bank-accounts', 'BankAccountController');

            // ── Gastos e ingresos ────────────────────────────────────────
            $crud('expenses', 'ExpenseController', ['index', 'show', 'update']);
            Route::get('expenses/{id}/payments', 'ExpensePaymentController@index')->name('expenses.payments.index');
            Route::post('expenses/{id}/payments', 'ExpensePaymentController@store')->name('expenses.payments.store');
            Route::delete('expense-payments/{id}', 'ExpensePaymentController@destroy')->name('expense-payments.destroy');

            $crud('incomes', 'IncomeController', ['index', 'show', 'update']);

            $crud('expense-reasons', 'ExpenseReasonController');
            $crud('expense-types', 'ExpenseTypeController');
            $crud('expense-method-types', 'ExpenseMethodTypeController');
            $crud('income-reasons', 'IncomeReasonController');
            $crud('income-types', 'IncomeTypeController');

            // ── Compras ──────────────────────────────────────────────────
            $crud('purchases', 'PurchaseController', ['show', 'update', 'destroy']);
            Route::post('purchases/{id}/void', 'PurchaseController@void')->name('purchases.void');
            Route::get('purchases/{id}/payments', 'PurchasePaymentController@index')->name('purchases.payments.index');
            Route::post('purchases/{id}/payments', 'PurchasePaymentController@store')->name('purchases.payments.store');
            Route::delete('purchase-payments/{id}', 'PurchasePaymentController@destroy')->name('purchase-payments.destroy');

            // ── Ventas: notas de venta, cotizaciones y pedidos ───────────
            Route::post('sale-notes/{id}/void', 'SaleNoteController@void')->name('sale-notes.void');
            Route::get('sale-notes/{id}/payments', 'SaleNotePaymentController@index')->name('sale-notes.payments.index');
            Route::post('sale-notes/{id}/payments', 'SaleNotePaymentController@store')->name('sale-notes.payments.store');
            Route::delete('sale-note-payments/{id}', 'SaleNotePaymentController@destroy')->name('sale-note-payments.destroy');

            $crud('quotations', 'QuotationController', ['update']);
            Route::post('quotations/{id}/void', 'QuotationController@void')->name('quotations.void');
            Route::post('quotations/{id}/state', 'QuotationController@state')->name('quotations.state');

            $crud('order-notes', 'OrderNoteController', ['show', 'update']);
            Route::post('order-notes/{id}/void', 'OrderNoteController@void')->name('order-notes.void');

            // ── Catálogos de productos ───────────────────────────────────
            $crud('categories', 'CategoryController', ['index', 'show', 'update', 'destroy']);
            $crud('brands', 'BrandController');

            // ── Guías de remisión ────────────────────────────────────────
            $crud('drivers', 'DriverController');
            $crud('transports', 'TransportController');
            $crud('dispatchers', 'DispatcherController');

            // ── Configuración del flujo de caja ──────────────────────────
            // Métodos de pago (solo admin). Su id es el código interno de 2
            // caracteres ('01', '13'...), no numérico: {id} lleva su propio
            // patrón. Sin guiones, así no captura payment-method-types/sort-order.
            Route::get('payment-method-types', 'PaymentMethodTypeController@index')->name('payment-method-types.index');
            Route::post('payment-method-types', 'PaymentMethodTypeController@store')->name('payment-method-types.store');
            Route::post('payment-method-types/sort-order', 'PaymentMethodTypeController@sortOrder')->name('payment-method-types.sort-order');
            Route::get('payment-method-types/{id}', 'PaymentMethodTypeController@show')->name('payment-method-types.show')
                ->where('id', '[0-9A-Za-z]{1,10}');
            Route::match(['put', 'patch'], 'payment-method-types/{id}', 'PaymentMethodTypeController@update')->name('payment-method-types.update')
                ->where('id', '[0-9A-Za-z]{1,10}');
            Route::delete('payment-method-types/{id}', 'PaymentMethodTypeController@destroy')->name('payment-method-types.destroy')
                ->where('id', '[0-9A-Za-z]{1,10}');
            Route::post('payment-method-types/{id}/logo', 'PaymentMethodTypeController@uploadLogo')->name('payment-method-types.logo.store')
                ->where('id', '[0-9A-Za-z]{1,10}');

            // Opciones de caja de la configuración (solo admin)
            Route::get('cash-settings', 'CashSettingsController@show')->name('cash-settings.show');
            Route::match(['put', 'patch'], 'cash-settings', 'CashSettingsController@update')->name('cash-settings.update');

            // Reportes de caja (admin; vendedor si available_cash_report_seller, solo sus cajas)
            Route::get('cash-reports/catalog', 'CashReportController@catalog')->name('cash-reports.catalog');
            Route::get('cash-reports/daily', 'CashReportController@daily')->name('cash-reports.daily');
            Route::get('cash-reports/{type}/{cash}', 'CashReportController@generate')->name('cash-reports.generate')
                ->where(['type' => '[a-z_]+', 'cash' => '[0-9]+']);

            // ── Catálogos (solo lectura) ─────────────────────────────────
            // Listas sin paginación {success, data[]} con los valores que
            // aceptan los *_id de comprobantes, pagos, guías y productos.
            // Por defecto solo los activos de la empresa; ?all=1 trae todos.
            Route::prefix('catalogs')->name('catalogs.')->group(function () {
                $catalogs = [
                    // Comprobantes
                    'document-types' => 'documentTypes',
                    'identity-document-types' => 'identityDocumentTypes',
                    'affectation-igv-types' => 'affectationIgvTypes',
                    'operation-types' => 'operationTypes',
                    'credit-note-types' => 'creditNoteTypes',
                    'debit-note-types' => 'debitNoteTypes',
                    'price-types' => 'priceTypes',
                    'system-isc-types' => 'systemIscTypes',
                    'charge-discount-types' => 'chargeDiscountTypes',
                    'currency-types' => 'currencyTypes',
                    'unit-types' => 'unitTypes',
                    'attribute-types' => 'attributeTypes',
                    'state-types' => 'stateTypes',
                    // Detracciones, retenciones y percepciones
                    'detraction-types' => 'detractionTypes',
                    'detraction-payment-methods' => 'detractionPaymentMethods',
                    'retention-types' => 'retentionTypes',
                    'perception-types' => 'perceptionTypes',
                    // Pagos
                    'payment-method-types' => 'paymentMethodTypes',
                    'payment-destinations' => 'paymentDestinations',
                    'payment-conditions' => 'paymentConditions',
                    'banks' => 'banks',
                    'card-brands' => 'cardBrands',
                    // Guías de remisión
                    'transfer-reason-types' => 'transferReasonTypes',
                    'transport-mode-types' => 'transportModeTypes',
                    'related-document-types' => 'relatedDocumentTypes',
                    // Ubigeo
                    'countries' => 'countries',
                    'departments' => 'departments',
                    'provinces' => 'provinces',
                    'districts' => 'districts',
                    // Clientes, productos e inventario
                    'person-types' => 'personTypes',
                    'price-labels' => 'priceLabels',
                    'inventory-transactions' => 'inventoryTransactions',
                ];

                foreach ($catalogs as $uri => $method) {
                    Route::get($uri, "CatalogLookupController@{$method}")->name($uri);
                }
            });

            // ── Inventario (consultas) ───────────────────────────────────
            // Kardex con saldo acumulado, stock por almacén, traslados
            // (ver / revertir; el alta es POST /api/inventory/transfer),
            // devoluciones, series (item-lots) y lotes con vencimiento
            // (item-lots-groups). Un usuario que no es admin solo ve el
            // almacén de su establecimiento (Warehouse::forEstablishment).
            Route::get('inventory/kardex', 'InventoryKardexController@index')->name('inventory.kardex.index');
            Route::get('inventory/stock', 'InventoryStockController@index')->name('inventory.stock.index');
            Route::get('items/{id}/stock', 'InventoryStockController@item')->name('items.stock.show');
            $crud('inventory/transfers', 'InventoryTransferController', ['index', 'show', 'destroy']);
            Route::get('inventory/devolution-reasons', 'InventoryDevolutionController@reasons')->name('inventory.devolution-reasons.index');
            $crud('inventory/devolutions', 'InventoryDevolutionController', ['index', 'show', 'store']);
            $crud('item-lots', 'ItemLotController', ['index', 'show']);
            $crud('item-lots-groups', 'ItemLotsGroupController', ['index', 'show']);

            // ── Reportes y bandeja de descargas ──────────────────────────
            // Reportes en cola: POST responde 202 con la fila de la bandeja; el
            // worker genera el archivo y se descarga por download-tray/{id}/download.
            // URIs .../export: no chocan con GET /api/reports/* de Report y MobileApp.
            $reports = [
                'documents' => 'documents',
                'sale-notes' => 'saleNotes',
                'purchases' => 'purchases',
                'general-items' => 'generalItems',
                'sales-consolidated' => 'salesConsolidated',
                'massive-documents' => 'massiveDocuments',
                'kardex' => 'kardex',
                'inventory' => 'inventory',
                'finance-movements' => 'financeMovements',
                'global-payments' => 'globalPayments',
            ];
            foreach ($reports as $uri => $method) {
                Route::post("reports/{$uri}/export", "ReportExportController@{$method}")->name("reports.{$uri}.export");
            }

            // Solo las filas propias (el admin ve todas o las de ?user_id)
            Route::get('download-tray', 'DownloadTrayController@index')->name('download-tray.index');
            Route::get('download-tray/{id}', 'DownloadTrayController@show')->name('download-tray.show');
            Route::get('download-tray/{id}/download', 'DownloadTrayController@download')->name('download-tray.download');

            // ── Suscripciones (módulo FullSuscription) ───────────────────
            // Planes: listar/ver cualquier usuario; crear, editar, eliminar,
            // activar y desactivar solo admin (409 si el plan tiene
            // suscripciones). Suscriptores, suscripciones, órdenes y recibos:
            // cualquier usuario, como el web; eliminar una suscripción solo admin.
            // Pagar una orden emite su comprobante con el cobro en efectivo a la
            // caja abierta del usuario (SubscriptionCrudService).
            Route::get('subscriptions/periods', 'SubscriptionPlanController@periods')->name('subscriptions.periods');
            $crud('subscriptions/plans', 'SubscriptionPlanController');
            Route::post('subscriptions/plans/{id}/activate', 'SubscriptionPlanController@activate')->name('subscriptions.plans.activate');
            Route::post('subscriptions/plans/{id}/deactivate', 'SubscriptionPlanController@deactivate')->name('subscriptions.plans.deactivate');

            $crud('subscriptions/subscribers', 'SubscriberController', ['index', 'show', 'store', 'update']);

            Route::get('subscriptions/orders', 'SubscriptionOrderController@index')->name('subscriptions.orders.index');
            Route::post('subscriptions/orders/notify', 'SubscriptionOrderController@notifyMany')->name('subscriptions.orders.notify-many');
            Route::get('subscriptions/orders/{id}', 'SubscriptionOrderController@show')->name('subscriptions.orders.show');
            Route::post('subscriptions/orders/{id}/pay', 'SubscriptionOrderController@pay')->name('subscriptions.orders.pay');
            Route::post('subscriptions/orders/{id}/reject', 'SubscriptionOrderController@reject')->name('subscriptions.orders.reject');
            Route::post('subscriptions/orders/{id}/notify', 'SubscriptionOrderController@notify')->name('subscriptions.orders.notify');

            Route::get('subscriptions/receipts', 'SubscriptionOrderController@receipts')->name('subscriptions.receipts.index');
            Route::get('subscriptions/receipts/statistics', 'SubscriptionOrderController@statistics')->name('subscriptions.receipts.statistics');
            Route::post('subscriptions/receipts/{id}/generate-document', 'SubscriptionOrderController@generateDocument')->name('subscriptions.receipts.generate-document');

            $crud('subscriptions', 'SubscriptionController', ['index', 'show', 'store', 'destroy']);
            Route::post('subscriptions/{id}/status', 'SubscriptionController@status')->name('subscriptions.status');

            // ── Configuración SUNAT de la empresa ────────────────────────
            // Solo admin. Dejar la empresa lista para producción: certificado
            // .pfx, modo de envío (SUNAT/OSE/PSE), credenciales (de solo
            // escritura) y cambio de entorno con confirmación explícita
            // (409 con los faltantes si no está lista). Misma lógica que el web
            // (CompanySunatConfigService). Sin choques: api.php solo tiene
            // GET company y GET company/customers. La prueba de conexión solo
            // pide tokens y se limita a 5 por minuto.
            Route::get('company/sunat-config', 'CompanySunatConfigController@show')->name('company.sunat-config.show');
            Route::match(['put', 'patch'], 'company/sunat-config', 'CompanySunatConfigController@update')->name('company.sunat-config.update');
            Route::post('company/sunat-config/test', 'CompanySunatConfigController@test')->middleware('throttle:5,1')->name('company.sunat-config.test');
            Route::post('company/certificate', 'CompanySunatConfigController@uploadCertificate')->name('company.certificate.store');
            Route::delete('company/certificate', 'CompanySunatConfigController@destroyCertificate')->name('company.certificate.destroy');
            Route::get('company/pse-providers', 'CompanySunatConfigController@pseProviders')->name('company.pse-providers.index');
            Route::match(['put', 'patch'], 'company/pse-config', 'CompanySunatConfigController@updatePse')->name('company.pse-config.update');

            // ── Comprobantes: edición y notas ────────────────────────────
            // Editar factura/boleta solo en Registrado (01), con el mismo
            // cuerpo que POST /api/documents (reemplazo completo; serie y
            // número no cambian) y las reglas del botón "Editar" del web
            // (DocumentUpdateService, que también usa el web). Notas de
            // crédito/débito solo sobre aceptados (05), con saldo
            // (DocumentNoteService). Sin choques: api.php tiene POST documents,
            // documents/send, documents/find/{id}, documents/lists...; el
            // módulo MobileApp documents/records, record/{id}, tables...
            Route::match(['put', 'patch'], 'documents/{id}', 'DocumentEditController@update')->name('documents.update');
            Route::post('documents/{id}/credit-note', 'DocumentEditController@creditNote')->name('documents.credit-note.store');
            Route::post('documents/{id}/debit-note', 'DocumentEditController@debitNote')->name('documents.debit-note.store');
            Route::get('documents/{id}/notes', 'DocumentEditController@notes')->name('documents.notes.index');

            // ── Gastos e ingresos: alta y anulación ──────────────────────
            // Misma lógica y validación que /api/finances/{expense|income} de
            // la app (FinanceRecordCrudService, FinanceExpenseRequest e
            // FinanceIncomeRequest) con respuestas CRUD: 201 con el detalle,
            // 409 por regla de caja (efectivo sin caja abierta, cuenta de otra
            // moneda...) o registro ya anulado, 422 validación. Anular un gasto
            // de una caja cerrada → 409. Sin exchange_rate_sale (o con 0) se usa
            // el tipo de cambio del día. Vendedor: solo anula los suyos (403).
            Route::post('expenses', 'ExpenseController@store')->name('expenses.store');
            Route::post('expenses/{id}/void', 'ExpenseController@void')->name('expenses.void');
            Route::post('incomes', 'IncomeController@store')->name('incomes.store');
            Route::post('incomes/{id}/void', 'IncomeController@void')->name('incomes.void');

            // ── Resúmenes diarios y comunicaciones de baja: solo lectura ─
            // Son envíos a SUNAT: por la API no se editan ni se eliminan
            // (SunatBatchController). Crear y consultar el ticket siguen en
            // POST summaries|voided y POST summaries|voided/status (api.php):
            // otro verbo, sin choque.
            Route::get('summaries', 'SummaryController@index')->name('summaries.index');
            Route::get('summaries/{id}', 'SummaryController@show')->name('summaries.show');
            Route::get('voided', 'VoidedController@index')->name('voided.index');
            Route::get('voided/{id}', 'VoidedController@show')->name('voided.show');

            // ── SIRE (propuesta RVIE de ventas y RCE de compras) ─────────
            // Mismo servicio que el web sire/{type}/... (SireService) con las
            // credenciales SUNAT de la empresa. Admin o nivel account_summary.
            // Pedir el ticket es POST (en SUNAT genera un proceso); aceptar la
            // propuesta solo existe para ventas. Sin choques: el módulo Sire
            // solo registra GET /api/sire (plantilla vacía).
            Route::prefix('sire')->name('sire.')->where(['type' => 'sale|purchase', 'ticket' => '[0-9A-Za-z_-]+'])->group(function () {
                Route::get('{type}/periods', 'SireController@periods')->name('periods.index');
                Route::post('{type}/periods/{period}/ticket', 'SireController@requestTicket')->middleware('throttle:10,1')->name('ticket.store');
                Route::get('{type}/tickets/{ticket}', 'SireController@ticket')->name('tickets.show');
                Route::get('{type}/tickets/{ticket}/comparison', 'SireController@comparison')->middleware('throttle:10,1')->name('tickets.comparison');
                Route::post('sale/periods/{period}/accept', 'SireController@accept')->middleware('throttle:5,1')->name('accept.store');
            });
        });
});
