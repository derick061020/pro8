<?php

namespace Tests\Feature\Api\Legacy\Billing;

use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\User;
use Illuminate\Support\Str;

/**
 * Compras por la API anterior (carpeta 9, rutas que no son de
 * routes/api-crud.php). Payload con la forma de Buho app
 * (purchase-payload-builder.ts).
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Billing/PurchasesLegacyApiTest.php
 */
class PurchasesLegacyApiTest extends LegacyBillingTestCase
{
    private function supplier(string $identity = '6'): Person
    {
        return Person::create([
            'type' => 'suppliers',
            'identity_document_type_id' => $identity,
            'number' => $identity === '6' ? '20' . random_int(100000000, 999999999) : (string) random_int(40000000, 49999999),
            'name' => 'TEST PROVEEDOR API ' . Str::upper(Str::random(5)),
            'country_id' => 'PE',
            'email' => 'proveedor@example.test',
        ]);
    }

    private function purchasePayload(Item $item, float $quantity, float $price, ?Person $supplier = null, array $line = []): array
    {
        $lines = [$this->appLine($item, $quantity, $price, $line)];

        return array_merge($this->appTotals($lines), [
            'document_type_id' => '01',
            'series' => 'F' . random_int(100, 999),
            'number' => (string) random_int(1000, 99999),
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'date_of_due' => date('Y-m-d'),
            'supplier_id' => ($supplier ?: $this->supplier())->id,
            'total_perception' => 0,
            'items' => $lines,
            'charges' => [],
            'discounts' => [],
            'attributes' => [],
            'guides' => [],
            'payments' => [],
        ]);
    }

    public function test_registrar_compra_ingresa_stock_y_kardex_en_el_almacen_del_usuario()
    {
        $item = $this->newItem(5);
        $warehouse = $this->userWarehouseId();
        $supplier = $this->supplier();

        $response = $this->api('POST', 'purchases', $this->purchasePayload($item, 4, 11.8, $supplier), $this->user)
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.supplier.id', $supplier->id)
            ->assertJsonPath('data.total', 47.2)
            ->assertJsonStructure(['data' => ['id', 'state_type_id', 'number_full', 'external_id', 'filename', 'print_a4', 'print_ticket']]);

        $purchase = Purchase::findOrFail($response->json('data.id'));
        $this->assertSame($this->user->id, (int) $purchase->user_id);
        $this->assertSame($this->user->establishment_id, (int) $purchase->establishment_id);
        $this->assertSame('01', $purchase->group_id);
        $this->assertCount(1, $purchase->items);
        $this->assertEquals(9, $this->stockOf($item->id, $warehouse));
        $this->assertEquals(9, $this->kardexSum($item->id, $warehouse));

        // Con almacén explícito en la línea
        $this->api('POST', 'purchases', $this->purchasePayload($item, 1, 11.8, $supplier, ['warehouse_id' => $warehouse]), $this->user)->assertOk();
        $this->assertEquals(10, $this->stockOf($item->id, $warehouse));

        $this->api('GET', "purchase/find/{$purchase->id}", [], $this->user)->assertOk()
            ->assertJsonPath('data.series', $purchase->series);
        $this->api('GET', 'purchase/find/999999999', [], $this->user)->assertStatus(404);

        $this->api('POST', 'purchase/email', ['id' => $purchase->id, 'email' => 'proveedor@example.test'], $this->user)
            ->assertOk()->assertJsonPath('success', true);
    }

    public function test_validaciones_no_crean_la_compra()
    {
        $before = $this->counts(['purchases', 'purchase_items', 'inventory_kardex']);

        $this->api('POST', 'purchases', [], $this->user)->assertStatus(422);
        $payload = $this->purchasePayload($this->newItem(1), 1, 10);
        $payload['number'] = 'ABC';
        $this->api('POST', 'purchases', $payload, $this->user)->assertStatus(422);

        $after = $this->counts(['purchases', 'purchase_items']);
        $this->assertSame(['purchases' => $before['purchases'], 'purchase_items' => $before['purchase_items']], $after);
    }

    public function test_listados_por_vendedor()
    {
        $other = $this->makeUser('seller');
        $item = $this->newItem(0);
        $supplier = $this->supplier();
        $mine = $this->api('POST', 'purchases', $this->purchasePayload($item, 1, 10, $supplier), $this->user)->assertOk()->json('data.id');
        $theirs = $this->api('POST', 'purchases', $this->purchasePayload($item, 1, 10, $supplier), $other)->assertOk()->json('data.id');

        $this->api('GET', "purchase/find/{$theirs}", [], $this->user)->assertStatus(404);

        $scroll = $this->api('GET', "purchases/records-scroll?limit=100&supplier_id={$supplier->id}", [], $this->user)->assertOk()
            ->assertJsonPath('success', true)->assertJsonStructure(['data', 'pagination' => ['next_cursor', 'has_more']]);
        $this->assertSame([$mine], collect($scroll->json('data'))->pluck('id')->all());
        $this->assertCount(2, $this->api('GET', "purchases/records-scroll?supplier_id={$supplier->id}", [], $this->admin)->json('data'));
        $this->api('GET', "purchases/records-scroll?supplier_id={$supplier->id}&date_start=2000-01-01&date_end=2000-01-02", [], $this->admin)
            ->assertOk()->assertJsonCount(0, 'data');

        $records = collect($this->api('GET', 'purchases/records', [], $this->user)->assertOk()->json('data'))->pluck('id');
        $this->assertTrue($records->contains($mine));
        $this->assertFalse($records->contains($theirs), 'purchases/records no muestra compras de otro vendedor');
    }

    public function test_tablas_y_proveedores()
    {
        $this->assertNotEmpty($this->api('GET', 'purchases/tables')->assertOk()->json('document_types_invoice'));

        $item_tables = $this->api('GET', 'purchases/item-tables')->assertOk()->assertJsonStructure(['items', 'affectation_igv_types']);
        $this->assertLessThanOrEqual(2, count($item_tables->json('items')));

        $this->assertLessThanOrEqual(20, count($this->api('GET', 'purchases/suppliers')->assertOk()->json()));
        $this->assertLessThanOrEqual(20, count($this->api('GET', 'purchases/table/suppliers')->assertOk()->json()));
        $this->assertSame([], $this->api('GET', 'purchases/table/otra')->assertOk()->json());

        $ruc = $this->supplier('6');
        $dni = $this->supplier('1');
        $dni->name = $ruc->name . ' DNI';
        $dni->save();
        $customer = $this->rucCustomer();
        $customer->name = $ruc->name . ' CLIENTE';
        $customer->save();

        $for_invoice = collect($this->api('GET', 'purchases/search-suppliers?document_type_id=01&input=' . urlencode($ruc->name))->assertOk()->json());
        $this->assertTrue($for_invoice->pluck('id')->contains($ruc->id));
        $this->assertFalse($for_invoice->pluck('id')->contains($dni->id), 'Para factura solo proveedores con RUC');
        $this->assertFalse($for_invoice->pluck('id')->contains($customer->id), 'Un cliente no aparece como proveedor');

        $scroll = collect($this->api('GET', 'purchases/suppliers-scroll?document_type_id=01&input=' . urlencode($ruc->name))
            ->assertOk()->assertJsonPath('success', true)->json('data'));
        $this->assertSame([$ruc->id], $scroll->pluck('id')->all());
    }
}
