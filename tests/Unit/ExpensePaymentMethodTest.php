<?php

namespace Tests\Unit;

use App\Models\Tenant\PaymentMethodType;
use Modules\Expense\Models\ExpenseMethodType;
use Modules\Expense\Models\ExpensePayment;
use Tests\TestCase;

/**
 * Los gastos nuevos solo traen payment_method_type_id: el PDF, el detalle y
 * finanzas leian expense_method_type->description y fallaban con null.
 */
class ExpensePaymentMethodTest extends TestCase
{
    public function test_gasto_nuevo_usa_el_catalogo_comun(): void
    {
        $payment = new ExpensePayment();
        $payment->setRelation('payment_method_type', new PaymentMethodType(['description' => 'Yape']));
        $payment->setRelation('expense_method_type', null);
        $this->assertSame('Yape', $payment->method_description);
    }

    public function test_gasto_antiguo_usa_su_catalogo(): void
    {
        $payment = new ExpensePayment();
        $payment->setRelation('payment_method_type', null);
        $payment->setRelation('expense_method_type', new ExpenseMethodType(['description' => 'CAJA GENERAL']));
        $this->assertSame('CAJA GENERAL', $payment->method_description);
    }

    public function test_sin_metodo_no_falla(): void
    {
        $payment = new ExpensePayment();
        $payment->setRelation('payment_method_type', null);
        $payment->setRelation('expense_method_type', null);
        $this->assertSame('', $payment->method_description);
    }
}
