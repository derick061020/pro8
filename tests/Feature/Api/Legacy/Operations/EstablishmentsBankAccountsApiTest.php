<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Series;
use Illuminate\Support\Str;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * Rutas v2 de la app (MobileApp) de establecimientos y cuentas bancarias que
 * no son del CRUD estándar: establecimientos con sus series, cambio de
 * establecimiento del usuario, cuentas con scroll infinito y cuentas que se
 * imprimen en el PDF.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Operations/EstablishmentsBankAccountsApiTest.php
 */
class EstablishmentsBankAccountsApiTest extends CrudApiTestCase
{
    use LegacyOperationsFixtures;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpLegacyFixtures();
    }

    protected function tearDown(): void
    {
        $this->tearDownLegacyFixtures();
        parent::tearDown();
    }

    public function test_establecimientos_con_series_y_cambio_de_establecimiento_del_usuario()
    {
        [$establishment] = $this->shiftedEstablishment();
        $boleta = new Series();
        $boleta->forceFill(['establishment_id' => $establishment->id, 'document_type_id' => '03', 'number' => 'B' . random_int(700, 799)])->save();
        $guide = new Series();
        $guide->forceFill(['establishment_id' => $establishment->id, 'document_type_id' => '09', 'number' => 'T' . random_int(700, 799)])->save();
        $credit = new Series();
        $credit->forceFill(['establishment_id' => $establishment->id, 'document_type_id' => '07', 'number' => 'BC' . random_int(10, 99)])->save();

        $data = $this->api('GET', 'establishments/series', [], $this->user)->assertOk()->assertJsonPath('success', true)->json('data');
        $row = collect($data['establishments'])->firstWhere('id', $establishment->id);
        $this->assertNotNull($row, 'establishments/series no lista el establecimiento');
        $this->assertSame($establishment->description, $row['description']);
        $numbers = collect($row['series'])->pluck('number')->all();
        $this->assertContains($boleta->number, $numbers);
        $this->assertContains($guide->number, $numbers);
        $this->assertNotContains($credit->number, $numbers, 'Solo series de factura, boleta, NV y guías');
        $this->assertArrayNotHasKey('establishment_id', $row['series'][0]);
        $this->assertArrayHasKey('default_document_types', $data);

        // El usuario cambia su establecimiento
        $this->api('POST', 'establishments/change-user', ['establishment_id' => $establishment->id], $this->user)
            ->assertOk()->assertJsonPath('success', true);
        $this->assertSame($establishment->id, (int) $this->user->fresh()->establishment_id);

        $this->api('POST', 'establishments/change-user', ['establishment_id' => 999999999], $this->user)->assertStatus(422);
        $this->assertSame($establishment->id, (int) $this->user->fresh()->establishment_id);
    }

    public function test_cuentas_bancarias_con_scroll_y_filtros()
    {
        $token = 'TESTSCROLL' . Str::upper(Str::random(5));
        $accounts = collect(range(1, 3))->map(fn ($i) => $this->makeAccount(BankAccount::TYPE_BANK, "{$token} {$i}", ['show_in_documents' => $i !== 3]));
        $inactive = $this->makeAccount(BankAccount::TYPE_BANK, "{$token} INACTIVA", ['status' => 0]);

        // Primera página: las más recientes primero
        $page = $this->api('GET', "bank-accounts/records-scroll?input={$token}&limit=2")->assertOk()->assertJsonPath('success', true);
        $this->assertSame([$inactive->id, $accounts[2]->id], collect($page->json('data'))->pluck('id')->all());
        $this->assertTrue($page->json('pagination.has_more'));
        $cursor = $page->json('pagination.next_cursor');
        $this->assertNotNull($cursor);

        // Siguiente página con el cursor
        $next = $this->api('GET', "bank-accounts/records-scroll?input={$token}&limit=2&cursor={$cursor}")->assertOk();
        $this->assertSame([$accounts[1]->id, $accounts[0]->id], collect($next->json('data'))->pluck('id')->all());
        $this->assertFalse($next->json('pagination.has_more'));
        $this->assertNull($next->json('pagination.next_cursor'));

        $active = collect($this->api('GET', "bank-accounts/records-scroll?input={$token}&status=1")->assertOk()->json('data'))->pluck('id')->all();
        $this->assertNotContains($inactive->id, $active);
        $this->assertCount(3, $active);

        $in_documents = collect($this->api('GET', "bank-accounts/records-scroll?input={$token}&show_in_documents=false&status=1")->json('data'))->pluck('id')->all();
        $this->assertSame([$accounts[2]->id], $in_documents);

        $row = collect($page->json('data'))->firstWhere('id', $accounts[2]->id);
        $this->assertSame("{$token} 3", $row['description']);
        $this->assertSame(1, $row['status']);
        $this->assertNotNull($row['bank_description']);
    }

    public function test_cuentas_para_el_pdf_segun_establecimiento_del_usuario()
    {
        [$establishment] = $this->shiftedEstablishment();
        $this->user->forceFill(['establishment_id' => $establishment->id])->save();

        $general = $this->makeAccount(BankAccount::TYPE_BANK, 'TEST PDF GENERAL', ['show_in_documents' => true, 'establishment_id' => null]);
        $mine = $this->makeAccount(BankAccount::TYPE_BANK, 'TEST PDF LOCAL', ['show_in_documents' => true, 'establishment_id' => $establishment->id]);
        $other = $this->makeAccount(BankAccount::TYPE_BANK, 'TEST PDF OTRO LOCAL', ['show_in_documents' => true, 'establishment_id' => $this->admin->establishment_id]);
        $hidden = $this->makeAccount(BankAccount::TYPE_BANK, 'TEST PDF OCULTA', ['show_in_documents' => false]);
        $wallet = $this->makeAccount(BankAccount::TYPE_WALLET, 'TEST PDF YAPE', ['show_in_documents' => true]);
        $gateway = $this->makeAccount(BankAccount::TYPE_GATEWAY, 'TEST PDF NIUBIZ', ['show_in_documents' => true]);

        $configuration = Configuration::first();
        $configuration->forceFill(['select_establishment_bank_account' => true])->save();
        $ids = collect($this->api('GET', 'bank-accounts/for-pdf', [], $this->user)->assertOk()->assertJsonPath('success', true)->json('data'))->pluck('id')->all();
        $this->assertContains($general->id, $ids);
        $this->assertContains($mine->id, $ids);
        $this->assertNotContains($other->id, $ids, 'Con cuentas por establecimiento no sale la de otro local');
        $this->assertNotContains($hidden->id, $ids);
        $this->assertContains($wallet->id, $ids, 'Cuentas bancarias y billeteras digitales');
        $this->assertNotContains($gateway->id, $ids, 'Pasarelas no se imprimen en comprobantes');

        $configuration->forceFill(['select_establishment_bank_account' => false])->save();
        $ids = collect($this->api('GET', 'bank-accounts/for-pdf', [], $this->user)->assertOk()->json('data'))->pluck('id')->all();
        $this->assertContains($other->id, $ids);
        $this->assertNotContains($hidden->id, $ids);
    }
}
