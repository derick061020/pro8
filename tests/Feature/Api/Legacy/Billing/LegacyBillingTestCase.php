<?php

namespace Tests\Feature\Api\Legacy\Billing;

use App\Http\Controllers\Tenant\DocumentController as WebDocumentController;
use App\Models\Tenant\Company;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Document;
use App\Models\Tenant\ExchangeRate;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\Quotation;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\Series;
use App\Models\Tenant\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Modules\Order\Models\OrderNote;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * Base de los tests de la API "anterior" (routes/api.php y rutas de módulos
 * que usan Mozo, Vendeya y Buho app) para comprobantes, pagos, caja, compras,
 * cotizaciones, pedidos, notas de venta y finanzas.
 *
 * Seguridad de los tests:
 *  - Nada sale a la red: Http::fake() (Centrifugo, WhatsApp, PSE), Mail::fake(),
 *    envío automático a SUNAT apagado (configurations.send_auto = 0 y
 *    actions.send_xml_signed = false en cada payload), sin PSE
 *    (companies.send_document_to_pse = 0) y DocumentController::send
 *    reemplazado en el contenedor por si algún camino lo invoca.
 *  - Todo dentro de la transacción de CashTenantTestCase (tenant) y de una
 *    transacción en la conexión system.
 *  - Los XML/PDF/CDR que se generan se borran en tearDown (la base se revierte,
 *    el disco no).
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Billing
 */
abstract class LegacyBillingTestCase extends CrudApiTestCase
{
    /** @var array Último id de cada tabla con archivos antes del test */
    private $last_ids = [];

    /** @var array Archivos temporales devueltos por los reportes (response()->file) */
    protected $temp_files = [];

    protected function setUp(): void
    {
        parent::setUp();

        // mPDF arma los PDF de comprobantes, notas y reportes
        $limit = ini_get('memory_limit');
        if ($limit !== '-1' && (int) $limit < 512 && preg_match('/^\d+M$/i', $limit)) {
            ini_set('memory_limit', '512M');
        }

        DB::connection('system')->beginTransaction();

        Http::fake();
        Mail::fake();

        // Sin envío a SUNAT ni PSE (todo se revierte con la transacción)
        Configuration::query()->update(['send_auto' => false]);
        Company::query()->update(['send_document_to_pse' => false]);

        // Tipo de cambio del día cargado: la emisión no lo consulta a la red
        if (!ExchangeRate::where('date', date('Y-m-d'))->where('sale', '>', 1)->exists()) {
            ExchangeRate::create(['date' => date('Y-m-d'), 'date_original' => date('Y-m-d'), 'sale' => 3.75,
                'sale_original' => 3.75, 'purchase' => 3.7, 'purchase_original' => 3.7]);
        }

        $this->app->instance(WebDocumentController::class, new class extends WebDocumentController {
            public function send($document_id)
            {
                return ['success' => true, 'response' => ['description' => 'Envío omitido en pruebas'], 'message' => 'Envío omitido en pruebas'];
            }
        });

        foreach ($this->fileTables() as $table => $folders) {
            $this->last_ids[$table] = (int) DB::connection('tenant')->table($table)->max('id');
        }
    }

    protected function tearDown(): void
    {
        foreach ($this->fileTables() as $table => $folders) {
            DB::connection('tenant')->table($table)
                ->where('id', '>', $this->last_ids[$table] ?? PHP_INT_MAX)
                ->whereNotNull('filename')
                ->pluck('filename')
                ->each(function ($filename) use ($folders) {
                    $paths = [];
                    foreach ($folders as $folder => $pattern) {
                        $paths[] = $folder . '/' . str_replace('{f}', $filename, $pattern);
                    }
                    Storage::disk('tenant')->delete($paths);
                });
        }

        foreach ($this->temp_files as $file) {
            if (is_string($file) && is_file($file)) {
                @unlink($file);
            }
        }

        DB::connection('system')->rollBack();

        parent::tearDown();
    }

    /**
     * Tablas cuyos registros dejan archivos en el disco tenant: carpeta => nombre.
     */
    private function fileTables(): array
    {
        return [
            'documents' => ['unsigned' => '{f}.xml', 'signed' => '{f}.xml', 'pdf' => '{f}.pdf', 'cdr' => 'R-{f}.zip'],
            'sale_notes' => ['sale_note' => '{f}.pdf'],
            'purchases' => ['purchase' => '{f}.pdf'],
            'quotations' => ['quotation' => '{f}.pdf'],
            'order_notes' => ['order_note' => '{f}.pdf'],
            'expenses' => ['expense' => '{f}.pdf'],
            'income' => ['income' => '{f}.pdf'],
        ];
    }

    /**
     * Registra el archivo temporal de una respuesta response()->file() para borrarlo.
     */
    protected function forgetTempFile($response): void
    {
        $base = $response->baseResponse ?? $response;
        if ($base instanceof \Symfony\Component\HttpFoundation\BinaryFileResponse) {
            $this->temp_files[] = $base->getFile()->getPathname();
        }
    }

    // ------------------------------------------------------------------ fixtures

    protected function series(string $document_type_id, ?User $user = null): Series
    {
        return Series::where('establishment_id', ($user ?: $this->user)->establishment_id)
            ->where('document_type_id', $document_type_id)
            ->orderBy('id')
            ->firstOrFail();
    }

    protected function dniCustomer(): Person
    {
        return Person::create([
            'type' => 'customers',
            'identity_document_type_id' => '1',
            'number' => (string) random_int(40000000, 49999999),
            'name' => 'TEST CLIENTE API ' . Str::upper(Str::random(5)),
            'country_id' => 'PE',
            'email' => 'cliente-' . Str::lower(Str::random(6)) . '@example.test',
        ]);
    }

    protected function rucCustomer(): Person
    {
        return Person::create([
            'type' => 'customers',
            'identity_document_type_id' => '6',
            'number' => '20' . random_int(100000000, 999999999),
            'name' => 'TEST EMPRESA API ' . Str::upper(Str::random(5)),
            'country_id' => 'PE',
            'address' => 'AV. PRUEBA 123',
        ]);
    }

    /**
     * Payload de POST api/documents en el formato de la API (español), como lo
     * arma Buho app (sale-payload-builder.ts). Precio con IGV.
     *
     * @param array $pagos [['codigo_metodo_pago' => '01', 'codigo_destino_pago' => 'cash', 'monto' => 10]]
     */
    protected function documentPayload(Item $item, float $quantity, float $price, string $type = '03', ?array $pagos = null, ?Person $customer = null, array $extra = []): array
    {
        $customer = $customer ?: ($type === '01' ? $this->rucCustomer() : $this->dniCustomer());
        $total = round($price * $quantity, 2);
        $value = round($total / 1.18, 2);
        $igv = round($total - $value, 2);

        $payload = [
            'serie_documento' => $this->series($type)->number,
            'numero_documento' => '#',
            'fecha_de_emision' => date('Y-m-d'),
            'hora_de_emision' => date('H:i:s'),
            'codigo_tipo_operacion' => '0101',
            'codigo_tipo_documento' => $type,
            'codigo_tipo_moneda' => 'PEN',
            'fecha_de_vencimiento' => date('Y-m-d'),
            'codigo_condicion_de_pago' => '01',
            'datos_del_cliente_o_receptor' => [
                'codigo_tipo_documento_identidad' => (string) $customer->identity_document_type_id,
                'numero_documento' => $customer->number,
                'apellidos_y_nombres_o_razon_social' => $customer->name,
                'codigo_pais' => 'PE',
                'direccion' => $customer->address ?: '-',
                'correo_electronico' => '',
                'telefono' => '',
            ],
            'totales' => [
                'total_exportacion' => 0,
                'total_operaciones_gravadas' => $value,
                'total_operaciones_inafectas' => 0,
                'total_operaciones_exoneradas' => 0,
                'total_operaciones_gratuitas' => 0,
                'total_igv' => $igv,
                'total_impuestos' => $igv,
                'total_valor' => $value,
                'total_venta' => $total,
            ],
            'items' => [[
                'codigo_interno' => $item->internal_id,
                'descripcion' => $item->description,
                'actualizar_descripcion' => false,
                'codigo_producto_sunat' => '',
                'unidad_de_medida' => $item->unit_type_id,
                'cantidad' => $quantity,
                'valor_unitario' => round($price / 1.18, 6),
                'codigo_tipo_precio' => '01',
                'precio_unitario' => $price,
                'codigo_tipo_afectacion_igv' => '10',
                'total_base_igv' => $value,
                'porcentaje_igv' => 18,
                'total_igv' => $igv,
                'total_impuestos' => $igv,
                'total_valor_item' => $value,
                'total_item' => $total,
            ]],
            'acciones' => ['enviar_xml_firmado' => false, 'enviar_email' => false, 'formato_pdf' => 'a4'],
        ];

        if ($pagos !== null) {
            $payload['pagos'] = $pagos;
        }

        return array_replace_recursive($payload, $extra);
    }

    protected function pago(string $method, float $amount, $destination = 'cash'): array
    {
        return [
            'codigo_metodo_pago' => $method,
            'codigo_destino_pago' => $destination,
            'referencia' => null,
            'monto' => $amount,
        ];
    }

    /**
     * Emite por POST api/documents y devuelve el comprobante creado.
     */
    protected function emitDocument(array $payload, ?User $user = null): Document
    {
        $response = $this->api('POST', 'documents', $payload, $user ?: $this->user);
        $response->assertOk()->assertJsonPath('success', true);

        return Document::findOrFail($response->json('data.id'));
    }

    /**
     * Línea de nota de venta / cotización / pedido / compra en el formato que
     * mandan las apps (item embebido).
     */
    protected function appLine(Item $item, float $quantity, float $price, array $extra = []): array
    {
        $total = round($price * $quantity, 2);
        $value = round($total / 1.18, 2);
        $igv = round($total - $value, 2);

        return array_merge([
            'item_id' => $item->id,
            'item' => [
                'id' => $item->id,
                'item_id' => $item->id,
                'description' => $item->description,
                'internal_id' => $item->internal_id,
                'unit_type_id' => $item->unit_type_id,
                'currency_type_id' => 'PEN',
                'sale_unit_price' => $price,
                'purchase_unit_price' => $price,
                'is_set' => false,
                'lots_enabled' => false,
                'series_enabled' => false,
                'presentation' => null,
                'lots' => [],
            ],
            'currency_type_id' => 'PEN',
            'quantity' => $quantity,
            'unit_value' => round($price / 1.18, 6),
            'unit_price' => $price,
            'affectation_igv_type_id' => '10',
            'total_base_igv' => $value,
            'percentage_igv' => 18,
            'total_igv' => $igv,
            'system_isc_type_id' => null,
            'total_base_isc' => 0,
            'percentage_isc' => 0,
            'total_isc' => 0,
            'total_base_other_taxes' => 0,
            'percentage_other_taxes' => 0,
            'total_other_taxes' => 0,
            'total_plastic_bag_taxes' => 0,
            'total_taxes' => $igv,
            'price_type_id' => '01',
            'total_value' => $value,
            'total_discount' => 0,
            'total_charge' => 0,
            'total' => $total,
            'attributes' => [],
            'charges' => [],
            'discounts' => [],
        ], $extra);
    }

    /**
     * Totales de cabecera para una lista de líneas appLine().
     */
    protected function appTotals(array $lines): array
    {
        $total = round(array_sum(array_column($lines, 'total')), 2);
        $value = round(array_sum(array_column($lines, 'total_value')), 2);
        $igv = round($total - $value, 2);

        return [
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'total_prepayment' => 0,
            'total_charge' => 0,
            'total_discount' => 0,
            'total_exportation' => 0,
            'total_free' => 0,
            'total_taxed' => $value,
            'total_unaffected' => 0,
            'total_exonerated' => 0,
            'total_igv' => $igv,
            'total_base_isc' => 0,
            'total_isc' => 0,
            'total_base_other_taxes' => 0,
            'total_other_taxes' => 0,
            'total_taxes' => $igv,
            'total_value' => $value,
            'subtotal' => $total,
            'total' => $total,
        ];
    }

    protected function globalPaymentsOf(string $payment_class, int $payment_id)
    {
        return DB::connection('tenant')->table('global_payments')
            ->where('payment_type', $payment_class)->where('payment_id', $payment_id)->get();
    }

    protected function counts(array $tables): array
    {
        $out = [];
        foreach ($tables as $table) {
            $out[$table] = DB::connection('tenant')->table($table)->count();
        }

        return $out;
    }

    /**
     * El primer comprobante emitido por un usuario con caja, para tests que solo
     * necesitan "un comprobante".
     */
    protected function quickBoleta(float $total = 20, ?User $user = null, ?Item $item = null): Document
    {
        $user = $user ?: $this->user;
        $item = $item ?: $this->newItem(50);

        return $this->emitDocument($this->documentPayload($item, 1, $total, '03', [$this->pago('01', $total)]), $user);
    }
}
