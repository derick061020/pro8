<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Resources\Tenant\Api\Crud\CatalogResource;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * CRUD de catálogos simples (marcas, motivos de gasto, conductores...): una
 * tabla sin lógica contable. Cada subclase declara el modelo, los campos
 * editables y la validación; el resto es común.
 *
 *   GET    /api/{recurso}?search=&limit=&cursor=
 *   GET    /api/{recurso}/{id}
 *   POST   /api/{recurso}
 *   PUT    /api/{recurso}/{id}   (parcial: los campos que no se envían se conservan)
 *   DELETE /api/{recurso}/{id}   (409 si está en uso)
 */
abstract class CatalogCrudController extends CrudController
{
    /** Clase del modelo */
    abstract protected function model(): string;

    /** Campos que se pueden escribir y que se devuelven (además del id) */
    abstract protected function fields(): array;

    /** Nombre del recurso para los mensajes ("Marca", "Conductor"...) */
    abstract protected function label(): string;

    /** Columna para ordenar el listado */
    protected $orderBy = 'description';

    /** Columnas donde busca ?search= */
    protected $searchColumns = ['description'];

    /** FormRequest a usar (con MergesRouteId); null = rules() */
    protected $requestClass = null;

    /** Solo un registro puede tener is_default = true (conductores, vehículos...) */
    protected $exclusiveDefault = false;

    /** Género del label para los mensajes: true = "registrada/editada" */
    protected $feminine = false;

    /**
     * Reglas cuando no hay FormRequest.
     */
    protected function rules(Request $request, ?Model $record): array
    {
        return ['description' => ['required', 'string', 'max:255']];
    }

    /**
     * Mensaje si el registro no se puede borrar (en uso); null = se puede.
     */
    protected function inUseMessage(Model $record): ?string
    {
        return null;
    }

    /**
     * Ajustes antes de guardar (valores derivados, normalización).
     */
    protected function beforeSave(Model $record, Request $request): void
    {
    }

    /**
     * Formato de salida de un registro.
     */
    protected function present(Model $record): array
    {
        return (new CatalogResource($record, $this->fields()))->resolve();
    }

    public function index(Request $request)
    {
        $model = $this->model();
        $query = $model::query()->orderBy($this->orderBy)->orderBy('id');

        if ($search = trim((string) $request->input('search'))) {
            $query->where(function ($q) use ($search) {
                foreach ($this->searchColumns as $column) {
                    $q->orWhere($column, 'like', "%{$search}%");
                }
            });
        }

        $this->filterIndex($query, $request);

        return $this->paginated($query, $request, fn ($row) => $this->present($row));
    }

    /**
     * Filtros adicionales del listado.
     */
    protected function filterIndex($query, Request $request): void
    {
        if ($request->has('is_active') && in_array('is_active', $this->fields(), true)) {
            $query->where('is_active', filter_var($request->input('is_active'), FILTER_VALIDATE_BOOLEAN));
        }
    }

    public function show($id)
    {
        return $this->ok($this->present($this->findOr404($this->model(), $id)));
    }

    public function store(Request $request)
    {
        $model = $this->model();

        return $this->save($request, new $model());
    }

    public function update(Request $request, $id)
    {
        $record = $this->findOr404($this->model(), $id);

        // Edición parcial: lo que no se envía conserva su valor actual
        $current = collect($record->only($this->fields()))
            ->map(fn ($value) => is_bool($value) ? (int) $value : $value)
            ->all();
        $request->merge(array_merge($current, $request->all()));

        return $this->save($request, $record);
    }

    public function destroy($id)
    {
        $record = $this->findOr404($this->model(), $id);

        if ($message = $this->inUseMessage($record)) {
            return $this->fail($message, 409);
        }

        try {
            $record->delete();
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok(['id' => (int) $id], "{$this->label()} " . ($this->feminine ? 'eliminada' : 'eliminado') . ' con éxito');
    }

    protected function save(Request $request, Model $record)
    {
        $is_new = !$record->exists;

        if ($this->requestClass) {
            // Resolverlo desde el contenedor ejecuta su validación (422)
            $validated = app($this->requestClass);
            $input = $validated->all();
        } else {
            $request->validate($this->rules($request, $is_new ? null : $record));
            $input = $request->all();
        }

        DB::connection('tenant')->transaction(function () use ($record, $input, $request) {
            $record->fill(array_intersect_key($input, array_flip($this->fields())));
            $this->beforeSave($record, $request);

            if ($this->exclusiveDefault && $record->is_default) {
                $model = $this->model();
                $model::query()->when($record->exists, fn ($q) => $q->whereKeyNot($record->getKey()))
                    ->update(['is_default' => false]);
            }

            $record->save();
        });

        $suffix = $this->feminine ? ($is_new ? 'registrada' : 'editada') : ($is_new ? 'registrado' : 'editado');
        $data = $this->present($record->fresh());
        $message = "{$this->label()} {$suffix} con éxito";

        return $is_new ? $this->created($data, $message) : $this->ok($data, $message);
    }
}
