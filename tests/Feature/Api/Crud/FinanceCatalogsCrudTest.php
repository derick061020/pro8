<?php

namespace Tests\Feature\Api\Crud;

use Illuminate\Support\Str;
use Modules\Expense\Models\ExpenseMethodType;
use Modules\Expense\Models\ExpensePayment;
use Modules\Expense\Models\ExpenseReason;
use Modules\Expense\Models\ExpenseType;
use Modules\Finance\Models\IncomeReason;
use Modules\Finance\Models\IncomeType;

/**
 * Catálogos de gastos e ingresos: tipos de gasto, métodos de gasto, motivos de
 * gasto, motivos y tipos de ingreso. Cada uno: alta (fila en la tabla), 422 con
 * el campo, ver, buscar, editar (fila cambiada), en uso → 409 sin borrar,
 * borrar (fila eliminada) y 404 en ver/editar/borrar.
 */
class FinanceCatalogsCrudTest extends CrudApiTestCase
{
    public function test_tipos_de_gasto_crud_completo_y_en_uso()
    {
        $description = 'TEST TIPO GASTO ' . Str::random(5);

        $this->api('POST', 'expense-types', [])->assertStatus(422)->assertJsonValidationErrors('description', 'message');

        $id = $this->api('POST', 'expense-types', ['description' => $description])
            ->assertStatus(201)
            ->assertJsonPath('data.description', $description)
            ->json('data.id');
        $this->assertSame($description, ExpenseType::find($id)->description);

        $this->api('GET', "expense-types/{$id}")->assertOk()->assertJsonPath('data.id', $id);
        $this->api('GET', 'expense-types?search=' . urlencode($description))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $id);

        $this->api('PUT', "expense-types/{$id}", ['description' => $description . ' X'])->assertOk();
        $this->assertSame($description . ' X', ExpenseType::find($id)->description);

        // Usado por un gasto: 409 y la fila sigue
        $expense = $this->newExpense(['expense_type_id' => $id]);
        $this->api('DELETE', "expense-types/{$id}")->assertStatus(409)->assertJsonPath('success', false);
        $this->assertNotNull(ExpenseType::find($id));

        $expense->items()->delete();
        $expense->delete();
        $this->api('DELETE', "expense-types/{$id}")->assertOk()->assertJsonPath('data.id', $id);
        $this->assertNull(ExpenseType::find($id));

        $this->api('GET', "expense-types/{$id}")->assertStatus(404);
        $this->api('PUT', "expense-types/{$id}", ['description' => 'X'])->assertStatus(404);
        $this->api('DELETE', "expense-types/{$id}")->assertStatus(404);
    }

    public function test_metodos_de_gasto_crud_completo_y_en_uso()
    {
        $description = 'TEST METODO GASTO ' . Str::random(5);

        $this->api('POST', 'expense-method-types', ['has_card' => 'no-booleano'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['description', 'has_card'], 'message');

        $id = $this->api('POST', 'expense-method-types', ['description' => $description, 'has_card' => true])
            ->assertStatus(201)
            ->json('data.id');
        $this->assertTrue((bool) ExpenseMethodType::find($id)->has_card);

        $this->api('GET', "expense-method-types/{$id}")->assertOk()->assertJsonPath('data.description', $description);
        $this->api('GET', 'expense-method-types?search=' . urlencode($description))->assertOk()->assertJsonPath('data.0.id', $id);

        // Edición parcial: solo has_card, la descripción se conserva
        // (has_card sale como 0/1: el modelo no tiene el cast de boolean)
        $patched = $this->api('PATCH', "expense-method-types/{$id}", ['has_card' => false])
            ->assertOk()
            ->assertJsonPath('data.description', $description);
        $this->assertFalse((bool) $patched->json('data.has_card'));
        $this->assertFalse((bool) ExpenseMethodType::find($id)->has_card);

        // Usado por un pago de gasto: 409
        $expense = $this->newExpense();
        $payment = new ExpensePayment();
        $payment->forceFill([
            'expense_id' => $expense->id,
            'expense_method_type_id' => $id,
            'date_of_payment' => date('Y-m-d'),
            'payment' => 5,
        ])->save();
        $this->api('DELETE', "expense-method-types/{$id}")->assertStatus(409);
        $this->assertNotNull(ExpenseMethodType::find($id));

        ExpensePayment::whereKey($payment->id)->delete();
        $this->api('DELETE', "expense-method-types/{$id}")->assertOk();
        $this->assertNull(ExpenseMethodType::find($id));
        $this->api('GET', "expense-method-types/{$id}")->assertStatus(404);
    }

    public function test_motivos_de_gasto_alta_ver_y_editar()
    {
        $description = 'TEST MOTIVO GASTO ' . Str::random(5);

        $this->api('POST', 'expense-reasons', ['description' => str_repeat('x', 300)])
            ->assertStatus(422)
            ->assertJsonValidationErrors('description', 'message');

        $id = $this->api('POST', 'expense-reasons', ['description' => $description])->assertStatus(201)->json('data.id');
        $this->assertSame($description, ExpenseReason::find($id)->description);

        $this->api('GET', "expense-reasons/{$id}")->assertOk()->assertJsonPath('data.description', $description);

        $this->api('PUT', "expense-reasons/{$id}", ['description' => 'TEST MOTIVO EDITADO ' . $id])
            ->assertOk()
            ->assertJsonPath('data.description', 'TEST MOTIVO EDITADO ' . $id);
        $this->assertSame('TEST MOTIVO EDITADO ' . $id, ExpenseReason::find($id)->description);

        $this->api('DELETE', "expense-reasons/{$id}")->assertOk();
        $this->assertNull(ExpenseReason::find($id));
        $this->api('PUT', "expense-reasons/{$id}", ['description' => 'X'])->assertStatus(404);
    }

    public function test_motivos_de_ingreso_crud_completo_y_en_uso()
    {
        $description = 'TEST MOTIVO INGRESO ' . Str::random(5);

        $this->api('POST', 'income-reasons', [])->assertStatus(422)->assertJsonValidationErrors('description', 'message');

        $id = $this->api('POST', 'income-reasons', ['description' => $description])->assertStatus(201)->json('data.id');
        $this->assertSame($description, IncomeReason::find($id)->description);

        $this->api('GET', "income-reasons/{$id}")->assertOk()->assertJsonPath('data.id', $id);
        $this->api('GET', 'income-reasons?search=' . urlencode($description))->assertOk()->assertJsonPath('data.0.id', $id);

        $this->api('PUT', "income-reasons/{$id}", ['description' => $description . ' X'])->assertOk();
        $this->assertSame($description . ' X', IncomeReason::find($id)->description);

        $income = $this->newIncome(['income_reason_id' => $id]);
        $this->api('DELETE', "income-reasons/{$id}")->assertStatus(409);
        $this->assertNotNull(IncomeReason::find($id));

        $income->items()->delete();
        $income->delete();
        $this->api('DELETE', "income-reasons/{$id}")->assertOk();
        $this->assertNull(IncomeReason::find($id));
        $this->api('GET', "income-reasons/{$id}")->assertStatus(404);
        $this->api('DELETE', "income-reasons/{$id}")->assertStatus(404);
    }

    public function test_tipos_de_ingreso_crud_completo_y_en_uso()
    {
        $description = 'TEST TIPO INGRESO ' . Str::random(5);

        $this->api('POST', 'income-types', ['description' => ''])->assertStatus(422)->assertJsonValidationErrors('description', 'message');

        $id = $this->api('POST', 'income-types', ['description' => $description])->assertStatus(201)->json('data.id');
        $this->assertSame($description, IncomeType::find($id)->description);

        $this->api('GET', "income-types/{$id}")->assertOk()->assertJsonPath('data.description', $description);
        $this->api('GET', 'income-types?search=' . urlencode($description))->assertOk()->assertJsonPath('data.0.id', $id);

        $this->api('PATCH', "income-types/{$id}", ['description' => $description . ' X'])->assertOk();
        $this->assertSame($description . ' X', IncomeType::find($id)->description);

        $income = $this->newIncome(['income_type_id' => $id]);
        $this->api('DELETE', "income-types/{$id}")->assertStatus(409);
        $this->assertNotNull(IncomeType::find($id));

        $income->items()->delete();
        $income->delete();
        $this->api('DELETE', "income-types/{$id}")->assertOk();
        $this->assertNull(IncomeType::find($id));
        $this->api('PUT', "income-types/{$id}", ['description' => 'X'])->assertStatus(404);
    }

    public function test_catalogos_de_finanzas_los_usa_tambien_un_vendedor()
    {
        // No son de configuración: el vendedor lista igual que el admin
        $this->api('GET', 'expense-types', [], $this->user)->assertOk()->assertJsonPath('success', true);
        $this->api('GET', 'income-types', [], $this->user)->assertOk();
        $this->api('GET', 'expense-method-types', [], $this->user)->assertOk();
        $this->api('GET', 'income-reasons', [], $this->user)->assertOk();
        $this->api('GET', 'expense-reasons', [], $this->user)->assertOk();
    }
}
