<?php

namespace App\Http\Resources\Tenant\Api\Crud;

use Illuminate\Http\Resources\Json\JsonResource;
use Modules\Expense\Models\Expense;

/**
 * Gasto (Expense) o ingreso (Income) para la API. Con detail() incluye sus
 * ítems y pagos.
 */
class FinanceRecordResource extends JsonResource
{
    /** @var bool */
    protected $detail = false;

    public function detail(bool $detail = true): self
    {
        $this->detail = $detail;

        return $this;
    }

    public function toArray($request)
    {
        $is_expense = $this->resource instanceof Expense;

        $data = [
            'id' => $this->id,
            'external_id' => $this->external_id,
            // income.number es entera: el contrato la expone como texto, igual que en gastos
            'number' => $this->number === null ? null : (string) $this->number,
            'number_full' => $this->number_full === null ? null : (string) $this->number_full,
            'date_of_issue' => optional($this->date_of_issue)->format('Y-m-d'),
            'time_of_issue' => $this->time_of_issue,
            'state_type_id' => $this->state_type_id,
            'state_type_description' => optional($this->state_type)->description,
            'currency_type_id' => $this->currency_type_id,
            'exchange_rate_sale' => (float) $this->exchange_rate_sale,
            'total' => (float) $this->total,
            'user_id' => $this->user_id,
            'establishment_id' => $this->establishment_id,
        ];

        if ($is_expense) {
            $data += [
                'expense_type_id' => $this->expense_type_id,
                'expense_type_description' => optional($this->expense_type)->description,
                'expense_reason_id' => $this->expense_reason_id,
                'expense_reason_description' => optional($this->expense_reason)->description,
                'supplier_id' => $this->supplier_id,
                'supplier' => $this->supplier ? [
                    'name' => $this->supplier->name ?? null,
                    'number' => $this->supplier->number ?? null,
                ] : null,
            ];
        } else {
            $data += [
                'income_type_id' => $this->income_type_id,
                'income_type_description' => optional($this->income_type)->description,
                'income_reason_id' => $this->income_reason_id,
                'income_reason_description' => optional($this->income_reason)->description,
                'customer' => $this->customer,
            ];
        }

        if (!$this->detail) {
            return $data;
        }

        return array_merge($data, [
            'items' => $this->items->map(fn ($row) => [
                'id' => $row->id,
                'description' => $row->description,
                'total' => (float) $row->total,
            ])->values(),
            'payments' => $this->payments->map(fn ($row) => [
                'id' => $row->id,
                'date_of_payment' => optional($row->date_of_payment)->format('Y-m-d'),
                'payment_method_type_id' => $row->payment_method_type_id,
                'payment_method_type_description' => optional($row->payment_method_type)->description,
                'destination_description' => optional($row->global_payment)->destination_description,
                'reference' => $row->reference,
                'payment' => (float) $row->payment,
            ])->values(),
        ]);
    }
}
