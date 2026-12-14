<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Bank;
use App\Models\Tenant\CardBrand;
use App\Models\Tenant\Catalogs\AffectationIgvType;
use App\Models\Tenant\Catalogs\AttributeType;
use App\Models\Tenant\Catalogs\ChargeDiscountType;
use App\Models\Tenant\Catalogs\Country;
use App\Models\Tenant\Catalogs\CurrencyType;
use App\Models\Tenant\Catalogs\Department;
use App\Models\Tenant\Catalogs\DetractionType;
use App\Models\Tenant\Catalogs\District;
use App\Models\Tenant\Catalogs\DocumentType;
use App\Models\Tenant\Catalogs\IdentityDocumentType;
use App\Models\Tenant\Catalogs\NoteCreditType;
use App\Models\Tenant\Catalogs\NoteDebitType;
use App\Models\Tenant\Catalogs\OperationType;
use App\Models\Tenant\Catalogs\PaymentMethodType as DetractionPaymentMethodType;
use App\Models\Tenant\Catalogs\PerceptionType;
use App\Models\Tenant\Catalogs\PriceType;
use App\Models\Tenant\Catalogs\Province;
use App\Models\Tenant\Catalogs\RelatedDocumentType;
use App\Models\Tenant\Catalogs\RetentionType;
use App\Models\Tenant\Catalogs\SystemIscType;
use App\Models\Tenant\Catalogs\TransferReasonType;
use App\Models\Tenant\Catalogs\TransportModeType;
use App\Models\Tenant\Catalogs\UnitType;
use App\Models\Tenant\PaymentCondition;
use App\Models\Tenant\PaymentMethodType;
use App\Models\Tenant\PersonType;
use App\Models\Tenant\PriceLabel;
use App\Models\Tenant\StateType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Finance\Traits\FinanceTrait;
use Modules\Inventory\Models\InventoryTransaction;
use Modules\MobileApp\Http\Controllers\Api\InventoryController as MobileInventoryController;

/**
 * Catálogos de solo lectura para integradores (GET /api/catalogs/*).
 *
 * Listas cortas sin paginación: {success: true, data: [{id, description, ...}]}.
 * Por defecto solo los registros activos, con el mismo filtro que usa el panel
 * web en sus formularios; ?all=1 incluye los inactivos (cada fila trae
 * `active`). Los catálogos que el web muestra completos (sin columna o sin
 * filtro de activo) ignoran ?all.
 */
class CatalogLookupController extends CrudController
{
    use FinanceTrait;

    /**
     * Ejecuta la consulta y la responde. $active_column = columna de activo
     * (null = el catálogo no se filtra por activo).
     */
    private function listing(Request $request, $query, callable $map, ?string $active_column = 'active'): JsonResponse
    {
        if ($active_column !== null && !$request->boolean('all')) {
            $query->where($active_column, true);
        }

        return $this->ok($query->get()->map($map)->values());
    }

    /** Fila base de los catálogos SUNAT (cat_*): id, descripción y activo */
    private static function base($row, array $extra = []): array
    {
        return array_merge([
            'id' => (string) $row->id,
            'description' => $row->description,
        ], $extra, [
            'active' => (bool) $row->active,
        ]);
    }

    // ── Comprobantes ────────────────────────────────────────────────────

    /**
     * Catálogo 01. ?use=sale (factura, boleta, NV) | purchase (los de compras),
     * con los mismos scopes del web.
     */
    public function documentTypes(Request $request)
    {
        $query = DocumentType::query()->orderBy('id');

        if ($request->input('use') === 'sale') {
            $query->whereIn('id', DocumentType::SALE_DOCUMENT_TYPES);
        } elseif ($request->input('use') === 'purchase') {
            $query->whereIn('id', ['01', '02', '03', 'GU75', 'NE76', '14']);
        }

        return $this->listing($request, $query, fn($row) => self::base($row, ['short' => $row->short]));
    }

    /** Catálogo 06, en el orden del selector de clientes (DNI, RUC, ...) */
    public function identityDocumentTypes(Request $request)
    {
        return $this->listing($request, IdentityDocumentType::query()->orderByPersonPriority(), fn($row) => self::base($row));
    }

    /** Catálogo 07 */
    public function affectationIgvTypes(Request $request)
    {
        return $this->listing($request, AffectationIgvType::query()->orderBy('id'), fn($row) => self::base($row, [
            'exportation' => (bool) $row->exportation,
            'free' => (bool) $row->free,
        ]));
    }

    /** Catálogo 51 */
    public function operationTypes(Request $request)
    {
        return $this->listing($request, OperationType::query()->orderBy('id'), fn($row) => self::base($row, [
            'exportation' => (bool) $row->exportation,
        ]));
    }

    /** Catálogo 09 */
    public function creditNoteTypes(Request $request)
    {
        return $this->listing($request, NoteCreditType::query()->orderBy('id'), fn($row) => self::base($row));
    }

    /** Catálogo 10 */
    public function debitNoteTypes(Request $request)
    {
        return $this->listing($request, NoteDebitType::query()->orderBy('id'), fn($row) => self::base($row));
    }

    /** Catálogo 16 */
    public function priceTypes(Request $request)
    {
        return $this->listing($request, PriceType::query()->orderBy('id'), fn($row) => self::base($row));
    }

    /** Catálogo 08 */
    public function systemIscTypes(Request $request)
    {
        return $this->listing($request, SystemIscType::query()->orderBy('id'), fn($row) => self::base($row));
    }

    /** Catálogo 53. Filtros ?type=charge|discount y ?level=item|global */
    public function chargeDiscountTypes(Request $request)
    {
        $query = ChargeDiscountType::query()->orderBy('id');

        if (in_array($request->input('type'), ['charge', 'discount'], true)) {
            $query->whereType($request->input('type'));
        }
        if (in_array($request->input('level'), ['item', 'global'], true)) {
            $query->whereLevel($request->input('level'));
        }

        return $this->listing($request, $query, fn($row) => self::base($row, [
            'type' => $row->type,
            'level' => $row->level,
            'base' => (bool) $row->base,
        ]));
    }

    /** Catálogo 02 */
    public function currencyTypes(Request $request)
    {
        return $this->listing($request, CurrencyType::query()->orderBy('id'), fn($row) => self::base($row, [
            'symbol' => $row->symbol,
        ]));
    }

    /** Catálogo 03 */
    public function unitTypes(Request $request)
    {
        return $this->listing($request, UnitType::query()->orderByDescription(), fn($row) => self::base($row, [
            'symbol' => $row->symbol,
        ]));
    }

    /** Catálogo 55 (atributos de ítem) */
    public function attributeTypes(Request $request)
    {
        return $this->listing($request, AttributeType::query()->orderByDescription(), fn($row) => self::base($row));
    }

    /** Estados del comprobante (aceptado, anulado...). Sin columna de activo. */
    public function stateTypes(Request $request)
    {
        return $this->listing($request, StateType::query()->orderBy('id'), fn($row) => [
            'id' => (string) $row->id,
            'description' => $row->description,
        ], null);
    }

    // ── Detracciones, retenciones y percepciones ────────────────────────

    /** Catálogo 54. ?operation_type_id=1001 (general) | 1004 (transporte de carga) */
    public function detractionTypes(Request $request)
    {
        $query = DetractionType::query()->orderBy('id');

        if ($request->filled('operation_type_id')) {
            $query->where('operation_type_id', $request->input('operation_type_id'));
        }

        return $this->listing($request, $query, fn($row) => self::base($row, [
            'percentage' => (float) $row->percentage,
            'operation_type_id' => $row->operation_type_id,
        ]));
    }

    /** Catálogo 59 (medio de pago de la detracción, distinto de los métodos de pago) */
    public function detractionPaymentMethods(Request $request)
    {
        return $this->listing($request, DetractionPaymentMethodType::query()->orderBy('id'), fn($row) => self::base($row));
    }

    /** Catálogo 23. El web los muestra todos. */
    public function retentionTypes(Request $request)
    {
        return $this->listing($request, RetentionType::query()->orderBy('id'), fn($row) => self::base($row, [
            'percentage' => (float) $row->percentage,
        ]), null);
    }

    /** Catálogo 22. El web los muestra todos. */
    public function perceptionTypes(Request $request)
    {
        return $this->listing($request, PerceptionType::query()->orderBy('id'), fn($row) => self::base($row, [
            'percentage' => (float) $row->percentage,
        ]), null);
    }

    // ── Pagos ───────────────────────────────────────────────────────────

    /**
     * Métodos de pago de la empresa (payment_method_types), los mismos que
     * ofrece el web: activos y en su orden. ?for=income|expense filtra los que
     * sirven para cobrar o para pagar.
     */
    public function paymentMethodTypes(Request $request)
    {
        $for = $request->input('for');

        $rows = PaymentMethodType::getPaymentMethodTypes()
            ->filter(function ($row) use ($for) {
                if ($for === 'income') {
                    return $row->use_for_income;
                }
                if ($for === 'expense') {
                    return $row->use_for_expense;
                }

                return true;
            })
            ->map(fn($row) => [
                'id' => $row->id,
                'description' => $row->description,
                'is_cash' => $row->is_cash,
                'is_credit' => $row->is_credit,
                'has_card' => $row->has_card,
                'number_days' => $row->number_days,
                'charge' => $row->charge,
                'is_payment_medium' => $row->is_payment_medium,
                'use_for_income' => $row->use_for_income,
                'use_for_expense' => $row->use_for_expense,
                'goes_to_cash_drawer' => $row->goes_to_cash_drawer,
                'allowed_destination_type' => $row->allowed_destination_type,
                'default_destination_id' => $row->default_destination_id,
            ])
            ->values();

        return $this->ok($rows);
    }

    /**
     * Valores válidos de payment_destination_id: las cuentas del local del
     * usuario y las generales, más 'cash' (la caja abierta del usuario) solo
     * si tiene una. Es la misma lista de FinanceController@tables y del web.
     * ?for=income (cuentas que reciben cobros) | expense (que permiten pagar),
     * ?currency_type_id=PEN|USD (la cuenta solo recibe su moneda; la caja, ambas).
     */
    public function paymentDestinations(Request $request)
    {
        $for = $request->input('for');
        $currency = $request->input('currency_type_id');

        $rows = collect($this->getPaymentDestinations())
            ->filter(function ($row) use ($for, $currency) {
                if ($row['id'] === 'cash') {
                    return true;
                }
                if ($for === 'income' && !$row['receives_income']) {
                    return false;
                }
                if ($for === 'expense' && !$row['allows_payments']) {
                    return false;
                }

                return !$currency || $row['currency_type_id'] === $currency;
            })
            ->map(fn($row) => $row['id'] === 'cash'
                ? $row + ['type' => 'cash', 'type_label' => 'Caja']
                : $row)
            ->values();

        return $this->ok($rows);
    }

    /** Condiciones de pago (contado / crédito con plazo) */
    public function paymentConditions(Request $request)
    {
        return $this->listing($request, PaymentCondition::query()->orderBy('id'), fn($row) => [
            'id' => (string) $row->id,
            'description' => $row->name,
            'days' => (int) $row->days,
            'is_locked' => (bool) $row->is_locked,
            'active' => (bool) $row->is_active,
        ], 'is_active');
    }

    public function banks(Request $request)
    {
        return $this->listing($request, Bank::query()->orderBy('description'), fn($row) => [
            'id' => $row->id,
            'description' => $row->description,
            'active' => (bool) $row->active,
        ]);
    }

    public function cardBrands(Request $request)
    {
        return $this->listing($request, CardBrand::query()->orderBy('id'), fn($row) => [
            'id' => (string) $row->id,
            'description' => $row->description,
            'active' => (bool) $row->active,
        ]);
    }

    // ── Guías de remisión ───────────────────────────────────────────────

    /** Catálogo 20 */
    public function transferReasonTypes(Request $request)
    {
        return $this->listing($request, TransferReasonType::query()->orderBy('id'), fn($row) => self::base($row));
    }

    /** Catálogo 18 */
    public function transportModeTypes(Request $request)
    {
        return $this->listing($request, TransportModeType::query()->orderBy('id'), fn($row) => self::base($row));
    }

    /** Catálogo 61 (documento relacionado de la guía). El web los muestra todos. */
    public function relatedDocumentTypes(Request $request)
    {
        return $this->listing($request, RelatedDocumentType::query()->orderBy('id'), fn($row) => self::base($row), null);
    }

    // ── Ubigeo ──────────────────────────────────────────────────────────

    public function countries(Request $request)
    {
        return $this->listing($request, Country::query()->orderByDescription(), fn($row) => self::base($row));
    }

    public function departments(Request $request)
    {
        return $this->listing($request, Department::query()->orderByDescription(), fn($row) => self::base($row));
    }

    /** ?department_id=15 (opcional; sin él, todas las provincias) */
    public function provinces(Request $request)
    {
        $query = Province::query()->orderByDescription();

        if ($request->filled('department_id')) {
            $query->where('department_id', $request->input('department_id'));
        }

        return $this->listing($request, $query, fn($row) => self::base($row, [
            'department_id' => $row->department_id,
        ]));
    }

    /** ?province_id=1501 (obligatorio: son más de 1800 distritos) */
    public function districts(Request $request)
    {
        $request->validate(['province_id' => ['required', 'string', 'size:4']]);

        $query = District::query()
            ->where('province_id', $request->input('province_id'))
            ->orderByDescription();

        return $this->listing($request, $query, fn($row) => self::base($row, [
            'province_id' => $row->province_id,
        ]));
    }

    // ── Clientes, productos e inventario ────────────────────────────────

    /** Tipos de cliente (lista de precios por tipo). Sin columna de activo. */
    public function personTypes(Request $request)
    {
        return $this->listing($request, PersonType::query()->orderBy('description'), fn($row) => [
            'id' => $row->id,
            'description' => $row->description,
            'price_label_id' => $row->price_label_id,
        ], null);
    }

    /** Etiquetas de precio de la empresa (precio 1, mayorista...), en su orden */
    public function priceLabels(Request $request)
    {
        return $this->listing($request, PriceLabel::query()->ordered(), fn($row) => [
            'id' => $row->id,
            'description' => $row->label,
            'position' => $row->position,
            'is_default' => (bool) $row->is_default,
            'active' => (bool) $row->is_active,
        ], 'is_active');
    }

    /**
     * Motivos de ajuste de inventario que puede elegir el usuario (sin los
     * automáticos: venta, compra, traslado...). ?type=input|output
     */
    public function inventoryTransactions(Request $request)
    {
        $query = InventoryTransaction::query()
            ->whereNotIn('id', MobileInventoryController::AUTOMATIC_TRANSACTION_IDS)
            ->orderBy('type')
            ->orderBy('name');

        if (in_array($request->input('type'), ['input', 'output'], true)) {
            $query->where('type', $request->input('type'));
        }

        return $this->listing($request, $query, fn($row) => [
            'id' => (string) $row->id,
            'description' => $row->name,
            'type' => $row->type,
        ], null);
    }
}
