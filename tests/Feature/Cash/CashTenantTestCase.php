<?php

namespace Tests\Feature\Cash;

use App\CoreFacturalo\Facturalo;
use App\Http\Controllers\Tenant\SaleNoteController;
use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Cash;
use App\Models\Tenant\CashMovement;
use App\Models\Tenant\Document;
use App\Models\Tenant\PaymentMethodType;
use App\Models\Tenant\Person;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\User;
use App\Services\Tenant\CashLedger;
use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Finance\Models\GlobalPayment;
use Modules\Finance\Traits\FinanceTrait;
use Tests\TestCase;

/**
 * Base para auditar pagos -> global_payments -> libro del turno -> reporte de caja
 * contra un tenant real.
 *
 * Todo corre dentro de una transaccion de la conexion `tenant` que se revierte al
 * final de cada test: se puede ejecutar N veces sin dejar datos.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Cash
 */
abstract class CashTenantTestCase extends TestCase
{
    /** @var User */
    protected $user;

    /** @var BankAccount */
    protected $wallet;

    /** @var BankAccount */
    protected $gateway;

    /** @var BankAccount */
    protected $bank;

    /** @var BankAccount Tarjeta de la empresa: paga, no cobra */
    protected $company_card;

    protected function setUp(): void
    {
        parent::setUp();

        // phpunit.xml fija DB_DATABASE a la base de Dusk; aqui se usa la base real
        if ($system_db = env('TEST_SYSTEM_DATABASE')) {
            config(['database.connections.system.database' => $system_db]);
            DB::purge('system');
        }

        $uuid = env('TEST_TENANT_UUID');
        $website = $uuid ? Website::where('uuid', $uuid)->first() : Website::orderBy('id')->first();
        if (!$website) {
            $this->markTestSkipped('No hay tenants disponibles para pruebas');
        }
        app(Environment::class)->tenant($website);

        DB::connection('tenant')->beginTransaction();

        $this->user = $this->makeUser('seller');
        Auth::login($this->user);

        $this->wallet = $this->makeAccount(BankAccount::TYPE_WALLET, 'TEST YAPE');
        $this->gateway = $this->makeAccount(BankAccount::TYPE_GATEWAY, 'TEST NIUBIZ');
        $this->bank = $this->makeAccount(BankAccount::TYPE_BANK, 'TEST BCP');
        $this->company_card = $this->makeAccount(BankAccount::TYPE_CARD, 'TEST TARJETA EMPRESA', [
            'receives_income' => false,
            'allows_payments' => true,
        ]);

        // Punto de partida conocido: Yape sin cuenta fija y sin tipo
        $this->configureMethod('13', null, null);

        $this->asWeb();
    }

    protected function tearDown(): void
    {
        DB::connection('tenant')->rollBack();
        Auth::logout();
        $this->setConsole(null);
        parent::tearDown();
    }

    // ------------------------------------------------------------------ canal

    /**
     * phpunit corre en consola: se fuerza el valor para simular web o API.
     */
    protected function setConsole(?bool $value): void
    {
        $property = new \ReflectionProperty($this->app, 'isRunningInConsole');
        $property->setAccessible(true);
        $property->setValue($this->app, $value);
    }

    protected function asWeb(): void
    {
        $this->setConsole(false);
        $this->app->instance('request', Request::create('/documents', 'POST'));
    }

    protected function asApi(): void
    {
        $this->setConsole(false);
        $this->app->instance('request', Request::create('/api/documents', 'POST'));
    }

    protected function asConsole(): void
    {
        $this->setConsole(true);
        $this->app->instance('request', Request::create('/', 'GET'));
    }

    // ------------------------------------------------------------------ fixtures

    protected function makeUser(string $type): User
    {
        $base = User::whereNotNull('establishment_id')->orderBy('id')->firstOrFail();

        $user = new User();
        $user->forceFill([
            'name' => 'TEST CAJERO '.Str::random(4),
            'email' => 'test-'.Str::random(8).'@example.test',
            'password' => bcrypt(Str::random(12)),
            'api_token' => Str::random(50),
            'establishment_id' => $base->establishment_id,
            'type' => $type,
        ])->save();

        return $user->fresh();
    }

    protected function makeAccount(string $type, string $description, array $attributes = []): BankAccount
    {
        return BankAccount::create(array_merge([
            'type' => $type,
            'bank_id' => DB::connection('tenant')->table('banks')->value('id'),
            'description' => $description,
            'number' => Str::random(10),
            'currency_type_id' => 'PEN',
            'status' => 1,
            'initial_balance' => 0,
            'show_in_documents' => false,
            'establishment_id' => null,
            'receives_income' => true,
            'allows_payments' => true,
        ], $attributes));
    }

    protected function configureMethod(string $id, $default_destination_id, $allowed_type, array $attributes = []): void
    {
        PaymentMethodType::where('id', $id)->update(array_merge([
            'default_destination_id' => $default_destination_id,
            'allowed_destination_type' => $allowed_type,
        ], $attributes));
    }

    protected function openCash(float $opening = 0, ?User $user = null): Cash
    {
        $cash = Cash::create([
            'user_id' => ($user ?: $this->user)->id,
            'date_opening' => date('Y-m-d'),
            'time_opening' => date('H:i:s'),
            'beginning_balance' => $opening,
            'final_balance' => 0,
            'income' => 0,
            'state' => true,
            'reference_number' => 'TEST',
        ]);

        app(CashLedger::class)->syncOpeningBalance($cash);

        return $cash->fresh();
    }

    protected function headerFields(float $total): array
    {
        return [
            'user_id' => $this->user->id,
            'external_id' => Str::uuid()->toString(),
            'establishment_id' => $this->user->establishment_id,
            'establishment' => ['id' => $this->user->establishment_id, 'description' => 'TEST'],
            'soap_type_id' => '01',
            'state_type_id' => '01',
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'total' => $total,
            'total_taxed' => round($total / 1.18, 2),
            'total_igv' => round($total - $total / 1.18, 2),
            'total_value' => round($total / 1.18, 2),
        ];
    }

    protected function customer(): array
    {
        $customer = Person::where('type', 'customers')->orderBy('id')->firstOrFail();

        return [
            'customer_id' => $customer->id,
            'customer' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'number' => $customer->number,
                'identity_document_type_id' => $customer->identity_document_type_id,
            ],
        ];
    }

    /**
     * Nota de venta con sus pagos por el mismo camino que la web y la API
     * (SaleNoteController::savePayments).
     */
    protected function saleNoteWithPayments(float $total, array $payments): SaleNote
    {
        $sale_note = new SaleNote();
        $sale_note->forceFill(array_merge($this->headerFields($total), $this->customer(), [
            'prefix' => 'NV',
            'series' => 'NV01',
            'number' => random_int(100000, 999999),
        ]))->save();

        (new SaleNoteController())->savePayments($sale_note, $payments);

        return $sale_note->fresh();
    }

    /**
     * Boleta con sus pagos por el mismo camino que la emision (Facturalo::savePayments).
     */
    protected function documentWithPayments(float $total, array $payments): Document
    {
        $document = new Document();
        $document->forceFill(array_merge($this->headerFields($total), $this->customer(), [
            'ubl_version' => '2.1',
            'group_id' => '02',
            'document_type_id' => '03',
            'series' => 'B999',
            'number' => random_int(100000, 999999),
        ]))->save();

        $facturalo = (new \ReflectionClass(Facturalo::class))->newInstanceWithoutConstructor();
        $method = new \ReflectionMethod($facturalo, 'savePayments');
        $method->setAccessible(true);
        $method->invoke($facturalo, $document, $payments);

        return $document->fresh();
    }

    /**
     * Ejecuta un comprobante dentro de un savepoint, como la transaccion del
     * store: si se rechaza, se verifica que no quede nada.
     *
     * @return \Throwable|null
     */
    protected function attempt(callable $callback)
    {
        $before = $this->counts();

        try {
            DB::connection('tenant')->transaction($callback);
        } catch (\Throwable $e) {
            $this->assertSame($before, $this->counts(), 'Un comprobante rechazado dejo datos guardados');

            return $e;
        }

        return null;
    }

    private function counts(): array
    {
        $db = DB::connection('tenant');

        return [
            'documents' => $db->table('documents')->count(),
            'sale_notes' => $db->table('sale_notes')->count(),
            'document_payments' => $db->table('document_payments')->count(),
            'sale_note_payments' => $db->table('sale_note_payments')->count(),
            'global_payments' => $db->table('global_payments')->count(),
            'cash_movements' => $db->table('cash_movements')->count(),
        ];
    }

    protected function pay(string $method, float $amount, $destination = null): array
    {
        return [
            'payment_method_type_id' => $method,
            'payment' => $amount,
            'payment_destination_id' => $destination,
            'reference' => null,
            'date_of_payment' => date('Y-m-d'),
        ];
    }

    /**
     * Objeto con FinanceTrait para probar las reglas sin un controlador.
     */
    protected function finance()
    {
        return new class {
            use FinanceTrait;
        };
    }

    // ------------------------------------------------------------------ lectura

    protected function globalPaymentOf($payment): ?GlobalPayment
    {
        return GlobalPayment::where('payment_type', get_class($payment))
            ->where('payment_id', $payment->id)
            ->first();
    }

    protected function movementOf($payment): ?CashMovement
    {
        return CashMovement::where('source_type', get_class($payment))
            ->where('source_id', $payment->id)
            ->first();
    }

    /**
     * Invariante central: cada pago de dinero tiene destino (global_payment).
     */
    protected function assertEveryPaymentHasDestination($record): void
    {
        foreach ($record->payments as $payment) {
            $this->assertNotNull(
                $this->globalPaymentOf($payment),
                "El pago #{$payment->id} ({$payment->payment_method_type_id}) quedo sin global_payment"
            );
        }
    }

    protected function balance(Cash $cash): array
    {
        return app(CashLedger::class)->balance($cash->fresh());
    }

    /**
     * Saldo de una cuenta por el mismo calculo que Finanzas -> Saldos.
     */
    protected function accountIncome(BankAccount $account): float
    {
        return round((float) GlobalPayment::where('destination_type', BankAccount::class)
            ->where('destination_id', $account->id)
            ->get()
            ->sum(fn ($row) => (float) optional($row->payment)->payment), 2);
    }
}
