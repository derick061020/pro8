<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\SeriesRequest;
use App\Http\Resources\Tenant\Api\Crud\SeriesResource;
use App\Models\Tenant\Series;
use App\Services\Crud\SeriesCrudService;
use App\Services\SeriesCodeGenerator;
use Illuminate\Http\Request;

/**
 * CRUD API de series por establecimiento (solo administradores).
 *
 *   GET /api/series?establishment_id=&document_type_id=
 */
class SeriesController extends CrudController
{
    private const FIELDS = ['establishment_id', 'document_type_id', 'number', 'contingency', 'dedicated', 'series_device_group_id'];

    /** @var SeriesCrudService */
    private $service;

    public function __construct(SeriesCrudService $service)
    {
        $this->service = $service;
        $this->adminOnly();
    }

    public function index(Request $request)
    {
        $request->validate([
            'establishment_id' => ['nullable', 'integer'],
            'document_type_id' => ['nullable', 'string'],
        ]);

        $query = Series::query()
            ->with(['series_configurations', 'device_group'])
            ->when($request->filled('establishment_id'), fn ($q) => $q->where('establishment_id', $request->input('establishment_id')))
            ->when($request->filled('document_type_id'), fn ($q) => $q->where('document_type_id', $request->input('document_type_id')))
            ->when($this->service->isNrus(), fn ($q) => SeriesCodeGenerator::restrictToNrus($q))
            ->orderBy('establishment_id')
            ->orderBy('document_type_id')
            ->orderBy('id');

        return $this->paginated($query, $request, fn ($row) => (new SeriesResource($row))->resolve());
    }

    public function show($id)
    {
        return $this->ok((new SeriesResource($this->findOr404(Series::class, $id, ['series_configurations', 'device_group'])))->resolve());
    }

    public function store(Request $request)
    {
        $validated = app(SeriesRequest::class);
        $data = $validated->only(array_merge(self::FIELDS, ['correlative']));

        if ($message = $this->service->validate($data)) {
            return $this->fail($message, 409);
        }

        $series = $this->service->save($data);

        return $this->created((new SeriesResource($series->fresh(['series_configurations', 'device_group'])))->resolve(), 'Serie registrada con éxito');
    }

    public function update(Request $request, $id)
    {
        $series = $this->findOr404(Series::class, $id);

        // Edición parcial
        $current = collect($series->only(self::FIELDS))->map(fn ($v) => is_bool($v) ? (int) $v : $v)->all();
        $request->merge(array_merge($current, $request->all()));

        $validated = app(SeriesRequest::class);
        $data = $validated->only(array_merge(self::FIELDS, ['correlative']));

        if ($message = $this->service->validate($data, $series)) {
            return $this->fail($message, 409);
        }

        if ($series->in_use && $validated->filled('correlative')) {
            return $this->fail('La serie ya tiene comprobantes: no se puede cambiar el correlativo.', 409);
        }

        $series = $this->service->save($data, $series);

        return $this->ok((new SeriesResource($series->fresh(['series_configurations', 'device_group'])))->resolve(), 'Serie editada con éxito');
    }

    public function destroy($id)
    {
        $series = $this->findOr404(Series::class, $id);

        if ($message = $this->service->cannotDelete($series)) {
            return $this->fail($message, 409);
        }

        try {
            $this->service->delete($series);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok(['id' => (int) $id], 'Serie eliminada con éxito');
    }
}
