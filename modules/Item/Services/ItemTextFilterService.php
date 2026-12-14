<?php

namespace Modules\Item\Services;

use App\Helpers\CacheHelper;
use App\Models\Tenant\Item;
use Illuminate\Database\Eloquent\Builder;

/**
 * Texto de búsqueda por palabras clave de los productos (items.text_filter).
 *
 * build() lo usa ItemObserver en cada guardado; refresh() lo regenera sin disparar
 * eventos del modelo (renombre de marca/categoría/valor de variación, backfill y
 * el comando update:text_filter_to_items).
 */
class ItemTextFilterService
{
    /**
     * Campos propios del item que entran al texto de búsqueda.
     * factory_code queda fuera: su búsqueda depende de la configuración
     * search_factory_code_items (SearchItemController::setFilter)
     */
    const FIELDS = [
        'name',
        'second_name',
        'description',
        'model',
        'barcode',
        'internal_id',
        'item_code_gs1',
        'cod_digemid',
        'line',
    ];

    /**
     * Relaciones que necesita build(); precargarlas evita N+1 en refresh()
     */
    const RELATIONS = ['category', 'brand', 'variationValues.value'];

    public static function build(Item $item): string
    {
        $text = [];

        foreach (self::FIELDS as $field) {
            $text[] = $item->getAttribute($field);
        }

        $text[] = self::relatedName($item, 'category', 'category_id');
        $text[] = self::relatedName($item, 'brand', 'brand_id');

        // Valores de atributos SUNAT/personalizados (ej. "MODELO HB")
        foreach ((array) $item->getAttribute('attributes') as $attribute) {
            $text[] = data_get($attribute, 'value');
        }

        // Las variaciones incluyen sus valores (Talla M, Rojo...) para ser buscables
        if (!is_null($item->parent_item_id) && $item->exists) {
            $variation_values = $item->relationLoaded('variationValues')
                ? $item->variationValues
                : $item->variationValues()->with('value')->get();

            foreach ($variation_values as $row) {
                $text[] = optional($row->value)->value;
            }
        }

        $text = array_filter(array_map(function ($value) {
            return is_scalar($value) ? Item::clean((string) $value) : null;
        }, $text), function ($value) {
            return $value !== null && $value !== '';
        });

        // name y description suelen repetirse; no aporta duplicarlos
        return join(' ', array_unique($text));
    }

    /**
     * Regenera text_filter de los items de la consulta sin disparar eventos del modelo
     *
     * @param  Builder $query
     * @return int items actualizados
     */
    public static function refresh(Builder $query): int
    {
        $updated = 0;

        $query->with(self::RELATIONS)->chunkById(500, function ($items) use (&$updated) {
            foreach ($items as $item) {
                $text_filter = self::build($item);

                if ($text_filter !== $item->getRawOriginal('text_filter')) {
                    Item::query()->whereKey($item->id)->toBase()->update(['text_filter' => $text_filter]);
                    $updated++;
                }
            }
        });

        if ($updated > 0) {
            CacheHelper::flush(['items_list']);
            CacheHelper::flush(['item_detail']);
        }

        return $updated;
    }

    /**
     * Nombre de la categoría/marca actual; si la relación cargada quedó desfasada
     * (se cambió el *_id en este guardado) se vuelve a consultar
     */
    private static function relatedName(Item $item, string $relation, string $foreign_key)
    {
        $id = $item->getAttribute($foreign_key);
        if (is_null($id) || $id === '') {
            return null;
        }

        if ($item->relationLoaded($relation) && (string) optional($item->getRelation($relation))->getKey() !== (string) $id) {
            $item->unsetRelation($relation);
        }

        return optional($item->{$relation})->name;
    }
}
