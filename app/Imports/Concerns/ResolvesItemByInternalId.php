<?php

namespace App\Imports\Concerns;

use App\Models\Tenant\Item;

/**
 * Búsqueda de productos por código interno tolerante a espacios, saltos de
 * línea y caracteres invisibles que suelen venir pegados desde Excel.
 */
trait ResolvesItemByInternalId
{
    protected function normalizeInternalId($internal_id): ?string
    {
        if (is_null($internal_id)) {
            return null;
        }

        $normalized = str_replace("\xC2\xA0", ' ', (string) $internal_id);
        $withoutControlChars = preg_replace('/[\x00-\x1F\x7F]/u', '', $normalized);
        $normalized = is_null($withoutControlChars) ? $normalized : $withoutControlChars;
        $normalized = trim($normalized);

        return $normalized === '' ? null : $normalized;
    }

    /**
     * Ids de productos cuyo código guardado trae espacios o saltos de línea,
     * indexados por el código limpio. Se arma una sola vez por importación.
     *
     * @var array<string, int>|null
     */
    private $dirtyInternalIds;

    /** @var array<string, int>|null igual que $dirtyInternalIds, por descripción */
    private $dirtyDescriptions;

    /**
     * Primero por igualdad exacta (usa el índice de internal_id); solo si no
     * aparece se mira el mapa de códigos guardados con espacios o saltos de
     * línea. Antes se comparaba TRIM(REPLACE(...)) en SQL, lo que recorría
     * toda la tabla de productos por cada fila del Excel.
     */
    protected function findItemByInternalId(string $internal_id): ?Item
    {
        $item = $this->itemQuery()->where('internal_id', $internal_id)->first();

        if ($item) {
            return $item;
        }

        if (is_null($this->dirtyInternalIds)) {
            $this->dirtyInternalIds = $this->loadDirtyColumn(
                'internal_id',
                "TRIM(REPLACE(REPLACE(REPLACE(internal_id, CHAR(9), ''), CHAR(10), ''), CHAR(13), ''))",
                function ($value) {
                    return $this->normalizeInternalId($value);
                }
            );
        }

        $id = $this->dirtyInternalIds[$this->comparableKey($internal_id)] ?? null;

        return $id ? $this->itemQuery()->find($id) : null;
    }

    /**
     * Productos sin las 7 relaciones de Item::$with: la importación casi no las
     * usa y cargarlas costaba 7 consultas por fila. Si algún paso necesita una,
     * Laravel la carga al pedirla.
     */
    protected function itemQuery()
    {
        return Item::query()->setEagerLoads([]);
    }

    /**
     * Valores de la columna que difieren de su versión limpia (una sola pasada
     * por la tabla), indexados por la versión limpia comparable.
     *
     * @return array<string, int>
     */
    private function loadDirtyColumn(string $column, string $cleanSql, callable $normalize): array
    {
        $map = [];

        Item::query()
            ->whereNotNull($column)
            ->whereRaw("CHAR_LENGTH({$column}) <> CHAR_LENGTH({$cleanSql})")
            ->orderBy('id')
            ->get(['id', $column])
            ->each(function ($row) use (&$map, $column, $normalize) {
                $clean = $normalize($row->getRawOriginal($column));

                if (!is_null($clean)) {
                    $map[$this->comparableKey($clean)] = $map[$this->comparableKey($clean)] ?? $row->id;
                }
            });

        return $map;
    }

    /**
     * La columna usa una intercalación sin distinción de mayúsculas ni tildes;
     * el mapa en PHP compara igual de flexible (al menos en mayúsculas).
     */
    private function comparableKey(string $value): string
    {
        return mb_strtolower($value, 'UTF-8');
    }

    /**
     * Una fila sin código interno siempre crea un producto. Si ya hay uno con
     * la misma descripción, lo más probable es que se esté volviendo a subir
     * una exportación (productos sin código) o el mismo archivo dos veces:
     * crearlo lo duplicaría, así que se rechaza la fila.
     *
     * @throws \Exception
     */
    protected function assertNoItemWithDescription($description): void
    {
        $description = trim((string) $description);

        if ($description === '') {
            return;
        }

        // Igualdad exacta (usa el índice); los guardados con espacios al inicio
        // o al final se buscan en un mapa que se arma una vez por importación
        $existing = Item::query()->where('description', $description)->first(['id', 'internal_id']);

        if (!$existing) {
            if (is_null($this->dirtyDescriptions)) {
                $this->dirtyDescriptions = $this->loadDirtyColumn('description', 'TRIM(description)', function ($value) {
                    $value = trim((string) $value);

                    return $value === '' ? null : $value;
                });
            }

            $id = $this->dirtyDescriptions[$this->comparableKey($description)] ?? null;
            $existing = $id ? Item::query()->find($id, ['id', 'internal_id']) : null;
        }

        if ($existing) {
            throw new \Exception(
                "ya existe un producto con la descripción \"{$description}\""
                . ($existing->internal_id ? " (código interno {$existing->internal_id})" : ' sin código interno')
                . '. Si es el mismo, indique su código interno para actualizarlo; si es otro, cambie la descripción'
            );
        }
    }

    /**
     * Código interno autogenerado para un producto creado sin código: el id
     * con ceros a la izquierda, igual que ItemController::generateInternalId.
     * Si ese código ya lo usa otro producto (código manual), se agrega un sufijo.
     */
    protected function assignGeneratedInternalId(Item $item): void
    {
        $base = str_pad((string) $item->id, 5, '0', STR_PAD_LEFT);
        $code = $base;
        $suffix = 1;

        while (Item::query()->where('internal_id', $code)->where('id', '!=', $item->id)->exists()) {
            $code = $base . '-' . $suffix++;
        }

        $item->internal_id = $code;
        $item->save();
    }
}
