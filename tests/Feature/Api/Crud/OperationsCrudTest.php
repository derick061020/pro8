<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\Person;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\Quotation;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNotePayment;
use Illuminate\Support\Str;
use Modules\Expense\Models\Expense;
use Modules\Expense\Models\ExpensePayment;
use Modules\Expense\Models\ExpenseReason;
use Modules\Order\Models\OrderNote;

/**
 * Gastos, compras, notas de venta, cotizaciones y pedidos: edición no
 * monetaria, pagos, anulación y scoping por vendedor.
 */
class OperationsCrudTest extends CrudApiTestCase
{
    public function test_gasto_listar_ver_y_editar_sin_tocar_montos()
    {
        $expense = $this->makeExpense();
        $reason = ExpenseReason::create(['description' => 'TEST MOTIVO API']);

        $this->api('GET', 'expenses?date_start=' . date('Y-m-d'), [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.0.id', $expense->id);

        $this->api('PATCH', "expenses/{$expense->id}", [
            'expense_reason_id' => $reason->id,
            'number' => 'NRO-API',
            'total' => 999,
        ], $this->user)
            ->assertOk()
            ->assertJsonPath('data.expense_reason_id', $reason->id)
            ->assertJsonPath('data.number', 'NRO-API')
            ->assertJsonPath('data.total', 10);

        // Otro vendedor: 403; inexistente: 404
        $other = $this->makeUser('seller');
        $this->api('GET', "expenses/{$expense->id}", [], $other)->assertStatus(403);
        $this->api('PATCH', "expenses/{$expense->id}", ['number' => 'X'], $other)->assertStatus(403);
        $this->api('GET', 'expenses/999999999', [], $other)->assertStatus(404);
        // El admin ve todo
        $this->api('GET', "expenses/{$expense->id}")->assertOk()->assertJsonStructure(['data' => ['items', 'payments']]);
    }

    public function test_pagos_de_gasto_a_cuenta_bancaria()
    {
        $expense = $this->makeExpense(['total' => 50]);
        // Transferencia habilitada para pagos (las reglas de caja se prueban en tests/Feature/Cash)
        $this->configureMethod('04', null, null, ['use_for_expense' => true]);

        $created = $this->api('POST', "expenses/{$expense->id}/payments", [
            'date_of_payment' => date('Y-m-d'),
            'payment_method_type_id' => '04',
            'payment_destination_id' => $this->bank->id,
            'payment' => 20,
        ], $this->user)->assertStatus(201)
            ->assertJsonPath('data.summary.total_paid', 20)
            ->assertJsonPath('data.summary.total_difference', 30)
            ->assertJsonPath('data.payment.destination_id', $this->bank->id);

        $payment_id = $created->json('data.payment.id');
        $this->assertNotNull(ExpensePayment::find($payment_id)->global_payment);

        // Monto inválido: 422
        $this->api('POST', "expenses/{$expense->id}/payments", ['date_of_payment' => date('Y-m-d'), 'payment' => 0], $this->user)
            ->assertStatus(422);

        $this->api('GET', "expenses/{$expense->id}/payments", [], $this->user)->assertOk()->assertJsonCount(1, 'data.payments');

        $this->api('DELETE', "expense-payments/{$payment_id}", [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.summary.total_paid', 0);
        $this->assertNull(ExpensePayment::find($payment_id));
    }

    public function test_nota_de_venta_pagos_y_anulacion()
    {
        $this->openCash(0);
        $sale_note = $this->makeSaleNote(10);

        $created = $this->api('POST', "sale-notes/{$sale_note->id}/payments", [
            'date_of_payment' => date('Y-m-d'),
            'payment_method_type_id' => '01',
            'payment_destination_id' => 'cash',
            'payment' => 10,
        ], $this->user)->assertStatus(201)->assertJsonPath('data.summary.total_difference', 0);

        $this->assertTrue((bool) $sale_note->fresh()->total_canceled);
        $payment = SaleNotePayment::find($created->json('data.payment.id'));
        $this->assertNotNull($this->movementOf($payment), 'El cobro en efectivo no entró al libro de caja');

        $this->api('DELETE', "sale-note-payments/{$payment->id}", [], $this->user)->assertOk();
        $this->assertFalse((bool) $sale_note->fresh()->total_canceled);
        $this->assertNull($this->movementOf($payment));

        // Otro vendedor no la anula
        $this->api('POST', "sale-notes/{$sale_note->id}/void", [], $this->makeUser('seller'))->assertStatus(403);

        $this->api('POST', "sale-notes/{$sale_note->id}/void", [], $this->user)->assertOk()->assertJsonPath('data.state_type_id', '11');
        $this->api('POST', "sale-notes/{$sale_note->id}/void", [], $this->user)->assertStatus(409);
        $this->api('POST', "sale-notes/{$sale_note->id}/payments", [
            'date_of_payment' => date('Y-m-d'), 'payment_method_type_id' => '01', 'payment_destination_id' => 'cash', 'payment' => 1,
        ], $this->user)->assertStatus(409);
    }

    public function test_compra_permisos_anular_y_eliminar()
    {
        $purchase = $this->makePurchase();

        // Sin permiso annular_purchase: 403
        $this->user->forceFill(['annular_purchase' => false, 'delete_purchase' => false, 'edit_purchase' => true])->save();
        $this->api('POST', "purchases/{$purchase->id}/void", [], $this->user)->assertStatus(403);

        $this->api('PATCH', "purchases/{$purchase->id}", ['observation' => 'TEST OBS'], $this->user)
            ->assertOk()
            ->assertJsonPath('data.observation', 'TEST OBS');

        $this->user->forceFill(['annular_purchase' => true, 'delete_purchase' => true])->save();

        // Eliminar exige anular primero
        $this->api('DELETE', "purchases/{$purchase->id}", [], $this->user)->assertStatus(409);

        $this->api('POST', "purchases/{$purchase->id}/void", [], $this->user)->assertOk()->assertJsonPath('data.state_type_id', '11');
        $this->api('POST', "purchases/{$purchase->id}/void", [], $this->user)->assertStatus(409);

        $this->api('DELETE', "purchases/{$purchase->id}", [], $this->user)->assertOk();
        $this->assertNull(Purchase::find($purchase->id));

        // Las rutas del módulo siguen respondiendo (el {id} numérico no las captura)
        $this->api('GET', 'purchases/tables', [], $this->user)->assertOk();
    }

    public function test_cotizacion_estado_y_anulacion()
    {
        $quotation = $this->makeHeader(Quotation::class, ['prefix' => 'COT']);

        $this->api('POST', "quotations/{$quotation->id}/state", ['state_type_id' => '99'], $this->user)->assertStatus(422);
        $this->api('POST', "quotations/{$quotation->id}/state", ['state_type_id' => '05'], $this->user)
            ->assertOk()
            ->assertJsonPath('data.state_type_id', '05');

        $this->api('POST', "quotations/{$quotation->id}/void", [], $this->user)->assertOk()->assertJsonPath('data.state_type_id', '11');
        $this->api('POST', "quotations/{$quotation->id}/state", ['state_type_id' => '01'], $this->user)->assertStatus(409);
        $this->api('PUT', "quotations/{$quotation->id}", [], $this->user)->assertStatus(409);
    }

    public function test_pedido_ver_y_anular()
    {
        $order_note = $this->makeHeader(OrderNote::class, ['prefix' => 'PD']);

        $this->api('GET', "order-notes/{$order_note->id}", [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.id', $order_note->id)
            ->assertJsonStructure(['data' => ['items']]);

        $this->api('GET', "order-notes/{$order_note->id}", [], $this->makeUser('seller'))->assertStatus(403);

        // Validación de la edición (sin ítems)
        $this->api('PUT', "order-notes/{$order_note->id}", ['customer_id' => $order_note->customer_id], $this->user)->assertStatus(422);

        $this->api('POST', "order-notes/{$order_note->id}/void", [], $this->user)->assertOk()->assertJsonPath('data.state_type_id', '11');
        $this->api('POST', "order-notes/{$order_note->id}/void", [], $this->user)->assertStatus(409);

        // Rutas literales del módulo intactas
        $this->api('GET', 'order-notes/tables', [], $this->user)->assertOk();
    }

    public function test_cotizacion_y_pedido_se_editan_con_sus_items()
    {
        $item = \App\Models\Tenant\Item::where('unit_type_id', '!=', 'ZZ')->orderBy('id')->firstOrFail();
        $warehouse_id = \Modules\Inventory\Models\Warehouse::where('establishment_id', $this->user->establishment_id)->value('id');
        $line = fn ($quantity) => [
            'item_id' => $item->id,
            'item' => ['id' => $item->id, 'description' => $item->description, 'unit_type_id' => $item->unit_type_id, 'is_set' => false, 'presentation' => null],
            'warehouse_id' => $warehouse_id,
            'quantity' => $quantity,
            'unit_value' => 10,
            'unit_price' => 11.8,
            'price_type_id' => '01',
            'affectation_igv_type_id' => '10',
            'total_base_igv' => 10 * $quantity,
            'percentage_igv' => 18,
            'total_igv' => 1.8 * $quantity,
            'total_taxes' => 1.8 * $quantity,
            'total_value' => 10 * $quantity,
            'total' => 11.8 * $quantity,
        ];
        $header = fn ($quantity) => [
            'customer_id' => $this->customer()['customer_id'],
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'date_of_issue' => date('Y-m-d'),
            'total' => 11.8 * $quantity,
            'total_value' => 10 * $quantity,
            'total_taxed' => 10 * $quantity,
            'total_igv' => 1.8 * $quantity,
            'items' => [$line($quantity)],
            // campos que no se pueden cambiar por la API
            'number' => 999999,
            'user_id' => $this->admin->id,
        ];

        $quotation = $this->makeHeader(Quotation::class, ['prefix' => 'COT', 'number' => 123]);
        $this->api('PUT', "quotations/{$quotation->id}", $header(2), $this->user)
            ->assertOk()
            ->assertJsonPath('data.total', 23.6)
            ->assertJsonPath('data.items_count', 1);
        $quotation->refresh();
        $this->assertSame(123, (int) $quotation->number);
        $this->assertSame($this->user->id, (int) $quotation->user_id);

        $order_note = $this->makeHeader(OrderNote::class, ['prefix' => 'PD']);
        $this->api('PUT', "order-notes/{$order_note->id}", $header(3), $this->user)
            ->assertOk()
            ->assertJsonPath('data.total', 35.4)
            ->assertJsonPath('data.items.0.quantity', 3);

        // Cambiar la cantidad reemplaza la línea (su stock se revierte y se vuelve a registrar)
        $line_id = $order_note->items()->value('id');
        $this->api('PUT', "order-notes/{$order_note->id}", array_merge($header(1), ['items' => [array_merge($line(1), ['id' => $line_id])]]), $this->user)
            ->assertOk()
            ->assertJsonPath('data.items.0.quantity', 1);
        $this->assertSame(1, $order_note->items()->count());
        $this->assertEquals(-1.0, round((float) $order_note->fresh()->inventory_kardex()->sum('quantity'), 4), 'El kardex del pedido no quedó en la cantidad editada');
    }

    // ------------------------------------------------------------------ fixtures

    protected function supplier(): Person
    {
        return Person::where('type', 'suppliers')->orderBy('id')->first() ?: Person::orderBy('id')->firstOrFail();
    }

    protected function makeExpense(array $attributes = []): Expense
    {
        $supplier = $this->supplier();

        $expense = new Expense();
        $expense->forceFill(array_merge([
            'user_id' => $this->user->id,
            'soap_type_id' => '01',
            'expense_type_id' => \Modules\Expense\Models\ExpenseType::value('id'),
            'establishment_id' => $this->user->establishment_id,
            'supplier_id' => $supplier->id,
            'supplier' => ['name' => $supplier->name, 'number' => $supplier->number],
            'currency_type_id' => 'PEN',
            'external_id' => Str::uuid()->toString(),
            'state_type_id' => '05',
            'number' => 'TEST-' . random_int(1000, 9999),
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'exchange_rate_sale' => 1,
            'total' => 10,
        ], $attributes))->save();

        $expense->items()->create(['description' => 'TEST ITEM', 'total' => $expense->total]);

        return $expense->fresh();
    }

    protected function makeSaleNote(float $total): SaleNote
    {
        $sale_note = new SaleNote();
        $sale_note->forceFill(array_merge($this->headerFields($total), $this->customer(), [
            'prefix' => 'NV',
            'series' => 'NV01',
            'number' => random_int(100000, 999999),
        ]))->save();

        return $sale_note->fresh();
    }

    protected function makePurchase(): Purchase
    {
        $supplier = $this->supplier();

        $purchase = new Purchase();
        $purchase->forceFill([
            'user_id' => $this->user->id,
            'external_id' => Str::uuid()->toString(),
            'establishment_id' => $this->user->establishment_id,
            'soap_type_id' => '01',
            'state_type_id' => '01',
            'group_id' => '01',
            'document_type_id' => '01',
            'series' => 'FTST',
            'number' => random_int(1000, 99999),
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'supplier_id' => $supplier->id,
            'supplier' => ['name' => $supplier->name, 'number' => $supplier->number],
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'total' => 0,
        ])->save();

        return $purchase->fresh();
    }

    protected function makeHeader(string $class, array $attributes)
    {
        $record = new $class();
        $record->forceFill(array_merge($this->headerFields(10), $this->customer(), $attributes))->save();

        return $record->fresh();
    }
}
