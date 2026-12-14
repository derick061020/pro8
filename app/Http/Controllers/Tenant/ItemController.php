<?php
namespace App\Http\Controllers\Tenant;

use Illuminate\Support\Facades\DB;
use App\Exports\DigemidItemExport;
use App\Exports\ItemExport;
use App\Exports\ItemExportWp;
use App\Exports\ItemExtraDataExport;
use App\Exports\ImportFormatExport;
use App\Exports\ItemColumnsExport;
use App\Exports\Support\ItemExportColumnCatalog;
use App\Http\Controllers\Controller;
use App\Http\Controllers\PdfUnionController;
use App\Http\Controllers\SearchItemController;
use App\Http\Requests\Tenant\ItemRequest;
use App\Http\Resources\Tenant\ItemCollection;
use App\Http\Resources\Tenant\ItemResource;
use App\Imports\CatalogImport;
use App\Imports\ItemsImportRestaurant;
use App\Imports\ProductsImport;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Imports\Support\ImportDestination;
use App\Imports\Support\ItemSeriesSheet;
use App\Exports\ImportFormatWithSeriesExport;
use App\Models\Tenant\Catalogs\AffectationIgvType;
use App\Models\Tenant\Catalogs\AttributeType;
use App\Models\Tenant\Catalogs\CatColorsItem;
use App\Models\Tenant\Catalogs\CatItemMoldCavity;
use App\Models\Tenant\Catalogs\CatItemMoldProperty;
use App\Models\Tenant\Catalogs\CatItemPackageMeasurement;
use App\Models\Tenant\Catalogs\CatItemProductFamily;
use App\Models\Tenant\Catalogs\CatItemStatus;
use App\Models\Tenant\Catalogs\CatItemUnitBusiness;
use App\Models\Tenant\Catalogs\CatItemUnitsPerPackage;
use App\Models\Tenant\Catalogs\ChargeDiscountType;
use App\Models\Tenant\Catalogs\CurrencyType;
use App\Models\Tenant\Catalogs\OperationType;
use App\Models\Tenant\Catalogs\PriceType;
use App\Models\Tenant\Catalogs\SystemIscType;
use App\Models\Tenant\Catalogs\Tag;
use App\Models\Tenant\Catalogs\UnitType;
use App\Models\Tenant\CatItemSize;
use App\Models\Tenant\Company;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemImage;
use App\Models\Tenant\ItemMovement;
use App\Models\Tenant\ItemSupply;
use App\Models\Tenant\ItemTag;
use App\Models\Tenant\ItemUnitType;
use App\Models\Tenant\ItemWarehousePrice;
use App\Models\Tenant\Warehouse;
use App\Traits\OfflineTrait;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Carbon\Carbon;
use Exception;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use PhpOffice\PhpSpreadsheet\Reader\Exception as SpreadsheetReaderException;
use Throwable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Excel;
use Modules\Account\Models\Account;
use Modules\Digemid\Models\CatDigemid;
use Modules\Finance\Helpers\UploadFileHelper;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Item\Models\Brand;
use Modules\Item\Models\Category;
use Modules\Item\Models\ItemLot;
use Modules\Item\Models\ItemLotsGroup;
use Modules\Item\Models\ProductVariable;
use Modules\Item\Http\Requests\ItemVariationBulkRequest;
use Modules\Item\Services\ItemVariationService;
use Mpdf\HTMLParserMode;
use Mpdf\Mpdf;
use setasign\Fpdi\Fpdi;
use Modules\Inventory\Models\InventoryConfiguration;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use App\Helpers\CacheHelper;
use Modules\Item\Http\Controllers\EditorTagController;
use Modules\Item\Models\TagTemplate;
use App\Models\Tenant\ItemUnitTypePrice;
use App\Models\Tenant\PriceLabel;

class ItemController extends Controller
{
    use OfflineTrait;

    /**
     * Tamaño máximo permitido (KB) para las imágenes de productos.
     * Debe coincidir con la validación del formulario (items/form.vue).
     */
    const MAX_IMAGE_SIZE_KB = 2048;

    /**
     * Sincroniza los precios dinámicos de un ItemUnitType
     *
     * @param int $itemUnitTypeId
     * @param array $prices
     * @return void
     */
    protected function syncItemUnitTypePrices($itemUnitTypeId, array $prices)
    {
        // Obtener IDs de precios existentes del request
        $priceIds = collect($prices)
            ->filter(function($price) {
                return isset($price['id']) && $price['id'] > 0;
            })
            ->pluck('id')
            ->toArray();

        // Eliminar precios que ya no están en el request
        ItemUnitTypePrice::where('item_unit_type_id', $itemUnitTypeId)
            ->when(count($priceIds) > 0, function($query) use ($priceIds) {
                $query->whereNotIn('id', $priceIds);
            })
            ->delete();

        // Crear o actualizar precios
        foreach ($prices as $priceData) {
            $priceId = $priceData['id'] ?? null;

            $price = ItemUnitTypePrice::firstOrNew(
                ['id' => $priceId],
                ['item_unit_type_id' => $itemUnitTypeId]
            );

            $price->item_unit_type_id = $itemUnitTypeId;
            $price->price_label_id = $priceData['price_label_id'];
            $price->price = $priceData['price'];
            $price->is_active = $priceData['is_active'] ?? true;
            $price->save();
        }
    }

    public function index()
    {
        $type = 'PRODUCTS';
        return view('tenant.items.index', compact('type'));
    }

    public function indexServices()
    {
        $type = 'ZZ';
        return view('tenant.items.index', compact('type'));
    }

    public function index_ecommerce()
    {
        return view('tenant.items_ecommerce.index');
    }

    public function columns()
    {
        // Búsqueda única por palabras clave sobre text_filter (nombre, descripción, modelo,
        // códigos, categoría, marca y valores de variación); el resto de columnas se
        // mantiene en getRecords() por compatibilidad con llamadas antiguas
        return [
            'general' => 'Buscar',
        ];
    }

    public function records(Request $request)
    {
        $auth_id = auth()->user()->id;
        // Generar clave de caché basada en todos los filtros
        $listItemsByWarehouse = (bool) Configuration::getRecordIndividualColumn('list_items_by_warehouse');
        $cacheParams = [
            'column' => $request->column,
            'value' => $request->value,
            'type' => $request->type,
            'isEcommerce' => $request->query('isEcommerce'),
            'isRestaurant' => $request->isRestaurant,
            'isPharmacy' => $request->isPharmacy,
            'list_value' => $request->list_value,
            'show_disabled' => $request->show_disabled,
            'sort_field' => $request->get('sort_field', 'id'),
            'sort_direction' => $request->get('sort_direction', 'desc'),
            'variations_view' => $request->variations_view,
            'page' => $request->get('page', 1),
            'list_items_by_warehouse' => $listItemsByWarehouse,
        ];

        // El filtro por almacén depende de la sucursal del usuario autenticado
        if ($listItemsByWarehouse || auth()->user()->type === 'seller') {
            $cacheParams['establishment_id'] = auth()->user()->establishment_id;
        }

        $cacheKey = 'items_list_' . "user-$auth_id" . "_" . md5(json_encode($cacheParams));

        if ($this->pingCache()) {
            return $this->cacheWithTagKey(
                $cacheKey,
                ['items_list'],
                600, // 10 minutos
                fn() => new ItemCollection($this->getRecords($request)->paginate(config('tenant.items_per_page'))),
                [
                    'section' => 'Items List',
                    'filters' => $cacheParams,
                ]
            );
        } else {
            return new ItemCollection($this->getRecords($request)->paginate(config('tenant.items_per_page')));
        }
        // Usar método centralizado de caché
    }


    /**
     * @param \Illuminate\Http\Request $request
     *
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function getRecords(Request $request)
    {

        $isEcommerce = filter_var($request->query('isEcommerce'), FILTER_VALIDATE_BOOLEAN);
        // $records = Item::whereTypeUser()->whereNotIsSet();
        $records = $this->getInitialQueryRecords($isEcommerce, $request->isRestaurant ?? false);

        // El contador de variaciones se expone siempre (subselect indexado barato);
        // lo usan la vista agrupada y la cascada de visibilidad en tienda
        $records->withCount('variations');

        // Vista agrupada: las variaciones se ocultan y el padre expone el stock total
        if ($request->variations_view === 'grouped') {
            $warehouse = \Modules\Inventory\Models\Warehouse::forEstablishment(auth()->user()->establishment_id);

            $records->whereNull('parent_item_id')
                ->withVariationsStock($warehouse ? $warehouse->id : null);
        } else {
            $records->with(['parent', 'variationValues.value', 'variationValues.variable']);
        }

        $sortField = $request->get('sort_field', 'id');
        $sortDirection = $request->get('sort_direction', 'desc');

        switch ($request->column)
        {

            case 'general':
                // Palabras clave en cualquier orden sobre text_filter (lo arma ItemObserver con nombre,
                // descripción, modelo, códigos, categoría, marca y variaciones): "nike polo rojo"
                // encuentra el producto aunque cada palabra venga de un campo distinto.
                // Se mantiene description como respaldo para items sin text_filter generado
                $input = trim((string) $request->value);
                if ($input !== '') {
                    $words = preg_split('/\s+/', $input, -1, PREG_SPLIT_NO_EMPTY);
                    $whereKeywords = function ($query) use ($input, $words) {
                        $query->where(function ($query) use ($input) {
                            func_filter_items($query, $input);
                        })->orWhere(function ($query) use ($words) {
                            foreach ($words as $word) {
                                $query->where('description', 'like', "%{$word}%");
                            }
                        });
                    };

                    // Padres cuyas variaciones coinciden: en la vista agrupada solo se listan los padres
                    $variation_parent_ids = Item::whereNotNull('parent_item_id')
                        ->where(function ($query) use ($input, $whereKeywords) {
                            $query->where($whereKeywords)
                                ->orWhere('internal_id', 'like', "%{$input}%")
                                ->orWhere('barcode', $input);
                        })
                        ->distinct()
                        ->pluck('parent_item_id');

                    $records->where(function ($query) use ($input, $whereKeywords, $variation_parent_ids) {
                        $query->where($whereKeywords)
                            ->orWhere('internal_id', 'like', "%{$input}%")
                            ->orWhere('barcode', $input)
                            ->orWhereJsonContains('attributes', ['value' => $input]);

                        if ($variation_parent_ids->isNotEmpty()) {
                            $query->orWhereIn('id', $variation_parent_ids->all());
                        }
                    });
                }
                break;

            case 'description':
                // Palabras clave en cualquier orden (antes solo con la búsqueda avanzada activada)
                if ($request->value) $records->whereAdvancedRecordsSearch('description', $request->value);
                break;

            case 'brand':
                $records->whereHas('brand',function($q) use($request){
                                    $q->where('name', 'like', "%{$request->value}%");
                                });
                break;
            case 'category':
                $records->whereHas('category',function($q) use($request){
                                    $q->where('name', 'like', "%{$request->value}%");
                                });
                break;

            case 'active':
                $records->whereIsActive();
                break;

            case 'inactive':
                $records->whereIsNotActive();
                break;

            default:
                // column puede llegar vacío (race del DataTable antes de cargar /columns): sin filtro
                if($request->has('column') && $request->column)
                {
                    if($this->applyAdvancedRecordsSearch() && $request->column === 'description')
                    {
                        if($request->value) $records->whereAdvancedRecordsSearch($request->column, $request->value);
                    }
                    else
                    {
                        $records->where($request->column, 'like', "%{$request->value}%");
                    }
                }
                break;
        }

        if ($request->has('show_disabled')) {
            switch ($request->show_disabled) {
                case 'enabled':
                    $records->where('active', 1);
                    break;
                case 'disabled':
                    $records->where('active', 0);
                    break;
                // no hacer nada si es 'all'
            }
        }
        if ($request->type) {
            if($request->type ==='PRODUCTS') {
                // listar solo productos en la lista de productos
                $records->whereNotService();
            }else{
                $records->whereService();
            }
        }
        $isPharmacy = false;
        if($request->has('isPharmacy') ){
            $isPharmacy = ($request->isPharmacy==='true')?true:false;
        }
        if($isPharmacy == true){
            // Todos los productos con Código DIGEMID, enlazados o no al catálogo: antes un
            // medicamento recién creado no salía en Farmacia › Productos hasta importar.
            $records->whereNotNull('items.cod_digemid')
                ->where('items.cod_digemid', '!=', '')
                ->with(['cat_digemid']);
        }

        $isRestaurant = $request->has('isRestaurant') && $request->isRestaurant === 'true';
        $isEcommerce = $request->has('isEcommerce') && $request->isEcommerce === 'true';

        if ($request->has('list_value')) {
            switch ($request->list_value) {
                case 'visible':
                    if ($isRestaurant) {
                        $records->where('apply_restaurant', 1);
                    }
                    if ($isEcommerce) {
                        $records->where('apply_store', 1);
                    }
                    break;

                case 'hidden':
                    if ($isRestaurant) {
                        $records->where('apply_restaurant', 0);
                    }
                    if ($isEcommerce) {
                        $records->where('apply_store', 0);
                    }
                    break;

                case 'with_supplies':
                    if ($isRestaurant) {
                        $records->whereHas('restaurantItemSupplies');
                    }
                    break;
            }
        }


        return $records->orderBy($sortField, $sortDirection);

    }


    /**
     *
     * Aplicar filtros iniciales a la consulta
     *
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function getInitialQueryRecords($isEcommerce, $isRestaurant)
    {

        if(Configuration::getRecordIndividualColumn('list_items_by_warehouse') && !$isEcommerce)
        {
            $records = Item::whereWarehouse()->whereNotIsSet();
        }
        else
        {
            if($isRestaurant === "true")
            {
                $records = Item::whereTypeUser();
            } else {
                $records = Item::whereTypeUser()->whereNotIsSet();
            }
        }

        return $records;
    }


    public function create()
    {
        return view('tenant.items.form');
    }

    public function tables()
    {
        $unit_types = UnitType::whereActive()->orderByDescription()->get();
        $currency_types = CurrencyType::whereActive()->orderByDescription()->get();
        $attribute_types = AttributeType::whereActive()->orderByDescription()->get();
        $system_isc_types = SystemIscType::whereActive()->orderByDescription()->get();
        $affectation_igv_types = AffectationIgvType::whereActive()->get();
        $warehouses = Warehouse::all();
        $accounts = Account::all();
        $tags = Tag::all();
        $categories = Category::all();
        $brands = Brand::all();
        $configuration= Configuration::first();
        /** Informacion adicional */
        $colors = collect([]);
        $CatItemStatus=$colors;
        $CatItemUnitBusiness = $colors;
        $CatItemMoldCavity = $colors;
        $CatItemPackageMeasurement =$colors;
        $CatItemUnitsPerPackage = $colors;
        $CatItemMoldProperty = $colors;
        $CatItemProductFamily= $colors;
        $CatItemSize= $colors;
        if($configuration->isShowExtraInfoToItem()){
            $colors = CatColorsItem::all();
            $CatItemStatus= CatItemStatus::all();
            $CatItemSize= CatItemSize::all();
            $CatItemUnitBusiness = CatItemUnitBusiness::all();
            $CatItemMoldCavity = CatItemMoldCavity::all();
            $CatItemPackageMeasurement = CatItemPackageMeasurement::all();
            $CatItemUnitsPerPackage = CatItemUnitsPerPackage::all();
            $CatItemMoldProperty = CatItemMoldProperty::all();
            $CatItemProductFamily= CatItemProductFamily::all();
        }
        /** Informacion adicional */
        $configuration = $configuration->getCollectionData();
        $inventory_configuration = InventoryConfiguration::firstOrFail();
        $next_internal_id = str_pad((Item::max('id') ?? 0) + 1, 5, '0', STR_PAD_LEFT);
        $product_variables = ProductVariable::whereActive()
            ->with(['values' => function ($query) {
                $query->whereActive()->orderBy('position');
            }])
            ->orderBy('name')
            ->get(['id', 'name', 'value_type']);
        /*
        $configuration = Configuration::select(
            'affectation_igv_type_id',
            'is_pharmacy',
            'show_extra_info_to_item'
        )->firstOrFail();
        */
        return compact(
            'unit_types',
            'currency_types',
            'attribute_types',
            'system_isc_types',
            'affectation_igv_types',
            'warehouses',
            'accounts',
            'tags',
            'categories',
            'brands',
            'configuration',
            'colors',
            'CatItemSize',
            'CatItemMoldCavity',
            'CatItemMoldProperty',
            'CatItemUnitBusiness',
            'CatItemStatus',
            'CatItemPackageMeasurement',
            'CatItemProductFamily',
            'CatItemUnitsPerPackage',
            'inventory_configuration',
            'next_internal_id',
            'product_variables'
        );
    }

    public function record($id)
    {

        // $record = new ItemResource(Item::findOrFail($id));
        // return $record;
        if ($this->pingCache()) {
            return $this->cacheWithTagKey(
                "item_detail_{$id}", // Clave de caché específica para el detalle del item
                ['item_detail'], // Etiqueta para el detalle del item
                3600, // 1 hora (el detalle cambia menos frecuentemente que las listas)
                fn() => new ItemResource(Item::findOrFail($id)),
                [ 'section' => 'Item Detail', 'item_id' => $id ] // Contexto adicional para logging
            );
        } else {
            return new ItemResource(Item::findOrFail($id));
        }

    }

    public function store(ItemRequest $request) {
        DB::connection('tenant')->beginTransaction();

        try {
        $id = $request->input('id');
        if (!$request->barcode) {
            if ($request->internal_id) {
                $request->merge(['barcode' => $request->internal_id]);
            }
        }
        $item = Item::firstOrNew(['id' => $id]);
        $item->item_type_id = '01';
        $item->amount_plastic_bag_taxes = Configuration::firstOrFail()->amount_plastic_bag_taxes;
        if ($request->has('date_of_due')) {
            $time = $request->date_of_due;
            $date = null;
            if (isset($time['date'])) {
                $date = $time['date'];
                if (!empty($date)) {
                    $request->merge(['date_of_due' => Carbon::createFromFormat('Y-m-d H:i:s.u', $date)]);
                }
            }
        }
        $current_lot = null;
        if(!empty($item->id)){
            $current_lot = ItemLotsGroup::where([
                'code' => $item->lot_code,
                'item_id'=>$item->id
            ])->first();
        }

        $previous_image = $item->image;

        $item->fill($request->all());

        $temp_path = $request->input('temp_path');
        if($temp_path) {

            $directory = 'public'.DIRECTORY_SEPARATOR.'uploads'.DIRECTORY_SEPARATOR.'items'.DIRECTORY_SEPARATOR;

            $slug_name = Str::slug($item->description);
            if($item->internal_id){
                $slug_name = Str::slug($item->internal_id);
            }
            $prefix_name = Str::limit($slug_name, 20, '');

            $file_name_old = $request->input('image');
            $file_name_old_array = explode('.', $file_name_old);
            $file_content = file_get_contents($temp_path);
            $datenow = date('YmdHis');
            $file_name = $prefix_name.'-'.$datenow.'.'. end($file_name_old_array);

            UploadFileHelper::checkIfValidFile($file_name, $temp_path, true);

            Storage::put($directory.$file_name, $file_content);
            $item->image = $file_name;

            //--- IMAGE SIZE MEDIUM
            $image = \Image::make($temp_path);
            $file_name = $prefix_name.'-'.$datenow.'_medium'.'.'.$file_name_old_array[1];
            $image->resize(512, null, function ($constraint) {
                $constraint->aspectRatio();
                $constraint->upsize();
            });
            Storage::put($directory.$file_name,  (string) $image->encode('jpg', 30));
            $item->image_medium = $file_name;

              //--- IMAGE SIZE SMALL
            $image = \Image::make($temp_path);
            $file_name = $prefix_name.'-'.$datenow.'_small'.'.'.$file_name_old_array[1];
            $image->resize(256, null, function ($constraint) {
                $constraint->aspectRatio();
                $constraint->upsize();
            });
            Storage::put($directory.$file_name,  (string) $image->encode('jpg', 20));
            $item->image_small = $file_name;



        }else if(!$request->input('image') && !$request->input('temp_path') && !$request->input('image_url')){
            $item->image = 'imagen-no-disponible.jpg';
            $item->image_medium = 'imagen-no-disponible.jpg';
            $item->image_small = 'imagen-no-disponible.jpg';
        }

        $item->save();

        foreach ($request->item_unit_types ?? [] as $value) {

            $item_unit_type = ItemUnitType::firstOrNew(['id' => $value['id']]);
            $item_unit_type->item_id = $item->id;
            $item_unit_type->description = $value['description'];
            $item_unit_type->unit_type_id = $value['unit_type_id'];
            $item_unit_type->quantity_unit = $value['quantity_unit'];
            $item_unit_type->price_default = $value['price_default'];

            // Mantener compatibilidad con campos legacy (deprecados)
            if (isset($value['price1'])) {
                $item_unit_type->price1 = $value['price1'];
                $item_unit_type->price2 = $value['price2'];
                $item_unit_type->price3 = $value['price3'];
            }

            $item_unit_type->save();

            // Sincronizar precios dinámicos
            if (isset($value['prices']) && is_array($value['prices'])) {
                $this->syncItemUnitTypePrices($item_unit_type->id, $value['prices']);
            }

            // migracion desarrollo sin terminar #1401
            $barcodeProvided = array_key_exists('barcode', $value) && $value['barcode'] !== null && trim((string)$value['barcode']) !== '';

            if (!$barcodeProvided) {
                $item_unit_type->barcode = $item_unit_type->id . $item_unit_type->unit_type_id . $item_unit_type->quantity_unit;
            } else {
                $item_unit_type->barcode = $value['barcode'];
            }
            $item_unit_type->save();
        }
        if (isset($request->supplies)) {
            foreach($request->supplies as $value){

                if(!isset($value['item_id'])) $value['item_id'] = $item->id;
                $itemSupply = ItemSupply::firstOrCreate(['id' => $value['id']],$value);
                $itemSupply->fill($value);
                $itemSupply->save();
            }
        }

        $configuration = Configuration::first();
        if($configuration->isShowExtraInfoToItem()){
            // Extra data
            if($request->has('colors')){
                $item->setItemColor($request->colors);
            }
            if($request->has('CatItemUnitsPerPackage')){
                $item->setItemUnitsPerPackage($request->CatItemUnitsPerPackage);
            }
            if($request->has('CatItemMoldCavity')){
                $item->setItemMoldCavity($request->CatItemMoldCavity);
            }
            if($request->has('CatItemMoldProperty')){
                $item->setItemMoldProperty($request->CatItemMoldProperty);
            }
            if($request->has('CatItemUnitBusiness')){
                $item->setItemUnitBusiness($request->CatItemUnitBusiness);
            }
            if($request->has('CatItemStatus')){
                $item->setItemStatus($request->CatItemStatus);
            }
            if($request->has('CatItemPackageMeasurement')){
                $item->setItemPackageMeasurement($request->CatItemPackageMeasurement);
            }
            if($request->has('CatItemProductFamily')){
                $item->setItemProductFamily($request->CatItemProductFamily);
            }
            if($request->has('CatItemSize')){
                $item->setItemSize($request->CatItemSize);
            }
            // Extra data
        }



        if ($request->exists('tags_id')) {
            ItemTag::where('item_id', $item->id)->delete();

            $tagIds = collect($request->input('tags_id', []))
                ->map(function ($value) {
                    return (int) $value;
                })
                ->filter()
                ->unique()
                ->values();

            foreach ($tagIds as $tagId) {
                ItemTag::create([
                    'item_id' => $item->id,
                    'tag_id' => $tagId,
                ]);
            }
        }

        if (!$id) {

            // $item->lots()->delete();
            $establishment = Establishment::where('id', auth()->user()->establishment_id)->first();
            $warehouse = Warehouse::where('establishment_id',$establishment->id)->first();

            //$warehouse = WarehouseModule::find(auth()->user()->establishment_id);
            if($warehouse && !isset($request->warehouse_id)){
                $item->warehouse_id = $warehouse->id;
                $item->save();
            }

            $v_lots = isset($request->lots) ? $request->lots:[];

            foreach ($v_lots as $lot) {
                $item->lots()->create([
                    'date' => $lot['date'],
                    'series' => $lot['series'],
                    'item_id' => $item->id,
                    'warehouse_id' => $warehouse ? $warehouse->id:null,
                    'has_sale' => false,
                    'state' => $lot['state'],
                ]);
            }
            $lots_enabled = isset($request->lots_enabled) ? $request->lots_enabled:false;
            $stock = (int)$request->stock;

            if ($lots_enabled && $stock > 0) {
                ItemLotsGroup::create([
                    'code'  => $request->lot_code,
                    'quantity'  => $request->stock,
                    'date_of_due'  => $request->date_of_due,
                    'item_id' => $item->id
                ]);
            }
        } else {
            /*
            $item->lots()->delete();
            $establishment = Establishment::where('id', auth()->user()->establishment_id)->first();
            $warehouse = Warehouse::where('establishment_id',$establishment->id)->first();
            $v_lots = isset($request->lots) ? $request->lots:[];
            foreach ($v_lots as $lot) {
                if ($lot['deleted'] == true) {
                    ItemLot::find($lot['id'])->delete();
                } else {
                    if ( isset( $lot['id'] )) {
                        ItemLot::find($lot['id'])->update([
                            'date' => $lot['date'],
                            'series' => $lot['series'],
                            'state' => $lot['state'],
                        ]);
                    } else {
                        $item->lots()->create([
                            'date' => $lot['date'],
                            'series' => $lot['series'],
                            'item_id' => $item->id,
                            'warehouse_id' => $warehouse ? $warehouse->id:null,
                            'has_sale' => false,
                            'state' => $lot['state'],
                        ]);
                    }
                }
            }
            */
            /****************************** SECCION PARA SEIRES EN ITEMLOT **********************************************/
            $establishment = Establishment::where('id', auth()->user()->establishment_id)->first();
            $warehouse = Warehouse::where('establishment_id',$establishment->id)->first();
            $v_lots = isset($request->lots) ? $request->lots:[];
            foreach ($v_lots as $lot) {
                /**
                 * @var  ItemLot $temp_serie
                 * @var Int $lot_id
                 * @var Bool $delete
                 */
                $lot_id = isset($lot['id'])? (int) $lot['id']:0;
                $delete = isset($lot['deleted'])?(boolean)$lot['deleted']:false;
                if($lot_id != 0){
                    $temp_serie = ItemLot::find($lot_id);
                    if(!empty($temp_serie)){
                        if($delete == true){
                            $temp_serie->delete();
                        }else{
                            $temp_serie
                                ->setDate($lot['date'])
                                ->setSeries($lot['series'])
                                ->setState($lot['state'])
                                ->push();
                        }
                    }
                }else{
                    $temp_serie = new ItemLot([
                        'date' => $lot['date'],
                        'series' => $lot['series'],
                        'item_id' => $item->id,
                        'warehouse_id' => $warehouse ? $warehouse->id:null,
                        'has_sale' => false,
                        'state' => $lot['state'],
                    ]);
                    $temp_serie->push();
                }
            }

            $lots_enabled = isset($request->lots_enabled) ? $request->lots_enabled:false;
            /****************************** SECCION PARA LOTE EN ITEM LOT_CODE ******************************************/
            if ($lots_enabled and !empty($request->lot_code)) {
                if(empty($current_lot)){
                    $current_lot = new ItemLotsGroup([
                        'code' => $item->lot_code,
                        'item_id'=>$item->id,
                        'quantity' => $request->stock,
                         'date_of_due'=>$request->date_of_due,
                    ]);
                    $current_lot->push();
                }else{
                    $lotes = ItemLotsGroup::where([
                        'code'=>$current_lot->code,
                        // 'quantity',
                        // 'date_of_due',
                        'item_id'=>$item->id
                    ])->get();
                    /** @var ItemLotsGroup $lot */
                    foreach($lotes as $lot){
                        $lot
                            ->setCode($request->lot_code)
                            ->setDateOfDue($request->date_of_due)
                            ->push();
                    }
                }
                /*
                 ItemLotsGroup::where('item_id', $item->id)->delete();
                ItemLotsGroup::create([
                    'code'  => $request->lot_code,
                    'quantity'  => $request->stock,
                    'date_of_due'  => $request->date_of_due,
                    'item_id' => $item->id
                ]);
                */
            } else {
                // Si se desactiva el manejo de lotes, eliminar lotes de cabecera no usados por el item.
                ItemLotsGroup::where('item_id', $item->id)->delete();
            }
        }

        $directory = 'public'.DIRECTORY_SEPARATOR.'uploads'.DIRECTORY_SEPARATOR.'items'.DIRECTORY_SEPARATOR;

        if ($request->has('gallery')) {
            $this->syncItemGallery($item, (array) $request->input('gallery'), $previous_image);
        } else {
            $multi_images = isset($request->multi_images) ? $request->multi_images:[];

            foreach ($multi_images as $im) {

                $file_name = $this->galleryFileName($item, $im['filename']);
                UploadFileHelper::checkIfValidFile($file_name, $im['temp_path'], true);

                $file_content = file_get_contents($im['temp_path']);
                Storage::put($directory.$file_name, $file_content);

                ItemImage::create(['item_id'=> $item->id, 'image' => $file_name]);
            }
        }

        if (!$item->barcode) {
            $item->barcode = str_pad($item->id, 12, '0', STR_PAD_LEFT);
        }

        $item->update();

        // migracion desarrollo sin terminar #1401
        // $inventory_configuration = InventoryConfiguration::firstOrFail();

        // if($inventory_configuration->generate_internal_id == 1) {
        //     if(!$item->internal_id) {
        //         $items = Item::count();
        //         $item->internal_id = (string)($items + 1);
        //         $item->save();
        //     }
        // }

        $this->generateInternalId($item);

        /********************************* SECCION PARA PRECIO POR ALMACENES ******************************************/

        // Precios por almacenes
        // $warehouses = $request->warehouses;

        $this->createItemWarehousePrices($request, $item);

        // if ($warehouses) {
            // /** @var ItemWarehousePrice $price */

            // foreach ($warehouses as $warehouse) {
            //     $price = ItemWarehousePrice::where([
            //         'item_id' => $item->id,
            //         'warehouse_id' => $warehouse['id'],
            //     ])->first();
            //     if(empty($price)){
            //         $price = new ItemWarehousePrice([
            //             'item_id' => $item->id,
            //             'warehouse_id' => $warehouse['id'],
            //         ]) ;
            //     }
            //     $price
            //         ->setPrice($warehouse['price'])
            //         ->push();
            // }

            /*
            ItemWarehousePrice::where('item_id', $item->id)
                ->delete();

            foreach ($warehouses as $warehousePrice) {
                try {
                    $price = $warehousePrice['price'];
					if (is_numeric($warehousePrice['price'])) {
						ItemWarehousePrice::query()->insert([
							'item_id'      => $item->id,
							'warehouse_id' => $warehousePrice['id'],
							'price'        => $price,
						]);
					}
                } catch (\Throwable $th) {
                    \Log::error('No se pudo agregar el precio del producto al almacén ' . $warehousePrice['id']);
                }
            }
            */
        // }

        // Variaciones en la misma transacción: si no pasan la validación (422)
        // se revierte también el producto principal
        $variation_ids = $this->createItemVariations($request, $item);

        DB::connection('tenant')->commit();

        // Invalidar caché del item individual cuando se edita
        if (isset($id) && $id) {
            CacheHelper::forget(['item_detail'], "item_detail_{$id}");
        }
        // Invalidar caché de listas cuando se crea/edita un item
        CacheHelper::flush(['items_list']);

        return [
            'success' => true,
            'message' => ($id)?'Producto editado con éxito':'Producto registrado con éxito',
            'id' => $item->id,
            'variation_ids' => $variation_ids,
        ];
        } catch (ValidationException $e) {
            DB::connection('tenant')->rollBack();

            throw $e;
        } catch (Throwable $e) {
            DB::connection('tenant')->rollBack();
            report($e);

            return [
                'success' => false,
                'message' => $this->itemStoreErrorMessage($e),
            ];
        }
    }

    public function visibleMassive(Request $request)
    {
        $type_product = $request->input('resource');
        $column = $type_product === 'restaurant' ? 'apply_restaurant' : 'apply_store';

        try {
            $items = Item::whereNotNull('internal_id')
                ->where($column, 0);

            if ($type_product === 'restaurant') {
                $items->where(function ($q) {
                    $q->where('unit_type_id', '!=', 'ZZ')
                    ->orWhereExists(function ($sub) {
                        $sub->select(DB::raw(1))
                            ->from('restaurant_item_supplies')
                            ->whereColumn(
                                'restaurant_item_supplies.item_id',
                                'items.id'
                            );
                    });
                });
            }

            $items->update([
                $column => true
            ]);

            return [
                'success' => true,
                'message' => $type_product === 'restaurant'
                    ? 'Todos los productos son visibles en el restaurante'
                    : 'Todos los productos son visibles en la tienda virtual'
            ];
        } catch (\Throwable $th) {
            return [
                'success' => false,
                'message' => $th->getMessage()
            ];
        }

    }
    /**
     *
     * Generar codigo interno de forma automatica
     *
     * @param  Item $item
     * @return void
     */
    public function generateInternalId(Item &$item)
    {
        $inventory_configuration = InventoryConfiguration::select('generate_internal_id')->firstOrFail();

        if($inventory_configuration->generate_internal_id && !$item->internal_id)
        {
            $item->internal_id = str_pad($item->id, 5, '0', STR_PAD_LEFT);
            $item->save();
        }
    }



    /**
     * Valida y crea las variaciones enviadas junto al producto principal.
     *
     * @param ItemRequest $request
     * @param Item $item
     * @return array ids de las variaciones creadas
     * @throws ValidationException
     */
    private function createItemVariations(ItemRequest $request, Item $item)
    {
        $variations = $request->input('variations_bulk', []);

        if (empty($variations)) {
            return [];
        }

        $bulk_request = new ItemVariationBulkRequest();
        $validator = Validator::make(['variations' => $variations], $bulk_request->rules());

        $validator->after(function ($validator) use ($bulk_request, $variations, $item) {
            if ($validator->errors()->any()) {
                return;
            }

            $bulk_request->validateForParent($validator, $variations, $item->fresh());
        });

        $validator->validate();

        return (new ItemVariationService())->bulkCreate($item->fresh(), $variations);
    }


    /**
     * @param ItemRequest|null $request
     * @param null $item
     * @throws Exception
     */
    private function createItemWarehousePrices(ItemRequest $request = null, Item $item = null)
    {
        if ($request !== null && $request->has('item_warehouse_prices') && $item !== null) {
            foreach ($request->item_warehouse_prices as $item_warehouse_price) {
                if ($item_warehouse_price['price'] && $item_warehouse_price['price'] != '') {
                    ItemWarehousePrice::updateOrCreate([
                        'item_id' => $item->id,
                        'warehouse_id' => $item_warehouse_price['warehouse_id'],
                    ], [
                        'price' => $item_warehouse_price['price'],
                    ]);
                } else {
                    if ($item_warehouse_price['id']) {
                        ItemWarehousePrice::findOrFail($item_warehouse_price['id'])->delete();
                    }
                }
            }
        }
    }


    /**
     *
     * @param  Item $item
     * @param  array $gallery
     * @param  string|null $previous_image principal antes de guardar
     * @return void
     */
    private function syncItemGallery(Item $item, array $gallery, $previous_image)
    {
        $directory = 'public'.DIRECTORY_SEPARATOR.'uploads'.DIRECTORY_SEPARATOR.'items'.DIRECTORY_SEPARATOR;
        $saved = ItemImage::where('item_id', $item->id)->orderBy('id')->get()->keyBy('id');
        $gallery = array_values($gallery);

        $main = $gallery[0] ?? null;
        $promotion_failed = false;

        if ($main && ($main['type'] ?? null) === 'saved') {
            $promotion_failed = !($saved->has($main['id'] ?? null) && $this->setMainImageFromStorage($item, $saved->get($main['id'])->image));
        }

        $files = [];

        foreach (array_slice($gallery, 1) as $entry) {
            $type = $entry['type'] ?? null;

            if ($type === 'current') {
                if (!$promotion_failed && $previous_image && $previous_image !== 'imagen-no-disponible.jpg') $files[] = $previous_image;
            } elseif ($type === 'saved') {
                if ($saved->has($entry['id'] ?? null)) $files[] = $saved->get($entry['id'])->image;
            } elseif ($type === 'new' && !empty($entry['temp_path'])) {
                $file_name = $this->galleryFileName($item, $entry['filename'] ?? '');
                UploadFileHelper::checkIfValidFile($file_name, $entry['temp_path'], true);
                Storage::put($directory.$file_name, file_get_contents($entry['temp_path']));
                $files[] = $file_name;
            }
        }

        if ($saved->pluck('image')->values()->all() === $files) return;

        DB::connection('tenant')->transaction(function () use ($item, $files) {
            ItemImage::where('item_id', $item->id)->delete();

            foreach ($files as $file_name) {
                ItemImage::create(['item_id' => $item->id, 'image' => $file_name]);
            }
        });
    }


    /**
     *
     * @param  Item $item
     * @param  string $file_name
     * @return bool false si el archivo ya no existe (la principal no cambia)
     */
    private function setMainImageFromStorage(Item $item, $file_name)
    {
        $directory = 'public'.DIRECTORY_SEPARATOR.'uploads'.DIRECTORY_SEPARATOR.'items'.DIRECTORY_SEPARATOR;

        if (!Storage::exists($directory.$file_name)) return false;

        $content = Storage::get($directory.$file_name);
        $name = pathinfo($file_name, PATHINFO_FILENAME);
        $extension = pathinfo($file_name, PATHINFO_EXTENSION);

        $item->image = $file_name;

        foreach (['image_medium' => [512, 30, '_medium'], 'image_small' => [256, 20, '_small']] as $column => [$width, $quality, $suffix]) {
            $image = \Image::make($content);
            $image->resize($width, null, function ($constraint) {
                $constraint->aspectRatio();
                $constraint->upsize();
            });

            Storage::put($directory.$name.$suffix.'.'.$extension, (string) $image->encode('jpg', $quality));
            $item->{$column} = $name.$suffix.'.'.$extension;
        }

        return true;
    }


    /**
     *
     * @param  Item $item
     * @param  string $original_name
     * @return string
     */
    private function galleryFileName(Item $item, $original_name)
    {
        $prefix = Str::limit(Str::slug($item->internal_id ?: $item->description), 20, '');

        return $prefix.'-'.date('YmdHis').'-'.Str::lower(Str::random(8)).'.'.UploadFileHelper::getFileExtension($original_name);
    }


    /**
     * Eliminar item
     *
     * Usado en:
     * Modules\MobileApp\Http\Controllers\Api\ItemController
     *
     * @param  int $id
     * @return array
     *
     */
    public function destroy($id)
    {
        try {

            $item = Item::findOrFail($id);

            // Las variaciones pertenecen solo a este producto (parent_item_id):
            // sin él no sirven, así que se eliminan junto con el producto.
            $variations = $item->variations()->get();

            // Hoteles: borrar el producto "Habitación 101" borraba en cascada la
            // habitación (aunque estuviera ocupada) y los consumos de las estadías.
            $item_ids = $variations->pluck('id')->push($item->id);
            $room = \Modules\Hotel\Models\HotelRoom::whereIn('item_id', $item_ids)->first();
            if ($room) {
                return [
                    'success' => false,
                    'message' => "El producto pertenece a la habitación {$room->name} (Hoteles): elimina o cambia esa habitación primero."
                ];
            }
            if (\Modules\Hotel\Models\HotelRentItem::whereIn('item_id', $item_ids)->exists()) {
                return [
                    'success' => false,
                    'message' => 'El producto tiene consumos registrados en estadías de Hoteles, no puede eliminarse.'
                ];
            }

            // En una transacción del tenant: si el producto o alguna variación no se puede
            // eliminar (está en uso), se revierte todo en lugar de dejarlo a medias.
            DB::connection('tenant')->transaction(function () use ($item, $variations) {
                foreach ($variations as $variation) {
                    $this->deleteItemRecords($variation);
                }
                $this->deleteItemRecords($item);
            });

            // Invalidar caché del item individual cuando se elimina
            CacheHelper::forget(['item_detail'], "item_detail_{$id}");
            foreach ($variations as $variation) {
                CacheHelper::forget(['item_detail'], "item_detail_{$variation->id}");
            }
            // Invalidar caché de listas cuando se elimina un item
            CacheHelper::flush(['items_list']);

            return [
                'success' => true,
                'message' => 'Producto eliminado con éxito'
            ];

        } catch (Exception $e) {

            return ($e->getCode() == '23000') ? ['success' => false,'message' => 'El producto o una de sus variaciones está siendo usado por otros registros, no puede eliminar'] : ['success' => false,'message' => 'Error inesperado, no se pudo eliminar el producto'];

        }


    }


    /**
     * Borra un ítem con sus lotes de cabecera, imágenes adicionales y registros
     * iniciales de kardex y costo. Debe llamarse dentro de una transacción.
     */
    private function deleteItemRecords(Item $item)
    {
        // Evita violaciones de FK en items cuando quedan lotes de cabecera huérfanos.
        ItemLotsGroup::where('item_id', $item->id)->delete();
        // Las imágenes adicionales también tienen FK a items.
        ItemImage::where('item_id', $item->id)->delete();
        $this->deleteRecordInitialKardex($item);
        $this->deleteRecordInitialWeightedCosts($item);
        $item->delete();
    }

    public function destroyMassive(Request $request)
    {
        $selected = collect($request->selected);
        $itemDeleted = 0;
        $count = $selected->count();


        if ($count == 0 ) {
            return [
                'success'  => false,
                'message' => 'Tiene que seleccionar los items'
            ];
        }

        $selected->each(function($id) use (&$itemDeleted){
            // Una variación ya pudo eliminarse junto con su producto seleccionado antes.
            if (!Item::whereKey($id)->exists()) {
                $itemDeleted += 1;
                return;
            }
            $response = $this->destroy($id);
            if ($response['success']) $itemDeleted += 1;
        });

        return [
            'success' => true,
            'message' => "Se eliminaron {$itemDeleted} productos de {$count} productos seleccionados"
        ];

    }



    public function destroyItemUnitType($id)
    {
        $item_unit_type = ItemUnitType::findOrFail($id);
        $item_unit_type->delete();

        return [
            'success' => true,
            'message' => 'Registro eliminado con éxito'
        ];
    }


    public function import(Request $request)
    {
        if ($request->hasFile('file')) {
            try {
                $map = ImportColumnMap::make(
                    ImportColumnCatalog::FORMAT_ITEMS,
                    $request->input('columns')
                );

                $destination = ImportDestination::make($request->input('establishment_id'), true);

                $import = new ItemsImport($map, $destination->warehouseId());
                $import->import($request->file('file'), null, Excel::XLSX);
                $data = $import->getData();
                $data['establishment'] = $destination->description();

                return [
                    'success' => true,
                    'message' =>  __('app.actions.upload.success'),
                    'data' => $data
                ];
            } catch (Throwable $e) {
                return [
                    'success' => false,
                    'message' =>  $this->importErrorMessage($e),
                ];
            }
        }
        return [
            'success' => false,
            'message' =>  __('app.actions.upload.error'),
        ];
    }

    public function downloadImportTemplate(Request $request)
    {
        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load(public_path('formats/items.xlsx'));

        if (!$request->boolean('series')) {
            while ($spreadsheet->getSheetCount() > 1) {
                $spreadsheet->removeSheetByIndex(1);
            }
        }

        return response()->streamDownload(function () use ($spreadsheet): void {
            try {
                (new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet))->save('php://output');
            } finally {
                $spreadsheet->disconnectWorksheets();
            }
        }, 'items.xlsx');
    }

    /**
     * Importación unificada de productos por ámbitos: el código interno decide
     * si cada fila crea o actualiza, y solo se aplican los ámbitos elegidos.
     */
    public function importProducts(Request $request)
    {
        if (!$request->hasFile('file')) {
            return [
                'success' => false,
                'message' => __('app.actions.upload.error'),
            ];
        }

        $file = $request->file('file');
        $extension = strtolower($file->getClientOriginalExtension());

        // El comprimido de la exportación: Excel + fotos, o solo fotos
        if ($extension === 'zip') {
            return $this->importProductsPackage($request);
        }

        if ($extension !== 'xlsx') {
            return [
                'success' => false,
                'message' => 'Suba un Excel (.xlsx) o el comprimido de la exportación (.zip).',
            ];
        }

        return $this->importProductsSpreadsheet($request, $file);
    }

    /**
     * Catálogo de columnas disponibles por formato de importación y
     * establecimientos a los que se puede enviar cada archivo.
     */
    public function importColumns()
    {
        $formats = [];

        foreach (ImportColumnCatalog::formats() as $format) {
            $formats[$format] = [
                'columns' => ImportColumnCatalog::columns($format),
                'groups' => ImportColumnCatalog::groups($format),
                'defaults' => ImportColumnCatalog::defaultKeys($format),
                'required' => ImportColumnCatalog::requiredKeys($format),
                'scopes' => ImportColumnCatalog::scopes($format),
                'default_scopes' => ImportColumnCatalog::defaultScopes($format),
                'establishment_columns' => ImportColumnCatalog::establishmentColumns($format),
            ];
        }

        return response()->json([
            'formats' => $formats,
            'establishments' => ImportDestination::availableEstablishments(),
        ], 200);
    }

    /**
     * Descarga la plantilla con las columnas elegidas por el usuario.
     */
    public function importFormat(Request $request, $format)
    {
        if (!ImportColumnCatalog::exists($format)) {
            abort(404);
        }

        $map = ImportColumnMap::make($format, $request->input('columns'), $request->input('scopes'));

        // Productos con series: la plantilla lleva además la hoja "Series"
        if ($format === ImportColumnCatalog::FORMAT_PRODUCTS && $request->boolean('series')) {
            return (new ImportFormatWithSeriesExport($format, $map))
                ->download(ImportColumnCatalog::fileName($format));
        }

        return (new ImportFormatExport($format, $map))
            ->download(ImportColumnCatalog::fileName($format));
    }

    public function importRestaurant(Request $request)
    {
        $request->validate([
            'warehouse_id' => 'required|numeric|min:1'
        ]);
        if ($request->hasFile('file')) {
            try {
                $import = new ItemsImportRestaurant();
                $import->import($request->file('file'), null, Excel::XLSX);
                $data = $import->getData();
                return [
                    'success' => true,
                    'message' =>  __('app.actions.upload.success'),
                    'data' => $data
                ];
            } catch (Throwable $e) {
                return [
                    'success' => false,
                    'message' =>  $this->importErrorMessage($e),
                ];
            }
        }
        return [
            'success' => false,
            'message' =>  __('app.actions.upload.error'),
        ];
    }

    private function importErrorMessage(Throwable $e): string
    {
        // Las columnas son dinámicas: los mensajes nombran la columna, no su letra
        if ($e instanceof QueryException) {
            $sqlMessage = $e->getMessage();

            if (str_contains($sqlMessage, "Column 'sale_unit_price' cannot be null")) {
                return 'Uno o más productos no tienen precio de venta unitario. Revise la columna "Precio de venta unitario" del archivo Excel e intente nuevamente.';
            }

            if (str_contains($sqlMessage, "Column 'unit_type_id' cannot be null")) {
                return 'Uno o más productos no tienen unidad de medida. Revise la columna "Unidad de medida" del archivo Excel.';
            }

            if (str_contains($sqlMessage, "Column 'currency_type_id' cannot be null")) {
                return 'Uno o más productos no tienen moneda. Revise la columna "Moneda" del archivo Excel (PEN o USD).';
            }

            if (str_contains($sqlMessage, "Column 'description' cannot be null")) {
                return 'Uno o más productos no tienen descripción. Revise la columna "Descripción" del archivo Excel.';
            }

            if (str_contains($sqlMessage, 'Duplicate entry') && str_contains($sqlMessage, 'internal_id')) {
                return 'Hay productos con código interno duplicado en el archivo o ya registrados en el sistema.';
            }

            // El SQL no se muestra al usuario
            Log::error('Importación de productos: ' . $sqlMessage);

            return 'No se pudo guardar la información en la base de datos. Revise los datos del archivo e intente nuevamente.';
        }

        // .xls, .csv o un archivo dañado: el lector de .xlsx no lo puede abrir
        if ($e instanceof SpreadsheetReaderException) {
            return 'No se pudo leer el archivo. Debe ser un Excel .xlsx válido: ábralo en Excel y guárdelo como "Libro de Excel (.xlsx)".';
        }

        return $e->getMessage();
    }

    private function itemStoreErrorMessage(Throwable $e): string
    {
        if ($e instanceof QueryException) {
            $sqlMessage = $e->getMessage();

            if (str_contains($sqlMessage, 'item_unit_types') && str_contains($sqlMessage, 'description')) {
                return 'La descripción de la presentación es obligatoria.';
            }

            if (str_contains($sqlMessage, "Column 'description' cannot be null")) {
                return 'Complete la descripción de la presentación antes de guardar.';
            }
        }

        return 'No se pudo guardar el producto. Verifique los datos e intente nuevamente.';
    }

    public function catalog(Request $request)
    {
        $request->validate([
            'catalog_id' => 'required|numeric|min:1'
        ]);
        if (!$request->hasFile('file')) {
            return [
                'success' => false,
                'message' => 'Seleccione el archivo del catálogo DIGEMID (.xlsx).',
            ];
        }

        // Se lee el archivo antes de tocar los Exportable: antes se desactivaban todos primero
        // y, si el archivo fallaba, quedaban todos en No.
        try {
            $rows = \Maatwebsite\Excel\Facades\Excel::toCollection(new CatalogImport(), $request->file('file'), null, Excel::XLSX)->first() ?? collect();
        } catch (\Throwable $e) {
            \Log::warning('Catálogo DIGEMID: no se pudo leer el archivo', ['error' => $e->getMessage()]);
            return [
                'success' => false,
                'message' => 'El archivo no es un Excel válido (.xlsx) o está dañado. No se hicieron cambios.',
            ];
        }

        $import = new CatalogImport();
        try {
            DB::connection('tenant')->transaction(function () use ($import, $rows) {
                CatDigemid::setInactiveMassive();
                $import->collection($rows);
            });
        } catch (\Throwable $e) {
            \Log::error('Catálogo DIGEMID: no se pudo importar', ['error' => $e->getMessage()]);
            return [
                'success' => false,
                'message' => 'No se pudo importar el catálogo y no se hicieron cambios. Revise el archivo e intente de nuevo.',
            ];
        }

        // La lista de Farmacia se guarda en caché: sin esto lo importado no se veía por 10 minutos
        CacheHelper::flush(['items_list']);
        $summary = $import->getSummary();

        return [
            'success' => true,
            'message' => $summary['message'],
            'details' => $summary['details'],
            'data' => count($import->getUpdated()),
        ];
    }

    public function upload(Request $request)
    {

        $validate_upload = UploadFileHelper::validateUploadFile($request, 'file', 'jpg,jpeg,png,gif,svg,webp', true, self::MAX_IMAGE_SIZE_KB);

        if(!$validate_upload['success']){
            return $validate_upload;
        }

        if ($request->hasFile('file')) {
            $new_request = [
                'file' => $request->file('file'),
                'type' => $request->input('type'),
            ];

            return $this->upload_image($new_request);
        }
        return [
            'success' => false,
            'message' =>  __('app.actions.upload.error'),
        ];
    }

    function upload_image($request)
    {
        $file = $request['file'];
        $type = $request['type'];

        $temp = tempnam(sys_get_temp_dir(), $type);
        file_put_contents($temp, file_get_contents($file));

        $mime = mime_content_type($temp);
        $data = file_get_contents($temp);

        return [
            'success' => true,
            'data' => [
                'filename' => $file->getClientOriginalName(),
                'temp_path' => $temp,
                'temp_image' => 'data:' . $mime . ';base64,' . base64_encode($data)
            ]
        ];
    }

    private function deleteRecordInitialKardex($item){

        if($item->kardex->count() == 1){
            ($item->kardex[0]->type == null) ? $item->kardex[0]->delete() : false;
        }

    }


    /**
     *
     * @param  Item $item
     * @return void
     */
    private function deleteRecordInitialWeightedCosts($item)
    {
        if($item->weighted_average_costs()->count() == 1)
        {
            $item->weighted_average_cost()->delete();
        }
    }


    public function visibleStore(Request $request)
    {
        $item = Item::find($request->id);

        if(!$item->internal_id && $request->apply_store){
            return [
                'success' => false,
                'message' =>'Para habilitar la visibilidad, debe asignar un codigo interno al producto',
            ];
        }

        $visible = $request->apply_store == true ? 1 : 0 ;
        $item->apply_store = $visible;
        $item->save();

        // Cascada hacia las variaciones: activar el padre publica el set completo;
        // desactivar solo cascadea cuando el frontend lo confirmó (cascade=1)
        $affected_variations = 0;
        if ($item->variations()->exists()) {
            if ($visible) {
                $affected_variations = $item->variations()->update(['apply_store' => 1]);
            } elseif ($request->cascade) {
                $affected_variations = $item->variations()->update(['apply_store' => 0]);
            }
        }

        CacheHelper::flush(['items_list']);

        $message = ($visible > 0) ? 'El Producto ya es visible en tienda virtual' : 'El Producto ya no es visible en tienda virtual';
        if ($affected_variations > 0) {
            $message .= " junto a sus {$affected_variations} variaciones";
        }

        return [
            'success' => true,
            'message' => $message,
            'id' => $request->id
        ];

    }

    public function duplicate(Request $request)
    {
        $obj = Item::find($request->id);

        if (!$obj) {
            return [
                'success' => false,
                'message' => 'Producto no encontrado',
            ];
        }

        if ($obj->lots_enabled) {
            $obj->date_of_due = null;
            $obj->lot_code = null;
            $obj->stock = 0;
        }

        $userWarehouse = Warehouse::where('establishment_id', auth()->user()->establishment_id)->first();

        $new = $obj->setDescription($obj->getDescription().' (Duplicado)')->replicate();
        // el duplicado nace independiente, sin vínculo con variaciones
        $new->parent_item_id = null;
        $new->stock = 0;

        // Almacén de la sucursal de quien duplica (el observer Item::created usa este campo)
        if ($userWarehouse) {
            $new->warehouse_id = $userWarehouse->id;
        }

        $new->save();

        // Asegurar registro en el almacén de la sucursal actual (stock 0)
        if ($userWarehouse) {
            ItemWarehouse::firstOrCreate(
                ['item_id' => $new->id, 'warehouse_id' => $userWarehouse->id],
                ['stock' => 0]
            );
        }

        CacheHelper::flush(['items_list']);

        return [
            'success' => true,
            'data' => [
                'id' => $new->id,
            ],
        ];
    }

    public function disable($id)
    {
        try {

            $item = Item::findOrFail($id);
            $item->active = 0;
            $item->save();

            CacheHelper::forget(['item_detail'], "item_detail_{$id}");
            CacheHelper::flush(['items_list']);

            return [
                'success' => true,
                'message' => 'Producto inhabilitado con éxito'
            ];

        } catch (Exception $e) {

            return  ['success' => false, 'message' => 'Error inesperado, no se pudo inhabilitar el producto'];

        }
    }

    public function disableMassive(Request $request)
    {
        $selected = collect($request->selected);
        $itemDisabled = 0;
        $count = $selected->count();


        if ($count == 0 ) {
            return [
                'success'  => false,
                'message' => 'Tiene que seleccionar los items'
            ];
        }

        $selected->each(function($id) use (&$itemDisabled){
            $response = $this->disable($id);
            if ($response['success']) $itemDisabled += 1;
        });

        return [
            'success' => true,
            'message' => "Se inhabilitaron {$itemDisabled} productos de {$count} productos seleccionados"
        ];

    }

    public function hiddenSearchMassive(Request $request)
    {
        $selected = collect($request->selected);
        $itemHidden = 0;
        $count = $selected->count();

        if ($count == 0 ) {
            return [
                'success'  => false,
                'message' => 'Tiene que seleccionar los items'
            ];
        }

        $selected->each(function($id) use (&$itemHidden){
            $response = $this->hiddenSearch($id);
            if ($response['success']) $itemHidden += 1;
        });

        return [
            'success' => true,
            'message' => "Se ocultaron de las búsquedas {$itemHidden} productos de {$count} productos seleccionados"
        ];

    }

    public function showSearchMassive(Request $request)
    {
        $selected = collect($request->selected);
        $itemShown = 0;
        $count = $selected->count();

        if ($count == 0 ) {
            return [
                'success'  => false,
                'message' => 'Tiene que seleccionar los items'
            ];
        }

        $selected->each(function($id) use (&$itemShown){
            $response = $this->showSearch($id);
            if ($response['success']) $itemShown += 1;
        });

        return [
            'success' => true,
            'message' => "Se mostraron en las búsquedas {$itemShown} productos de {$count} productos seleccionados"
        ];

    }

    public function images($item)
    {
        $records = ItemImage::where('item_id', $item)->orderBy('id')->get()->transform(function($row){
            return [
                'id' => $row->id,
                'item_id' => $row->item_id,
                'image' => $row->image,
                'name' => $row->image,
                'url'=> asset('storage'.DIRECTORY_SEPARATOR.'uploads'.DIRECTORY_SEPARATOR.'items'.DIRECTORY_SEPARATOR.$row->image)
            ];
        });
        return [
            'success' => true,
            'data' => $records
        ];
    }

    public function delete_images($id)
    {
        $record = ItemImage::findOrFail($id);
        $record->delete();

        return [
            'success' => true,
            'message' => 'Imagen eliminada con éxito'
        ];
    }


    public function enable($id)
    {
        try {

            $item = Item::findOrFail($id);
            $item->active = 1;
            $item->save();

            CacheHelper::forget(['item_detail'], "item_detail_{$id}");
            CacheHelper::flush(['items_list']);

            return [
                'success' => true,
                'message' => 'Producto habilitado con éxito'
            ];

        } catch (Exception $e) {

            return  ['success' => false, 'message' => 'Error inesperado, no se pudo habilitar el producto'];

        }
    }

    public function hiddenSearch($id)
    {
        try {

            $item = Item::findOrFail($id);
            $item->hidden_search = 1;
            $item->save();

            return [
                'success' => true,
                'message' => 'Producto oculto de las búsquedas con éxito'
            ];

        } catch (Exception $e) {

            return  ['success' => false, 'message' => 'Error inesperado, no se pudo ocultar el producto'];

        }
    }

    public function showSearch($id)
    {
        try {

            $item = Item::findOrFail($id);
            $item->hidden_search = 0;
            $item->save();

            return [
                'success' => true,
                'message' => 'Producto visible en las búsquedas con éxito'
            ];

        } catch (Exception $e) {

            return  ['success' => false, 'message' => 'Error inesperado, no se pudo mostrar el producto'];

        }
    }

    public function enableMassive(Request $request)
    {
        $selected = collect($request->selected);
        $itemEnable = 0;
        $count = $selected->count();

        if ($count == 0 ) {
            return [
                'success'  => false,
                'message' => 'Tiene que seleccionar los items'
            ];
        }

        $selected->each(function($id) use (&$itemEnable){
            $response = $this->enable($id);
            if ($response['success']) $itemEnable += 1;
        });

        return [
            'success' => true,
            'message' => "Se habilitaron {$itemEnable} productos de {$count} productos seleccionados"
        ];

    }

    /**
     * @param \Illuminate\Http\Request $request
     *
     * @return \Illuminate\Http\Response|\Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function export(Request $request)
    {
        if ($request->filled('columns')) {
            return $this->exportWithColumns($request);
        }

        $d_start = null;
        $d_end = null;
        $period = $request->period;

        switch ($period) {
            case 'month':
                $d_start = Carbon::parse($request->month_start.'-01')->format('Y-m-d');
                $d_end = Carbon::parse($request->month_start.'-01')->endOfMonth()->format('Y-m-d');
                break;
            case 'between_months':
                $d_start = Carbon::parse($request->month_start.'-01')->format('Y-m-d');
                $d_end = Carbon::parse($request->month_end.'-01')->endOfMonth()->format('Y-m-d');
                break;
        }

        // $date = $request->month_start.'-01';
        // $start_date = Carbon::parse($date);
        // $end_date = Carbon::parse($date)->addMonth()->subDay();

        $items = Item::whereTypeUser()->whereNotIsSet();
        $extradata = [];
        $isPharmacy = false;
        if($request->has('isPharmacy') ){
            $isPharmacy = ($request->isPharmacy==='true')?true:false;
        }
        if($isPharmacy == true){
            $extradata[]='sanitary';
            $extradata[]='cod_digemid';
            $items->Pharmacy();
        }

        if($period !== 'all'){
            $items->whereBetween('items.created_at', [$d_start, $d_end]);
        }

        $records = $items->with('item_unit_types.prices')->get();
        $price_labels = PriceLabel::active()->ordered()->get();

        $export = (new ItemExport())
            ->setExtraData($extradata)
            ->records($records)
            ->priceLabels($price_labels);

        if (filter_var($request->input('with_images'), FILTER_VALIDATE_BOOLEAN)) {
            return $this->downloadItemsWithImages($export, $records);
        }

        return $export->download('Reporte_Items_'.Carbon::now().'.xlsx');

    }

    /**
     * Columnas que el usuario puede elegir al exportar productos y
     * establecimientos de los que puede tomar stock y precio.
     */
    public function exportColumns()
    {
        $formats = [];

        foreach (ItemExportColumnCatalog::formats() as $format) {
            $formats[$format] = [
                'columns' => ItemExportColumnCatalog::columns($format),
                'groups' => ItemExportColumnCatalog::groups($format),
                'defaults' => ItemExportColumnCatalog::defaultKeys($format),
                'establishment_columns' => ItemExportColumnCatalog::establishmentColumns($format),
            ];
        }

        return response()->json([
            'formats' => $formats,
            'establishments' => ImportDestination::availableEstablishments(),
        ], 200);
    }

    /**
     * Exporta los productos con las columnas elegidas, en el orden elegido.
     */
    private function exportWithColumns(Request $request)
    {
        try {
            $format = ItemExportColumnCatalog::ensureFormat($request->input('format', ItemExportColumnCatalog::FORMAT_EXCEL));
            $keys = ItemExportColumnCatalog::resolveSelection($format, $request->input('columns'));
            $destination = ImportDestination::make($request->input('establishment_id'));
        } catch (Exception $e) {
            abort(422, $e->getMessage());
        }

        $query = Item::query()
            ->where(function ($query) {
                $query->whereTypeUser();
            })
            ->whereNotIsSet();

        if ($request->input('isPharmacy') === 'true') {
            $query->Pharmacy();
        }

        // Las variaciones se exportan dentro de la columna de su producto padre;
        // WooCommerce solo recibe productos simples
        if ($format === ItemExportColumnCatalog::FORMAT_WOOCOMMERCE || $request->input('include_variations') !== 'true') {
            $query->whereNull('items.parent_item_id');
        }

        if ($request->input('active') === 'active') {
            $query->where('items.active', true);
        } elseif ($request->input('active') === 'inactive') {
            $query->where('items.active', false);
        }

        $export = new ItemColumnsExport($query, $format, $keys, $destination->warehouseId());
        $date = Carbon::now()->format('Y-m-d_His');

        if ($format === ItemExportColumnCatalog::FORMAT_WOOCOMMERCE) {
            return $export->download("Reporte_Items_Woocommerce_{$date}.csv", Excel::CSV);
        }

        // Comprimido con el Excel y las fotos nombradas por código interno
        if (filter_var($request->input('with_images'), FILTER_VALIDATE_BOOLEAN)) {
            $records = (clone $query)->get(['items.id', 'items.internal_id', 'items.image']);

            return $this->downloadItemsWithImages($export, $records);
        }

        return $export->download("Reporte_Items_{$date}.xlsx");
    }

    /**
     * @param \Illuminate\Http\Request $request
     *
     * @return \Illuminate\Http\Response|\Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function exportWp(Request $request) {
        $records = Item::query();
        $extradata = [];
        $isPharmacy = $request->isPharmacy == 'true' ? true : false;
        if ($request->has('isPharmacy') && $isPharmacy == true) {
            $extradata[] = 'sanitary';
            $extradata[] = 'cod_digemid';
            $records->Pharmacy();
        }
        $records = $records->get();
        return (new ItemExportWp())
            ->setExtraData($extradata)
            ->records($records)
            ->download('Reporte_Items_Woocommerce_'.Carbon::now().'.csv', Excel::CSV);

    }

    /**
     * @param Request $request
     *
     * @return \Illuminate\Http\Response
     */
    public function downloadExtraDataPdf(Request $request){
        $field ='';
        $records = $this->exportExtraItem($request,$field);


        $pdf = PDF::loadView('tenant.items.exports.items_extra_data',
            compact("records", "field"))
            ->setPaper('a4', 'landscape');

        $filename = 'Reporte_Items_Extra_Data_'.Carbon::now().'.xlsx';

        return $pdf->download($filename.'.pdf');
    }

    /**
     * @param Request $request
     *
     * @return \Illuminate\Http\Response|mixed|\Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function downloadExtraDataItemsExcel(Request $request){
        $field ='';
        $items = $this->exportExtraItem($request,$field);
        $excel = new ItemExtraDataExport();
        $excel->setRecords($items)->setField($field);
        $filename = 'Reporte_Items_Extra_Data_'.Carbon::now().'.xlsx';

        return $excel->download($filename);
        return $excel->view();

    }

    /**
     * Obtiene lo smovimientos de inventario para la categoria correspondiente,
     * se implementa en pdf y excel por igual
     *
     * @param Request $request
     * @param         $field
     *
     * @return Item[]|\Illuminate\Database\Eloquent\Collection|\Illuminate\Database\Query\Builder[]|\Illuminate\Support\Collection
     */
    public function exportExtraItem(Request $request, &$field){

        $stockByAttribute = ItemMovement::getQueryToStockWithOutItemId(auth()->user()->establishment_id)->distinct();
        $field = $request->fields ?? '';
        if($field == 'colors'){
            $stockByAttribute->where('item_movement_rel_extra.item_color_id','!=',0);
        }elseif($field == 'CatItemMoldProperty'){
            $stockByAttribute->where('item_movement_rel_extra.item_mold_properties_id','!=',0);
        }elseif($field == 'CatItemUnitBusiness'){
            $stockByAttribute->where('item_movement_rel_extra.item_unit_business_id','!=',0);
        }elseif($field == 'CatItemStatus'){
            $stockByAttribute->where('item_movement_rel_extra.item_status_id','!=',0);
        }
        elseif($field == 'CatItemPackageMeasurement'){
            $stockByAttribute->where('item_movement_rel_extra.item_package_measurements_id','!=',0);
        }
        elseif($field == 'CatItemProductFamily'){
            $stockByAttribute->where('item_movement_rel_extra.item_product_family_id','!=',0);
        }
        elseif($field == 'CatItemSize'){
            $stockByAttribute->where('item_movement_rel_extra.item_size_id','!=',0);
        }
        elseif($field == 'CatItemUnitsPerPackage'){
            $stockByAttribute->where('item_movement_rel_extra.item_units_per_package_id','!=',0);
        }
        elseif($field == 'CatItemMoldCavity'){
            $stockByAttribute->where('item_movement_rel_extra.item_mold_cavities_id','!=',0);
        }
        $itemsIds =$stockByAttribute->get()->pluck('item_id')->unique();
        $items = Item::wherein('id',$itemsIds)->get()->transform(function (Item $row){
           return $row->getCollectionData();
        });
        return $items;

    }
    public function exportBarCode(Request $request){

        ini_set("pcre.backtrack_limit", "50000000");

        $start = $request[0];
        $end = $request[1];
        $isPharmacy = $this->isPharmacyExport($request);

        $records = $this->barcodeExportQuery($request)->get();
        $extradata = $isPharmacy ? ['sanitary', 'cod_digemid'] : [];
        $extra_data = $extradata;

        if ($records->isEmpty()) {
            abort(404, $this->barcodeExportEmptyMessage($start, $end, $isPharmacy));
        }

        $pdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => [
                104.1,
                101.6
            ],
            'margin_top' => 2,
            'margin_right' => 2,
            'margin_bottom' => 0,
            'margin_left' => 2
        ]);
        $html = view('tenant.items.exports.items-barcode', compact('records','extra_data'))->render();

        $pdf->WriteHTML($html, HTMLParserMode::HTML_BODY);

        $pdf->output('etiquetas_'.now()->format('Y_m_d').'.pdf', 'D');
    }

    /**
     * Genera los codigos de barra por archivo para los items que tengan internal_id o barcode
     * Se prioriza barcode, sino se genera internal_id
     *
     * @param Request $request
     *
     * @return \Symfony\Component\HttpFoundation\BinaryFileResponse
     * @throws \Mpdf\MpdfException
     * @throws \Throwable
     */
    public function exportBarCodeFull(Request $request)
    {
        ini_set("pcre.backtrack_limit", "50000000");

        $start = $request[0];
        $end = $request[1];
        $isPharmacy = $this->isPharmacyExport($request);

        $records = $this->barcodeExportQuery($request, true)->get();
        $extradata = $isPharmacy ? ['sanitary', 'cod_digemid'] : [];
        $extra_data = $extradata;

        if ($records->isEmpty()) {
            abort(404, $this->barcodeExportEmptyMessage($start, $end, $isPharmacy));
        }

        $height = 30;

        $width = 48;
        $pdfj = new Fpdi();
        $establishment = \Auth::user()->establishment;
        /** @var Item $item */
        foreach($records as $item){
            $pdf = new Mpdf([
                'mode' => 'utf-8',
                'format' => [
                    $width,
                    $height
                ],
                'margin_top' => 2,
                'margin_right' => 2,
                'margin_bottom' => 0,
                'margin_left' => 2
            ]);
            $html = view('tenant.items.exports.items-barcode-full', compact('item','extra_data','establishment'))->render();
            $pdf->AddPage();
            $pdf->WriteHTML($html, HTMLParserMode::HTML_BODY);
            PdfUnionController::addFpi($pdfj, $pdf);
        }

        return PdfUnionController::ResponseAsFile($pdfj,'bar_code_full');

    }
    /**
     * Exporta items al formato de DIGEMID
     *
     * @param \Illuminate\Http\Request $request
     *
     * @return \Illuminate\Http\Response|\Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function exportDigemid(Request $request)
    {
        ini_set('max_execution_time', 0);
        $company_cod_digemid = trim((string) Company::first()->cod_digemid);
        if ($company_cod_digemid === '') {
            return $this->digemidExportError($request, 'Configure el código de establecimiento DIGEMID en Giros de negocio › Farmacia antes de exportar.');
        }

        // Solo productos habilitados (antes salían también los inhabilitados) y con los
        // precios de hoy: el precio de venta y luego el de cada presentación.
        $records = CatDigemid::where('active', 1)
            ->whereHas('item', function ($query) {
                $query->where('active', 1);
            })
            ->with('item')
            ->get();
        if ($records->isEmpty()) {
            return $this->digemidExportError($request, 'No hay productos marcados como Exportable. Márquelos en Farmacia › Productos.');
        }
        $max_prices = 0;
        foreach ($records as $record) {
            $record->setArrayPrices($record->currentPrices());
            $max_prices = max($max_prices, count($record->getArrayPrices()));
        }
        if ($request->has('check')) {
            return ['success' => true, 'message' => $records->count() . ' productos para exportar.'];
        }
        $export = new DigemidItemExport();
        $export->setRecords($records)->setCompanyCodDigemid($company_cod_digemid)->setMaxPrice($max_prices);

        return $export->download('Reporte_Items_Digemid_'.Carbon::now().'.xlsx');
    }

    /**
     * El diálogo de exportar consulta primero con ?check=1 (json); abierto directo en una pestaña
     * se responde con el texto, en vez del error 500 de antes.
     */
    private function digemidExportError(Request $request, string $message)
    {
        if ($request->has('check') || $request->ajax() || $request->expectsJson()) {
            return ['success' => false, 'message' => $message];
        }

        return response($message, 422)->header('Content-Type', 'text/plain; charset=UTF-8');
    }

    public function printBarCode(Request $request)
    {
        $controler = app(EditorTagController::class);
        $id = $request->id;


        $template = TagTemplate::with('fields')->where('is_default', true)->first();

        if (!$template) {
            return [
                'success' => false,
                'message' => 'No se ha configurado una plantilla por defecto para imprimir etiquetas. Por favor, configure una plantilla e intente nuevamente.'
            ];
        }

        $request->merge([
            'type' => 'individual',
            'items' => [$id],
            'quantity_per_item' => 1,
            'template_id' => $template->id,
        ]);

        return $controler->export($request);

    }

    public function printBarCodeX(Request $request)
    {
        ini_set("pcre.backtrack_limit", "50000000");
        $id = $request->input('id');
        $format = $request->input('format');

        $record = Item::find($id);
        $item_warehouse = ItemWarehouse::where([['item_id', $id], ['warehouse_id', auth()->user()
            ->establishment->warehouse->id]])->first();

        if(!$item_warehouse){
            return [
                'success' => false,
                'message' => "El producto seleccionado no esta disponible en su almacen!"
            ];
        }

        if($item_warehouse->stock < 1){
            return [
                'success' => false,
                'message' => "El producto seleccionado no tiene stock disponible en su almacen, no puede generar etiquetas!"
            ];
        }

        $stock = $item_warehouse->stock;

        $width = ($format == 1) ? 84 : 104.1;
        $height = ($format == 1) ? 30 : 28;

        $pdf = new Mpdf([
                'mode' => 'utf-8',
                'format' => [
                    $width,
                    $height
                    ],
                'margin_top' => 2,
                'margin_right' => 2,
                'margin_bottom' => 0,
                'margin_left' => 2
            ]);
        $html = view('tenant.items.exports.items-barcode-x', compact('record', 'stock', 'format'))->render();

        // return $html;

        $pdf->WriteHTML($html, HTMLParserMode::HTML_BODY);

        $pdf->output('etiquetas_1x'.$format.'_'.now()->format('Y_m_d').'.pdf', 'I');

    }

    public function itemLast(Request $request)
    {
        $query = Item::query();

        if ($request->input('isPharmacy') === 'true') {
            $query->Pharmacy();
        }

        $record = $query->orderByDesc('items.id')->first();

        return response()->json(['data' => $record ? $record->id : 1]);
    }

    public function barcodeExportCount(Request $request)
    {
        $start = $request[0];
        $end = $request[1];
        $full = filter_var($request->input('full'), FILTER_VALIDATE_BOOLEAN);
        $isPharmacy = $this->isPharmacyExport($request);
        $count = $this->barcodeExportQuery($request, $full)->count();

        return response()->json([
            'count' => $count,
            'message' => $this->barcodeExportEmptyMessage($start, $end, $isPharmacy),
        ]);
    }

    private function isPharmacyExport(Request $request): bool
    {
        return $request->input('isPharmacy') === 'true';
    }

    private function barcodeExportQuery(Request $request, bool $full = false)
    {
        $query = Item::whereBetween('items.id', [$request[0], $request[1]]);

        if ($full) {
            $query->where(function ($q) {
                $q->orWhere('items.barcode', '!=', '');
                $q->orWhere('items.internal_id', '!=', '');
            });
        }

        if ($this->isPharmacyExport($request)) {
            $query->Pharmacy();
        }

        return $query;
    }

    private function barcodeExportEmptyMessage($start, $end, $isPharmacy): string
    {
        $scope = $isPharmacy
            ? ' de farmacia vinculados al catálogo DIGEMID'
            : '';

        return "No se encontraron productos{$scope} con ID entre {$start} y {$end}.";
    }

    public function tablesImport()
    {
        $user = auth()->user();
        $warehouses = Warehouse::select('id', 'description');
        if ($user->type !== 'admin') {
            $warehouses = $warehouses->where('id', $user->establishment_id);
        }

        return response()->json([
            'warehouses' => $warehouses->get(),
            'establishments' => ImportDestination::availableEstablishments(),
        ], 200);
    }

    /**
     * Obtiene una lista de items del sistema
     *
     * @param \Illuminate\Http\Request $r
     *
     * @return \App\Http\Resources\Tenant\ItemCollection
     */
    public function getAllItems(Request $r){
        $records = $this->getRecords($r);
        return new ItemCollection($records->paginate(5000));

    }


    public function searchItemById($id)
    {
        // $items = SearchItemController::searchByIdToModal($id);
        $items = SearchItemController::getItemsToSupply(null, $id);
        return compact('items');
    }


    public function searchItems(Request $request)
    {

        $items = SearchItemController::getItemsToSupply($request);

        return compact('items');

    }

    public function item_tables()
    {
        // $items = $this->table('items');
        $items = SearchItemController::getItemsToDocuments();
        $categories = [];
        $affectation_igv_types = AffectationIgvType::whereActive()->get();
        $system_isc_types = SystemIscType::whereActive()->get();
        $price_types = PriceType::whereActive()->get();
        $operation_types = OperationType::whereActive()->get();
        $discount_types = ChargeDiscountType::whereType('discount')->whereLevel('item')->get();
        $charge_types = ChargeDiscountType::whereType('charge')->whereLevel('item')->get();
        $attribute_types = AttributeType::whereActive()->orderByDescription()->get();
        $is_client = $this->getIsClient();

        $configuration= Configuration::first();

        /** Informacion adicional */
        $colors = collect([]);
        $CatItemSize=$colors;
        $CatItemStatus=$colors;
        $CatItemUnitBusiness = $colors;
        $CatItemMoldCavity = $colors;
        $CatItemPackageMeasurement =$colors;
        $CatItemUnitsPerPackage = $colors;
        $CatItemMoldProperty = $colors;
        $CatItemProductFamily= $colors;
        if($configuration->isShowExtraInfoToItem()){

            $colors = CatColorsItem::all();
            $CatItemSize= CatItemSize::all();
            $CatItemStatus= CatItemStatus::all();
            $CatItemUnitBusiness = CatItemUnitBusiness::all();
            $CatItemMoldCavity = CatItemMoldCavity::all();
            $CatItemPackageMeasurement = CatItemPackageMeasurement::all();
            $CatItemUnitsPerPackage = CatItemUnitsPerPackage::all();
            $CatItemMoldProperty = CatItemMoldProperty::all();
            $CatItemProductFamily= CatItemProductFamily::all();
        }
        $price_labels = PriceLabel::select('position','label')->active()->get();


        /** Informacion adicional */

        return compact(
            'items',
            'categories',
            'affectation_igv_types',
            'system_isc_types',
            'price_types',
            'operation_types',
            'discount_types',
            'charge_types',
            'attribute_types',
            'is_client',
            'colors',
            'CatItemSize',
            'CatItemMoldCavity',
            'CatItemMoldProperty',
            'CatItemUnitBusiness',
            'CatItemStatus',
            'CatItemPackageMeasurement',
            'CatItemProductFamily',
            'price_labels',
            'CatItemUnitsPerPackage');
    }

    public function exportTxtBartender(Request $request)
    {
        ini_set("pcre.backtrack_limit", "50000000");

        $items = $request->items;
        $columns = $request->columns;

        $columnSelected = $this->getColumnsToBartender($columns);
        $columnsKey = array_keys($columnSelected);

        $itemCollect = collect($items)->map(function($item){

            if(sizeof($item['size']) > 0){
                $sizes = CatItemSize::whereIn('id',$item['size'])->get();
                $item['size'] = $sizes->pluck('name')->implode('-');
            }else{
                $item['size'] = " ";
            }

            if(sizeof($item['color']) > 0){
                $sizes = CatColorsItem::whereIn('id',$item['color'])->get();
                $item['color'] = $sizes->pluck('name')->implode('-');
            }else{
                $item['color'] = " ";
            }

            if(sizeof($item['status']) > 0){
                $sizes = CatItemStatus::whereIn('id',$item['status'])->get();
                $item['status'] = $sizes->pluck('name')->implode('-');
            }else{
                $item['status'] = " ";
            }

            $price_formated = $item['sale_unit_price'];
            $price_formated = $item['currency_type_symbol'].number_format($item['sale_unit_price'], 2);
            $item['sale_unit_price'] = $price_formated;

            return $item;
        });

        $dataItems = $itemCollect->flatMap(function ($item) use ($columnsKey)  {
            return array_map(function () use ($item,$columnsKey) {
                $item = array_intersect_key($item, array_flip($columnsKey));
                $orderedItem = array_replace(array_flip($columnsKey), $item);
                return $orderedItem ;
            }, range(1, $item['quantity_printer']));
        });

        $nombre_archivo = "TxtBartender".Carbon::now();

        $response = new StreamedResponse(function () use ($dataItems,$columnSelected) {
            $handle = fopen('php://output', 'w');

            $headers = array_values($columnSelected);

            fwrite($handle, implode(',', $headers) . "\n");

            foreach ($dataItems as $item) {
                $data = array_values($item);
                fwrite($handle, implode(',', $data) . "\n");
            }

            fclose($handle);
        });

        $response->headers->set('Content-Type', 'text/plain');
        $response->headers->set('Content-Disposition', 'attachment; filename="'.$nombre_archivo.'"');

        return $response;

    }

    private function getColumnsToBartender($columns){

        $optionalColumns = [
            'internal_id' => 'Código Interno',
            'description' => 'Nombre',
            'barcode' => 'Código de barras',
            'category' => 'Categoría',
            'unit_type_id' => 'Unidad',
            'brand' => 'Marca',
            'sale_unit_price' => 'Precio',
            'size' => 'Talla',
            'color' => 'Colores',
            'status' => 'Status'
        ];

        $selected = array_intersect_key($optionalColumns, array_flip($columns));

        return $selected;
    }


    /**
     * Importa la primera hoja con las columnas elegidas; la hoja "Series", si
     * existe, se entrega al importador. Cada fila va en su propia transacción.
     */
    private function importProductsSpreadsheet(Request $request, $file): array
    {
        try {
            $map = ImportColumnMap::make(
                ImportColumnCatalog::FORMAT_PRODUCTS,
                $request->input('columns'),
                $request->input('scopes')
            );

            $destination = ImportDestination::make(
                $request->input('establishment_id'),
                ImportColumnCatalog::requiresEstablishment(ImportColumnCatalog::FORMAT_PRODUCTS, $map->keys())
            );

            $import = new ProductsImport($map, $destination->warehouseId(), $this->getImportSeriesRows($file));
            $import->import($file, null, Excel::XLSX);
            $data = $import->getData();
            $data['establishment'] = $destination->description();

            return [
                'success' => true,
                'message' => !empty($data['message']) ? $data['message'] : __('app.actions.upload.success'),
                'data' => $data,
            ];
        } catch (Throwable $e) {
            return [
                'success' => false,
                'message' => $this->importErrorMessage($e),
            ];
        }
    }

    /**
     * Filas de la hoja "Series" (con encabezado), o vacío si el libro no la tiene.
     */
    private function getImportSeriesRows($file): array
    {
        $reader = \PhpOffice\PhpSpreadsheet\IOFactory::createReader('Xlsx');

        if (!in_array(ItemSeriesSheet::NAME, $reader->listWorksheetNames($file->getRealPath()), true)) {
            return [];
        }

        $reader->setLoadSheetsOnly(ItemSeriesSheet::NAME);
        $spreadsheet = $reader->load($file->getRealPath());

        try {
            $sheet = $spreadsheet->getSheetByName(ItemSeriesSheet::NAME);
            if ($sheet === null) {
                return [];
            }

            return $sheet->toArray(null, true, false, false);
        } finally {
            $spreadsheet->disconnectWorksheets();
        }
    }


    /**
     * Excel suelto, Excel con fotos, o solo fotos. Las fotos se asignan por código interno.
     */
    private function importProductsPackage(Request $request): array
    {
        $zip = new \ZipArchive();
        if ($zip->open($request->file('file')->getRealPath()) !== true) {
            return [
                'success' => false,
                'message' => 'El archivo no es un comprimido válido.',
            ];
        }

        if ($zip->numFiles > 5000) {
            $zip->close();
            return [
                'success' => false,
                'message' => 'El comprimido supera las 5000 archivos.',
            ];
        }

        $excelIndex = $this->findExcelInZip($zip);

        if ($excelIndex === null) {
            $images = $this->assignImagesFromZip($zip);
            $zip->close();

            if ($images['seen'] === 0) {
                return [
                    'success' => false,
                    'message' => 'El comprimido no contiene un Excel ni imágenes.',
                ];
            }

            return [
                'success' => $images['assigned'] > 0,
                'message' => $images['message'],
            ];
        }

        $tempBase = tempnam(sys_get_temp_dir(), 'itemxlsx');
        $xlsxPath = $tempBase.'.xlsx';
        @unlink($tempBase);
        file_put_contents($xlsxPath, $zip->getFromIndex($excelIndex));

        try {
            $uploadedExcel = new \Illuminate\Http\UploadedFile(
                $xlsxPath,
                'productos.xlsx',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                UPLOAD_ERR_OK,
                true
            );
            $result = $this->importProductsSpreadsheet($request, $uploadedExcel);
        } finally {
            if (is_file($xlsxPath)) {
                unlink($xlsxPath);
            }
        }

        if (!$result['success']) {
            $zip->close();
            return $result;
        }

        $images = $this->assignImagesFromZip($zip);
        $zip->close();

        if ($images['seen'] > 0) {
            $result['message'] .= ' '.$images['message'];

            // La ventana de importación muestra el resumen de data.message
            if (isset($result['data']['message'])) {
                $result['data']['message'] .= ' · '.$images['message'];
            }
        }

        return $result;
    }


    /**
     * @param ItemExport|ItemColumnsExport $export
     */
    private function downloadItemsWithImages($export, $records)
    {
        $tempDir = storage_path('app'.DIRECTORY_SEPARATOR.'temp');
        if (!is_dir($tempDir)) {
            mkdir($tempDir, 0755, true);
        }

        $zipPath = $tempDir.DIRECTORY_SEPARATOR.'items-export-'.uniqid('', true).'.zip';
        $zip = new \ZipArchive();
        if ($zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) !== true) {
            return response()->json([
                'success' => false,
                'message' => 'No se pudo generar el comprimido.',
            ], 500);
        }

        $zip->addFromString(
            'productos.xlsx',
            \Maatwebsite\Excel\Facades\Excel::raw($export, Excel::XLSX)
        );

        foreach ($this->itemImageExportFiles($records) as $name => $path) {
            $zip->addFile($path, $name);
        }
        $zip->close();

        return response()->download(
            $zipPath,
            'Productos_'.Carbon::now()->format('Ymd_His').'.zip'
        )->deleteFileAfterSend(true);
    }


    private function itemImageExportFiles($items): array
    {
        $directory = storage_path('app'.DIRECTORY_SEPARATOR.'public'.DIRECTORY_SEPARATOR.'uploads'.DIRECTORY_SEPARATOR.'items'.DIRECTORY_SEPARATOR);
        $allowed = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        $files = [];
        $used = [];

        foreach ($items as $item) {
            if (!$item->image || $item->image === 'imagen-no-disponible.jpg') {
                continue;
            }

            $path = $directory.$item->image;
            if (!is_file($path)) {
                continue;
            }

            $extension = strtolower(pathinfo($item->image, PATHINFO_EXTENSION));
            if (!in_array($extension, $allowed, true)) {
                continue;
            }

            $stem = $this->imageExportStem($item);
            if (isset($used[$stem])) {
                $stem .= '-'.$item->id;
            }
            $used[$stem] = true;
            $files[$stem.'.'.$extension] = $path;
        }

        return $files;
    }


    private function findExcelInZip(\ZipArchive $zip): ?int
    {
        $fallback = null;

        for ($i = 0; $i < $zip->numFiles; $i++) {
            $entry = str_replace('\\', '/', $zip->getNameIndex($i) ?: '');
            if ($entry === '' || str_ends_with($entry, '/') || str_contains($entry, '__MACOSX')) {
                continue;
            }

            $base = basename($entry);
            if ($base === '' || str_starts_with($base, '.')) {
                continue;
            }
            if (strtolower(pathinfo($base, PATHINFO_EXTENSION)) !== 'xlsx') {
                continue;
            }
            if (strtolower($base) === 'productos.xlsx') {
                return $i;
            }
            if ($fallback === null) {
                $fallback = $i;
            }
        }

        return $fallback;
    }


    /**
     * @return array{seen: int, assigned: int, message: string}
     */
    private function assignImagesFromZip(\ZipArchive $zip): array
    {
        $allowed = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        $seen = 0;
        $assigned = 0;
        $missing = [];
        $duplicated = [];
        $invalid = [];

        for ($i = 0; $i < $zip->numFiles; $i++) {
            $stat = $zip->statIndex($i);
            $entry = str_replace('\\', '/', $stat['name'] ?? '');
            if ($entry === '' || str_ends_with($entry, '/') || str_contains($entry, '__MACOSX')) {
                continue;
            }

            $base = basename($entry);
            if ($base === '' || str_starts_with($base, '.')) {
                continue;
            }

            $extension = strtolower(pathinfo($base, PATHINFO_EXTENSION));
            if (!in_array($extension, $allowed, true)) {
                continue;
            }

            $seen++;

            if (($stat['size'] ?? 0) > 15 * 1024 * 1024) {
                $invalid[] = $base;
                continue;
            }

            $binary = $zip->getFromIndex($i);
            if ($binary === false || $binary === '') {
                $invalid[] = $base;
                continue;
            }

            $stem = pathinfo($base, PATHINFO_FILENAME);
            $resolved = $this->resolveItemForImageImport($stem);
            if ($resolved['status'] === 'duplicated') {
                $duplicated[] = $stem;
                continue;
            }
            if (!$resolved['item']) {
                $missing[] = $stem;
                continue;
            }

            try {
                $this->assignImportedItemImage($resolved['item'], $binary, $extension);
                $assigned++;
            } catch (Throwable $e) {
                $invalid[] = $base;
            }
        }

        $message = "Se asignaron {$assigned} imágenes.";
        if ($missing) {
            $message .= ' Sin producto: '.$this->imageImportSample($missing).'.';
        }
        if ($duplicated) {
            $message .= ' Código duplicado: '.$this->imageImportSample($duplicated).'.';
        }
        if ($invalid) {
            $message .= ' No procesadas: '.$this->imageImportSample($invalid).'.';
        }

        return [
            'seen' => $seen,
            'assigned' => $assigned,
            'message' => $message,
        ];
    }


    private function imageExportStem(Item $item): string
    {
        $stem = $this->safeImageFileStem((string) $item->internal_id);
        if ($stem === '') {
            return 'id-'.$item->id;
        }

        return $stem;
    }


    private function safeImageFileStem(string $name): string
    {
        $name = str_replace(['\\', '/', ':', '*', '?', '"', '<', '>', '|'], '_', $name);
        $name = preg_replace('/[\x00-\x1F]/', '', $name);

        return trim($name, ". \t");
    }


    /**
     * @return array{status: string, item: Item|null}
     */
    private function resolveItemForImageImport(string $stem): array
    {
        $matches = Item::whereNotIsSet()->where('internal_id', $stem)->get();
        if ($matches->count() > 1) {
            return ['status' => 'duplicated', 'item' => null];
        }
        if ($matches->count() === 1) {
            return ['status' => 'found', 'item' => $matches->first()];
        }

        if (preg_match('/^(.+)-(\d+)$/', $stem, $parts)) {
            $item = Item::whereNotIsSet()
                ->where('internal_id', $parts[1])
                ->where('id', (int) $parts[2])
                ->first();
            if ($item) {
                return ['status' => 'found', 'item' => $item];
            }
        }

        if (preg_match('/^id-(\d+)$/', $stem, $parts)) {
            $item = Item::whereNotIsSet()->where('id', (int) $parts[1])->first();
            if ($item && trim((string) $item->internal_id) === '') {
                return ['status' => 'found', 'item' => $item];
            }
        }

        return ['status' => 'missing', 'item' => null];
    }


    private function assignImportedItemImage(Item $item, string $binary, string $extension): void
    {
        $directory = 'public'.DIRECTORY_SEPARATOR.'uploads'.DIRECTORY_SEPARATOR.'items'.DIRECTORY_SEPARATOR;
        $prefix = Str::limit(Str::slug($item->internal_id ?: $item->description ?: 'item'), 20, '');
        if ($prefix === '') {
            $prefix = 'item';
        }
        $extension = strtolower($extension) === 'jpeg' ? 'jpg' : strtolower($extension);
        $fileName = $prefix.'-'.date('YmdHis').'-'.Str::lower(Str::random(6)).'.'.$extension;

        $temp = tempnam(sys_get_temp_dir(), 'itemimg');
        file_put_contents($temp, $binary);
        try {
            UploadFileHelper::checkIfValidFile($fileName, $temp, true);
            Storage::put($directory.$fileName, $binary);
        } finally {
            if (is_file($temp)) {
                unlink($temp);
            }
        }

        if (!$this->setMainImageFromStorage($item, $fileName)) {
            throw new Exception('No se pudo procesar la imagen.');
        }

        $item->save();
    }


    private function imageImportSample(array $names): string
    {
        $sample = array_slice($names, 0, 12);
        $text = implode(', ', $sample);
        if (count($names) > 12) {
            $text .= '...';
        }

        return $text;
    }

}
