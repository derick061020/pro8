<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\Tenant\Document;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Modules\Restaurant\Models\RestaurantRole;
use Modules\Restaurant\Models\RestaurantTable;
use Modules\Restaurant\Models\RestaurantTableEnv;

/**
 * Fixtures y simuladores de los tests de la API anterior (carpetas de
 * restaurante, reportes, consultas, configuración, descargas, mensajería,
 * consignaciones, placas, pedidos e-commerce y Vendeya).
 *
 * Reglas que garantiza:
 *  - Ninguna petición Http:: sale a la red: Http::preventStrayRequests() y un
 *    fake para el publish de Centrifugo (tiempo real de Mozo/Vendeya).
 *  - La conexión system se usa dentro de una transacción que se revierte.
 *  - Para los servicios que usan curl/Guzzle directo (sin Http::) se puede
 *    "cortar la red" con blackholeNetwork(): proxy local inexistente.
 */
trait LegacyOperationsFixtures
{
    /** @var array Variables de entorno de proxy antes de blackholeNetwork() */
    private $saved_proxy_env = null;

    /** @var bool */
    private $system_transaction = false;

    protected function setUpLegacyFixtures(): void
    {
        Http::preventStrayRequests();
        Http::fake([
            '*/api/publish' => Http::response(['result' => []], 200),
        ]);
    }

    protected function tearDownLegacyFixtures(): void
    {
        $this->restoreNetwork();

        if ($this->system_transaction) {
            DB::connection('system')->rollBack();
            $this->system_transaction = false;
        }
    }

    protected function beginSystemTransaction(): void
    {
        DB::connection('system')->beginTransaction();
        $this->system_transaction = true;
    }

    /**
     * Corta la red de curl/Guzzle para los servicios que no usan Http::
     * (consulta SUNAT por curl, WhatsApp Cloud API): todo sale por un proxy
     * local que rechaza la conexión. Guzzle lee HTTPS_PROXY/HTTP_PROXY en CLI
     * y libcurl lee https_proxy/http_proxy.
     */
    protected function blackholeNetwork(): void
    {
        $names = ['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'http_proxy', 'NO_PROXY', 'no_proxy', 'ALL_PROXY', 'all_proxy'];
        $this->saved_proxy_env = [];
        foreach ($names as $name) {
            $this->saved_proxy_env[$name] = [getenv($name), $_SERVER[$name] ?? null];
        }

        foreach (['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'http_proxy', 'ALL_PROXY', 'all_proxy'] as $name) {
            putenv("{$name}=http://127.0.0.1:1");
            $_SERVER[$name] = 'http://127.0.0.1:1';
        }
        foreach (['NO_PROXY', 'no_proxy'] as $name) {
            putenv($name);
            unset($_SERVER[$name]);
        }
    }

    protected function restoreNetwork(): void
    {
        if ($this->saved_proxy_env === null) {
            return;
        }

        foreach ($this->saved_proxy_env as $name => [$env, $server]) {
            $env === false ? putenv($name) : putenv("{$name}={$env}");
            if ($server === null) {
                unset($_SERVER[$name]);
            } else {
                $_SERVER[$name] = $server;
            }
        }

        $this->saved_proxy_env = null;
    }

    /**
     * Si el controlador abrió una transacción y salió sin cerrarla, la cierra
     * (para no arrastrarla al resto del test) y devuelve cuántos niveles quedaron.
     */
    protected function closeLeakedTransactions(int $expected_level): int
    {
        $connection = DB::connection('tenant');
        $leaked = $connection->transactionLevel() - $expected_level;
        for ($i = 0; $i < $leaked; $i++) {
            $connection->rollBack();
        }

        return max(0, $leaked);
    }

    /**
     * Rechazo de la API anterior. Ojo: App\Exceptions\Handler importa
     * Http\Client\Exception\HttpException en vez de la de Symfony, así que
     * abort(403/404) y ModelNotFoundException (findOrFail) llegan como 500 con
     * {success:false, message}; lo que sí tiene código propio es lo que el
     * controlador responde con response()->json(..., código).
     */
    protected function assertApiRejected($response, ?string $message = null): void
    {
        $this->assertGreaterThanOrEqual(400, $response->status(), 'Se esperaba un rechazo: ' . $response->getContent());
        $response->assertJsonPath('success', false);
        if ($message !== null) {
            $response->assertJsonPath('message', $message);
        }
    }

    // ------------------------------------------------------------------ comprobantes de prueba

    protected function establishmentJson(): array
    {
        return [
            'code' => '0000', 'logo' => null, 'email' => 'test@example.test', 'address' => 'AV. PRUEBA 123',
            'country' => ['id' => 'PE', 'description' => 'PERU'],
            'district' => ['id' => '150101', 'description' => 'Lima'],
            'province' => ['id' => '1501', 'description' => 'Lima'],
            'department' => ['id' => '15', 'description' => 'LIMA'],
            'telephone' => '-', 'country_id' => 'PE', 'district_id' => '150101', 'province_id' => '1501',
            'department_id' => '15', 'web_address' => null, 'urbanization' => null, 'trade_address' => null,
            'aditional_information' => null,
        ];
    }

    protected function customerJson(Person $customer): array
    {
        return [
            'id' => $customer->id, 'name' => $customer->name, 'email' => null, 'number' => $customer->number,
            'address' => $customer->address, 'telephone' => null, 'trade_name' => null, 'internal_code' => null,
            'country' => ['id' => 'PE', 'description' => 'PERU'], 'country_id' => 'PE',
            'district' => ['id' => null, 'description' => null], 'district_id' => null,
            'province' => ['id' => null, 'description' => null], 'province_id' => null,
            'department' => ['id' => null, 'description' => null], 'department_id' => null,
            'address_id' => null, 'address_type_id' => null, 'address_type' => ['id' => null, 'description' => null],
            'perception_agent' => false,
            'identity_document_type_id' => $customer->identity_document_type_id,
            'identity_document_type' => ['id' => $customer->identity_document_type_id, 'description' => 'DOC'],
        ];
    }

    /**
     * Boleta aceptada del usuario indicado, con una línea por el total.
     */
    protected function newDocument(User $owner, float $total, ?Item $item = null, array $attributes = []): Document
    {
        $customer = Person::where('type', 'customers')->orderBy('id')->firstOrFail();
        $item = $item ?: $this->newItem(100);
        $series = 'B' . random_int(900, 999);
        $number = random_int(100000, 999999);

        $document = new Document();
        $document->forceFill(array_merge($this->headerFields($total), [
            'user_id' => $owner->id,
            'establishment_id' => $owner->establishment_id,
            'establishment' => $this->establishmentJson(),
            'customer_id' => $customer->id,
            'customer' => $this->customerJson($customer),
            'state_type_id' => '05',
            'ubl_version' => '2.1',
            'group_id' => '02',
            'document_type_id' => '03',
            'series' => $series,
            'number' => $number,
            'filename' => "TEST-03-{$series}-{$number}",
            'legends' => [['code' => 1000, 'value' => 'MONTO DE PRUEBA']],
        ], $attributes))->save();

        // Campos del producto que leen las plantillas PDF
        $line = $this->itemLine($item, 1, $total, $this->userWarehouseId($owner));
        $line['item'] = array_merge($line['item'], [
            'lots' => [], 'IdLoteSelected' => null, 'model' => null, 'item_code' => '', 'has_igv' => true,
            'item_type_id' => '01', 'currency_type_id' => 'PEN', 'presentation' => [],
            'amount_plastic_bag_taxes' => '0.10', 'date_of_due' => null, 'sanitary' => null, 'cod_digemid' => null,
            'purchase_unit_price' => 0, 'unit_price' => $total, 'name_product_pdf' => null,
        ]);
        $document->items()->create($line);

        return $document->fresh();
    }

    // ------------------------------------------------------------------ restaurante

    protected function newEnvironment(string $prefix = 'TEST AMB'): RestaurantTableEnv
    {
        $env = new RestaurantTableEnv();
        $env->forceFill([
            'name' => $prefix . ' ' . Str::upper(Str::random(5)),
            'tables_quantity' => 0,
            'active' => true,
            'is_delivery' => false,
            'is_takeaway' => false,
            'can_edit' => true,
            'can_deactivate' => true,
            'can_delete' => true,
        ])->save();

        return $env->fresh();
    }

    protected function newTable(string $environment, array $attributes = []): RestaurantTable
    {
        return RestaurantTable::create(array_merge([
            'status' => 'available',
            'products' => [],
            'total' => 0,
            'personas' => 1,
            'label' => 'T' . random_int(100, 999),
            'shape' => 'CUADRADO',
            'environment' => $environment,
            'is_active' => true,
        ], $attributes))->fresh();
    }

    /**
     * Línea de producto tal como la guarda Mozo en restaurant_tables.products.
     */
    protected function tableProduct(Item $item, float $quantity, float $price): array
    {
        return [
            'id' => $item->id,
            'item_id' => $item->id,
            'name' => $item->description,
            'quantity' => $quantity,
            'sale_unit_price' => $price,
            'total' => $quantity * $price,
        ];
    }

    protected function restaurantUser(string $role_code, string $pin = null, string $type = 'seller'): User
    {
        $user = $this->makeUser($type);
        $user->forceFill([
            'restaurant_role_id' => RestaurantRole::where('code', $role_code)->value('id'),
            'restaurant_pin' => $pin ?: (string) random_int(1000, 9999),
            'active' => true,
        ])->save();

        return $user->fresh();
    }
}
