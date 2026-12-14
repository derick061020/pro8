<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\BankAccount;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Catálogos de solo lectura (GET /api/catalogs/*, CatalogLookupController).
 */
class CatalogLookupTest extends CrudApiTestCase
{
    /**
     * Todas las rutas de catálogos (literal: el guardián de rutas busca cada
     * URI en los tests). districts exige province_id y va con su filtro.
     */
    private const ROUTES = [
        'catalogs/document-types',
        'catalogs/identity-document-types',
        'catalogs/affectation-igv-types',
        'catalogs/operation-types',
        'catalogs/credit-note-types',
        'catalogs/debit-note-types',
        'catalogs/price-types',
        'catalogs/system-isc-types',
        'catalogs/charge-discount-types',
        'catalogs/currency-types',
        'catalogs/unit-types',
        'catalogs/attribute-types',
        'catalogs/state-types',
        'catalogs/detraction-types',
        'catalogs/detraction-payment-methods',
        'catalogs/retention-types',
        'catalogs/perception-types',
        'catalogs/payment-method-types',
        'catalogs/payment-destinations',
        'catalogs/payment-conditions',
        'catalogs/banks',
        'catalogs/card-brands',
        'catalogs/transfer-reason-types',
        'catalogs/transport-mode-types',
        'catalogs/related-document-types',
        'catalogs/countries',
        'catalogs/departments',
        'catalogs/provinces',
        'catalogs/districts?province_id=1501',
        'catalogs/person-types',
        'catalogs/price-labels',
        'catalogs/inventory-transactions',
    ];

    /** Catálogos que se filtran por activo (cada fila trae `active`) */
    private const FILTERED_BY_ACTIVE = [
        'catalogs/document-types',
        'catalogs/identity-document-types',
        'catalogs/affectation-igv-types',
        'catalogs/operation-types',
        'catalogs/credit-note-types',
        'catalogs/debit-note-types',
        'catalogs/price-types',
        'catalogs/system-isc-types',
        'catalogs/charge-discount-types',
        'catalogs/currency-types',
        'catalogs/unit-types',
        'catalogs/attribute-types',
        'catalogs/detraction-types',
        'catalogs/detraction-payment-methods',
        'catalogs/payment-conditions',
        'catalogs/banks',
        'catalogs/card-brands',
        'catalogs/transfer-reason-types',
        'catalogs/transport-mode-types',
        'catalogs/countries',
        'catalogs/departments',
        'catalogs/provinces',
        'catalogs/districts?province_id=1501',
        'catalogs/price-labels',
    ];

    protected function setUp(): void
    {
        parent::setUp();

        // La caché de catálogos vive en Redis: no debe guardar filas que el
        // rollBack del test va a borrar.
        config(['tenant.catalog_cache' => false]);
    }

    private function tenant()
    {
        return DB::connection('tenant');
    }

    public function test_sin_token_responde_401()
    {
        foreach (self::ROUTES as $uri) {
            $this->app['auth']->forgetGuards();

            $this->withHeaders(['Accept' => 'application/json'])
                ->getJson('/api/' . $uri)
                ->assertStatus(401);
        }
    }

    public function test_cada_catalogo_responde_lista_con_id_y_descripcion()
    {
        foreach (self::ROUTES as $uri) {
            $response = $this->api('GET', $uri)->assertOk();

            $this->assertTrue($response->json('success'), $uri);
            $this->assertIsArray($response->json('data'), $uri);
            $this->assertNull($response->json('pagination'), "{$uri} no pagina");

            foreach ($response->json('data') as $row) {
                $this->assertArrayHasKey('id', $row, $uri);
                $this->assertArrayHasKey('description', $row, $uri);
            }
        }

        // El vendedor también puede leerlos
        $this->api('GET', 'catalogs/unit-types', [], $this->user)->assertOk();
    }

    public function test_por_defecto_solo_vienen_activos()
    {
        foreach (self::FILTERED_BY_ACTIVE as $uri) {
            foreach ($this->api('GET', $uri)->assertOk()->json('data') as $row) {
                $this->assertTrue($row['active'], "{$uri}: {$row['id']} está inactivo");
            }
        }
    }

    public function test_all_incluye_inactivos()
    {
        $this->tenant()->table('cat_unit_types')->insert(['id' => 'ZZT', 'active' => false, 'symbol' => 'zzt', 'description' => 'TEST UNIDAD INACTIVA']);
        $bank_id = $this->tenant()->table('banks')->insertGetId(['description' => 'TEST BANCO INACTIVO ' . Str::random(4), 'active' => false]);
        $this->tenant()->table('payment_conditions')->insert(['id' => 'ZT', 'name' => 'TEST CREDITO INACTIVO', 'days' => 15, 'is_locked' => false, 'is_active' => false]);

        $cases = [
            'catalogs/unit-types' => 'ZZT',
            'catalogs/banks' => $bank_id,
            'catalogs/payment-conditions' => 'ZT',
        ];

        foreach ($cases as $uri => $id) {
            $this->assertNotContains($id, $this->api('GET', $uri)->json('data.*.id'), $uri);

            $all = collect($this->api('GET', $uri . '?all=1')->assertOk()->json('data'));
            $row = $all->firstWhere('id', $id);
            $this->assertNotNull($row, "{$uri}?all=1 debe traer el inactivo");
            $this->assertFalse($row['active']);
        }
    }

    public function test_filtros_de_ubigeo()
    {
        $provinces = $this->api('GET', 'catalogs/provinces?department_id=15')->assertOk()->json('data');
        $this->assertNotEmpty($provinces);
        $this->assertSame(['15'], array_values(array_unique(array_column($provinces, 'department_id'))));
        $this->assertContains('1501', array_column($provinces, 'id'));

        $districts = $this->api('GET', 'catalogs/districts?province_id=1501')->assertOk()->json('data');
        $this->assertNotEmpty($districts);
        $this->assertSame(['1501'], array_values(array_unique(array_column($districts, 'province_id'))));
        $this->assertContains('150101', array_column($districts, 'id'));

        // Sin provincia no lista los 1800+ distritos
        $this->api('GET', 'catalogs/districts')->assertStatus(422);

        $this->assertContains('15', $this->api('GET', 'catalogs/departments')->json('data.*.id'));
        $this->assertContains('PE', $this->api('GET', 'catalogs/countries')->json('data.*.id'));
    }

    public function test_destinos_de_pago_son_los_que_aceptan_los_pagos()
    {
        // Sin caja abierta: solo cuentas, sin 'cash'
        $ids = $this->api('GET', 'catalogs/payment-destinations')->assertOk()->json('data.*.id');
        $this->assertNotContains('cash', $ids);
        $this->assertContains($this->bank->id, $ids);
        $this->assertContains($this->company_card->id, $ids);

        // Con caja abierta del usuario aparece 'cash' con su caja
        $cash = $this->openCash(0, $this->admin);
        $data = collect($this->api('GET', 'catalogs/payment-destinations')->json('data'));
        $row = $data->firstWhere('id', 'cash');
        $this->assertNotNull($row);
        $this->assertSame($cash->id, $row['cash_id']);
        $this->assertSame('cash', $row['type']);

        // for=income deja fuera la tarjeta de la empresa (paga, no cobra)
        $income = $this->api('GET', 'catalogs/payment-destinations?for=income')->json('data.*.id');
        $this->assertNotContains($this->company_card->id, $income);
        $this->assertContains($this->wallet->id, $income);
        $this->assertContains('cash', $income);

        // currency_type_id: la cuenta en dólares solo con USD
        $usd = $this->makeAccount(BankAccount::TYPE_BANK, 'TEST BCP USD', ['currency_type_id' => 'USD']);
        $this->assertNotContains($usd->id, $this->api('GET', 'catalogs/payment-destinations?currency_type_id=PEN')->json('data.*.id'));
        $this->assertContains($usd->id, $this->api('GET', 'catalogs/payment-destinations?currency_type_id=USD')->json('data.*.id'));
    }

    public function test_metodos_de_pago_activos_y_filtro_por_uso()
    {
        $data = collect($this->api('GET', 'catalogs/payment-method-types')->assertOk()->json('data'));
        $this->assertNotEmpty($data);
        $active_ids = $this->tenant()->table('payment_method_types')->where('is_active', true)->pluck('id')->map(fn($id) => (string) $id)->sort()->values()->all();
        $this->assertSame($active_ids, $data->pluck('id')->sort()->values()->all());

        foreach ($this->api('GET', 'catalogs/payment-method-types?for=expense')->json('data') as $row) {
            $this->assertTrue($row['use_for_expense']);
        }
    }

    public function test_filtros_de_tipo()
    {
        foreach ($this->api('GET', 'catalogs/charge-discount-types?type=discount&level=item')->json('data') as $row) {
            $this->assertSame('discount', $row['type']);
            $this->assertSame('item', $row['level']);
        }

        foreach ($this->api('GET', 'catalogs/detraction-types?operation_type_id=1004')->json('data') as $row) {
            $this->assertSame('1004', $row['operation_type_id']);
        }

        $sale = $this->api('GET', 'catalogs/document-types?use=sale')->json('data.*.id');
        $this->assertEmpty(array_diff($sale, ['01', '03', '80']));

        $reasons = $this->api('GET', 'catalogs/inventory-transactions?type=output')->json('data');
        foreach ($reasons as $row) {
            $this->assertSame('output', $row['type']);
            // Los automáticos (venta, compra...) no se ofrecen
            $this->assertNotContains($row['id'], ['01', '02', '11', '16', '21', '100', '101', '102']);
        }
    }
}
