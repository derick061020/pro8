<?php

namespace Modules\Report\Helpers;

use App\Models\Tenant\Catalogs\DocumentType;
use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentItem;
use App\Models\Tenant\DocumentPayment;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Item;
use App\Models\Tenant\PurchaseItem;
use App\Models\Tenant\Quotation;
use App\Models\Tenant\Series;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNoteItem;
use App\Models\Tenant\SaleNotePayment;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Modules\Item\Models\WebPlatform;

/**
 * Para los reportes (pdf/excel): trae de una sola vez lo que las vistas
 * consultaban registro por registro.
 */
class ReportPreloadHelper
{
    /**
     * Relacion en memoria donde quedan las plataformas web de cada registro
     */
    const WEB_PLATFORMS_RELATION = 'report_web_platforms';

    /**
     * Relacion en memoria con el tipo de documento de las notas de venta
     */
    const DOCUMENT_TYPE_RELATION = 'report_document_type';

    /**
     * Relacion en memoria con el total pagado del registro
     */
    const PAYMENTS_TOTAL_RELATION = 'report_payments_total';

    /**
     * @param  mixed $records
     * @return EloquentCollection
     */
    private static function getModels($records)
    {
        $models = collect($records)->filter(function ($row) {
            return $row instanceof Model;
        });

        return new EloquentCollection($models->values()->all());
    }

    /**
     * loadMissing sobre registros que pueden ser de distintas clases (ej. comprobantes y notas de venta):
     * agrupa por clase y carga solo las relaciones que esa clase define.
     *
     * @param  mixed $records
     * @param  array $relations relaciones como lista o como relacion => closure
     * @return void
     */
    public static function loadMissing($records, array $relations)
    {
        self::getModels($records)
            ->groupBy(function ($model) {
                return get_class($model);
            })
            ->each(function ($group, $class) use ($relations) {
                $available = [];

                foreach ($relations as $key => $value) {
                    $name = is_string($key) ? $key : $value;

                    if (!method_exists($class, explode('.', $name)[0])) continue;

                    if (is_string($key)) {
                        $available[$key] = $value;
                    } else {
                        $available[] = $value;
                    }
                }

                if ($available) (new EloquentCollection($group->all()))->loadMissing($available);
            });
    }

    /**
     * Equivale a llamar getPlatformThroughItems() en cada registro, con una sola consulta.
     * Los registros deben tener la relacion items (comprobantes, notas de venta).
     *
     * @param  mixed $records
     * @return void
     */
    public static function loadWebPlatforms($records)
    {
        $models = self::getModels($records)->filter(function ($model) {
            return method_exists($model, 'getPlatformThroughItems') && !$model->relationLoaded(self::WEB_PLATFORMS_RELATION);
        });

        if ($models->isEmpty()) return;

        $item_ids = $models->flatMap(function ($model) {
            return $model->items->pluck('item_id');
        })->filter()->unique()->values();

        $web_platforms = collect();

        if ($item_ids->isNotEmpty()) {
            $web_platform_table_name = (new WebPlatform())->getTable();
            $item_table_name = (new Item())->getTable();

            $web_platforms = WebPlatform::leftJoin($item_table_name, "$web_platform_table_name.id", '=', "$item_table_name.web_platform_id")
                ->select("$web_platform_table_name.id", "$web_platform_table_name.name", "$item_table_name.id as report_item_id")
                ->whereIn("$item_table_name.id", $item_ids)
                ->get()
                ->makeHidden('report_item_id');
        }

        foreach ($models as $model) {
            $ids = $model->items->pluck('item_id')->all();

            $model->setRelation(self::WEB_PLATFORMS_RELATION, $web_platforms->filter(function ($web_platform) use ($ids) {
                return in_array($web_platform->report_item_id, $ids);
            })->values());
        }
    }

    /**
     * Plataformas web del registro: las ya cargadas por loadWebPlatforms o, si no, la consulta del modelo.
     *
     * @param  Model $record
     * @return \Illuminate\Support\Collection
     */
    public static function getWebPlatforms($record)
    {
        if ($record instanceof Model && $record->relationLoaded(self::WEB_PLATFORMS_RELATION)) {
            return $record->getRelation(self::WEB_PLATFORMS_RELATION);
        }

        return $record->getPlatformThroughItems();
    }

    /**
     * Las notas de venta consultan su tipo de documento (80) en cada llamada a getDocumentType():
     * se consulta una vez y se deja en cada registro.
     *
     * @param  mixed $records
     * @return void
     */
    public static function loadDocumentType($records)
    {
        $sale_notes = self::getModels($records)->filter(function ($model) {
            return $model instanceof SaleNote && !$model->relationLoaded(self::DOCUMENT_TYPE_RELATION);
        });

        if ($sale_notes->isEmpty()) return;

        $document_type = $sale_notes->first()->getDocumentType();

        foreach ($sale_notes as $sale_note) {
            $sale_note->setRelation(self::DOCUMENT_TYPE_RELATION, $document_type);
        }
    }

    /**
     * Tipo de documento del registro: el ya cargado por loadDocumentType o, si no, el del modelo.
     *
     * @param  Model $record
     * @return DocumentType|null
     */
    public static function getDocumentType($record)
    {
        if ($record instanceof Model && $record->relationLoaded(self::DOCUMENT_TYPE_RELATION)) {
            return $record->getRelation(self::DOCUMENT_TYPE_RELATION);
        }

        return $record->getDocumentType();
    }

    /**
     * Nombre de la sucursal del registro. Las sucursales se leen una sola vez por
     * tenant (la columna JSON "establishment" del registro no guarda el nombre).
     *
     * @param  Model $record
     * @return string
     */
    public static function getEstablishmentName($record)
    {
        static $names = [];

        $tenant = DB::connection('tenant')->getDatabaseName();

        if (!isset($names[$tenant])) {
            $names[$tenant] = Establishment::query()->pluck('description', 'id')->all();
        }

        return $names[$tenant][$record->establishment_id] ?? '';
    }

    /**
     * Serie con la que el reporte agrupa el registro. Las cotizaciones no usan
     * serie: se agrupan por su prefijo (COT), como en el listado.
     *
     * @param  Model $record
     * @return string|null
     */
    public static function getReportSeries($record)
    {
        if ($record instanceof Quotation) {
            return $record->prefix ?: 'COT';
        }

        return $record->series;
    }

    /**
     * Número a mostrar: las cotizaciones se numeran por su id (COT-{id}).
     *
     * @param  Model $record
     * @return mixed
     */
    public static function getReportNumber($record)
    {
        return ($record instanceof Quotation) ? $record->id : $record->number;
    }

    /**
     * Series del tipo para armar las tablas por serie del reporte dinámico. Las
     * cotizaciones no están en la tabla series: se toman de los registros.
     *
     * @param  string $document_type_id
     * @param  mixed $records
     * @return \Illuminate\Support\Collection
     */
    public static function getReportSeriesOfType($document_type_id, $records)
    {
        if ($document_type_id !== 'COT') {
            return Series::FilterDocumentType($document_type_id)->select('number')->get();
        }

        return collect($records)
            ->filter(function ($record) {
                return $record instanceof Quotation;
            })
            ->map(function ($record) {
                return self::getReportSeries($record);
            })
            ->unique()
            ->values()
            ->map(function ($number) {
                return (new Series())->forceFill(['number' => $number]);
            });
    }

    /**
     * Si una columna opcional está marcada en las columnas que manda el listado
     * (JSON del navegador, arreglo u objeto). Sin columnas, no se muestra.
     *
     * @param  mixed $columns
     * @param  string $key
     * @return bool
     */
    public static function isColumnVisible($columns, $key)
    {
        if (is_string($columns)) {
            $columns = json_decode($columns, true);
        } elseif (is_object($columns)) {
            $columns = json_decode(json_encode($columns), true);
        }

        return is_array($columns) && !empty($columns[$key]['visible']);
    }

    /**
     * Relaciones que leen las vistas del reporte de ventas (comprobantes / notas de venta) por cada fila.
     *
     * @param  mixed $records
     * @param  bool $with_categories las columnas por categoria leen el producto de cada item
     * @return void
     */
    public static function preloadSaleRecords($records, $with_categories = false)
    {
        self::loadMissing($records, [
            'person.person_type',
            'seller',
            'agent',
            'sale_note',
            'quotation.sale_opportunity',
            'payment_condition',
            // Comprobantes generados (solo notas de venta y cotizaciones tienen la relación)
            'documents' => function ($query) {
                $query->whereFilterWithOutRelations();
            },
        ]);

        self::loadWebPlatforms($records);
        self::loadDocumentType($records);

        if ($with_categories) self::loadItemsCategory($records);
    }

    /**
     * Producto de cada item, solo para leer su categoria
     *
     * @param  mixed $records
     * @return void
     */
    public static function loadItemsCategory($records)
    {
        self::loadMissing($records, [
            'items.relation_item' => function ($query) {
                $query->whereFilterWithOutRelations();
            },
        ]);
    }

    /**
     * Total pagado de cada comprobante / nota de venta, con una consulta agrupada por tipo.
     *
     * @param  mixed $records
     * @return void
     */
    public static function loadPaymentsTotal($records)
    {
        $groups = [
            [Document::class, DocumentPayment::class, 'document_id'],
            [SaleNote::class, SaleNotePayment::class, 'sale_note_id'],
        ];

        foreach ($groups as [$class, $payment_class, $column]) {
            $models = self::getModels($records)->filter(function ($model) use ($class) {
                return get_class($model) == $class && !$model->relationLoaded(self::PAYMENTS_TOTAL_RELATION);
            });

            if ($models->isEmpty()) continue;

            $totals = $payment_class::whereIn($column, $models->pluck('id')->all())
                ->groupBy($column)
                ->selectRaw("$column, SUM(payment) as total")
                ->pluck('total', $column);

            foreach ($models as $model) {
                $model->setRelation(self::PAYMENTS_TOTAL_RELATION, $totals->get($model->id) ?: 0);
            }
        }
    }

    /**
     * Total pagado del registro: el ya cargado por loadPaymentsTotal o, si no, la consulta.
     *
     * @param  Model $record
     * @return mixed
     */
    public static function getPaymentsTotal($record)
    {
        if ($record instanceof Model && $record->relationLoaded(self::PAYMENTS_TOTAL_RELATION)) {
            return $record->getRelation(self::PAYMENTS_TOTAL_RELATION);
        }

        if (get_class($record) == Document::class) {
            return DocumentPayment::where('document_id', $record->id)->sum('payment');
        }

        return SaleNotePayment::where('sale_note_id', $record->id)->sum('payment');
    }

    /**
     * Reporte general de productos (pdf/excel): comprobante, producto y almacen de cada linea.
     * El listado paginado ya hace esta carga en ReportGeneralItemController::records.
     *
     * @param  mixed $records lineas de comprobante, nota de venta o compra
     * @return void
     */
    public static function preloadGeneralItems($records)
    {
        $parent_relations = [
            DocumentItem::class => 'document',
            SaleNoteItem::class => 'sale_note',
            PurchaseItem::class => 'purchase',
        ];

        self::getModels($records)
            ->groupBy(function ($model) {
                return get_class($model);
            })
            ->each(function ($group, $class) use ($parent_relations) {
                $relation = $parent_relations[$class] ?? null;

                if (!$relation) return;

                $group = new EloquentCollection($group->all());

                $group->loadMissing([
                    $relation,
                    'relation_item.brand',
                    'relation_item.category',
                    'relation_item.web_platform',
                    'warehouse',
                ]);

                self::loadMissing($group->pluck($relation)->filter()->unique('id')->values(), [
                    'person',
                    'seller',
                    'relation_establishment.warehouse',
                ]);
            });
    }

    /**
     * Reporte general de productos: piezas de los packs de cada linea (con su
     * categoria, marca y plataforma) en tres consultas por lote, en lugar de
     * ItemSet::where, Item::find y WebPlatform::find por pieza.
     *
     * Deja ItemSet::relation_item apuntando al mismo modelo que individual_item
     * (ambas relaciones usan individual_item_id), que es lo que lee el calculo
     * del costo de compra.
     *
     * @param  mixed $records lineas ya cargadas con relation_item
     * @return void
     */
    public static function preloadGeneralItemsPacks($records)
    {
        $items = self::getModels($records)
            ->map(function ($line) {
                return $line->relationLoaded('relation_item') ? $line->relation_item : null;
            })
            ->filter(function ($item) {
                return $item && $item->is_set;
            })
            ->unique('id')
            ->values();

        if ($items->isEmpty()) return;

        (new EloquentCollection($items->all()))->load([
            'sets.individual_item' => function ($q) {
                $q->without(['warehouses', 'item_unit_types', 'tags', 'item_lots']);
            },
            'sets.individual_item.category',
            'sets.individual_item.brand',
            'sets.individual_item.web_platform',
        ]);

        foreach ($items as $item) {
            foreach ($item->sets as $set) {
                $set->setRelation('relation_item', $set->individual_item);
            }
        }
    }

    /**
     * Reporte general de productos (pdf/excel): el comprobante de cada linea
     * se carga sin las relaciones de su $with que el reporte no usa. Sobre
     * todo `items`: cada comprobante traia todas sus lineas, repetidas por
     * cada linea del reporte. Se conservan las que leen las vistas y
     * TemplateHelper::getDetailedPayment (usuario, tipo de documento, moneda,
     * pagos con su metodo y cuotas).
     *
     * @param  \Illuminate\Database\Eloquent\Builder $query consulta de lineas (DocumentItem, SaleNoteItem, PurchaseItem)
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public static function lightenGeneralItemsQuery($query)
    {
        $unused = [
            DocumentItem::class => ['document', ['items', 'soap_type', 'state_type', 'group', 'invoice', 'note']],
            SaleNoteItem::class => ['sale_note', ['items', 'soap_type', 'state_type']],
            PurchaseItem::class => ['purchase', ['items', 'soap_type', 'state_type', 'group', 'purchase_payments']],
        ];

        $config = $unused[get_class($query->getModel())] ?? null;

        if ($config) {
            [$relation, $without] = $config;

            $query->with([$relation => function ($q) use ($without) {
                $q->without($without);
            }]);
        }

        return $query;
    }
}
