<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\PaymentMethodTypeRequest;
use App\Models\Tenant\PaymentMethodType;
use App\Services\Crud\PaymentMethodTypeCrudService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * CRUD API de métodos de pago (Efectivo, Yape, Transferencia, condiciones de
 * crédito...). Solo administradores. Mismas reglas que el panel web
 * (Modules\Sale\...\PaymentMethodTypeController), compartidas en
 * PaymentMethodTypeCrudService.
 *
 * El id es el código interno de 2 caracteres ('01', '13'...): lo asigna el
 * servidor al crear y nunca cambia. Las condiciones reservadas por el sistema
 * (is_visible = false: "Crédito", "Contado"...) no se listan ni se editan.
 *
 * destination_rule (un solo valor que se guarda en dos columnas):
 *   any            → se elige el destino al registrar el pago
 *                    (default_destination_id = null, allowed_destination_type = null)
 *   type:<tipo>    → solo cuentas de ese tipo: bank | wallet | gateway | card
 *                    (allowed_destination_type = <tipo>)
 *   account:<id>   → siempre a esa cuenta (default_destination_id = <id>)
 * Un método que va al cajón (goes_to_cash_drawer) siempre queda en "any".
 */
class PaymentMethodTypeController extends CrudController
{
    /** @var PaymentMethodTypeCrudService */
    protected $service;

    /** Campos del cuerpo que acepta crear/editar */
    protected const FIELDS = [
        'description', 'is_credit', 'number_days', 'goes_to_cash_drawer', 'use_for_income',
        'use_for_expense', 'destination_rule', 'is_active', 'has_card', 'charge',
    ];

    public function __construct(PaymentMethodTypeCrudService $service)
    {
        $this->service = $service;
        $this->adminOnly();
    }

    public function index(Request $request)
    {
        $request->validate([
            'is_active' => ['nullable', 'boolean'],
            'for' => ['nullable', 'in:income,expense'],
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $query = PaymentMethodType::query()
            ->with('default_destination')
            ->where('is_visible', true)
            ->orderBy('sort_order')
            ->orderBy('id');

        if ($search = trim((string) $request->input('search'))) {
            $query->where('description', 'like', "%{$search}%");
        }

        if ($request->has('is_active') && $request->input('is_active') !== null) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        if ($request->input('for') === 'income') {
            $query->forIncome();
        } elseif ($request->input('for') === 'expense') {
            $query->forExpense();
        }

        return $this->paginated($query, $request, fn ($row) => $this->present($row));
    }

    public function show($id)
    {
        return $this->ok($this->present($this->find($id)));
    }

    public function store(Request $request)
    {
        // El código (id) lo asigna el servidor: validated() no lo incluye
        $validated = app(PaymentMethodTypeRequest::class)->validated();

        // Los mismos valores iniciales que el formulario del panel
        $input = array_merge([
            'is_credit' => false,
            'number_days' => 0,
            'goes_to_cash_drawer' => false,
            'use_for_income' => true,
            'use_for_expense' => false,
            'destination_rule' => 'any',
            'is_active' => true,
        ], array_filter($validated, fn ($v) => $v !== null));

        return $this->save(new PaymentMethodType(), $input, true);
    }

    public function update(Request $request, $id)
    {
        $record = $this->find($id);

        // Edición parcial: lo que no se envía conserva su valor actual
        $current = [
            'description' => $record->description,
            'is_credit' => (int) $record->is_credit,
            'number_days' => (int) $record->number_days,
            'goes_to_cash_drawer' => (int) $record->goesToCashDrawer(),
            'use_for_income' => (int) $record->use_for_income,
            'use_for_expense' => (int) $record->use_for_expense,
            'destination_rule' => $record->getDestinationRule(),
            'is_active' => (int) $record->is_active,
            'has_card' => (int) $record->has_card,
            'charge' => $record->charge !== null ? (float) $record->charge : null,
        ];
        $request->merge(array_merge($current, array_intersect_key($request->all(), array_flip(self::FIELDS))));

        $validated = app(PaymentMethodTypeRequest::class)->validated();

        return $this->save($record, $validated, false);
    }

    public function destroy($id)
    {
        $record = $this->find($id);

        if ($message = $this->service->delete($record)) {
            return $this->fail($message, 409);
        }

        return $this->ok(['id' => (string) $record->id], 'Método de pago eliminado con éxito');
    }

    /**
     * Orden del catálogo: la lista de ids en el orden deseado. Se guarda como
     * 10, 20, 30...; los que no vienen conservan su posición.
     */
    public function sortOrder(Request $request)
    {
        $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'string', 'distinct', 'exists:tenant.payment_method_types,id'],
        ]);

        $ids = array_map('strval', $request->input('ids'));
        $this->service->setSortOrder($ids);

        $rows = PaymentMethodType::query()->whereIn('id', $ids)->ordered()->get(['id', 'description', 'sort_order'])
            ->map(fn ($row) => ['id' => (string) $row->id, 'description' => $row->description, 'sort_order' => (int) $row->sort_order])
            ->values();

        return $this->ok($rows, 'Orden actualizado con éxito');
    }

    /**
     * Logotipo oficial de la marca (multipart, campo "file").
     */
    public function uploadLogo(Request $request, $id)
    {
        $record = $this->find($id);

        $request->validate(['file' => 'required|image|mimes:jpeg,png,jpg,svg,webp|max:1024']);

        $record = $this->service->uploadLogo($record, $request->file('file'));

        return $this->ok($this->present($record->fresh()), 'Logotipo actualizado');
    }

    // ------------------------------------------------------------------ internos

    protected function save(PaymentMethodType $record, array $input, bool $is_new)
    {
        $input = array_intersect_key($input, array_flip(self::FIELDS));

        $message = null;
        DB::connection('tenant')->transaction(function () use ($record, $input, &$message) {
            $message = $this->service->save($record, $input);
        });

        if ($message) {
            return $this->fail($message, 409);
        }

        $data = $this->present($record->fresh());

        return $is_new
            ? $this->created($data, 'Método de pago registrado con éxito')
            : $this->ok($data, 'Método de pago editado con éxito');
    }

    protected function find($id): PaymentMethodType
    {
        $record = PaymentMethodType::query()->where('id', (string) $id)->first();

        // Las condiciones reservadas del sistema no se editan desde aquí
        if (!$record || $record->is_visible === false) {
            $this->abortWith('Registro no encontrado.', 404);
        }

        return $record;
    }

    protected function present(PaymentMethodType $record): array
    {
        return [
            'id' => (string) $record->id,
            'description' => $record->description,
            'sort_order' => (int) $record->sort_order,
            'is_active' => (bool) $record->is_active,
            'is_credit' => (bool) $record->is_credit,
            'number_days' => (int) $record->number_days,
            'has_card' => (bool) $record->has_card,
            'charge' => (float) $record->charge,
            'is_payment_medium' => $record->isPaymentMedium(),
            'goes_to_cash_drawer' => $record->goesToCashDrawer(),
            'use_for_income' => (bool) $record->use_for_income,
            'use_for_expense' => (bool) $record->use_for_expense,
            'destination_rule' => $record->getDestinationRule(),
            'default_destination_id' => $record->default_destination_id !== null ? (int) $record->default_destination_id : null,
            'allowed_destination_type' => $record->getAllowedDestinationType(),
            'destination_label' => $record->getDestinationLabel(),
            'uses_label' => $record->getUsesLabel(),
            'has_no_use' => $record->hasNoUse(),
            'can_delete' => !in_array((string) $record->id, PaymentMethodTypeCrudService::SYSTEM_IDS, true),
            'logo_url' => $record->logo_url,
            'initials' => $record->initials,
            'monogram_color' => $record->monogram_color,
        ];
    }
}
