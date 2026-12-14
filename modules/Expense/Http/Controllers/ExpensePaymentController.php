<?php
namespace Modules\Expense\Http\Controllers;

use App\Models\Tenant\PaymentMethodType;

use App\Http\Controllers\Controller;
use Modules\Expense\Http\Resources\ExpensePaymentCollection;
use Modules\Expense\Http\Requests\ExpensePaymentRequest;
use Modules\Expense\Models\Expense;
use Modules\Expense\Models\ExpenseMethodType;
use Modules\Expense\Models\ExpensePayment;
use Modules\Finance\Traits\FinanceTrait; 
use Modules\Finance\Traits\FilePaymentTrait; 
use Illuminate\Support\Facades\DB;

class ExpensePaymentController extends Controller
{

    use FinanceTrait, FilePaymentTrait;

    public function records($expense_id)
    {
        $records = ExpensePayment::with(['expense_method_type', 'global_payment.destination', 'payment_file'])->where('expense_id', $expense_id)->get();

        return new ExpensePaymentCollection($records);
    }

    public function tables()
    {
        return [
            // El mismo catalogo que los cobros, filtrado por "para pagar".
            'payment_method_types' => PaymentMethodType::getPaymentMethodTypes()
                ->filter(fn ($method) => $method->use_for_expense)
                ->values(),
            'payment_destinations' => $this->getPaymentDestinations()
        ];
    }

    public function Expense($expense_id)
    {
        $expense = Expense::find($expense_id);

        $total_paid = collect($expense->payments)->sum('payment');
        $total = $expense->total;
        $total_difference = round($total - $total_paid, 2);

        return [
            'number_full' => $expense->number_full,
            'total_paid' => $total_paid,
            'total' => $total,
            'total_difference' => $total_difference
        ];

    }


    public function store(ExpensePaymentRequest $request)
    {
        $id = $request->input('id');

        DB::connection('tenant')->transaction(function () use ($id, $request) {

            $record = ExpensePayment::firstOrNew(['id' => $id]);
            $record->fill($request->all());
            $this->assertNotDuplicatePayment($record, 'expense_id');
            
            // Clientes con el catalogo viejo: "1" era CAJA GENERAL.
            if(!$request->payment_method_type_id && $request->expense_method_type_id == 1){
                $request['payment_destination_id'] = 'cash';
            }

            $record->save();
            // El dinero sale: la coherencia se valida contra el origen.
            $this->createGlobalPayment($record, $request->all() + ['is_expense' => true]);
            $this->saveFiles($record, $request, 'expenses');

        });

        return [
            'success' => true,
            'message' => ($id)?'Pago editado con éxito':'Pago registrado con éxito'
        ];
    }

    public function destroy($id)
    {
        $item = ExpensePayment::findOrFail($id);
        $item->delete();

        return [
            'success' => true,
            'message' => 'Pago eliminado con éxito'
        ];
    }
 


}
