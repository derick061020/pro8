<?php

namespace Modules\Expense\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Models\Tenant\BankAccount;

/**
 * Class BankLoanRequest
 *
 * @package Modules\Expense\Http\Requests
 * @mixin  FormRequest
 */
class BankLoanRequest extends FormRequest
{

    public function authorize()
    {
        return true;
    }

    public function rules()
    {

        return [
            /*
            'bank_id' => [
                'required',
            ],
            */
            'loan_reason_id' => [
                'required',
            ],
            'number' => [
                // 'required_if:expense_type_id,"1", "2", "3"',
                'nullable',
            ],
            'bank_account_id' => [
                'required',
            ],
            'date_of_issue' => [
                'required',
            ],
            'fee' => [
                'required',
            ],
        ];
    }

    /**
     * Reglas que dependen de varios campos.
     *
     * - El préstamo se recibe en una cuenta bancaria, no en una billetera
     *   (Yape, Plin), pasarela o tarjeta.
     * - Las cuotas deben sumar el total del préstamo (tolerancia de 1 céntimo).
     */
    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $accountId = $this->input('bank_account_id');
            if ($accountId) {
                $account = BankAccount::find($accountId);
                if ($account && $account->getAccountType() !== BankAccount::TYPE_BANK) {
                    $validator->errors()->add(
                        'bank_account_id',
                        'El préstamo debe recibirse en una cuenta bancaria.'
                    );
                }
            }

            $fees = $this->input('fee');
            if (is_array($fees) && count($fees) > 0) {
                $total = round((float) $this->input('total', 0), 2);
                $sum = round(array_sum(array_map(function ($fee) {
                    return (float) ($fee['amount'] ?? 0);
                }, $fees)), 2);

                // Se compara en céntimos enteros: en coma flotante 100 - 99.99
                // da 0.0100000000005 y rechazaría la tolerancia de 1 céntimo.
                if (abs((int) round($sum * 100) - (int) round($total * 100)) > 1) {
                    $validator->errors()->add(
                        'fee',
                        'Las cuotas suman ' . number_format($sum, 2, '.', '')
                        . ' y el total del préstamo es ' . number_format($total, 2, '.', '') . '.'
                    );
                }
            }
        });
    }
}
