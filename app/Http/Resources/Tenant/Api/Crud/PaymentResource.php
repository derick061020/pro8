<?php

namespace App\Http\Resources\Tenant\Api\Crud;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Pago de un gasto, compra o nota de venta (ExpensePayment, PurchasePayment,
 * SaleNotePayment) con su destino (caja, cuenta) desde global_payments.
 */
class PaymentResource extends JsonResource
{
    public function toArray($request)
    {
        $global_payment = $this->global_payment;

        return [
            'id' => $this->id,
            'date_of_payment' => optional($this->date_of_payment)->format('Y-m-d'),
            'payment_method_type_id' => $this->payment_method_type_id,
            'payment_method_type_description' => optional($this->payment_method_type)->description,
            'destination_type' => $global_payment ? class_basename($global_payment->destination_type) : null,
            'destination_id' => $global_payment ? $global_payment->destination_id : null,
            'destination_description' => $global_payment ? $global_payment->destination_description : null,
            'reference' => $this->reference,
            'payment' => (float) $this->payment,
        ];
    }
}
