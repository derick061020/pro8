<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\BankAccountRequest;
use App\Models\Tenant\BankAccount;
use App\Models\Tenant\PaymentMethodType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Modules\Finance\Models\GlobalPayment;

/**
 * CRUD API de cuentas bancarias, billeteras y pasarelas (destinos de cobro).
 * Solo administradores. Mismas reglas que Tenant\BankAccountController.
 *
 * Eliminar se bloquea (409) si la cuenta ya recibió o pagó dinero: el web la
 * borraba igual (global_payments no tiene FK) y los pagos quedaban sin destino
 * en Finanzas y en el libro de caja.
 */
class BankAccountController extends CatalogCrudController
{
    protected $feminine = true;

    protected $searchColumns = ['description', 'number'];

    protected $requestClass = BankAccountRequest::class;

    public function __construct()
    {
        $this->adminOnly();
    }

    protected function model(): string
    {
        return BankAccount::class;
    }

    protected function fields(): array
    {
        return [
            'type', 'bank_id', 'description', 'number', 'currency_type_id', 'cci', 'status',
            'initial_balance', 'show_in_documents', 'establishment_id', 'receives_income', 'allows_payments',
        ];
    }

    protected function label(): string
    {
        return 'Cuenta';
    }

    protected function filterIndex($query, Request $request): void
    {
        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        if ($request->has('status')) {
            $query->where('status', (int) $request->input('status'));
        }
    }

    protected function beforeSave(Model $record, Request $request): void
    {
        // Una pasarela o una billetera no pertenecen a un banco. Las cuentas
        // bancarias y las billeteras digitales (Yape, Plin) sí se pueden
        // imprimir en comprobantes si el usuario lo activa.
        if ($record->getAccountType() !== BankAccount::TYPE_BANK) {
            $record->bank_id = null;
            if ($record->getAccountType() !== BankAccount::TYPE_WALLET) {
                $record->show_in_documents = false;
            }
        }
    }

    protected function present(Model $record): array
    {
        return array_merge(parent::present($record), [
            'bank_description' => optional($record->bank)->description,
            'type_description' => BankAccount::TYPES[$record->getAccountType()] ?? null,
        ]);
    }

    protected function inUseMessage(Model $record): ?string
    {
        $has_movements = GlobalPayment::where('destination_type', BankAccount::class)
            ->where('destination_id', $record->id)
            ->exists();

        if ($has_movements) {
            return 'La cuenta tiene pagos registrados, no se puede eliminar. Desactívala (status = 0) en su lugar.';
        }

        if (PaymentMethodType::where('default_destination_id', (string) $record->id)->exists()) {
            return 'La cuenta es el destino por defecto de un método de pago, no se puede eliminar.';
        }

        return null;
    }
}
