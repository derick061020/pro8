<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Resources\Tenant\Api\Crud\FinanceRecordResource;
use App\Services\Crud\FinanceRecordCrudService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Listar, ver, crear, editar y anular gastos e ingresos. Crear y anular
 * (POST /api/{expenses|incomes} y .../{id}/void) usan FinanceRecordCrudService,
 * el mismo de /api/finances/{expense|income} de la app, con respuestas CRUD:
 * 201 al crear, 409 por regla de caja o registro ya anulado, 422 validación.
 *
 * La edición se limita a datos que no mueven dinero (tipo, motivo, número,
 * proveedor/cliente y la descripción de los ítems). El web, al editar, borra y
 * vuelve a crear todos los pagos: eso reescribe el libro de caja, cambia
 * arqueos y está bloqueado en cajas cerradas. Para corregir montos o pagos se
 * anula y se registra de nuevo, o se usan los endpoints de pagos del gasto.
 */
abstract class FinanceRecordController extends CrudController
{
    abstract protected function model(): string;

    /** Campos editables (no monetarios) y sus reglas */
    abstract protected function editableRules(): array;

    /** Ajustes derivados antes de guardar (p. ej. JSON del proveedor) */
    protected function beforeSave(Model $record, array $data): void
    {
    }

    /** Filtros propios del listado */
    protected function filterIndex($query, Request $request): void
    {
    }

    protected function relations(): array
    {
        return ['state_type'];
    }

    public function index(Request $request)
    {
        $request->validate([
            'date_start' => ['nullable', 'date'],
            'date_end' => ['nullable', 'date'],
            'state_type_id' => ['nullable', 'string'],
        ]);

        $model = $this->model();
        $query = $model::query()
            ->with($this->relations())
            // Agrupado: el scope puede llevar OR sin paréntesis
            ->where(function ($q) {
                $q->whereTypeUser();
            })
            ->orderBy('date_of_issue', 'desc')
            ->orderBy('id', 'desc');

        if ($request->filled('date_start')) {
            $query->where('date_of_issue', '>=', $request->input('date_start'));
        }
        if ($request->filled('date_end')) {
            $query->where('date_of_issue', '<=', $request->input('date_end'));
        }
        if ($request->filled('state_type_id')) {
            $query->where('state_type_id', $request->input('state_type_id'));
        }
        if ($search = trim((string) $request->input('search'))) {
            $query->where('number', 'like', "%{$search}%");
        }

        $this->filterIndex($query, $request);

        return $this->paginated($query, $request, fn ($row) => (new FinanceRecordResource($row))->resolve());
    }

    public function show($id)
    {
        $record = $this->findScoped($this->model(), $id, array_merge($this->relations(), [
            'items', 'payments.payment_method_type', 'payments.global_payment.destination',
        ]));

        return $this->ok((new FinanceRecordResource($record))->detail()->resolve());
    }

    /** Relaciones del detalle (show, store, update, void) */
    protected function detailRelations(): array
    {
        return array_merge($this->relations(), ['items', 'payments.payment_method_type', 'payments.global_payment.destination']);
    }

    /**
     * Ejecuta el alta del servicio y responde 201 con el detalle y la URL del PDF.
     */
    protected function storeWith(callable $store, string $message)
    {
        try {
            $record = $store();
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        $record = $record->fresh($this->detailRelations());

        return $this->created(array_merge(
            (new FinanceRecordResource($record))->detail()->resolve(),
            ['print_url' => app(FinanceRecordCrudService::class)->printData($record)['print_url']]
        ), $message);
    }

    /**
     * Ejecuta la anulación del servicio: success false (ya anulado, caja
     * cerrada u otra regla) → 409; si no, 200 con el detalle.
     */
    protected function voidWith(Model $record, callable $void)
    {
        try {
            $result = $void($record);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        if (!($result['success'] ?? false)) {
            return $this->fail($result['message'] ?? 'No se pudo anular el registro.', 409);
        }

        $record = $record->fresh($this->detailRelations());

        return $this->ok((new FinanceRecordResource($record))->detail()->resolve(), $result['message'] ?? 'Registro anulado');
    }

    public function update(Request $request, $id)
    {
        $record = $this->findScoped($this->model(), $id);

        if ($record->state_type_id === '11') {
            return $this->fail('El registro está anulado y no se puede editar.', 409);
        }

        $rules = array_merge($this->editableRules(), [
            'items' => ['sometimes', 'array'],
            'items.*.id' => ['required', 'integer'],
            'items.*.description' => ['required', 'string', 'max:500'],
        ]);

        $data = $request->validate($rules);

        DB::connection('tenant')->transaction(function () use ($record, $data) {
            $record->fill(array_intersect_key($data, $this->editableRules()));
            $this->beforeSave($record, $data);
            $record->save();

            // Solo la descripción: el total de cada ítem forma el total del registro
            foreach ($data['items'] ?? [] as $row) {
                $record->items()->whereKey($row['id'])->update(['description' => $row['description']]);
            }
        });

        $record = $record->fresh(array_merge($this->relations(), ['items', 'payments.payment_method_type', 'payments.global_payment.destination']));

        return $this->ok((new FinanceRecordResource($record))->detail()->resolve(), 'Registro actualizado');
    }
}
