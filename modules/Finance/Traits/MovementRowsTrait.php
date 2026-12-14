<?php

namespace Modules\Finance\Traits;

use App\Models\Tenant\CashMovement;
use App\Models\Tenant\TransferAccountPayment;
use App\Services\Tenant\CashLedger;
use Carbon\Carbon;
use Modules\Finance\Models\GlobalPayment;

/**
 * Filas del reporte de movimientos y transacciones (listado y excel).
 *
 * Los importes en soles salen del libro de caja: el movimiento guarda el monto
 * convertido al cambio del dia del cobro. Los pagos que no estan en el libro
 * (cuentas bancarias, transferencias) se convierten con la misma regla.
 */
trait MovementRowsTrait
{

    /** amount_pen del libro por "payment_type#payment_id". */
    private $ledger_amounts = [];

    /** @var CashLedger|null */
    private $movement_ledger = null;


    /**
     * Lee de una vez el importe en soles que el libro registro para cada pago.
     *
     * @param  \Illuminate\Support\Collection $global_payments
     * @return void
     */
    protected function preloadLedgerAmounts($global_payments)
    {
        collect($global_payments)
            ->filter(function ($row) {
                return $row instanceof GlobalPayment && $row->payment_type !== TransferAccountPayment::class;
            })
            ->groupBy('payment_type')
            ->each(function ($rows, $payment_type) {
                CashMovement::where('source_type', $payment_type)
                    ->whereIn('source_id', $rows->pluck('payment_id')->all())
                    ->get(['source_type', 'source_id', 'amount_pen'])
                    ->each(function ($movement) {
                        $this->ledger_amounts[$movement->source_type.'#'.$movement->source_id] = (float) $movement->amount_pen;
                    });
            });
    }


    /**
     * @param  GlobalPayment $row
     * @param  string $date_format  formato de la columna Fecha
     * @return array
     */
    protected function movementRow(GlobalPayment $row, string $date_format)
    {
        $data_person = $row->data_person;
        $type_movement = $row->type_movement;
        $payment = $row->payment;
        $record = $payment->associated_record_payment;
        $is_transfer = $payment instanceof TransferAccountPayment;
        $instance_type_description = $row->instance_type_description;
        $document_type = $this->getDocumentTypeDescription($row);
        $amount = $is_transfer ? $payment->amount * 1 : $this->amountPen($row, $payment, $record);
        $moment = $this->movementMoment($row, $payment, $is_transfer);

        $destinationArray = $row->getDestinationWithCci();
        // Caja no tiene descripcion y en billeteras el nombre es la descripcion
        $destinationName = implode(' - ', array_unique(array_filter([$destinationArray['name'], $destinationArray['description']])));

        $person_name = $data_person->name;
        $person_number = $data_person->number;
        $numberFull = $record->number_full ?? null;
        if ($row->instance_type == 'bank_loan_payment') {
            $person_name = $person_name->description;
            $document_type = $row->instance_type_description;
            $person_number = '';
            $numberFull = $record->getNumberFull();
        }

        $input = '-';
        $output = $input;

        if ($type_movement == 'input') {
            $input = number_format($amount, 2, ".", "");
        } else {
            $output = number_format($amount, 2, ".", "");
        }
        if ($is_transfer) {
            $person_name = $destinationArray['name'] ?: '-';
            $person_number = $destinationArray['cci'] ?: '-';
            if ($amount < 0) {
                // banco destino
                $output = number_format(abs($amount), 2, ".", "");
                $input = '-';
            } else {
                // banco de origen
                $input = number_format(abs($amount), 2, ".", "");
                $output = '-';
            }
            $instance_type_description = 'Transferencia Bancaria';
        }

        return [
            'payments' => $payment->payment,
            'document_type' => $document_type,
            'id' => $row->id,
            'destination_description' => $row->destination_description,
            'destination_array' => $destinationArray,
            'destination_name' => $destinationName,
            'date_of_payment_class' => get_class($payment),
            'date_of_payment' => $moment ? $moment->format($moment->format('H:i:s') === '00:00:00' ? explode(' ', $date_format)[0] : $date_format) : null,
            // Orden cronologico del saldo, independiente del formato de Fecha
            'sort_date' => $moment ? $moment->format('Y-m-d H:i:s') : null,
            'payment_method_type_description' => $this->getPaymentMethodTypeDescription($row),
            'reference' => $payment->reference,
            'total' => $amount,
            'number_full' => $numberFull,
            'currency_type_id' => $record->currency_type_id ?? 'PEN',
            'document_type_description' => $this->getDocumentTypeDescription($row),
            'person_name' => $person_name,
            'person_number' => $person_number,
            'instance_type' => $row->instance_type,
            'instance_type_description' => $instance_type_description,
            'user_id' => $row->user_id,
            'user_name' => optional($row->user)->name,
            'type_movement' => $type_movement,
            'input' => $input,
            'output' => $output,
            'items' => $this->getItems($row),
        ];
    }


    /**
     * Ordena las filas por fecha y les pone el saldo acumulado del periodo.
     *
     * @param  array $rows  filas de movementRow()
     * @return array
     */
    protected function withRunningBalance(array $rows)
    {
        usort($rows, function ($a, $b) {
            return [$a['sort_date'], $a['id']] <=> [$b['sort_date'], $b['id']];
        });

        $balance = 0;
        foreach ($rows as $key => &$row) {
            $balance += (float) ($row['input'] === '-' ? 0 : $row['input']) - (float) ($row['output'] === '-' ? 0 : $row['output']);
            $row['index'] = $key + 1;
            $row['balance'] = number_format($balance, 2, ".", "");
        }

        return $rows;
    }


    /**
     * Importe en soles: el del libro si el pago esta en el; si no, al cambio
     * del dia del pago, como lo registra el libro.
     *
     * @return float
     */
    private function amountPen(GlobalPayment $row, $payment, $record)
    {
        $key = $row->payment_type.'#'.$row->payment_id;
        if (array_key_exists($key, $this->ledger_amounts)) {
            return $this->ledger_amounts[$key];
        }

        $amount = $payment->payment * 1;
        $currency = $record->currency_type_id ?? 'PEN';
        if ($currency === 'PEN') {
            return $amount;
        }

        $this->movement_ledger = $this->movement_ledger ?: app(CashLedger::class);
        $date = $payment->date_of_payment ? Carbon::parse($payment->date_of_payment)->format('Y-m-d') : null;
        $rate = $this->movement_ledger->rateOnDate($date) ?: (float) ($record->exchange_rate_sale ?? 0);

        return round($rate > 0 ? $amount * $rate : $amount, 2);
    }


    /**
     * Fecha del pago (la que usa el filtro del periodo) con la hora en que se
     * registro, si fue el mismo dia. Las transferencias tienen su propia fecha.
     *
     * @return Carbon|null
     */
    private function movementMoment(GlobalPayment $row, $payment, bool $is_transfer)
    {
        if ($is_transfer) {
            return $payment->date_of_movement ? Carbon::parse($payment->date_of_movement) : null;
        }

        $registered = $row->created_at ? Carbon::parse($row->created_at) : null;
        if (!$payment->date_of_payment) {
            return $registered;
        }

        $date = Carbon::parse($payment->date_of_payment)->startOfDay();
        if ($registered && $registered->isSameDay($date)) {
            return $registered;
        }

        return $date;
    }


    public function getPaymentMethodTypeDescription(GlobalPayment $row)
    {
        $payment_method_type_description = '';

        if ($row->payment->payment_method_type) {
            $payment_method_type_description = $row->payment->payment_method_type->description;
        } elseif ($row->payment->expense_method_type) {
            $payment_method_type_description = optional($row->payment)->method_description;
        }

        return $payment_method_type_description;
    }

    public function getDocumentTypeDescription(GlobalPayment $row)
    {
        $document_type = '';

        if ($row->payment->associated_record_payment) {
            if ($row->payment->associated_record_payment->document_type) {
                $document_type = $row->payment->associated_record_payment->document_type->description;
            } elseif (isset($row->payment->associated_record_payment->prefix)) {
                $document_type = $row->payment->associated_record_payment->prefix;
            }
        }

        return $document_type;
    }

    public function getItems(GlobalPayment $row)
    {
        if (in_array($row->instance_type, ['expense', 'income', 'bank_loan_payment'])) {
            return $row->payment->associated_record_payment->items->transform(function ($row) {
                return [
                    'description' => $row->description,
                ];
            });
        }

        return [];
    }

}
