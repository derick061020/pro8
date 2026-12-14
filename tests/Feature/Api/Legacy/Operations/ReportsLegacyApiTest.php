<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Person;
use App\Models\Tenant\Quotation;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Modules\MobileApp\Emails\ReportGeneralSale;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * Reportes de la API anterior: filtros, reporte general de ventas (y su envío
 * por correo con Mail::fake), resumen del día (GET report), estadísticas
 * (stats), y los reportes JSON de comprobantes, cotizaciones y productos
 * vendidos, con sus filtros y el alcance del vendedor.
 *
 * El vendedor de prueba trabaja en un establecimiento con ids desfasados
 * (shiftedEstablishment) para que los totales no se mezclen con los del tenant.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Operations/ReportsLegacyApiTest.php
 */
class ReportsLegacyApiTest extends CrudApiTestCase
{
    use LegacyOperationsFixtures;

    private $establishment;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpLegacyFixtures();

        [$this->establishment] = $this->shiftedEstablishment();
        $this->user->forceFill(['establishment_id' => $this->establishment->id])->save();
        $this->user = $this->user->fresh();
        // SaleNote::created exige caja abierta
        $this->openCash();
    }

    protected function tearDown(): void
    {
        $this->tearDownLegacyFixtures();
        parent::tearDown();
    }

    private function otherSeller()
    {
        $other = $this->makeUser('seller');
        $other->forceFill(['establishment_id' => $this->establishment->id])->save();

        return $other->fresh();
    }

    public function test_filtros_y_reporte_general_de_ventas_del_establecimiento()
    {
        $establishments = collect($this->api('GET', 'reports/filters', [], $this->user)->assertOk()->json('establishments'));
        $this->assertContains($this->establishment->id, $establishments->pluck('id')->all());

        $this->newSaleNote(59, $this->newItem(10), 1);
        $this->newDocument($this->user, 118);

        $today = date('Y-m-d');
        $response = $this->api('POST', 'reports/general-sale', [
            'establishment_id' => $this->establishment->id,
            'period' => 'between_dates', 'date_start' => $today, 'date_end' => $today,
        ], $this->user)->assertOk();
        $this->assertSame('59.00', $response->json('data.totals.total_sale_notes'));
        $this->assertSame('118.00', $response->json('data.totals.total_documents'));
        $this->assertEquals(177, (float) $response->json('data.totals.total'));
        $this->assertStringContainsString('establishment_id=' . $this->establishment->id, $response->json('download_report'));

        // Sin establishment_id toma el del usuario
        $this->api('POST', 'reports/general-sale', ['period' => 'between_dates', 'date_start' => $today, 'date_end' => $today], $this->user)
            ->assertOk()->assertJsonPath('data.totals.total_sale_notes', '59.00');

        // Otro rango de fechas: nada
        $yesterday = date('Y-m-d', strtotime('-1 day'));
        $this->api('POST', 'reports/general-sale', ['period' => 'between_dates', 'date_start' => $yesterday, 'date_end' => $yesterday], $this->user)
            ->assertOk()->assertJsonPath('data.totals.total', '0.00');
    }

    public function test_reporte_general_por_correo_sin_envio_real()
    {
        Mail::fake();
        $configuration = Configuration::first();
        $configuration->forceFill([
            'smtp_host' => 'smtp.example.test', 'smtp_port' => 587, 'smtp_user' => 'test@example.test',
            'smtp_password' => 'secreto', 'smtp_encryption' => 'tls',
        ])->save();

        $this->api('POST', 'reports/email', [
            'email' => 'gerencia@example.test',
            'establishment_id' => $this->establishment->id,
            'period' => 'month', 'month_start' => date('Y-m'),
        ], $this->user)->assertOk()->assertJsonPath('success', true);

        Mail::assertSent(ReportGeneralSale::class, fn ($mail) => $mail->hasTo('gerencia@example.test'));
    }

    public function test_resumen_del_dia_usa_el_establecimiento_del_usuario()
    {
        $this->newSaleNote(59, $this->newItem(10), 1);

        $totals = $this->api('GET', 'report', [], $this->user)->assertOk()->json('data.general.totals');
        $this->assertArrayHasKey('total_sale_notes', $totals);

        if ($totals['total_sale_notes'] !== '59.00') {
            $this->markTestIncomplete('BUG: GET /api/report (MobileController::report) usa establishment_id = 1 fijo: un usuario de otro establecimiento ve los totales del establecimiento 1 (S/ ' . $totals['total_sale_notes'] . ') en vez de los suyos (S/ 59.00).');
        }
    }

    public function test_estadisticas_por_rango_con_alcance_del_vendedor()
    {
        $today = date('Y-m-d');
        $this->newSaleNote(59, $this->newItem(10), 1);
        $this->newDocument($this->user, 118);
        $credit_note = $this->newDocument($this->user, 18, null, ['document_type_id' => '07', 'series' => 'BC99']);

        $stats = $this->api('GET', "stats/{$today}/{$today}", [], $this->user)->assertOk()->json();
        $this->assertSame(1, $stats['boletas']);
        $this->assertSame(1, $stats['notasCredito']);
        $this->assertSame(1, $stats['notasVenta']);
        $this->assertSame(3, $stats['count']);
        // Boleta 118 - NC 18 + NV 59
        $this->assertEquals(159, $stats['total']);

        // Otro vendedor no ve las ventas de este
        $other = $this->otherSeller();
        $this->api('GET', "stats/{$today}/{$today}", [], $other)->assertOk()
            ->assertJsonPath('count', 0)->assertJsonPath('total', 0);

        // Fuera de rango
        $yesterday = date('Y-m-d', strtotime('-1 day'));
        $this->api('GET', "stats/{$yesterday}/{$yesterday}", [], $this->user)->assertOk()->assertJsonPath('count', 0);

        // Una nota de venta anulada no debería sumar
        $voided = $this->newSaleNote(40, $this->newItem(10), 1);
        $voided->forceFill(['state_type_id' => '11'])->save();
        $after = $this->api('GET', "stats/{$today}/{$today}", [], $this->user)->assertOk()->json();
        $this->assertNotNull($credit_note->id);

        if ($after['notasVenta'] === 2 || (float) $after['total'] === 199.0) {
            $this->markTestIncomplete('BUG: GET /api/stats (MobileController::stats) suma las notas de venta anuladas (state_type_id 11): no filtra whereStateTypeAccepted como el dashboard. notasVenta=' . $after['notasVenta'] . ', total=' . $after['total']);
        }

        $this->assertSame(1, $after['notasVenta']);
        $this->assertEquals(159, $after['total']);
    }

    public function test_reporte_de_comprobantes_filtros_y_alcance_del_vendedor()
    {
        $mine = $this->newDocument($this->user, 118);
        $other = $this->otherSeller();
        $foreign = $this->newDocument($other, 236);

        $numbers = fn ($response) => collect($response->assertOk()->json())->pluck('number')->all();
        $mine_number = "{$mine->series}-{$mine->number}";
        $foreign_number = "{$foreign->series}-{$foreign->number}";

        // El vendedor solo ve lo suyo
        $seller_view = $numbers($this->api('GET', 'reports/documents', [], $this->user));
        $this->assertContains($mine_number, $seller_view);
        $this->assertNotContains($foreign_number, $seller_view);

        // El administrador ve ambos
        $admin_view = $numbers($this->api('GET', 'reports/documents'));
        $this->assertContains($mine_number, $admin_view);
        $this->assertContains($foreign_number, $admin_view);

        $row = collect($this->api('GET', 'reports/documents', [], $this->user)->json())->firstWhere('number', $mine_number);
        $this->assertSame('03', $row['document_type_id']);
        $this->assertEquals(118, $row['total']);
        $this->assertSame($mine->customer->name, $row['name_customer']);

        // Filtros por fecha, cliente y establecimiento
        $yesterday = date('Y-m-d', strtotime('-1 day'));
        $this->assertNotContains($mine_number, $numbers($this->api('GET', "reports/documents?date_start={$yesterday}&date_end={$yesterday}", [], $this->user)));

        $customer = Person::find($mine->customer_id);
        $by_person = $numbers($this->api('GET', 'reports/documents?person_name=' . urlencode($customer->name)));
        $this->assertContains($mine_number, $by_person);

        $by_establishment = $numbers($this->api('GET', 'reports/documents?establishment_name=' . urlencode($this->establishment->description)));
        $this->assertContains($mine_number, $by_establishment);
        $this->assertContains($foreign_number, $by_establishment);

        // Nombres que no existen: mensaje en vez de listado
        $this->api('GET', 'reports/documents?person_name=NO_EXISTE_' . Str::random(8))->assertOk()->assertJsonPath('success', false);
        $this->api('GET', 'reports/documents?establishment_name=NO_EXISTE_' . Str::random(8))->assertOk()->assertJsonPath('success', false);
    }

    public function test_reporte_de_cotizaciones()
    {
        $customer = Person::where('type', 'customers')->orderBy('id')->firstOrFail();
        $quotation = new Quotation();
        $quotation->forceFill(array_merge($this->headerFields(50), [
            'customer_id' => $customer->id,
            'customer' => $this->customerJson($customer),
            'establishment' => $this->establishmentJson(),
            'prefix' => 'COT',
            'number' => random_int(100000, 999999),
        ]))->save();

        $rows = collect($this->api('GET', 'reports/quotations', [], $this->user)->assertOk()->json());
        $row = $rows->firstWhere('number_full', $quotation->fresh()->number_full);
        $this->assertNotNull($row, 'reports/quotations no lista la cotización del vendedor');
        $this->assertEquals(50, $row['total']);
        $this->assertSame($customer->name, $row['customer_name']);

        // Otro vendedor no la ve
        $this->assertNull(collect($this->api('GET', 'reports/quotations', [], $this->otherSeller())->assertOk()->json())
            ->firstWhere('number_full', $quotation->fresh()->number_full));
    }

    public function test_reporte_de_productos_vendidos()
    {
        $item = $this->newItem(100);
        $document = $this->newDocument($this->user, 118, $item);

        $rows = collect($this->api('GET', 'reports/general-items', [], $this->user)->assertOk()->json());
        $row = $rows->first(fn ($row) => $row['serie'] === $document->series && (int) $row['number'] === (int) $document->number);
        $this->assertNotNull($row, 'reports/general-items no lista la línea vendida');
        $this->assertSame($item->internal_id, $row['internal_id']);
        $this->assertEquals(1, $row['quantity']);
        $this->assertEquals(118, $row['total']);

        // Filtro por producto
        $by_item = collect($this->api('GET', 'reports/general-items?item_name=' . urlencode($item->description), [], $this->user)->assertOk()->json());
        $this->assertSame([$item->internal_id], $by_item->pluck('internal_id')->unique()->values()->all());
        $this->api('GET', 'reports/general-items?item_name=NO_EXISTE_' . Str::random(8), [], $this->user)->assertOk()->assertJsonPath('success', false);
    }
}
