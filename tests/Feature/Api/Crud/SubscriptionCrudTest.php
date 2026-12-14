<?php

namespace Tests\Feature\Api\Crud;

use App\Http\Controllers\Tenant\DocumentController;
use App\Models\Tenant\Cash;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Document;
use App\Models\Tenant\ExchangeRate;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Modules\Finance\Models\GlobalPayment;
use Modules\FullSuscription\Emails\SendPaymentReminders;
use Modules\FullSuscription\Http\Controllers\PaymentsFullSuscriptionController;
use Modules\FullSuscription\Http\Controllers\PlansFullSuscriptionController;
use Modules\FullSuscription\Models\Tenant\FullSuscriptionUserDatum;
use Modules\FullSuscription\Models\Tenant\SuscriptionOrder;
use Modules\FullSuscription\Models\Tenant\SuscriptionPlan;
use Modules\FullSuscription\Models\Tenant\UserRelSuscriptionPlan;

/**
 * API de suscripciones (módulo FullSuscription): planes, suscriptores,
 * suscripciones, órdenes de cobro y recibos.
 *
 * El comprobante se emite de verdad (DocumentController::store, boleta al
 * cliente con DNI) pero sin el envío a SUNAT: DocumentController::send se
 * reemplaza en el contenedor. El tipo de cambio del día se deja cargado para
 * no consultarlo a la red.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Crud/SubscriptionCrudTest.php
 */
class SubscriptionCrudTest extends CrudApiTestCase
{
    /** @var Item */
    private $product;

    /** @var int Último comprobante antes del test (para limpiar los archivos emitidos) */
    private $last_document_id;

    protected function setUp(): void
    {
        parent::setUp();

        // Emitir el comprobante arma el PDF (mPDF): corriendo toda la carpeta
        // tests/Feature/Api/Crud el proceso pasa los 128M del CLI
        $limit = ini_get('memory_limit');
        if ($limit !== '-1' && (int) $limit < 512 && preg_match('/^\d+M$/i', $limit)) {
            ini_set('memory_limit', '512M');
        }

        // La agenda de órdenes avisa al central (tenant_schedules): también se revierte
        DB::connection('system')->beginTransaction();

        if (!ExchangeRate::where('date', date('Y-m-d'))->where('sale', '>', 1)->exists()) {
            ExchangeRate::create(['date' => date('Y-m-d'), 'date_original' => date('Y-m-d'), 'sale' => 3.75,
                'sale_original' => 3.75, 'purchase' => 3.7, 'purchase_original' => 3.7]);
        }

        // Emite el comprobante sin enviarlo a SUNAT
        $this->app->instance(DocumentController::class, new class extends DocumentController {
            public function send($document_id)
            {
                return ['success' => true, 'response' => ['description' => 'Envío omitido en pruebas'], 'message' => 'Envío omitido en pruebas'];
            }
        });

        // Sin días de anticipación: la orden del periodo se crea el día que vence
        $configuration = Configuration::first();
        $configuration->before_day_creation_suscription_order = 0;
        $configuration->save();

        $this->product = $this->newItem(100);
        $this->last_document_id = (int) Document::max('id');
    }

    protected function tearDown(): void
    {
        // XML y PDF de los comprobantes emitidos: la base se revierte, los archivos no
        Document::where('id', '>', (int) $this->last_document_id)->pluck('filename')->filter()
            ->each(fn ($filename) => Storage::disk('tenant')->delete([
                "unsigned/{$filename}.xml", "signed/{$filename}.xml", "pdf/{$filename}.pdf", "cdr/R-{$filename}.zip",
            ]));

        DB::connection('system')->rollBack();

        parent::tearDown();
    }

    // ------------------------------------------------------------------ helpers

    private function planPayload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'TEST PLAN ' . Str::random(5),
            'description' => 'Plan de prueba de la API',
            'cat_period_id' => 3, // diario
            'quantity_period' => 12,
            'items' => [['item_id' => $this->product->id, 'quantity' => 1, 'unit_price' => 59]],
        ], $overrides);
    }

    private function createPlan(array $overrides = []): int
    {
        return (int) $this->api('POST', 'subscriptions/plans', $this->planPayload($overrides))
            ->assertStatus(201)->json('data.id');
    }

    private function createSubscriber(array $overrides = [], $user = null): int
    {
        return (int) $this->api('POST', 'subscriptions/subscribers', array_merge([
            'identity_document_type_id' => '1',
            'number' => (string) random_int(40000000, 49999999),
            'name' => 'TEST SUSCRIPTOR ' . Str::upper(Str::random(6)),
            'email' => 'suscriptor-' . Str::lower(Str::random(6)) . '@example.test',
        ], $overrides), $user)->assertStatus(201)->json('data.id');
    }

    private function createSubscription(int $plan_id, int $customer_id, array $overrides = []): int
    {
        return (int) $this->api('POST', 'subscriptions', array_merge([
            'customer_id' => $customer_id,
            'plan_id' => $plan_id,
        ], $overrides))->assertStatus(201)->json('data.id');
    }

    // ------------------------------------------------------------------ flujo completo

    public function test_flujo_plan_suscriptor_suscripcion_orden_pago_y_recibo()
    {
        $this->api('GET', 'subscriptions/periods')->assertOk()->assertJsonFragment(['id' => 3, 'code' => 'D']);

        // Plan: 59 con IGV → 50 + 9
        $plan_id = $this->createPlan();
        $this->api('GET', "subscriptions/plans/{$plan_id}")
            ->assertOk()
            ->assertJsonPath('data.total', 59)
            ->assertJsonPath('data.total_taxed', 50)
            ->assertJsonPath('data.total_igv', 9)
            ->assertJsonPath('data.items.0.item_id', $this->product->id)
            ->assertJsonPath('data.items.0.apply_in_period', 'all')
            ->assertJsonPath('data.can_delete', true);

        // Suscriptor y suscripción con el primer cobro ayer
        $customer_id = $this->createSubscriber();
        $yesterday = Carbon::yesterday()->format('Y-m-d');
        $subscription_id = $this->createSubscription($plan_id, $customer_id, ['start_date' => $yesterday]);

        $this->api('GET', "subscriptions/{$subscription_id}")
            ->assertOk()
            ->assertJsonPath('data.status', 'authorized')
            ->assertJsonPath('data.plan_id', $plan_id)
            ->assertJsonPath('data.customer_id', $customer_id)
            ->assertJsonPath('data.total', 59)
            ->assertJsonPath('data.orders_created', 1)
            ->assertJsonPath('data.start_date', $yesterday)
            ->assertJsonPath('data.orders_summary.pending', 1);

        $first = SuscriptionOrder::where('suscription_id', $subscription_id)->firstOrFail();
        $this->assertSame(SuscriptionOrder::STATUS_PENDING, $first->status);
        $this->assertEquals(59, (float) $first->amount);
        $this->assertSame($yesterday, $first->date_of_due->format('Y-m-d'));

        // La orden del siguiente periodo la crea el proceso programado
        Artisan::call('suscription:create-orders');
        $orders = SuscriptionOrder::where('suscription_id', $subscription_id)->orderBy('id')->get();
        $this->assertCount(2, $orders, 'suscription:create-orders crea la orden del día');
        $second = $orders->last();
        $this->assertSame(date('Y-m-d'), $second->date_of_due->format('Y-m-d'));
        $this->assertEquals(59, (float) $second->amount);

        $this->api('GET', "subscriptions/orders?subscription_id={$subscription_id}&status=pending")
            ->assertOk()->assertJsonCount(2, 'data');
        $this->api('GET', "subscriptions/orders?customer_id={$customer_id}&date_field=due&date_from=" . date('Y-m-d') . '&date_to=' . date('Y-m-d'))
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $second->id);
        $this->api('GET', "subscriptions/orders/{$second->id}")
            ->assertOk()->assertJsonPath('data.status', 'pending')->assertJsonPath('data.document', null)
            ->assertJsonPath('data.plan_id', $plan_id);

        // Sin caja abierta el cobro en efectivo no se registra: 409 y la orden sigue pendiente
        $no_cash = $this->api('POST', "subscriptions/orders/{$second->id}/pay")->assertStatus(409);
        $this->assertStringContainsStringIgnoringCase('caja', (string) $no_cash->json('message'));
        $this->assertSame(SuscriptionOrder::STATUS_PENDING, $second->fresh()->status);
        $this->assertNull($second->fresh()->documentable_id);

        // Con caja: boleta por el monto del plan y cobro en efectivo a esa caja
        $cash = $this->openCash(0, $this->admin);
        $paid = $this->api('POST', "subscriptions/orders/{$second->id}/pay")
            ->assertOk()
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.document.document_type_id', '03')
            ->assertJsonPath('data.document.total', 59);

        $document = Document::findOrFail($paid->json('data.document.id'));
        $this->assertEquals(59, (float) $document->total);
        $this->assertSame($customer_id, (int) $document->customer_id);
        $this->assertCount(1, $document->payments);
        $payment = $document->payments->first();
        $this->assertSame('01', $payment->payment_method_type_id);
        $this->assertEquals(59, (float) $payment->payment);
        $global = $this->globalPaymentOf($payment);
        $this->assertNotNull($global, 'El cobro llega a finanzas');
        $this->assertSame(Cash::class, $global->destination_type);
        $this->assertSame($cash->id, (int) $global->destination_id);
        $this->assertNotNull($second->fresh()->date_of_payment);

        // Pagada otra vez: 409 y no se emite otro comprobante
        $documents = Document::count();
        $this->api('POST', "subscriptions/orders/{$second->id}/pay")->assertStatus(409);
        $this->assertSame($documents, Document::count());

        // Rechazar: la vencida pendiente sí; la pagada no
        $this->api('POST', "subscriptions/orders/{$first->id}/reject")
            ->assertOk()->assertJsonPath('data.status', 'rejected')->assertJsonPath('data.count_rejected_payments', 1);
        $this->api('POST', "subscriptions/orders/{$second->id}/reject")->assertStatus(409);

        // Recibos: solo la pagada, con su comprobante
        $this->api('GET', "subscriptions/receipts?subscription_id={$subscription_id}")
            ->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $second->id)
            ->assertJsonPath('data.0.document.number_full', $document->number_full);
        $this->api('GET', 'subscriptions/receipts/statistics')
            ->assertOk()->assertJsonStructure(['data' => ['total_collected', 'total_paid', 'total_rejected', 'total_pending', 'total_expired']]);

        // Generar comprobante: ya tiene (409); no pagada (409)
        $this->api('POST', "subscriptions/receipts/{$second->id}/generate-document")->assertStatus(409);
        $this->api('POST', "subscriptions/receipts/{$first->id}/generate-document")->assertStatus(409);

        // Pagada sin comprobante (p. ej. desde el enlace de pago): se emite
        $first->update(['status' => SuscriptionOrder::STATUS_PAID, 'date_of_payment' => now()]);
        $this->api('GET', "subscriptions/receipts?subscription_id={$subscription_id}&has_document=0")
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $first->id);
        $this->api('POST', "subscriptions/receipts/{$first->id}/generate-document")
            ->assertOk()->assertJsonPath('data.document.total', 59);
        $this->assertNotNull($first->fresh()->documentable_id);

        // Con órdenes pagadas la suscripción no se elimina, y el plan tampoco
        $this->api('DELETE', "subscriptions/{$subscription_id}")->assertStatus(409);
        $this->api('DELETE', "subscriptions/plans/{$plan_id}")->assertStatus(409);
        $this->assertNotNull(SuscriptionPlan::find($plan_id));
    }

    // ------------------------------------------------------------------ planes

    public function test_planes_crud_activar_y_permisos()
    {
        $plan_id = $this->createPlan(['trial_days' => 7]);

        // El vendedor ve los planes pero no los administra
        $this->api('GET', 'subscriptions/plans?status=1&search=TEST PLAN', [], $this->user)->assertOk();
        $this->api('GET', "subscriptions/plans/{$plan_id}", [], $this->user)->assertOk()->assertJsonPath('data.trial_days', 7);
        $this->api('POST', 'subscriptions/plans', $this->planPayload(), $this->user)->assertStatus(403);
        $this->api('PUT', "subscriptions/plans/{$plan_id}", ['name' => 'X'], $this->user)->assertStatus(403);
        $this->api('DELETE', "subscriptions/plans/{$plan_id}", [], $this->user)->assertStatus(403);
        $this->api('POST', "subscriptions/plans/{$plan_id}/deactivate", [], $this->user)->assertStatus(403);

        // Edición parcial: conserva los productos
        $this->api('PATCH', "subscriptions/plans/{$plan_id}", ['name' => 'TEST PLAN EDITADO'])
            ->assertOk()->assertJsonPath('data.name', 'TEST PLAN EDITADO')->assertJsonPath('data.total', 59)
            ->assertJsonCount(1, 'data.items');

        // Ilimitado con un producto solo del primer cobro
        $extra = $this->newItem(10);
        $this->api('PUT', "subscriptions/plans/{$plan_id}", [
            'unlimited' => true,
            'items' => [
                ['item_id' => $this->product->id, 'quantity' => 1, 'unit_price' => 59],
                ['item_id' => $extra->id, 'quantity' => 2, 'unit_price' => 10, 'affectation_igv_type_id' => '20', 'apply_in_period' => 'first'],
            ],
        ])->assertOk()
            ->assertJsonPath('data.unlimited', true)
            ->assertJsonPath('data.quantity_period', null)
            ->assertJsonPath('data.total', 79)
            ->assertJsonPath('data.total_exonerated', 20)
            ->assertJsonPath('data.items.1.apply_in_period', 'first');

        $this->api('POST', "subscriptions/plans/{$plan_id}/deactivate")->assertOk()->assertJsonPath('data.status', false);
        $this->api('GET', "subscriptions/plans?status=0&search=TEST PLAN EDITADO")->assertOk()->assertJsonPath('data.0.id', $plan_id);

        // Un plan inactivo no recibe suscripciones
        $customer_id = $this->createSubscriber();
        $this->api('POST', 'subscriptions', ['customer_id' => $customer_id, 'plan_id' => $plan_id])->assertStatus(409);
        $this->api('POST', "subscriptions/plans/{$plan_id}/activate")->assertOk()->assertJsonPath('data.status', true);

        // Sin suscripciones se elimina con sus productos
        $this->api('DELETE', "subscriptions/plans/{$plan_id}")->assertOk()->assertJsonPath('data.id', $plan_id);
        $this->assertNull(SuscriptionPlan::find($plan_id));
        $this->assertSame(0, DB::connection('tenant')->table('item_rel_suscription_plans')->where('suscription_plan_id', $plan_id)->count());

        $this->api('GET', 'subscriptions/plans/999999999')->assertStatus(404);
        $this->api('PUT', 'subscriptions/plans/999999999', ['name' => 'X'])->assertStatus(404);
    }

    public function test_planes_validacion()
    {
        $this->api('POST', 'subscriptions/plans', $this->planPayload(['items' => []]))
            ->assertStatus(422)->assertJsonValidationErrors(['items'], 'message');
        $this->api('POST', 'subscriptions/plans', $this->planPayload(['cat_period_id' => 99]))
            ->assertStatus(422)->assertJsonValidationErrors(['cat_period_id'], 'message');
        $this->api('POST', 'subscriptions/plans', $this->planPayload(['quantity_period' => null]))
            ->assertStatus(422)->assertJsonValidationErrors(['quantity_period'], 'message');
        // "Solo en el primer cobro" es de planes ilimitados
        $this->api('POST', 'subscriptions/plans', $this->planPayload(['items' => [
            ['item_id' => $this->product->id, 'quantity' => 1, 'unit_price' => 59, 'apply_in_period' => 'first'],
        ]]))->assertStatus(422)->assertJsonValidationErrors(['items'], 'message');
        $this->api('POST', 'subscriptions/plans', $this->planPayload(['items' => [
            ['item_id' => 999999999, 'quantity' => 0, 'unit_price' => 59],
        ]]))->assertStatus(422)->assertJsonValidationErrors(['items.0.item_id', 'items.0.quantity'], 'message');
    }

    // ------------------------------------------------------------------ suscriptores

    public function test_suscriptores_crear_hijo_editar_y_listar()
    {
        // El vendedor también registra suscriptores, como en el web
        $parent_id = $this->createSubscriber(['discord_user' => 'test#0001', 'gitlab_user' => 'testgit',
            'servers' => [['host' => 'srv.example.test', 'ip' => '10.0.0.1', 'user' => 'root', 'password' => 'secreto']]], $this->user);
        $this->assertSame('test#0001', FullSuscriptionUserDatum::where('person_id', $parent_id)->value('discord_user'));

        $child_id = $this->createSubscriber(['parent_id' => $parent_id]);

        $show = $this->api('GET', "subscriptions/subscribers/{$parent_id}", [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.discord_user', 'test#0001')
            ->assertJsonPath('data.children.0.id', $child_id)
            ->assertJsonPath('data.servers.0.host', 'srv.example.test')
            ->assertJsonPath('data.servers.0.has_password', true)
            ->assertJsonMissing(['password' => 'secreto']);
        $server_id = $show->json('data.servers.0.id');

        // Edición parcial: el resto de datos y los extras no enviados se conservan
        $person = Person::findOrFail($parent_id);
        $this->api('PATCH', "subscriptions/subscribers/{$parent_id}", [
            'telephone' => '999888777',
            'slack_channel' => '#soporte',
            'servers' => [['id' => $server_id, 'host' => 'srv2.example.test']],
        ], $this->user)->assertOk()
            ->assertJsonPath('data.telephone', '999888777')
            ->assertJsonPath('data.name', $person->name)
            ->assertJsonPath('data.email', $person->email)
            ->assertJsonPath('data.discord_user', 'test#0001')
            ->assertJsonPath('data.slack_channel', '#soporte')
            ->assertJsonPath('data.servers.0.host', 'srv2.example.test')
            ->assertJsonPath('data.servers.0.has_password', true);

        $this->api('GET', "subscriptions/subscribers?parent_id={$parent_id}")->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $child_id);
        $this->api('GET', 'subscriptions/subscribers?search=' . $person->number)->assertOk()
            ->assertJsonPath('data.0.id', $parent_id);

        // 422: número repetido, padre inexistente, servidor de otro suscriptor; 404
        $this->api('POST', 'subscriptions/subscribers', [
            'identity_document_type_id' => '1', 'number' => $person->number, 'name' => 'TEST OTRO ' . Str::random(4),
        ])->assertStatus(422)->assertJsonValidationErrors(['number'], 'message');
        $this->api('POST', 'subscriptions/subscribers', [
            'identity_document_type_id' => '1', 'number' => '4' . random_int(1000000, 9999999), 'name' => 'TEST X ' . Str::random(4), 'parent_id' => 999999999,
        ])->assertStatus(422)->assertJsonValidationErrors(['parent_id'], 'message');
        $this->api('PATCH', "subscriptions/subscribers/{$child_id}", ['servers' => [['id' => $server_id, 'host' => 'x']]])
            ->assertStatus(422);
        $this->api('GET', 'subscriptions/subscribers/999999999')->assertStatus(404);
        $this->api('PATCH', 'subscriptions/subscribers/999999999', ['telephone' => '1'])->assertStatus(404);
    }

    // ------------------------------------------------------------------ suscripciones

    public function test_suscripciones_estado_eliminar_y_permisos()
    {
        $plan_id = $this->createPlan(['trial_days' => 5]);
        $customer_id = $this->createSubscriber();

        // Con prueba gratis el primer cobro es inicio de la prueba + días
        $subscription_id = $this->createSubscription($plan_id, $customer_id, ['trial_start_date' => '2026-11-01']);
        $this->api('GET', "subscriptions/{$subscription_id}", [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.trial_days', 5)
            ->assertJsonPath('data.start_date', '2026-11-06');

        $this->api('GET', "subscriptions?customer_id={$customer_id}&plan_id={$plan_id}&status=authorized", [], $this->user)
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $subscription_id);

        $this->api('POST', "subscriptions/{$subscription_id}/status", ['status' => 'paused'], $this->user)
            ->assertOk()->assertJsonPath('data.status', 'paused');
        $this->api('POST', "subscriptions/{$subscription_id}/status", ['status' => 'authorized'])
            ->assertOk()->assertJsonPath('data.status', 'authorized');
        $this->api('POST', "subscriptions/{$subscription_id}/status", ['status' => 'cancelled'])
            ->assertOk()->assertJsonPath('data.status', 'cancelled');
        $this->assertSame('cancelled', UserRelSuscriptionPlan::find($subscription_id)->subscription_status);
        $this->api('GET', "subscriptions?customer_id={$customer_id}&status=cancelled")->assertOk()->assertJsonCount(1, 'data');

        // Cancelada es definitiva
        $this->api('POST', "subscriptions/{$subscription_id}/status", ['status' => 'authorized'])->assertStatus(409);
        $this->api('POST', "subscriptions/{$subscription_id}/status", ['status' => 'finished'])->assertStatus(422);

        // Eliminar: solo admin; sin órdenes pagadas se va con sus órdenes
        $this->api('DELETE', "subscriptions/{$subscription_id}", [], $this->user)->assertStatus(403);
        $this->api('DELETE', "subscriptions/{$subscription_id}")->assertOk();
        $this->assertNull(UserRelSuscriptionPlan::find($subscription_id));
        $this->assertSame(0, SuscriptionOrder::where('suscription_id', $subscription_id)->count());

        // 404 y 422
        $this->api('GET', 'subscriptions/999999999')->assertStatus(404);
        $this->api('POST', 'subscriptions/999999999/status', ['status' => 'paused'])->assertStatus(404);
        $this->api('POST', 'subscriptions', ['customer_id' => $customer_id, 'plan_id' => 999999999])
            ->assertStatus(422)->assertJsonValidationErrors(['plan_id'], 'message');
        $this->api('POST', 'subscriptions', ['plan_id' => $plan_id])
            ->assertStatus(422)->assertJsonValidationErrors(['customer_id'], 'message');
    }

    // ------------------------------------------------------------------ avisos

    public function test_avisar_orden_por_correo()
    {
        Mail::fake();

        $plan_id = $this->createPlan();
        $with_email = $this->createSubscriber();
        $without_email = $this->createSubscriber(['email' => null]);

        $subscription_id = $this->createSubscription($plan_id, $with_email);
        $order = SuscriptionOrder::where('suscription_id', $subscription_id)->firstOrFail();
        $other = SuscriptionOrder::where('suscription_id', $this->createSubscription($plan_id, $without_email))->firstOrFail();

        $this->api('POST', "subscriptions/orders/{$order->id}/notify", [], $this->user)
            ->assertOk()->assertJsonPath('data.count_notification', 1);
        Mail::assertSent(SendPaymentReminders::class);

        // Sin correo: 409 y no cuenta como avisada
        $this->api('POST', "subscriptions/orders/{$other->id}/notify")->assertStatus(409);
        $this->assertSame(0, (int) $other->fresh()->count_notification);

        $this->api('POST', 'subscriptions/orders/notify', ['ids' => [$order->id, $other->id, 999999999]])
            ->assertOk()
            ->assertJsonPath('data.sent', [$order->id])
            ->assertJsonCount(2, 'data.skipped');
        $this->assertSame(2, (int) $order->fresh()->count_notification);

        $this->api('POST', 'subscriptions/orders/notify', ['ids' => []])->assertStatus(422);
        $this->api('POST', 'subscriptions/orders/999999999/notify')->assertStatus(404);
        $this->api('POST', 'subscriptions/orders/999999999/pay')->assertStatus(404);
        $this->api('POST', 'subscriptions/orders/999999999/reject')->assertStatus(404);
        $this->api('GET', 'subscriptions/orders/999999999')->assertStatus(404);
        $this->api('POST', 'subscriptions/receipts/999999999/generate-document')->assertStatus(404);
        $this->api('GET', 'subscriptions/orders?status=pagado')->assertStatus(422);
    }

    // ------------------------------------------------------------------ web

    public function test_el_web_usa_las_mismas_reglas()
    {
        $plan_id = $this->createPlan();
        $subscription_id = $this->createSubscription($plan_id, $this->createSubscriber());

        // Plan con suscripciones: el web tampoco lo borra
        $result = app(PlansFullSuscriptionController::class)->destroy($plan_id);
        $this->assertFalse($result['success']);
        $this->assertNotNull(SuscriptionPlan::find($plan_id));

        // Cancelada (el web envía "cancelled") es definitiva también en el web
        $web = app(PaymentsFullSuscriptionController::class);
        $this->assertTrue($web->changeStatus($subscription_id, new Request(['status' => 'cancelled']))['success']);
        $this->assertFalse($web->changeStatus($subscription_id, new Request(['status' => 'authorized']))['success']);
        $this->assertSame('cancelled', UserRelSuscriptionPlan::find($subscription_id)->subscription_status);
    }
}
