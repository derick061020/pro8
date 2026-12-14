<?php

namespace Tests\Feature\Cash;

use App\Http\Controllers\Tenant\Api\CashController as ApiCashController;
use App\Http\Controllers\Tenant\CashController;
use App\Http\Resources\Tenant\CashCollection;
use App\Models\Tenant\Cash;
use App\Models\Tenant\Catalogs\Cache\CatalogCache;
use App\Models\Tenant\Configuration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Permisos del vendedor en caja (configurations.seller_does_cash_count y
 * seller_can_view_cash_balances).
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Cash/SellerCashPermissionsTest.php
 */
class SellerCashPermissionsTest extends CashTenantTestCase
{
    public function test_por_defecto_el_vendedor_hace_el_arqueo_y_ve_montos(): void
    {
        $this->setPermissions(true, true);
        $cash = $this->openCash(50);

        $summary = app(CashController::class)->closing_summary($cash->id);
        $this->assertTrue($summary['success']);

        $row = $this->listedRow($cash);
        $this->assertEquals(50, $row['beginning_balance']);
        $this->assertNotNull($row['final_balance']);
        $this->assertNotNull($row['total_theoretical']);

        // Cuenta de menos: queda el faltante que declaro.
        $response = app(CashController::class)->close($cash->id, Request::create('/', 'GET', [
            'counted_amount' => 45,
            'closing_notes' => 'faltan 5',
        ]));
        $this->assertTrue($response['success'], $response['message'] ?? '');

        $cash = $cash->fresh();
        $this->assertEquals(45, $cash->counted_amount);
        $this->assertEquals(-5, $cash->difference);
        $this->assertSame('faltan 5', $cash->closing_notes);
    }

    public function test_vendedor_sin_arqueo_cierra_y_se_registra_el_teorico(): void
    {
        $this->setPermissions(false, true);
        $cash = $this->openCash(50);

        // La pantalla de arqueo no se le muestra.
        $summary = app(CashController::class)->closing_summary($cash->id);
        $this->assertFalse($summary['success']);
        $this->assertArrayNotHasKey('data', $summary);

        // Aunque mande un conteo, se ignora: el contado es el teorico.
        $response = app(CashController::class)->close($cash->id, Request::create('/', 'GET', [
            'counted_amount' => 10,
            'closing_notes' => 'cualquier cosa',
        ]));
        $this->assertTrue($response['success'], $response['message'] ?? '');
        $this->assertSame('Caja cerrada. El arqueo se registró automáticamente.', $response['message']);

        $cash = $cash->fresh();
        $this->assertFalse((bool) $cash->state);
        $this->assertEquals(50, $cash->final_balance);
        $this->assertEquals(50, $cash->counted_amount);
        $this->assertEquals(0, $cash->difference);
        $this->assertTrue($cash->hasArqueo());
        $this->assertSame(CashController::AUTO_CASH_COUNT_NOTE, $cash->closing_notes);
    }

    public function test_cierre_por_api_sin_arqueo_tambien_es_automatico(): void
    {
        $this->setPermissions(false, true);
        $cash = $this->openCash(10);

        $response = app(ApiCashController::class)->close();

        $this->assertTrue($response['success'], $response['message'] ?? '');
        $cash = $cash->fresh();
        $this->assertFalse((bool) $cash->state);
        $this->assertEquals(10, $cash->counted_amount);
        $this->assertSame(CashController::AUTO_CASH_COUNT_NOTE, $cash->closing_notes);
    }

    public function test_el_admin_sigue_haciendo_el_arqueo_aunque_el_vendedor_no(): void
    {
        $this->setPermissions(false, false);
        $cash = $this->openCash(20);

        Auth::login($this->makeUser('admin'));

        $this->assertTrue(app(CashController::class)->closing_summary($cash->id)['success']);
        $this->assertEquals(20, $this->listedRow($cash)['beginning_balance']);

        $response = app(CashController::class)->close($cash->id, Request::create('/', 'GET', [
            'counted_amount' => 25,
            'closing_notes' => 'sobra',
        ]));
        $this->assertTrue($response['success'], $response['message'] ?? '');

        $cash = $cash->fresh();
        $this->assertEquals(5, $cash->difference);
        $this->assertSame('sobra', $cash->closing_notes);
    }

    public function test_vendedor_sin_permiso_no_recibe_valores_contables(): void
    {
        $this->setPermissions(true, false);
        $cash = $this->openCash(35);

        $row = $this->listedRow($cash);

        $this->assertNull($row['beginning_balance']);
        $this->assertNull($row['final_balance']);
        $this->assertNull($row['income']);
        $this->assertNull($row['total_theoretical']);
        $this->assertNull($row['difference']);
        $this->assertNull($row['difference_label']);
        $this->assertNull($row['counted_amount']);
        $this->assertNull($row['closing_notes']);
    }

    public function test_el_listado_web_expone_los_permisos(): void
    {
        $this->setPermissions(false, false);

        $settings = Configuration::CashReportSettings();

        $this->assertFalse($settings->seller_does_cash_count);
        $this->assertFalse($settings->seller_can_view_cash_balances);
    }

    protected function tearDown(): void
    {
        // La configuracion leida dentro de la transaccion queda en la cache de
        // catalogos; al revertir, el siguiente test la leeria vieja.
        if ($database = CatalogCache::currentDatabase()) {
            CatalogCache::flushTable($database, 'configurations');
        }
        parent::tearDown();
    }

    // ------------------------------------------------------------------ helpers

    private function setPermissions(bool $close, bool $balances): void
    {
        $configuration = Configuration::query()->first();
        $configuration->seller_does_cash_count = $close;
        $configuration->seller_can_view_cash_balances = $balances;
        $configuration->save();
    }

    private function listedRow(Cash $cash): array
    {
        $collection = new CashCollection(Cash::withOut(['cash_documents'])->where('id', $cash->id)->get());

        return $collection->toArray(request())->first();
    }
}
