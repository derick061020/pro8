<?php

namespace Tests\Feature\Api\Crud;

use Illuminate\Support\Str;
use Modules\Dispatch\Models\Driver;
use Modules\Expense\Models\Expense;
use Modules\Expense\Models\ExpenseReason;

/**
 * Catálogos simples: marcas, motivos de gasto, conductores, categorías y
 * cuentas bancarias.
 */
class CatalogCrudTest extends CrudApiTestCase
{
    public function test_sin_token_responde_401()
    {
        $this->app['auth']->forgetGuards();

        $this->withHeaders(['Accept' => 'application/json'])
            ->getJson('/api/brands')
            ->assertStatus(401);
    }

    public function test_crud_completo_de_marcas()
    {
        $name = 'TEST MARCA ' . Str::random(6);

        $created = $this->api('POST', 'brands', ['name' => $name])
            ->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', $name);
        $id = $created->json('data.id');

        // Nombre repetido: 422
        $this->api('POST', 'brands', ['name' => $name])->assertStatus(422);

        $this->api('GET', "brands/{$id}")->assertOk()->assertJsonPath('data.id', $id);

        $this->api('GET', 'brands?search=' . urlencode($name))
            ->assertOk()
            ->assertJsonPath('data.0.id', $id)
            ->assertJsonStructure(['success', 'data', 'pagination' => ['next_cursor', 'has_more']]);

        $this->api('PUT', "brands/{$id}", ['name' => $name . ' X'])
            ->assertOk()
            ->assertJsonPath('data.name', $name . ' X');

        $this->api('DELETE', "brands/{$id}")->assertOk();
        $this->api('GET', "brands/{$id}")->assertStatus(404)->assertJsonPath('success', false);
    }

    public function test_paginacion_por_cursor()
    {
        $prefix = 'TEST PAG ' . Str::random(5);
        foreach (range(1, 3) as $i) {
            ExpenseReason::create(['description' => "{$prefix} {$i}"]);
        }

        $first = $this->api('GET', 'expense-reasons?limit=2&search=' . urlencode($prefix))->assertOk();
        $this->assertCount(2, $first->json('data'));
        $this->assertTrue($first->json('pagination.has_more'));

        $second = $this->api('GET', 'expense-reasons?limit=2&search=' . urlencode($prefix) . '&cursor=' . $first->json('pagination.next_cursor'))->assertOk();
        $this->assertCount(1, $second->json('data'));
        $this->assertFalse($second->json('pagination.has_more'));
    }

    public function test_motivo_en_uso_no_se_elimina()
    {
        $reason = ExpenseReason::create(['description' => 'TEST MOTIVO EN USO']);
        $this->makeExpense(['expense_reason_id' => $reason->id]);

        $this->api('DELETE', "expense-reasons/{$reason->id}")
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->assertNotNull(ExpenseReason::find($reason->id));
    }

    public function test_conductor_por_defecto_es_unico_y_edicion_parcial()
    {
        $payload = fn ($number) => [
            'identity_document_type_id' => '1',
            'number' => $number,
            'name' => 'TEST CONDUCTOR ' . $number,
            'license' => 'Q' . $number,
            'telephone' => '999999999',
            'is_default' => true,
        ];

        $first = $this->api('POST', 'drivers', $payload((string) random_int(10000000, 49999999)))->assertStatus(201);
        $second = $this->api('POST', 'drivers', $payload((string) random_int(50000000, 99999999)))->assertStatus(201);

        $this->assertFalse((bool) Driver::find($first->json('data.id'))->is_default);
        $this->assertTrue((bool) Driver::find($second->json('data.id'))->is_default);

        // Solo cambia el teléfono: el resto se conserva y la validación del web pasa
        $this->api('PATCH', 'drivers/' . $second->json('data.id'), ['telephone' => '911111111'])
            ->assertOk()
            ->assertJsonPath('data.telephone', '911111111')
            ->assertJsonPath('data.name', $second->json('data.name'));

        // Número repetido (regla unique del web)
        $this->api('PUT', 'drivers/' . $first->json('data.id'), ['number' => $second->json('data.number')])
            ->assertStatus(422);
    }

    public function test_categoria_se_edita_pero_el_alta_sigue_en_mobile_app()
    {
        $category = \Modules\Item\Models\Category::create(['name' => 'TEST CAT ' . Str::random(5)]);

        $this->api('PUT', "categories/{$category->id}", ['name' => 'TEST CAT EDITADA ' . $category->id])
            ->assertOk()
            ->assertJsonPath('data.name', 'TEST CAT EDITADA ' . $category->id);

        $this->api('DELETE', "categories/{$category->id}")->assertOk();
    }

    public function test_cuenta_con_pagos_no_se_elimina()
    {
        $this->api('POST', 'bank-accounts', [
            'type' => 'wallet',
            'description' => 'TEST BILLETERA API',
            'number' => '987654321',
            'currency_type_id' => 'PEN',
            'initial_balance' => 0,
            'show_in_documents' => true,
        ])->assertStatus(201)
            ->assertJsonPath('data.bank_id', null)
            ->assertJsonPath('data.show_in_documents', false);

        // $this->bank recibe un pago: ya no se puede borrar
        $expense = $this->makeExpense(['total' => 10]);
        $payment = $expense->payments()->create([
            'date_of_payment' => date('Y-m-d'),
            'payment_method_type_id' => '01',
            'payment' => 10,
        ]);
        $payment->global_payment()->create([
            'user_id' => $this->user->id,
            'soap_type_id' => '01',
            'destination_id' => $this->bank->id,
            'destination_type' => \App\Models\Tenant\BankAccount::class,
        ]);

        $this->api('DELETE', "bank-accounts/{$this->bank->id}")->assertStatus(409);
    }

    protected function makeExpense(array $attributes = []): Expense
    {
        $supplier = \App\Models\Tenant\Person::where('type', 'suppliers')->orderBy('id')->first()
            ?: \App\Models\Tenant\Person::orderBy('id')->firstOrFail();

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

        return $expense->fresh();
    }
}
