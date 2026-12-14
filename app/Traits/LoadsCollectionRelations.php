<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Para los ResourceCollection: carga de una sola vez las relaciones que cada fila
 * lee al transformarse, en lugar de consultarlas registro por registro.
 */
trait LoadsCollectionRelations
{
    /**
     * Modelos del listado. La coleccion puede traer el modelo directo o envuelto en un resource.
     *
     * @param  string|null $class limita a los modelos de esa clase (listados que mezclan modelos)
     * @return EloquentCollection
     */
    protected function getCollectionModels($class = null)
    {
        $models = $this->collection->map(function ($row) {
            return $row instanceof JsonResource ? $row->resource : $row;
        })->filter(function ($row) use ($class) {
            return $row instanceof Model && (!$class || $row instanceof $class);
        });

        return new EloquentCollection($models->values()->all());
    }

    /**
     * loadMissing respeta lo que el controlador ya haya cargado.
     *
     * @param  array $relations
     * @param  string|null $class
     * @return EloquentCollection
     */
    protected function loadCollectionRelations(array $relations, $class = null)
    {
        $models = $this->getCollectionModels($class);

        if ($models->isNotEmpty()) $models->loadMissing($relations);

        return $models;
    }

    /**
     * Igual que loadMissing pero para modelos de distintas clases (relaciones polimorficas):
     * agrupa por clase y carga solo las relaciones que esa clase define.
     *
     * @param  \Illuminate\Support\Collection|array $models
     * @param  array $relations
     * @return void
     */
    protected function loadMissingByClass($models, array $relations)
    {
        collect($models)
            ->filter(function ($model) {
                return $model instanceof Model;
            })
            ->groupBy(function ($model) {
                return get_class($model);
            })
            ->each(function ($group, $class) use ($relations) {
                $available = array_values(array_filter($relations, function ($relation) use ($class) {
                    return method_exists($class, explode('.', $relation)[0]);
                }));

                if ($available) (new EloquentCollection($group->all()))->loadMissing($available);
            });
    }
}
