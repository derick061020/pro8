<?php

namespace App\Services\Crud;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\PaymentMethodType;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Reglas de los métodos de pago, compartidas por el panel web
 * (Modules\Sale\...\PaymentMethodTypeController) y la API CRUD
 * (Tenant\Api\Crud\PaymentMethodTypeController):
 *
 *  - el código (id, char(2)) es interno: se asigna solo al crear desde el 11
 *    (nextAvailableId) y no cambia al editar;
 *  - un crédito no es medio de pago: no entra al cajón ni cobra ni paga;
 *  - un medio sin uso (ni cobrar ni pagar) queda inactivo;
 *  - el destino es un solo valor (destination_rule): any | type:<tipo> |
 *    account:<id>; el efectivo (goes_to_cash_drawer) siempre es "any";
 *  - la cuenta (o el tipo) tiene que servir para todo lo marcado.
 */
class PaymentMethodTypeCrudService
{
    /** Códigos con significado incrustado en el sistema: no se eliminan */
    public const SYSTEM_IDS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'];

    /**
     * Relaciones de pagos/movimientos que usan el método (ver el modelo).
     */
    protected const USAGE_RELATIONS = [
        'document_payments', 'sale_note_payments', 'purchase_payments', 'quotation_payments',
        'contract_payments', 'income_payments', 'cash_transactions', 'technical_service_payments',
        'purchase_settlement_payments', 'expense_payments',
    ];

    /**
     * Aplica los datos y guarda. Devuelve el mensaje de error si una regla lo
     * impide (sin guardar nada) o null si se guardó.
     *
     * $input lleva los campos del formulario completo: description, is_credit,
     * number_days, goes_to_cash_drawer, use_for_income, use_for_expense,
     * destination_rule y, opcionalmente, is_active y el resto de fillable.
     */
    public function save(PaymentMethodType $record, array $input): ?string
    {
        // El código es interno: nunca lo escribe el cliente
        unset($input['id']);
        $record->fill($input);

        // El código se asigna solo al crear y no se toca al editar.
        if (!$record->exists) {
            $record->id = PaymentMethodType::nextAvailableId();
            $record->sort_order = PaymentMethodType::nextSortOrder();

            if (!$record->id) {
                return 'No quedan códigos libres. Elimina o desactiva algún método de pago.';
            }
        }

        // Una condición de crédito no es una forma de cobro y no liquida en
        // ningún canal: se marca así para que no aparezca al registrar un pago.
        $record->is_payment_medium = !$this->bool($input, 'is_credit');
        // El efectivo va al cajón y no tiene cuenta de destino.
        $record->goes_to_cash_drawer = $record->is_payment_medium && $this->bool($input, 'goes_to_cash_drawer');
        // Una condición de pago no cobra ni paga.
        $record->use_for_income = $record->is_payment_medium && $this->bool($input, 'use_for_income');
        $record->use_for_expense = $record->is_payment_medium && $this->bool($input, 'use_for_expense');

        if ($record->hasNoUse()) {
            $record->is_active = false;
        }

        // Un solo control decide el destino: preguntar al cobrar, restringir a
        // un tipo de cuenta, o fijar una cuenta concreta. Nunca las dos cosas.
        $record->applyDestinationRule(
            $record->goes_to_cash_drawer ? 'any' : ($input['destination_rule'] ?? 'any')
        );

        // Una sola cuenta para cobrar y pagar: tiene que servir para todo lo
        // que se marcó.
        if ($message = $this->accountConflict($record)) {
            return $message;
        }

        $record->save();

        return null;
    }

    /**
     * Si la cuenta del método no sirve para lo que se marcó.
     *
     * El dinero entra y sale del mismo lugar, así que la cuenta tiene que poder
     * hacer las dos cosas: desde una pasarela no se paga, y a la tarjeta de la
     * empresa no se cobra.
     */
    public function accountConflict(PaymentMethodType $record): ?string
    {
        if ($record->goesToCashDrawer()) {
            return null;
        }

        $account = $record->default_destination_id
            ? BankAccount::find($record->default_destination_id)
            : null;
        $type = $account ? $account->getAccountType() : $record->allowed_destination_type;

        if (!$type) {
            return null;
        }

        $defaults = BankAccount::defaultUsesFor($type);
        $name = $account ? $account->description : (BankAccount::TYPES[$type] ?? $type);
        $receives = $account ? $account->receivesIncome() : $defaults['receives_income'];
        $pays = $account ? $account->allowsPayments() : $defaults['allows_payments'];

        if ($record->use_for_income && !$receives) {
            return "\"{$name}\" no recibe cobros. Desmarca \"Para cobrar\" o elige otra cuenta.";
        }

        if ($record->use_for_expense && !$pays) {
            return "\"{$name}\" no permite pagos. Desmarca \"Para pagar\" o elige otra cuenta.";
        }

        return null;
    }

    /**
     * Mensaje si el método no se puede eliminar; null si se puede.
     */
    public function inUseMessage(PaymentMethodType $record): ?string
    {
        if (in_array((string) $record->id, self::SYSTEM_IDS, true)) {
            return 'Los métodos de pago del 01 al 10 son del sistema y no se pueden eliminar. Desactívalo en su lugar.';
        }

        foreach (self::USAGE_RELATIONS as $relation) {
            try {
                if ($record->{$relation}()->exists()) {
                    return 'El método de pago tiene pagos registrados y no se puede eliminar. Desactívalo en su lugar.';
                }
            } catch (QueryException $e) {
                // Tabla de un módulo que este tenant no tiene: no hay pagos ahí
                if ((string) $e->getCode() !== '42S02') {
                    throw $e;
                }
            }
        }

        return null;
    }

    /**
     * Elimina el método. Devuelve el mensaje de error o null si se eliminó.
     */
    public function delete(PaymentMethodType $record): ?string
    {
        if ($message = $this->inUseMessage($record)) {
            return $message;
        }

        try {
            $record->delete();
        } catch (QueryException $e) {
            // Alguna otra tabla con clave foránea lo referencia
            if ((string) $e->getCode() === '23000') {
                return 'El Método de pago esta siendo usado por otros registros, no puede eliminar';
            }

            throw $e;
        }

        return null;
    }

    /**
     * Guarda el orden según la lista reordenada (10, 20, 30...).
     */
    public function setSortOrder(array $ids): void
    {
        DB::connection('tenant')->transaction(function () use ($ids) {
            foreach (array_values($ids) as $index => $id) {
                PaymentMethodType::where('id', (string) $id)->update([
                    'sort_order' => ($index + 1) * 10,
                ]);
            }
        });

        // update() masivo: no pasa por los eventos del modelo
        PaymentMethodType::flushCatalogCache();
    }

    /**
     * Logotipo del método. Se sube el archivo oficial de la marca: no se genera
     * ninguna aproximación, un logo parecido confunde más que las iniciales.
     */
    public function uploadLogo(PaymentMethodType $record, UploadedFile $file): PaymentMethodType
    {
        $name = Str::slug($record->description).'-'.$record->id.'.'.$file->getClientOriginalExtension();
        $file->move(public_path('logo/payment-methods'), $name);

        $record->logo = 'logo/payment-methods/'.$name;
        $record->save();

        return $record;
    }

    /**
     * Mismo criterio que $request->boolean().
     */
    protected function bool(array $input, string $key): bool
    {
        return filter_var($input[$key] ?? false, FILTER_VALIDATE_BOOLEAN);
    }
}
