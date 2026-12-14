<?php

namespace App\Services\Crud;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Cash;
use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentPayment;
use App\Models\Tenant\DownloadTray;
use App\Models\Tenant\PurchasePayment;
use App\Models\Tenant\PurchaseSettlementPayment;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNotePayment;
use App\Models\Tenant\User;
use App\Traits\JobReportTrait;
use Carbon\Carbon;
use Illuminate\Bus\Batch;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Log;
use Modules\Expense\Models\ExpensePayment;
use Modules\Finance\Models\IncomePayment;
use Modules\Sale\Models\ContractPayment;
use Modules\Sale\Models\QuotationPayment;
use Modules\Sale\Models\TechnicalServicePayment;
use Modules\Finance\Jobs\ProcessGlobalPaymentReport;
use Modules\Finance\Jobs\ProcessMovementsReport;
use Modules\Inventory\Http\Controllers\ReportKardexController;
use Modules\Inventory\Jobs\ProcessInventoryReport;
use Modules\Inventory\Jobs\ProcessReportKardex;
use Modules\Inventory\Models\Warehouse;
use Modules\Report\Http\Controllers\ReportGeneralItemController;
use Modules\Report\Http\Controllers\ReportMassiveDownloadController;
use Modules\Report\Jobs\ProcessDocumentReport;
use Modules\Report\Jobs\ProcessPurchaseReport;
use Modules\Report\Services\GeneralItemsReportDispatcher;
use Modules\Report\Jobs\ProcessReportMassiveDocuments;
use Modules\Report\Jobs\ProcessReportSalesConsolidated;

/**
 * Reportes en cola (bandeja de descargas) para la API: valida los filtros,
 * los arma en el formato que espera cada job existente (el mismo que arma
 * el controlador web), crea la fila de download_tray a nombre de quien pide
 * y despacha el job con website_id y el usuario de sesión (alcance del
 * vendedor: whereTypeUser).
 *
 * Fechas: la API recibe siempre date_start / date_end (Y-m-d) y aquí se
 * traducen al period = between_dates de los reportes web.
 */
class ReportExportService
{
    use JobReportTrait;

    /** Por encima de esto el kardex se parte en lotes (mismo umbral que el web) */
    public const KARDEX_CHUNK = 500;

    /** Tope por lote de la descarga masiva (ReportMassiveDownloadController::MAX_RECORD_CHUNK) */
    public const MASSIVE_CHUNK = ReportMassiveDownloadController::MAX_RECORD_CHUNK;

    /**
     * type => module de la bandeja, etiqueta (columna type), grupo de módulo
     * que exige RedirectModule en el web (null: sin restricción) y formatos.
     */
    public const TYPES = [
        'documents' => ['module' => 'REPORT', 'label' => 'Reporte Documentos - Ventas', 'group' => 'reports', 'formats' => ['pdf', 'xlsx']],
        'sale-notes' => ['module' => 'REPORT', 'label' => 'Reporte Notas de Venta', 'group' => 'reports', 'formats' => ['pdf', 'xlsx']],
        'purchases' => ['module' => 'REPORT', 'label' => 'Reporte Compras', 'group' => 'reports', 'formats' => ['pdf', 'xlsx']],
        'general-items' => ['module' => 'REPORT', 'label' => 'Reporte general de venta/productos', 'group' => 'reports', 'formats' => ['pdf', 'xlsx']],
        'sales-consolidated' => ['module' => 'REPORT', 'label' => 'Consolidado de items de ventas', 'group' => 'reports', 'formats' => ['pdf', 'xlsx']],
        'massive-documents' => ['module' => 'REPORT', 'label' => 'Descarga masiva de documentos', 'group' => null, 'formats' => ['pdf']],
        'kardex' => ['module' => 'INVENTORY', 'label' => 'Reporte Kardex', 'group' => 'inventory', 'formats' => ['pdf']],
        'inventory' => ['module' => 'INVENTORY', 'label' => 'Reporte Inventario', 'group' => 'inventory', 'formats' => ['pdf', 'xlsx']],
        'finance-movements' => ['module' => 'FINANCE', 'label' => 'Reporte Movimientos ingresos-egresos', 'group' => 'finance', 'formats' => ['xlsx']],
        // El job deja el PDF sin implementar (marca FINISHED sin archivo): solo Excel
        'global-payments' => ['module' => 'FINANCE', 'label' => 'Reporte Pagos', 'group' => 'finance', 'formats' => ['xlsx']],
    ];

    /** Columnas del reporte de ventas (views/documents/index.vue) y si salen por defecto */
    public const DOCUMENT_COLUMNS = [
        'guides' => ['Guias', false],
        'options' => ['Opciones', false],
        'web_platforms' => ['Plataformas web', false],
        'total_charge' => ['Total Cargos', false],
        'district' => ['Distrito', false],
        'department' => ['Departamento', false],
        'province' => ['Provincia', false],
        'client_direction' => ['Direccion del cliente', false],
        'ruc' => ['Ruc', false],
        'note_sale' => ['Nota de venta', false],
        'date_note' => ['Fecha de N.Venta', false],
        'payment_form' => ['Forma de pago', false],
        'payment_method' => ['Metodo de pago', false],
        'purchase_order' => ['Orden de compra', true],
        'total_exonerated' => ['Total Exonerado', true],
        'total_unaffected' => ['Total Inafecto', true],
        'total_free' => ['Total Gratuito', true],
        'total_taxed' => ['Total Gravado', true],
        'total_igv' => ['Total IGV', true],
        'total_isc' => ['Total ISC', true],
        'total' => ['Total', true],
        'user_seller' => ['Usuario/Vendedor', true],
        'establishment' => ['Sucursal', false],
        'doc_affect' => ['Doc. Afectado', true],
        'quote' => ['Cotizacion', true],
        'case' => ['Caso', true],
        'items' => ['Productos', true],
        'currency_type_id' => ['Moneda', true],
        'plate' => ['Placa', false],
        'agent' => ['Agente', false],
        'reference_data' => ['Datos de referencia', false],
    ];

    /** Alias de la API → clase de pago de FinanceTrait::getCollectionPaymentTypes() */
    public const PAYMENT_TYPES = [
        'document' => DocumentPayment::class,
        'sale_note' => SaleNotePayment::class,
        'purchase' => PurchasePayment::class,
        'expense' => ExpensePayment::class,
        'quotation' => QuotationPayment::class,
        'contract' => ContractPayment::class,
        'income' => IncomePayment::class,
        'technical_service' => TechnicalServicePayment::class,
        'purchase_settlement' => PurchaseSettlementPayment::class,
    ];

    // ------------------------------------------------------------------ permisos y reglas

    /**
     * Mensaje de error si el usuario no puede pedir el reporte; null si puede.
     * Mismo criterio que RedirectModule del web: si el usuario tiene módulos
     * asignados, debe tener el del grupo del reporte.
     */
    public function denyReason(string $type, User $user): ?string
    {
        $group = self::TYPES[$type]['group'];

        if ($group === null) {
            return null;
        }

        $modules = $user->modules()->pluck('value');

        if ($modules->isNotEmpty() && !$modules->contains($group)) {
            return 'No tienes acceso al módulo de este reporte.';
        }

        return null;
    }

    public function rules(string $type): array
    {
        $formats = self::TYPES[$type]['formats'];
        $rules = [
            'format' => [count($formats) > 1 ? 'required' : 'nullable', 'in:' . implode(',', $formats)],
            'date_start' => ['required', 'date_format:Y-m-d'],
            'date_end' => ['required', 'date_format:Y-m-d', 'after_or_equal:date_start'],
        ];

        $establishment = ['establishment_id' => ['nullable', 'integer', 'exists:tenant.establishments,id']];
        $person = ['person_id' => ['nullable', 'integer', 'exists:tenant.persons,id']];
        $seller = ['seller_id' => ['nullable', 'integer', 'exists:tenant.users,id']];
        $conversion = ['apply_conversion_to_pen' => ['nullable', 'boolean']];

        switch ($type) {
            case 'documents':
            case 'sale-notes':
                $rules += $establishment + $person + $seller + $conversion + [
                    'state_type_id' => ['nullable', 'string', 'exists:tenant.state_types,id'],
                    'purchase_order' => ['nullable', 'string', 'max:100'],
                    'web_platform_id' => ['nullable', 'integer'],
                    'include_categories' => ['nullable', 'boolean'],
                    'columns' => ['nullable', 'array'],
                    'columns.*' => ['string', 'in:' . implode(',', array_keys(self::DOCUMENT_COLUMNS))],
                ];
                if ($type === 'documents') {
                    $rules['document_type_id'] = ['nullable', 'in:01,03,07,08'];
                    $rules['guides'] = ['nullable', 'string', 'max:100'];
                }
                break;

            case 'purchases':
                $rules += $establishment + $person + $seller + $conversion + [
                    'document_type_id' => ['nullable', 'in:01,03,GU75,NE76'],
                    'state_type_id' => ['nullable', 'string', 'exists:tenant.state_types,id'],
                ];
                break;

            case 'general-items':
                $rules += $person + $conversion + [
                    'type' => ['required', 'in:sale,purchase'],
                    'document_type_id' => ['nullable', 'array'],
                    'document_type_id.*' => ['in:01,03,07,80,GU75,NE76'],
                    'item_id' => ['nullable', 'integer', 'exists:tenant.items,id'],
                    'brand_id' => ['nullable', 'integer'],
                    'category_id' => ['nullable', 'integer'],
                    'web_platform_id' => ['nullable', 'integer'],
                    'user_type' => ['nullable', 'in:CREADOR,VENDEDOR', 'required_with:user_id'],
                    'user_id' => ['nullable', 'integer', 'exists:tenant.users,id'],
                    'record_chunk' => ['nullable', 'integer', 'min:100', 'max:5000'],
                ];
                break;

            case 'sales-consolidated':
                $rules += $establishment + $person + [
                    'export_mode' => ['nullable', 'in:detail,totals,ticket,ticket80'],
                    'document_type_id' => ['nullable', 'array'],
                    'document_type_id.*' => ['in:01,03,80'],
                    'series' => ['nullable', 'string', 'max:10'],
                    // Sin user_type, user_id filtra por quien creó el comprobante
                    'user_type' => ['nullable', 'in:CREADOR,VENDEDOR'],
                    'user_id' => ['nullable', 'array'],
                    'user_id.*' => ['integer'],
                ];
                break;

            case 'massive-documents':
                $rules += $person + [
                    'document_types' => ['nullable', 'array'],
                    'document_types.*' => ['in:01,03,80,09'],
                    'series' => ['nullable', 'string', 'max:10'],
                    'sellers' => ['nullable', 'array'],
                    'sellers.*' => ['integer'],
                    'number_from' => ['nullable', 'integer', 'min:1'],
                    'number_to' => ['nullable', 'integer', 'min:1'],
                    'paper' => ['nullable', 'in:a4,a5,ticket,ticket_58'],
                    'record_chunk' => ['nullable', 'integer', 'min:1', 'max:' . self::MASSIVE_CHUNK],
                ];
                break;

            case 'kardex':
                // En el kardex las fechas son opcionales (sin ellas: todo el historial)
                $rules['date_start'] = ['nullable', 'date_format:Y-m-d'];
                $rules['date_end'] = ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_start'];
                $rules['item_id'] = ['required', 'integer', 'exists:tenant.items,id'];
                $rules['warehouse_id'] = ['nullable', 'integer', 'exists:tenant.warehouses,id'];
                break;

            case 'inventory':
                // Foto del stock actual: no lleva fechas
                unset($rules['date_start'], $rules['date_end']);
                $rules += [
                    'warehouse_id' => ['nullable', 'integer', 'exists:tenant.warehouses,id'],
                    'filter' => ['nullable', 'in:01,02,03,04,05,06'],
                    'category_id' => ['nullable', 'integer'],
                    'brand_id' => ['nullable', 'integer'],
                ];
                break;

            case 'finance-movements':
                $rules += [
                    'last_cash_opening' => ['nullable', 'boolean'],
                    'include_voided' => ['nullable', 'boolean'],
                ];
                break;

            case 'global-payments':
                $rules += [
                    'payment_type' => ['nullable', 'in:' . implode(',', array_keys(self::PAYMENT_TYPES))],
                    'destination_type' => ['nullable', 'in:cash,bank_account'],
                    'bank_account_id' => ['nullable', 'integer', 'exists:tenant.bank_accounts,id'],
                ];
                break;
        }

        return $rules;
    }

    /**
     * Reglas que dependen del usuario o de la combinación de filtros.
     * Devuelve [campo => mensaje] (422) o [] si todo está bien.
     */
    public function extraErrors(string $type, array $data, User $user): array
    {
        $errors = [];

        if ($type === 'sales-consolidated'
            && in_array($data['export_mode'] ?? null, ['ticket', 'ticket80'], true)
            && ($data['format'] ?? null) !== 'pdf') {
            $errors['export_mode'] = 'Los modos ticket y ticket80 solo existen en PDF.';
        }

        if ($type === 'massive-documents'
            && isset($data['number_from'], $data['number_to'])
            && (int) $data['number_to'] < (int) $data['number_from']) {
            $errors['number_to'] = 'El número final debe ser mayor o igual al inicial.';
        }

        return $errors;
    }

    /**
     * El kardex web solo ofrece al vendedor los almacenes de su establecimiento
     * (ReportKardexController@filter): aquí se exige (403).
     */
    public function forbiddenFilter(string $type, array $data, User $user): ?string
    {
        if ($type === 'kardex' && $user->type !== 'admin' && !empty($data['warehouse_id'])) {
            $warehouse = Warehouse::find($data['warehouse_id']);
            if ($warehouse && (int) $warehouse->establishment_id !== (int) $user->establishment_id) {
                return 'Solo puedes consultar el kardex de los almacenes de tu establecimiento.';
            }
        }

        return null;
    }

    // ------------------------------------------------------------------ exportar

    /**
     * Crea la fila de la bandeja y despacha el job. $data ya validado.
     */
    public function export(string $type, array $data, User $user): DownloadTray
    {
        $config = self::TYPES[$type];
        $format = $data['format'] ?? $config['formats'][0];
        $website_id = (int) $this->getTenantWebsite()->id;

        $tray = $this->createDownloadTray($user->id, $config['module'], $format, $config['label']);
        $tray->payload_request = json_encode(['report' => $type, 'filters' => $data], JSON_UNESCAPED_UNICODE);
        $tray->save();

        $method = 'dispatch' . str_replace(' ', '', ucwords(str_replace('-', ' ', $type)));
        $this->{$method}($tray, $data, $format, $user, $website_id);

        return $tray->fresh();
    }

    protected function dispatchDocuments(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $filters = $this->salesFilters($data, $user, $data['document_type_id'] ?? null, Document::class);

        ProcessDocumentReport::dispatch($tray->id, $website_id, $filters, $this->documentColumns($data['columns'] ?? null));
    }

    protected function dispatchSaleNotes(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $filters = $this->salesFilters($data, $user, '80', SaleNote::class);

        ProcessDocumentReport::dispatch($tray->id, $website_id, $filters, $this->documentColumns($data['columns'] ?? null));
    }

    protected function dispatchPurchases(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $filters = $this->periodFilters($data) + [
            'format' => $format,
            'establishment_id' => $data['establishment_id'] ?? null,
            'establishment_id_for_format' => $data['establishment_id'] ?? $user->establishment_id,
            'document_type_id' => $data['document_type_id'] ?? null,
            'person_id' => $data['person_id'] ?? null,
            'type_person' => 'suppliers',
            'seller_id' => $data['seller_id'] ?? null,
            'state_type_id' => $data['state_type_id'] ?? null,
            'user_type' => null,
            'user_id' => null,
            'apply_conversion_to_pen' => $this->boolText($data['apply_conversion_to_pen'] ?? false),
            'session_user_id' => $user->id,
        ];

        ProcessPurchaseReport::dispatch($tray->id, $website_id, $filters);
    }

    protected function dispatchGeneralItems(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $request = $this->periodFilters($data) + [
            'type' => $data['type'],
            'format' => $format,
            'document_type_id' => array_values($data['document_type_id'] ?? []),
            'person_id' => $data['person_id'] ?? null,
            'type_person' => $data['type'] === 'sale' ? 'customers' : 'suppliers',
            'item_id' => $data['item_id'] ?? null,
            'brand_id' => $data['brand_id'] ?? null,
            'category_id' => $data['category_id'] ?? null,
            'web_platform_id' => $data['web_platform_id'] ?? null,
            'user_type' => $data['user_type'] ?? null,
            'user_id' => $data['user_id'] ?? null,
            'apply_conversion_to_pen' => (bool) ($data['apply_conversion_to_pen'] ?? false),
        ];

        // Despacho comun con el panel web: el PDF se parte solo en lotes de
        // hasta 3000 lineas y el Excel en lotes solo si se pide record_chunk.
        // El conteo respeta el alcance del usuario de la petición (whereTypeUser).
        (new GeneralItemsReportDispatcher())->dispatch($tray, $request, $user->id, $website_id, $data['record_chunk'] ?? null);
    }

    protected function dispatchSalesConsolidated(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $user_ids = array_values(array_map('intval', $data['user_id'] ?? []));

        $params = [
            'date_range_type_id' => 'date_of_issue',
            'date_start' => $data['date_start'],
            'date_end' => $data['date_end'],
            'person_id' => $data['person_id'] ?? null,
            'type_person' => 'customers',
            'document_type_id' => array_values($data['document_type_id'] ?? []),
            'user_type' => $user_ids ? ($data['user_type'] ?? 'CREADOR') : null,
            // Los scopes esperan el arreglo serializado ("[1,2]"), como lo manda el web
            'user_id' => json_encode($user_ids),
        ];

        if (!empty($data['establishment_id'])) {
            $params['establishment_id'] = (int) $data['establishment_id'];
        }
        if (!empty($data['series'])) {
            $params['series'] = $data['series'];
        }

        ProcessReportSalesConsolidated::dispatch(
            $tray->id,
            $website_id,
            $params,
            $user->id,
            $data['export_mode'] ?? 'detail',
            $format,
            'sales'
        );
    }

    protected function dispatchMassiveDocuments(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $document_types = array_values($data['document_types'] ?? []) ?: ['all'];

        // Mismo objeto que arma el web con json_decode($request->form)
        $params = (object) [
            'date_start' => $data['date_start'],
            'date_end' => $data['date_end'],
            'document_types' => $document_types,
            'series' => $data['series'] ?? null,
            'sellers' => array_values(array_map('intval', $data['sellers'] ?? [])),
            'person_id' => $data['person_id'] ?? null,
            'type_person' => 'customers',
            'height' => $data['paper'] ?? 'a4',
            'user_id' => $user->id,
        ];
        if (isset($data['number_from'], $data['number_to'])) {
            $params->min = (int) $data['number_from'];
            $params->max = (int) $data['number_to'];
        }

        // Sin lotes explícitos, más de MASSIVE_CHUNK comprobantes se parten
        // igual: un único PDF grande satura la memoria del worker.
        $massive = app(ReportMassiveDownloadController::class);
        $record_chunk = (int) ($data['record_chunk'] ?? 0);
        if (!$record_chunk && $massive->getTotals($document_types, $params) > self::MASSIVE_CHUNK) {
            $record_chunk = self::MASSIVE_CHUNK;
        }
        $params->record_chunk = $record_chunk ?: null;

        $sections = $record_chunk ? $massive->getChunkSections($document_types, $params, $record_chunk, $params->height) : [];

        if (count($sections) === 0) {
            ProcessReportMassiveDocuments::dispatch($tray->id, $website_id, $document_types, $params);

            return;
        }

        $tray->format = 'zip';
        $tray->save();

        $jobs = [];
        foreach ($sections as $section) {
            $jobs[] = new ProcessReportMassiveDocuments($tray->id, $website_id, $document_types, $params, $section, true);
        }

        $this->dispatchBatch('Report Massive Documents', $jobs, $tray->id, $website_id, 'massive_documents_' . date('YmdHis') . '-' . $tray->id, 'pdf');
    }

    protected function dispatchKardex(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $params = [
            'item_id' => (int) $data['item_id'],
            'warehouse_id' => $data['warehouse_id'] ?? null,
            'date_start' => $data['date_start'] ?? null,
            'date_end' => $data['date_end'] ?? null,
        ];

        $controller = app(ReportKardexController::class);
        $kardex = $controller->getData(new Request($params));
        $total = (clone $kardex['records'])->count();

        // Saldo anterior a date_start: el PDF arranca de él (el web lo calcula igual)
        $initial_balance = 0;
        if ($params['date_start']) {
            $before = array_merge($params, [
                'date_start' => null,
                'date_end' => Carbon::parse($params['date_start'])->subDay()->format('Y-m-d'),
            ]);
            $initial_balance = $controller->getFirstBalanceKardex($controller->getData(new Request($before))['records']);
        }

        $params['initial_balance'] = $initial_balance;
        $warehouse_id = $kardex['warehouse']->id;

        if ($total <= self::KARDEX_CHUNK) {
            $params['format'] = 'pdf';
            ProcessReportKardex::dispatch($tray->id, $params, $website_id, $warehouse_id, $user->id, 0, max($total, 1), false);

            return;
        }

        $params['format'] = 'zip';
        $tray->format = 'zip';
        $tray->save();

        $jobs = [];
        for ($i = 0; $i < ceil($total / self::KARDEX_CHUNK); $i++) {
            $jobs[] = new ProcessReportKardex($tray->id, $params, $website_id, $warehouse_id, $user->id, $i * self::KARDEX_CHUNK, self::KARDEX_CHUNK, true);
        }

        // Una sola cadena: cada lote parte del saldo acumulado del anterior
        $this->dispatchBatch('Report Kardex', [$jobs], $tray->id, $website_id, 'Reporte_Kardex' . date('YmdHis') . '_lote', 'pdf');
    }

    protected function dispatchInventory(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $params = [
            'format' => $format,
            'warehouse_id' => $data['warehouse_id'] ?? 'all',
            'filter' => $data['filter'] ?? '01',
            'category_id' => $data['category_id'] ?? null,
            'brand_id' => $data['brand_id'] ?? null,
        ];

        ProcessInventoryReport::dispatch($website_id, $tray->id, (int) ($data['warehouse_id'] ?? 0), $params['filter'], $params);
    }

    protected function dispatchFinanceMovements(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $params = (object) ($this->periodFilters($data) + [
            'last_cash_opening' => $this->boolText($data['last_cash_opening'] ?? false),
            'include_voided' => !empty($data['include_voided']),
            'page' => 1,
            'user_id' => $user->id,
            'type' => $user->type,
            'establishment_id' => $user->establishment_id,
        ]);

        ProcessMovementsReport::dispatch($params, $tray->id, $website_id);
    }

    protected function dispatchGlobalPayments(DownloadTray $tray, array $data, string $format, User $user, int $website_id): void
    {
        $destination_type = null;
        if (!empty($data['bank_account_id'])) {
            $destination_type = BankAccount::class . '::' . (int) $data['bank_account_id'];
        } elseif (($data['destination_type'] ?? null) === 'cash') {
            $destination_type = Cash::class;
        } elseif (($data['destination_type'] ?? null) === 'bank_account') {
            $destination_type = BankAccount::class;
        }

        $params = $this->periodFilters($data) + [
            'payment_type' => isset($data['payment_type']) ? self::PAYMENT_TYPES[$data['payment_type']] : null,
            'destination_type' => $destination_type,
            'user_id' => $user->id,
            'type' => $user->type,
            'establishment_id' => $user->establishment_id,
        ];

        ProcessGlobalPaymentReport::dispatch($params, $tray->id, $website_id);
    }

    // ------------------------------------------------------------------ salida

    /**
     * Fila de la bandeja en el formato de la API.
     */
    public function present(DownloadTray $tray): array
    {
        $payload = json_decode((string) $tray->payload_request, true) ?: [];
        $finished = $tray->status === DownloadTray::STATUS_FINISHED;

        return [
            'id' => $tray->id,
            'status' => $tray->status,
            'ready' => $finished,
            'report' => $payload['report'] ?? null,
            'module' => $tray->module,
            'type' => $tray->type,
            'format' => $tray->format,
            'file_name' => $finished && $tray->file_name ? $tray->file_name . '.' . $tray->fileExtension() : null,
            'user_id' => $tray->user_id,
            'date_init' => optional($tray->date_init)->format('Y-m-d H:i:s') ?? $tray->date_init,
            'date_end' => optional($tray->date_end)->format('Y-m-d H:i:s') ?? $tray->date_end,
            'download_url' => $finished ? url('/api/download-tray/' . $tray->id . '/download') : null,
        ];
    }

    // ------------------------------------------------------------------ internos

    /**
     * Filtros comunes de ventas y notas de venta (ReportDocumentController@export
     * + setFiltersForJobReport).
     */
    protected function salesFilters(array $data, User $user, ?string $document_type_id, string $class): array
    {
        return $this->periodFilters($data) + [
            'format' => $data['format'],
            'establishment_id' => $data['establishment_id'] ?? null,
            'establishment_id_for_format' => $data['establishment_id'] ?? $user->establishment_id,
            'document_type_id' => $document_type_id,
            'person_id' => $data['person_id'] ?? null,
            'type_person' => 'customers',
            'seller_id' => $data['seller_id'] ?? null,
            'state_type_id' => $data['state_type_id'] ?? null,
            'purchase_order' => $data['purchase_order'] ?? null,
            'guides' => $data['guides'] ?? null,
            'web_platform_id' => $data['web_platform_id'] ?? 0,
            'include_categories' => !empty($data['include_categories']) ? '1' : '0',
            'user_type' => null,
            'user_id' => null,
            'item_id' => null,
            'apply_conversion_to_pen' => $this->boolText($data['apply_conversion_to_pen'] ?? false),
            'class_type_records' => $class,
            'session_user_id' => $user->id,
        ];
    }

    protected function periodFilters(array $data): array
    {
        return [
            'period' => 'between_dates',
            'date_start' => $data['date_start'],
            'date_end' => $data['date_end'],
            'month_start' => null,
            'month_end' => null,
        ];
    }

    /**
     * Columnas visibles en el formato que leen las vistas ($columns->x->visible).
     */
    public function documentColumns(?array $visible): object
    {
        $columns = [];
        foreach (self::DOCUMENT_COLUMNS as $key => [$title, $default]) {
            $columns[$key] = [
                'title' => $title,
                'visible' => $visible === null ? $default : in_array($key, $visible, true),
            ];
        }

        return json_decode(json_encode($columns));
    }

    /** Las vistas comparan con el texto 'true' (como llega del query string web) */
    protected function boolText($value): string
    {
        return filter_var($value, FILTER_VALIDATE_BOOLEAN) ? 'true' : 'false';
    }

    /**
     * Batch con los mismos callbacks que el web: al terminar junta los
     * archivos en un zip (jobBatchFinished); si un lote falla, FAILED.
     * Closures estáticas: no serializan el servicio.
     */
    protected function dispatchBatch(string $name, array $jobs, int $tray_id, int $website_id, string $filename, string $format): void
    {
        Bus::batch($jobs)
            ->name($name)
            ->catch(static function (Batch $batch, $exception) use ($tray_id, $name) {
                Log::error("Error de batch {$name}: ", ['error' => $exception->getMessage()]);
                app(self::class)->jobBatchFailed($batch->id, $tray_id);
            })
            ->then(static function (Batch $batch) use ($tray_id, $website_id, $filename, $format) {
                app(self::class)->jobBatchFinished($batch, $tray_id, $website_id, $filename, $format);
            })
            ->dispatch();
    }
}
