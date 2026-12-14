<?php

namespace App\Imports\Concerns;

use Modules\Item\Models\Brand;
use Modules\Item\Models\Category;

/**
 * Categoría y marca por nombre (se crean si no existen), resueltas una sola
 * vez por nombre en toda la importación en lugar de consultar en cada fila.
 *
 * Solo se recuerdan las que ya existían: una creada dentro de una fila que
 * luego se revierte desaparece con la fila, y un id recordado quedaría
 * apuntando a nada. La siguiente fila con ese nombre la vuelve a buscar (ya
 * guardada) y desde ahí queda recordada.
 */
trait ResolvesCategoryAndBrand
{
    /** @var array<string, int> */
    private $categoryIds = [];

    /** @var array<string, int> */
    private $brandIds = [];

    protected function categoryIdFor(string $name): int
    {
        return $this->resolveNamedId(Category::class, $this->categoryIds, $name);
    }

    protected function brandIdFor(string $name): int
    {
        return $this->resolveNamedId(Brand::class, $this->brandIds, $name);
    }

    private function resolveNamedId(string $model, array &$cache, string $name): int
    {
        // La columna name no distingue mayúsculas: "Bebidas" y "bebidas" son la misma
        $key = mb_strtolower(trim($name), 'UTF-8');

        if (isset($cache[$key])) {
            return $cache[$key];
        }

        $record = $model::firstOrCreate(['name' => $name]);

        if (!$record->wasRecentlyCreated) {
            $cache[$key] = $record->id;
        }

        return $record->id;
    }
}
