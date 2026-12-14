<?php

namespace App\Services\Crud;

use App\Models\Tenant\ExchangeRate;
use App\Services\Tenant\CashLedger;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Modules\ApiPeruDev\Data\ServiceData;
use Modules\Expense\Http\Controllers\ExpenseController;
use Modules\Expense\Http\Requests\ExpenseRequest;
use Modules\Expense\Models\Expense;
use Modules\Finance\Http\Controllers\IncomeController;
use Modules\Finance\Http\Requests\IncomeRequest;
use Modules\Finance\Models\Income;

/**
 * Registrar y anular gastos e ingresos diversos. Lo usan la API CRUD
 * (POST /api/expenses, /api/incomes y .../{id}/void) y la app
 * (POST /api/finances/{expense|income}, MobileApp FinanceController).
 *
 * No duplica reglas: delega en los controladores web (ExpenseController e
 * IncomeController del módulo), que crean el registro, sus pagos y su pago
 * global con las reglas de caja de FinanceTrait (efectivo a la caja abierta,
 * cuenta de la moneda y del establecimiento, sobrepagos...). Lo propio de este
 * servicio es preparar la entrada como lo hacía la app:
 *  - id siempre null: crear nunca edita un registro existente;
 *  - catálogo viejo de métodos de gasto (expense_method_type_id) traducido al común;
 *  - tipo de cambio del día cuando no viene o viene 0 (la app manda 0).
 *
 * Errores: las reglas de caja llegan como CashRuleException o Exception con
 * mensaje para el usuario (la API CRUD las responde 409); un tipo de cambio
 * que no se puede resolver es ValidationException (422).
 */
class FinanceRecordCrudService
{
    /**
     * @throws Exception
     */
    public function storeExpense(Request $request): Expense
    {
        // La app manda el catalogo viejo de gastos (1 CAJA GENERAL...). El
        // formulario web ya usa el comun y el controlador dejo de traducirlo:
        // sin esto el pago quedaba sin metodo y sin destino.
        $payments = collect($request->input('payments', []))->map(function ($row) {
            $legacy = (string) ($row['expense_method_type_id'] ?? '');

            if (empty($row['payment_method_type_id']) && $legacy !== '') {
                $row['payment_method_type_id'] = CashLedger::LEGACY_EXPENSE_METHODS[$legacy] ?? null;
            }

            if (empty($row['payment_destination_id']) && $legacy === '1') {
                $row['payment_destination_id'] = 'cash';
            }

            return $row;
        })->all();

        $request->merge([
            'id' => null,
            'payments' => $payments,
            'exchange_rate_sale' => $this->exchangeRateSale($request),
        ]);

        // El controlador web exige su propio FormRequest; la validacion fuerte
        // ya corrio en FinanceExpenseRequest, asi que solo se convierte el tipo.
        $result = app(ExpenseController::class)->store(ExpenseRequest::createFrom($request));

        return $this->created($result, Expense::class);
    }

    /**
     * @throws Exception
     */
    public function storeIncome(Request $request): Income
    {
        $request->merge([
            'id' => null,
            'customer' => trim((string) $request->input('customer')) ?: '-',
            'exchange_rate_sale' => $this->exchangeRateSale($request),
        ]);

        $result = app(IncomeController::class)->store(IncomeRequest::createFrom($request));

        return $this->created($result, Income::class);
    }

    /**
     * Anula el gasto con la lógica web (bloquea si pertenece a una caja cerrada
     * del usuario; el observador saca sus pagos del libro de caja).
     *
     * @return array respuesta web {success, message, data?}
     */
    public function voidExpense(Expense $expense): array
    {
        if ($expense->state_type_id === '11') {
            return ['success' => false, 'message' => 'El gasto ya está anulado.'];
        }

        return app(ExpenseController::class)->voided($expense->id);
    }

    /**
     * Anula el ingreso con la lógica web. Igual que en el web, no se bloquea por
     * caja cerrada: el libro de caja deja la reversión pendiente y la refleja en
     * la siguiente caja del cajero (VoidableRecordObserver).
     *
     * @return array respuesta web {success, message}
     */
    public function voidIncome(Income $income): array
    {
        if ($income->state_type_id === '11') {
            return ['success' => false, 'message' => 'El ingreso ya está anulado.'];
        }

        return app(IncomeController::class)->voided($income->id);
    }

    /**
     * Datos de impresión que la app recibe al registrar: PDF A4 público
     * print/{income|expense}/{external_id}.
     */
    public function printData($record): array
    {
        $type = $record instanceof Expense ? 'expense' : 'income';

        return [
            'external_id' => $record->external_id,
            'number' => $record->number,
            'print_url' => url("print/{$type}/{$record->external_id}"),
        ];
    }

    /**
     * Tipo de cambio a guardar. Si no viene o es 0 (Buho app manda 0), el del
     * día de emisión: primero el registrado en exchange_rates (lo llena el web al
     * elegir la fecha); en soles, sin registro del día, 1 (los montos no se
     * convierten y se evita una consulta externa); en otra moneda se consulta
     * el servicio (ServiceData::exchange, el mismo del formulario web) y, si no
     * hay ninguno, 422 pidiendo exchange_rate_sale.
     *
     * Antes, sin el campo, la base respondía "doesn't have a default value".
     *
     * @throws ValidationException
     */
    public function exchangeRateSale(Request $request): float
    {
        $rate = (float) $request->input('exchange_rate_sale');
        if ($rate > 0) {
            return $rate;
        }

        $date = (string) ($request->input('date_of_issue') ?: date('Y-m-d'));

        $local = ExchangeRate::query()->where('date', $date)->where('sale', '>', 1)->value('sale');
        if ($local) {
            return (float) $local;
        }

        if (($request->input('currency_type_id') ?: 'PEN') === 'PEN') {
            return 1.0;
        }

        $sale = 0.0;
        try {
            $sale = (float) ((new ServiceData())->exchange($date)['sale'] ?? 0);
        } catch (\Throwable $e) {
            // Sin servicio externo: se pide el tipo de cambio abajo
        }

        if ($sale > 1) {
            return $sale;
        }

        throw ValidationException::withMessages([
            'exchange_rate_sale' => ["No hay tipo de cambio registrado para el {$date}. Envía exchange_rate_sale."],
        ]);
    }

    /**
     * @throws Exception
     */
    private function created($result, string $model)
    {
        if (!is_array($result) || !($result['success'] ?? false) || empty($result['data']['id'])) {
            throw new Exception(is_array($result) && !empty($result['message']) ? $result['message'] : 'No se pudo registrar.');
        }

        return $model::findOrFail($result['data']['id']);
    }
}
