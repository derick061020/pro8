<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\PaymentMethodType;
use Illuminate\Http\UploadedFile;
use Modules\Expense\Models\ExpensePayment;
use Modules\Finance\Models\GlobalPayment;

/**
 * Configuración del flujo de caja por API: métodos de pago con su regla de
 * destino (/api/payment-method-types), opciones de caja (/api/cash-settings)
 * y reportes de caja (/api/cash-reports).
 */
class CashConfigurationTest extends CrudApiTestCase
{
    /** Logos subidos en el test (se borran al final: public/ no está en la transacción) */
    private $logos = [];

    protected function setUp(): void
    {
        parent::setUp();

        // PaymentMethodType cachea en Redis real (ver CrudApiTestCase)
        config(['tenant.catalog_cache' => false]);
    }

    protected function tearDown(): void
    {
        foreach ($this->logos as $path) {
            if ($path && is_file(public_path($path))) {
                @unlink(public_path($path));
            }
        }

        parent::tearDown();
    }

    private function method(array $data = [])
    {
        return $this->api('POST', 'payment-method-types', array_merge([
            'description' => 'TEST METODO ' . random_int(1000, 9999),
            'use_for_income' => true,
        ], $data));
    }

    // ------------------------------------------------------------------ métodos de pago

    public function test_crear_metodos_con_cada_regla_de_destino()
    {
        // Efectivo: va al cajón y nunca tiene cuenta, aunque se mande una
        $cash = $this->method([
            'goes_to_cash_drawer' => true,
            'use_for_expense' => true,
            'destination_rule' => "account:{$this->wallet->id}",
        ])->assertStatus(201)
            ->assertJsonPath('data.goes_to_cash_drawer', true)
            ->assertJsonPath('data.destination_rule', 'any')
            ->assertJsonPath('data.destination_label', 'Caja')
            ->json('data');
        $this->assertGreaterThanOrEqual(PaymentMethodType::FIRST_ASSIGNABLE_ID, (int) $cash['id']);
        $this->assertSame(2, strlen($cash['id']));
        $row = PaymentMethodType::find($cash['id']);
        $this->assertTrue($row->goes_to_cash_drawer);
        $this->assertNull($row->default_destination_id);
        $this->assertNull($row->allowed_destination_type);

        // any: se pregunta al registrar
        $any = $this->method(['destination_rule' => 'any'])->assertStatus(201)->json('data');
        $row = PaymentMethodType::find($any['id']);
        $this->assertFalse($row->goes_to_cash_drawer);
        $this->assertNull($row->default_destination_id);
        $this->assertNull($row->allowed_destination_type);
        $this->assertTrue($row->is_active);
        $this->assertGreaterThan((int) PaymentMethodType::find($cash['id'])->sort_order, (int) $row->sort_order, 'El nuevo no quedó al final');

        // type:<tipo>
        $type = $this->method(['destination_rule' => 'type:bank', 'use_for_expense' => true])
            ->assertStatus(201)
            ->assertJsonPath('data.destination_rule', 'type:bank')
            ->assertJsonPath('data.allowed_destination_type', 'bank')
            ->json('data');
        $row = PaymentMethodType::find($type['id']);
        $this->assertSame('bank', $row->allowed_destination_type);
        $this->assertNull($row->default_destination_id);

        // account:<id>
        $account = $this->method(['destination_rule' => "account:{$this->wallet->id}", 'use_for_expense' => true])
            ->assertStatus(201)
            ->assertJsonPath('data.destination_rule', "account:{$this->wallet->id}")
            ->assertJsonPath('data.default_destination_id', $this->wallet->id)
            ->assertJsonPath('data.destination_label', 'TEST YAPE')
            ->json('data');
        $row = PaymentMethodType::find($account['id']);
        $this->assertSame($this->wallet->id, (int) $row->default_destination_id);
        $this->assertNull($row->allowed_destination_type);

        // Formato de regla y cuenta inexistente: 422
        $this->method(['destination_rule' => 'type:otro'])->assertStatus(422)->assertJsonValidationErrors('destination_rule', 'message');
        $this->method(['destination_rule' => 'account:999999999'])->assertStatus(422)->assertJsonValidationErrors('destination_rule', 'message');
        $this->method(['description' => ''])->assertStatus(422)->assertJsonValidationErrors('description', 'message');

        // Ver y listar con filtros
        $this->api('GET', "payment-method-types/{$account['id']}")->assertOk()
            ->assertJsonPath('data.id', $account['id'])
            ->assertJsonPath('data.can_delete', true);
        $this->api('GET', 'payment-method-types/01')->assertOk()->assertJsonPath('data.can_delete', false);
        $this->api('GET', 'payment-method-types/ZZ')->assertStatus(404);

        $search = $this->api('GET', 'payment-method-types?limit=100&search=TEST METODO')->assertOk()->json('data');
        $ids = collect($search)->pluck('id');
        foreach ([$cash, $any, $type, $account] as $created) {
            $this->assertContains($created['id'], $ids);
        }
        $expense_ids = collect($this->api('GET', 'payment-method-types?limit=100&for=expense&search=TEST METODO')->json('data'))->pluck('id');
        $this->assertContains($account['id'], $expense_ids);
        $this->assertNotContains($any['id'], $expense_ids);
        $this->api('GET', 'payment-method-types?for=otro')->assertStatus(422);
        $this->api('GET', 'payment-method-types?is_active=0&limit=100')->assertOk();

        // Cursor
        $page = $this->api('GET', 'payment-method-types?limit=1')->assertOk()->assertJsonCount(1, 'data');
        $this->assertTrue($page->json('pagination.has_more'));
        $next = $this->api('GET', 'payment-method-types?limit=1&cursor=' . $page->json('pagination.next_cursor'))->assertOk();
        $this->assertNotSame($page->json('data.0.id'), $next->json('data.0.id'));

        // Solo admin
        $this->api('GET', 'payment-method-types', [], $this->user)->assertStatus(403);
        $this->api('POST', 'payment-method-types', ['description' => 'X'], $this->user)->assertStatus(403);
    }

    public function test_conflicto_de_cuenta_credito_y_sin_uso()
    {
        // La pasarela no paga, la tarjeta de la empresa no cobra: 409 y no se crea nada
        $gateway = $this->makeAccount('gateway', 'TEST PASARELA SOLO COBRA', ['allows_payments' => false]);
        $before = PaymentMethodType::count();
        $this->method(['destination_rule' => "account:{$gateway->id}", 'use_for_expense' => true])
            ->assertStatus(409)->assertJsonPath('success', false);
        $this->method(['destination_rule' => "account:{$this->company_card->id}", 'use_for_income' => true])->assertStatus(409);
        $this->method(['destination_rule' => 'type:gateway', 'use_for_income' => false, 'use_for_expense' => true])->assertStatus(409);
        $this->assertSame($before, PaymentMethodType::count());

        // Crédito: no es medio de pago, no cobra ni paga ni va al cajón
        $credit = $this->method([
            'is_credit' => true,
            'number_days' => 45,
            'goes_to_cash_drawer' => true,
            'use_for_income' => true,
            'use_for_expense' => true,
        ])->assertStatus(201)
            ->assertJsonPath('data.is_payment_medium', false)
            ->assertJsonPath('data.is_credit', true)
            ->assertJsonPath('data.number_days', 45)
            ->assertJsonPath('data.goes_to_cash_drawer', false)
            ->assertJsonPath('data.use_for_income', false)
            ->assertJsonPath('data.use_for_expense', false)
            ->assertJsonPath('data.uses_label', 'Condición de pago')
            ->json('data');
        $row = PaymentMethodType::find($credit['id']);
        $this->assertFalse($row->is_payment_medium);
        $this->assertTrue($row->is_active, 'Una condición de crédito no es "sin uso"');

        // Sin uso: queda inactivo aunque se pida activo
        $unused = $this->method(['use_for_income' => false, 'use_for_expense' => false, 'is_active' => true])
            ->assertStatus(201)
            ->assertJsonPath('data.has_no_use', true)
            ->assertJsonPath('data.is_active', false)
            ->json('data');
        $this->assertFalse(PaymentMethodType::find($unused['id'])->is_active);

        // Al darle un uso se puede activar
        $this->api('PATCH', "payment-method-types/{$unused['id']}", ['use_for_income' => true, 'is_active' => true])
            ->assertOk()->assertJsonPath('data.is_active', true)->assertJsonPath('data.has_no_use', false);
    }

    public function test_editar_parcial_ordenar_y_logo()
    {
        $created = $this->method(['description' => 'TEST PLIN', 'destination_rule' => 'type:wallet'])->assertStatus(201)->json('data');
        $id = $created['id'];

        // Parcial: solo la descripción; la regla se conserva
        $this->api('PATCH', "payment-method-types/{$id}", ['description' => 'TEST PLIN EDITADO'])
            ->assertOk()
            ->assertJsonPath('data.description', 'TEST PLIN EDITADO')
            ->assertJsonPath('data.destination_rule', 'type:wallet')
            ->assertJsonPath('data.id', $id);

        // Cambiar la regla a cuenta fija limpia el tipo
        $this->api('PUT', "payment-method-types/{$id}", ['destination_rule' => "account:{$this->wallet->id}"])->assertOk();
        $row = PaymentMethodType::find($id);
        $this->assertSame($this->wallet->id, (int) $row->default_destination_id);
        $this->assertNull($row->allowed_destination_type);

        // Pasar al cajón borra la cuenta
        $this->api('PATCH', "payment-method-types/{$id}", ['goes_to_cash_drawer' => true])->assertOk()->assertJsonPath('data.destination_rule', 'any');
        $this->assertNull(PaymentMethodType::find($id)->default_destination_id);

        // El id del cuerpo se ignora: no cambia el código
        $this->api('PATCH', "payment-method-types/{$id}", ['id' => '99', 'description' => 'TEST PLIN'])->assertOk()->assertJsonPath('data.id', $id);
        $this->api('PATCH', "payment-method-types/{$id}", ['is_credit' => 'quizas'])->assertStatus(422);
        $this->api('PATCH', 'payment-method-types/ZZ', ['description' => 'X'])->assertStatus(404);
        $this->api('PATCH', "payment-method-types/{$id}", ['description' => 'X'], $this->user)->assertStatus(403);

        // Ordenar: el nuevo primero, luego 01
        $this->api('POST', 'payment-method-types/sort-order', ['ids' => [$id, '01']])
            ->assertOk()
            ->assertJsonPath('data.0.id', $id)
            ->assertJsonPath('data.0.sort_order', 10)
            ->assertJsonPath('data.1.sort_order', 20);
        $this->assertSame(10, (int) PaymentMethodType::find($id)->sort_order);
        $this->assertSame(20, (int) PaymentMethodType::find('01')->sort_order);
        $this->api('POST', 'payment-method-types/sort-order', ['ids' => ['ZZ']])->assertStatus(422);
        $this->api('POST', 'payment-method-types/sort-order', [])->assertStatus(422);
        $this->api('POST', 'payment-method-types/sort-order', ['ids' => [$id]], $this->user)->assertStatus(403);

        // Logo (multipart)
        $this->app['auth']->forgetGuards();
        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->admin->api_token, 'Accept' => 'application/json'])
            ->post("/api/payment-method-types/{$id}/logo", ['file' => UploadedFile::fake()->image('plin.png', 64, 64)]);
        $this->logos[] = PaymentMethodType::find($id)->logo;
        $response->assertOk()->assertJsonPath('data.id', $id);
        $this->assertNotNull($response->json('data.logo_url'));
        $this->assertStringStartsWith('logo/payment-methods/', PaymentMethodType::find($id)->logo);

        $this->api('POST', "payment-method-types/{$id}/logo", [])->assertStatus(422)->assertJsonValidationErrors('file', 'message');
        $this->api('POST', 'payment-method-types/ZZ/logo', [])->assertStatus(404);
    }

    public function test_destino_fijo_se_respeta_al_pagar_y_no_se_borra_en_uso()
    {
        $this->openCash(100);
        $id = $this->method([
            'description' => 'TEST YAPE FIJO',
            'use_for_income' => true,
            'use_for_expense' => true,
            'destination_rule' => "account:{$this->wallet->id}",
        ])->assertStatus(201)->json('data.id');

        // Aparece en el catálogo con su cuenta fija
        $catalog = collect($this->api('GET', 'catalogs/payment-method-types?for=expense', [], $this->user)->assertOk()->json('data'));
        $row = $catalog->firstWhere('id', $id);
        $this->assertNotNull($row, 'El método creado no aparece en el catálogo');
        $this->assertSame($this->wallet->id, (int) $row['default_destination_id']);
        $this->assertFalse($row['goes_to_cash_drawer']);

        // Pago de gasto con otra cuenta: rechazado
        $expense = $this->newExpense(['total' => 30]);
        $payment = [
            'date_of_payment' => date('Y-m-d'),
            'payment_method_type_id' => $id,
            'payment' => 10,
        ];
        $this->api('POST', "expenses/{$expense->id}/payments", $payment + ['payment_destination_id' => $this->bank->id], $this->user)
            ->assertStatus(409);
        $this->assertSame(0, ExpensePayment::where('expense_id', $expense->id)->count());

        // Con su cuenta: queda en la billetera
        $payment_id = $this->api('POST', "expenses/{$expense->id}/payments", $payment + ['payment_destination_id' => $this->wallet->id], $this->user)
            ->assertStatus(201)->json('data.payment.id');
        $global = GlobalPayment::where('payment_type', ExpensePayment::class)->where('payment_id', $payment_id)->first();
        $this->assertSame($this->wallet->id, (int) $global->destination_id);

        // En uso: 409; los del sistema tampoco se borran
        $this->api('DELETE', "payment-method-types/{$id}")->assertStatus(409);
        $this->assertNotNull(PaymentMethodType::find($id));
        $this->api('DELETE', 'payment-method-types/01')->assertStatus(409);
        $this->api('DELETE', "payment-method-types/{$id}", [], $this->user)->assertStatus(403);

        // Libre: se elimina
        $free = $this->method(['description' => 'TEST LIBRE'])->assertStatus(201)->json('data.id');
        $this->api('DELETE', "payment-method-types/{$free}")->assertOk()->assertJsonPath('data.id', $free);
        $this->assertNull(PaymentMethodType::find($free));
        $this->api('DELETE', "payment-method-types/{$free}")->assertStatus(404);
    }

    public function test_el_panel_web_usa_las_mismas_reglas()
    {
        // El controlador web (Modules\Sale) delega en PaymentMethodTypeCrudService
        $this->actingAs($this->admin);
        $this->withoutMiddleware(\App\Http\Middleware\VerifyCsrfToken::class);

        $this->postJson('/payment-method-types', [
            'id' => null, 'description' => 'TEST WEB', 'is_credit' => 0, 'goes_to_cash_drawer' => false,
            'use_for_income' => false, 'use_for_expense' => true, 'destination_rule' => "account:{$this->company_card->id}",
        ])->assertOk()->assertJsonPath('success', true);
        $row = PaymentMethodType::where('description', 'TEST WEB')->firstOrFail();
        $this->assertSame($this->company_card->id, (int) $row->default_destination_id);
        $this->assertGreaterThanOrEqual(PaymentMethodType::FIRST_ASSIGNABLE_ID, (int) $row->id);

        // Conflicto: success false y no cambia
        $this->postJson('/payment-method-types', [
            'id' => $row->id, 'description' => 'TEST WEB', 'is_credit' => 0, 'use_for_income' => true,
            'use_for_expense' => true, 'destination_rule' => "account:{$this->company_card->id}",
        ])->assertOk()->assertJsonPath('success', false);
        $this->assertFalse((bool) $row->fresh()->use_for_income);

        // Del sistema: no se borra; uno libre sí
        $this->deleteJson('/payment-method-types/01')->assertOk()->assertJsonPath('success', false);
        $this->deleteJson("/payment-method-types/{$row->id}")->assertOk()->assertJsonPath('success', true);
        $this->assertNull(PaymentMethodType::find($row->id));
    }

    // ------------------------------------------------------------------ opciones de caja

    public function test_cash_settings_ver_editar_parcial_y_validar()
    {
        $configuration = Configuration::first();
        $configuration->forceFill(['destination_sale' => true, 'order_cash_income' => false, 'disabled_cash_reports' => []])->save();

        $this->api('GET', 'cash-settings')->assertOk()
            ->assertJsonPath('data.destination_sale', true)
            ->assertJsonPath('data.order_cash_income', false)
            ->assertJsonPath('data.disabled_cash_reports', [])
            ->assertJsonStructure(['data' => ['separate_cash_transactions', 'available_cash_report_seller', 'cash_report_types' => [['type', 'label', 'toggleable', 'enabled']]]]);

        // Parcial: solo order_cash_income y los reportes ocultos
        $this->api('PATCH', 'cash-settings', ['order_cash_income' => true, 'disabled_cash_reports' => ['cash_products', 'cash_products']])
            ->assertOk()
            ->assertJsonPath('data.order_cash_income', true)
            ->assertJsonPath('data.destination_sale', true)
            ->assertJsonPath('data.disabled_cash_reports', ['cash_products']);
        $fresh = Configuration::first();
        $this->assertTrue((bool) $fresh->order_cash_income);
        $this->assertTrue((bool) $fresh->destination_sale);
        $this->assertSame(['cash_products'], $fresh->disabled_cash_reports);

        // Validación
        $this->api('PUT', 'cash-settings', ['destination_sale' => 'tal vez'])->assertStatus(422)->assertJsonValidationErrors('destination_sale', 'message');
        $this->api('PUT', 'cash-settings', ['disabled_cash_reports' => ['cash_close']])->assertStatus(422);
        $this->api('PUT', 'cash-settings', ['disabled_cash_reports' => 'cash_products'])->assertStatus(422);
        $this->api('PUT', 'cash-settings', [])->assertStatus(422);

        // Solo admin
        $this->api('GET', 'cash-settings', [], $this->user)->assertStatus(403);
        $this->api('PUT', 'cash-settings', ['order_cash_income' => false], $this->user)->assertStatus(403);

        // Efecto: el reporte oculto no se ofrece en el catálogo (el admin lo ve con all=1)
        $types = collect($this->api('GET', 'cash-reports/catalog')->assertOk()->json('data.0.reports'))->pluck('type');
        $this->assertNotContains('cash_products', $types);
        $types = collect($this->api('GET', 'cash-reports/catalog?all=1')->assertOk()->json('data.0.reports'))->pluck('type');
        $this->assertContains('cash_products', $types);

        $this->api('PATCH', 'cash-settings', ['disabled_cash_reports' => null])->assertOk()->assertJsonPath('data.disabled_cash_reports', []);
    }

    // ------------------------------------------------------------------ reportes de caja

    public function test_reportes_de_caja_permisos_y_archivos()
    {
        $cash = $this->openCash(50);
        $stranger = $this->makeUser('seller');
        $other_cash = $this->openCash(10, $stranger);

        // Vendedor sin permiso de reportes: 403 en todo
        $this->api('PATCH', 'cash-settings', ['available_cash_report_seller' => false])->assertOk();
        $this->api('GET', 'cash-reports/catalog', [], $this->user)->assertStatus(403);
        $this->api('GET', "cash-reports/cash_close/{$cash->id}", [], $this->user)->assertStatus(403);

        // Con permiso: su caja sí, la ajena no; el consolidado es solo del admin
        $this->api('PATCH', 'cash-settings', ['available_cash_report_seller' => true])->assertOk();
        $this->api('GET', 'cash-reports/catalog', [], $this->user)->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => [['key', 'reports' => [['type', 'label', 'formats', 'papers', 'sections', 'options']]]]]);

        $pdf = $this->api('GET', "cash-reports/cash_close/{$cash->id}?paper=ticket80", [], $this->user);
        $pdf->assertOk();
        $this->assertStringContainsString('application/pdf', $pdf->headers->get('Content-Type'));
        $this->assertStringContainsString('inline', $pdf->headers->get('Content-Disposition'));

        $this->api('GET', "cash-reports/cash_close/{$other_cash->id}", [], $this->user)->assertStatus(403);
        $this->api('GET', 'cash-reports/cash_close/999999999', [], $this->user)->assertStatus(404);
        $this->api('GET', 'cash-reports/daily', [], $this->user)->assertStatus(403);

        // Admin: cualquier caja, Excel y descarga
        $excel = $this->api('GET', "cash-reports/cash_movements/{$other_cash->id}?format=excel");
        $excel->assertOk();
        $this->assertStringContainsString('spreadsheet', $excel->headers->get('Content-Type'));

        $download = $this->api('GET', "cash-reports/cash_movements/{$cash->id}?action=download&sections=methods,movements");
        $download->assertOk();
        $this->assertStringContainsString('attachment', $download->headers->get('Content-Disposition'));

        // Tipo inexistente 404, papel no disponible 422, parámetro inválido 422
        $this->api('GET', "cash-reports/no_existe/{$cash->id}")->assertStatus(404)->assertJsonPath('success', false);
        $this->api('GET', "cash-reports/cash_operations/{$cash->id}?paper=ticket80")->assertStatus(422)->assertJsonPath('success', false);
        $this->api('GET', "cash-reports/cash_close/{$cash->id}?format=word")->assertStatus(422);

        // Consolidado del día
        $daily = $this->api('GET', 'cash-reports/daily?date=' . date('Y-m-d'));
        $daily->assertOk();
        $this->assertStringContainsString('application/pdf', $daily->headers->get('Content-Type'));
        $daily_excel = $this->api('GET', 'cash-reports/daily?format=excel');
        $daily_excel->assertOk();
        $this->assertStringContainsString('spreadsheet', $daily_excel->headers->get('Content-Type'));
        $this->api('GET', 'cash-reports/daily?date=07-11-2026')->assertStatus(422);
    }
}
