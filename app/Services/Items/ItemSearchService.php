<?php

namespace App\Services\Items;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Item;
use App\Models\Tenant\Warehouse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Motor único de búsqueda de productos.
 *
 * Arma la consulta (no la ejecuta) y cada pantalla aplica su propio transform, así la forma
 * del JSON de cada vista no cambia. SearchItemController es una fachada sobre este service.
 *
 * Reglas (las mismas que tenía SearchItemController::getAllItemBase / setFilter):
 *  - texto: cada palabra en text_filter en cualquier orden, o barcode exacto, o factory_code (opcional)
 *  - las variaciones no salen como resultado raíz salvo por su código exacto; buscar su valor devuelve al padre
 *  - código de barras: exacto sobre items.barcode o sobre la presentación, 1 resultado
 *  - serie: si la configuración lo activa, una serie disponible en el almacén del usuario devuelve su producto
 *  - ocultos en búsqueda (hidden_search) no salen al buscar, sí al cargar por id
 *  - límite: NUMBER_SEARCH_ITEMS con texto, NUMBER_ITEMS sin texto (config/extra.php)
 *
 * Velocidad: el texto se busca con el índice FULLTEXT de text_filter (inicio de palabra) y solo cae
 * al LIKE '%x%' (recorre la tabla) cuando el índice no encuentra nada. Configuración y almacén del
 * usuario se resuelven una vez por request (el service está registrado como scoped).
 */
class ItemSearchService
{
    /** @var array memo por request: configuración, almacén, plan de texto, padres de variación */
    protected $memo = [];

    /** @var array|null min_token_size y stopwords del servidor MySQL */
    protected static $fulltext_settings = null;

    public function configuration(): Configuration
    {
        return $this->memo['configuration'] ?? ($this->memo['configuration'] = Configuration::first());
    }

    /**
     * Almacén del establecimiento del usuario (null si no tiene).
     */
    public function userWarehouse()
    {
        $establishment_id = optional(auth()->user())->establishment_id;
        $key = 'warehouse.' . $establishment_id;
        if (!array_key_exists($key, $this->memo)) {
            $this->memo[$key] = $establishment_id
                ? Warehouse::where('establishment_id', $establishment_id)->first()
                : null;
        }

        return $this->memo[$key];
    }

    /**
     * Consulta base de las búsquedas de productos (antes SearchItemController::getAllItemBase).
     *
     * @param bool $service false: productos (sin ZZ); true: servicios que no son conjunto
     * @param int  $id      carga puntual por id (sin filtros de búsqueda)
     */
    public function query(ItemSearchCriteria $criteria, bool $service = false, $id = 0): Builder
    {
        $search_item_by_series = $this->configuration()->isSearchItemBySeries();
        $id = (int) $id;
        $input = $criteria->input;

        $item = Item::query()->with('item_unit_types.prices')->withCount('variations');
        $item_by_series = Item::whereIsActive();

        if ($service == false) {
            $item->WhereNotService();
            $item_by_series->WhereNotService();
        } else {
            $item->WhereService()->whereNotIsSet();
            $item_by_series->WhereService()->whereNotIsSet();
        }

        if ($criteria->production) {
            // búsqueda de insumos, no se lista por código de barra o por series
            $search_item_by_series = false;
        } else {
            $item->with('warehousePrices');
            $item_by_series->with('warehousePrices');
        }

        $by_serie = null;
        if ($search_item_by_series == true && !empty($input)) {
            $by_serie = $this->applySeries($item, $item_by_series, $input);
        }

        if ($by_serie === null) {
            if ($criteria->itemsId != null) {
                $item->whereIn('id', $criteria->itemsId);
            } elseif ($id != 0) {
                $item->where('id', $id);
            } else {
                if ($criteria->byBarcode === true) {
                    $this->applyBarcode($item, $input, $criteria->barcodePresentation);
                } else {
                    $this->applyKeywords($item, $input, $criteria->factoryCode);
                    $this->applyLimit($item, $input);
                    $this->applyVariationRoots($item, $input);
                }

                $item->whereNotHiddenSearch();
            }
        }

        return $item->whereIsActive()->orderBy('description');
    }

    /**
     * Palabras clave en cualquier orden sobre text_filter (ItemTextFilterService: nombre, descripción,
     * modelo, códigos, marca, categoría, atributos y valores de variación). El barcode exacto va aparte:
     * usa índice y no depende de text_filter. Todo queda dentro de un solo grupo para que los OR no
     * anulen los filtros previos (servicio, activo, almacén...).
     *
     * Buscar el código/descripción de una variación devuelve también a su padre (se expande en el dropdown).
     */
    public function applyKeywords(Builder $query, $input, bool $factory_code = false): Builder
    {
        if (empty($input)) {
            return $query;
        }

        $variation_parent_ids = $this->variationParentIds($input, $factory_code);

        return $query->where($this->keywordsClosure($input, $factory_code, $variation_parent_ids->all()));
    }

    /**
     * Padres cuyas variaciones coinciden con la búsqueda. Se resuelven en una consulta previa
     * (índice de parent_item_id, solo filas de variaciones); un exists correlacionado dentro del
     * grupo de or es inviable en tablas de items grandes.
     */
    public function variationParentIds($input, bool $factory_code = false): \Illuminate\Support\Collection
    {
        if (empty($input)) {
            return collect();
        }

        $key = 'parents.' . (int) $factory_code . '.' . $input;
        if (!array_key_exists($key, $this->memo)) {
            $this->memo[$key] = Item::whereNotNull('parent_item_id')
                ->where($this->keywordsClosure($input, $factory_code))
                ->distinct()
                ->pluck('parent_item_id');
        }

        return $this->memo[$key];
    }

    /**
     * Closure de coincidencia por texto (sin la expansión a padres de variación).
     * $extra_ids: ids que también deben salir (padres de variación ya resueltos, ver applyKeywords).
     *
     * Híbrido: las palabras indexables van al FULLTEXT ("+pal*", inicio de palabra, usa índice) y las
     * demás (cortas, stopwords, con guiones o puntos) con LIKE, que así solo se evalúa sobre las filas
     * que dejó el índice. Si el índice no encuentra ninguna fila, todo el texto vuelve al LIKE de
     * siempre, para no perder coincidencias en medio de una palabra ("nillo" -> TORNILLO).
     * El código exacto (barcode, internal_id) va aparte con su índice. Con FULLTEXT, todo se resuelve
     * como items.id IN (unión de ids), ver fulltextIdsQuery().
     */
    public function keywordsClosure($input, bool $factory_code = false, array $extra_ids = []): \Closure
    {
        // sin texto no se filtra (POS al abrir: lista los primeros productos)
        if (trim((string) $input) === '') {
            return function ($query) {
            };
        }

        $plan = $this->textPlan($input);

        if ($plan['fulltext'] !== null) {
            return function ($query) use ($input, $factory_code, $plan, $extra_ids) {
                $key = $query instanceof Builder ? $query->getModel()->getQualifiedKeyName() : 'items.id';
                $query->whereIn($key, function ($query) use ($input, $factory_code, $plan, $extra_ids) {
                    $query->select('matches.id')->fromSub($this->fulltextIdsQuery($input, $factory_code, $plan, $extra_ids), 'matches');
                });
            };
        }

        return function ($query) use ($input, $factory_code, $extra_ids) {
            $query->where(function ($query) use ($input) {
                func_filter_items($query, $input);
            })->orWhere('barcode', $input);

            if (!empty($extra_ids)) {
                $query->orWhereIn($query instanceof Builder ? $query->getModel()->getQualifiedKeyName() : 'items.id', $extra_ids);
            }

            if (!empty($input)) {
                $query->orWhere('internal_id', $input);
            }

            // factory_code no está en text_filter: se busca solo si la configuración lo activa
            if ($factory_code) {
                $query->orWhere('factory_code', 'like', '%' . $input . '%');
            }
        };
    }

    /**
     * Ids que coinciden por índice: FULLTEXT (más el LIKE de las palabras no indexables) unido a
     * barcode e internal_id exactos. Con el MATCH dentro de un OR, MySQL no usa el índice FULLTEXT
     * y evalúa el MATCH fila por fila; con la unión cada rama usa su propio índice.
     */
    protected function fulltextIdsQuery($input, bool $factory_code, array $plan, array $extra_ids = []): \Illuminate\Database\Query\Builder
    {
        $table = function () {
            return Item::query()->toBase()->select('id');
        };

        $matches = $table()->whereRaw('MATCH(text_filter) AGAINST(? IN BOOLEAN MODE)', [$plan['fulltext']]);
        foreach ($plan['like'] as $word) {
            $matches->where('text_filter', 'like', '%' . $word . '%');
        }

        $matches->union($table()->where('barcode', $input))
            ->union($table()->where('internal_id', $input));

        // factory_code no está en text_filter: se busca solo si la configuración lo activa
        if ($factory_code) {
            $matches->union($table()->where('factory_code', 'like', '%' . $input . '%'));
        }

        // ids ya resueltos (padres de variaciones que coinciden): dentro de la unión, no como OR aparte,
        // para que MySQL no vuelva a recorrer la tabla por el índice de descripción
        if (!empty($extra_ids)) {
            $matches->union($table()->whereIn('id', $extra_ids));
        }

        return $matches;
    }

    /**
     * Decide cómo buscar el texto: ['fulltext' => '+pal1* +pal2*' | null, 'like' => [palabras]].
     * fulltext null: LIKE de siempre para todo el texto.
     */
    public function textPlan($input): array
    {
        $words = preg_split('/\s+/u', trim((string) $input), -1, PREG_SPLIT_NO_EMPTY);
        $key = 'plan.' . implode(' ', $words);
        if (array_key_exists($key, $this->memo)) {
            return $this->memo[$key];
        }

        $plan = ['fulltext' => null, 'like' => $words];
        $settings = $this->fulltextSettings();

        if ($settings !== null && !empty($words)) {
            $indexed = [];
            $like = [];
            foreach ($words as $word) {
                if ($this->isFulltextWord($word, $settings)) {
                    $indexed[] = '+' . $word . '*';
                } else {
                    $like[] = $word;
                }
            }

            if (!empty($indexed)) {
                $against = implode(' ', $indexed);
                if ($this->fulltextHasMatches($against)) {
                    $plan = ['fulltext' => $against, 'like' => $like];
                }
            }
        }

        return $this->memo[$key] = $plan;
    }

    /**
     * Palabra que el índice FULLTEXT de InnoDB guarda entera: solo letras, números o guion bajo
     * (los demás signos la parten), dentro del largo mínimo/máximo del servidor y que no sea stopword.
     */
    public function isFulltextWord(string $word, array $settings): bool
    {
        if (!preg_match('/^[\p{L}\p{N}_]+$/u', $word)) {
            return false;
        }
        $length = mb_strlen($word, 'UTF-8');
        if ($length < $settings['min_token_size'] || $length > ($settings['max_token_size'] ?? 84)) {
            return false;
        }

        return !isset($settings['stopwords'][mb_strtolower($word, 'UTF-8')]);
    }

    /**
     * Hay al menos una fila con esas palabras en el índice (consulta de ~1 ms).
     * Si el tenant no tiene el índice, se desactiva el FULLTEXT en el request.
     */
    protected function fulltextHasMatches(string $against): bool
    {
        if (($this->memo['fulltext_disabled'] ?? false) === true) {
            return false;
        }

        try {
            // solo productos activos: si la palabra solo está en inactivos, el LIKE sigue buscando dentro de palabras
            return Item::query()
                ->whereRaw('MATCH(text_filter) AGAINST(? IN BOOLEAN MODE)', [$against])
                ->where('active', true)
                ->toBase()
                ->exists();
        } catch (QueryException $e) {
            $this->memo['fulltext_disabled'] = true;
            return false;
        }
    }

    /**
     * innodb_ft_min/max_token_size y stopwords del servidor (cacheado un día; es igual para todos los tenants).
     * null si no se pudieron leer: se usa solo LIKE.
     */
    public function fulltextSettings()
    {
        if (static::$fulltext_settings !== null) {
            return static::$fulltext_settings ?: null;
        }

        try {
            $settings = Cache::remember('item_search.fulltext_settings', 86400, function () {
                $connection = DB::connection((new Item())->getConnectionName());
                $variables = collect($connection->select(
                    "SHOW VARIABLES WHERE Variable_name IN ('innodb_ft_min_token_size', 'innodb_ft_max_token_size', 'innodb_ft_enable_stopword', 'innodb_ft_server_stopword_table')"
                ))->pluck('Value', 'Variable_name');

                $stopwords = [];
                if (strtoupper((string) $variables->get('innodb_ft_enable_stopword', 'ON')) !== 'OFF') {
                    $table = (string) $variables->get('innodb_ft_server_stopword_table', '');
                    $rows = $table !== ''
                        ? $connection->select('SELECT value FROM ' . implode('.', array_map(function ($part) {
                            return '`' . str_replace('`', '', $part) . '`';
                        }, explode('/', $table))))
                        : $connection->select('SELECT value FROM INFORMATION_SCHEMA.INNODB_FT_DEFAULT_STOPWORD');
                    foreach ($rows as $row) {
                        $stopwords[mb_strtolower($row->value, 'UTF-8')] = true;
                    }
                }

                return [
                    'min_token_size' => (int) $variables->get('innodb_ft_min_token_size', 3),
                    'max_token_size' => (int) $variables->get('innodb_ft_max_token_size', 84),
                    'stopwords' => $stopwords,
                ];
            });
        } catch (\Throwable $e) {
            $settings = false;
        }

        static::$fulltext_settings = $settings;

        return $settings ?: null;
    }

    /**
     * Coincidencia por texto agrupada, sin expandir a padres de variación: para pantallas que
     * trabajan con el producto que mueve stock (devoluciones, inventario, kardex, producción).
     */
    public function applyTextMatch(Builder $query, $input, bool $factory_code = false): Builder
    {
        if (empty($input)) {
            return $query;
        }

        return $query->where($this->keywordsClosure($input, $factory_code));
    }

    /**
     * Selector de producto en filtros de reportes: todos los productos (también inactivos y ocultos,
     * porque pueden tener movimientos), coincidencia agrupada y con límite.
     */
    public function reportFilterQuery($input): Builder
    {
        $query = Item::query();
        $this->applyTextMatch($query, $input);
        $this->applyLimit($query, $input);

        return $query->orderBy('description');
    }

    /**
     * Las variaciones no aparecen como resultado raíz (se anidan bajo su padre), salvo que el texto
     * sea exactamente su código interno o barcode.
     */
    public function applyVariationRoots(Builder $query, $input): Builder
    {
        return $query->where(function ($query) use ($input) {
            $query->whereNull('parent_item_id');
            if (!empty($input)) {
                $query->orWhere('internal_id', $input)
                    ->orWhere('barcode', $input);
            }
        });
    }

    /**
     * Código de barras exacto (del producto o de una presentación); un solo resultado.
     */
    public function applyBarcode(Builder $query, $input, bool $presentation = false): Builder
    {
        if ($presentation) {
            return $query->filterItemUnitTypeBarcode($input)->limit(1);
        }

        return $query->where('barcode', $input)->limit(1);
    }

    /**
     * Límite de resultados: NUMBER_SEARCH_ITEMS (250) con texto, NUMBER_ITEMS (20) sin texto.
     */
    public function applyLimit(Builder $query, $input): Builder
    {
        return $query->take(empty($input)
            ? config('extra.number_items_at_start')
            : config('extra.number_items_in_search'));
    }

    /**
     * Solo los productos con registro en el almacén del establecimiento del usuario (los servicios
     * siempre pasan). El scope queda agrupado por Laravel.
     */
    public function restrictToUserWarehouse(Builder $query): Builder
    {
        $warehouse = $this->userWarehouse();
        if ($warehouse === null) {
            return $query;
        }

        // applySeries y el controlador pueden pedirlo sobre la misma consulta: una sola vez
        $restricted = $this->memo['restricted'] ?? ($this->memo['restricted'] = new \SplObjectStorage());
        if ($restricted->contains($query)) {
            return $query;
        }
        $restricted->attach($query);

        // igual que Item::scopeWhereWarehouse, con el almacén ya resuelto
        return $query->where(function ($query) use ($warehouse) {
            $query->whereHas('warehouses', function ($query) use ($warehouse) {
                $query->where('warehouse_id', $warehouse->id);
            })->orWhere('unit_type_id', 'ZZ');
        });
    }

    /**
     * Si existe una serie disponible con ese texto en el almacén del usuario, restringe la consulta
     * a su producto y devuelve el item encontrado; si no, devuelve null y la consulta queda igual.
     */
    protected function applySeries(Builder $item, Builder $item_by_series, $input)
    {
        $warehouse = $this->userWarehouse();
        if ($warehouse === null) {
            return null;
        }

        $by_series = function ($query) use ($warehouse, $input) {
            $query->where('has_sale', false);
            $query->where('warehouse_id', $warehouse->id);
            $query->where('series', $input);
        };

        // Busca el item con relación al almacén
        $this->restrictToUserWarehouse($item);

        // Casi nunca el texto es una serie: se confirma primero en item_lots (índice de series) y
        // solo entonces se busca el producto. El whereHas sobre items revisaba cada producto
        // (~20 ms con 7 mil productos, ~250 ms con 100 mil) en todas las búsquedas.
        $has_serie = Item::query()->getConnection()->table('item_lots')
            ->where('series', $input)
            ->where('warehouse_id', $warehouse->id)
            ->where('has_sale', false)
            ->exists();
        if (!$has_serie) {
            return null;
        }

        $item_by_series->whereHas('item_lots', $by_series)->take(1);
        $this->restrictToUserWarehouse($item_by_series);

        $found = $item_by_series->first();
        if ($found !== null) {
            $item->whereHas('item_lots', $by_series)->take(1);
        }

        return $found;
    }
}
