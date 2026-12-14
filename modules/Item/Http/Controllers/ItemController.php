<?php

    namespace Modules\Item\Http\Controllers;

use App\Http\Controllers\SearchItemController;
use App\Models\Tenant\Configuration;
use \Exception;
    use App\Models\Tenant\DocumentItem;
    use App\Models\Tenant\Document;
    use App\Models\Tenant\SaleNote;
    use App\Models\Tenant\Quotation;
    use App\Models\Tenant\Item;
    use App\Models\Tenant\ItemSet;
    use App\Models\Tenant\PurchaseItem;
    use App\Models\Tenant\SaleNoteItem;
    use App\Models\Tenant\QuotationItem;
    use App\Models\Tenant\Establishment;
use App\Models\Tenant\PriceLabel;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Imports\Support\ImportDestination;
use Illuminate\Http\Request;
    use Illuminate\Routing\Controller;
    use Illuminate\Pagination\LengthAwarePaginator;
    use Illuminate\Pagination\Paginator;
    use Illuminate\Support\Facades\DB;
    use Maatwebsite\Excel\Excel;
    use Modules\Item\Http\Resources\ItemHistoryPurchasesCollection;
    use Modules\Item\Http\Resources\ItemHistorySalesCollection;
    use Modules\Item\Http\Resources\ItemLotCollection;
    use Modules\Item\Imports\ItemListPriceImport;
    use Modules\Item\Imports\ItemListWithExtraData;
    use Modules\Item\Models\ItemLot;
    use Picqer\Barcode\BarcodeGeneratorPNG;
    use Illuminate\Support\Carbon;
    use Modules\Item\Imports\{
        ItemUpdatePriceImport,
        ItemUpdatePriceEstablishmentImport,
        ItemVariationsImport
    };
    use Modules\Purchase\Helpers\WeightedAverageCostHelper;
    use Modules\Item\Exports\PricesEstablishmentFormatExport;
    use App\Models\Tenant\Warehouse;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Facades\Excel as FacadesExcel;

    class ItemController extends Controller
    {

        public function generateBarcode($id)
        {

            $item = Item::findOrFail($id);

            $colour = [150, 150, 150];

            $generator = new BarcodeGeneratorPNG();

            $temp = tempnam(sys_get_temp_dir(), 'item_barcode');

            file_put_contents($temp, $generator->getBarcode($item->barcode, $generator::TYPE_CODE_128, 5, 70, $colour));

            $headers = [
                'Content-Type' => 'application/png',
            ];

            return response()->download($temp, "{$item->barcode}.png", $headers);

        }

        public function excelImportItemPriceList()
        {
            return FacadesExcel::download(new class() implements WithHeadings {

                public $heading = [
                    'Codigo interno',
                ];

                public function headings(): array
                {
                    $prices_label = PriceLabel::active()->ordered()->get();
                    $enable_list_product = Configuration::first()->enable_list_product;

                    if ($enable_list_product) {
                        $this->heading[] = 'Unidad';
                        $this->heading[] = 'Factor';
                        $this->heading[] = 'Descripción';
                    }


                    foreach ($prices_label as $index => $label) {
                        if ($enable_list_product && $index == 3) break;

                        $this->heading[] = $label->label;

                    }
                    return $this->heading;

                }

            }, 'item_price_lists.xlsx');
        }

        public function importItemPriceLists(Request $request)
        {
            if ($request->hasFile('file')) {
                try {
                    $map = ImportColumnMap::make(
                        ImportColumnCatalog::FORMAT_ITEM_PRICE_LISTS,
                        $request->input('columns')
                    );

                    $destination = ImportDestination::make($request->input('establishment_id'));

                    $import = new ItemListPriceImport($map, $destination->warehouseId());
                    $import->import($request->file('file'), null, Excel::XLSX);
                    $data = $import->getData();
                    return [
                        'success' => true,
                        'message' => __('app.actions.upload.success'),
                        'data' => $data
                    ];
                } catch (Exception $e) {
                    return [
                        'success' => false,
                        'message' => $e->getMessage()
                    ];
                }
            }
            return [
                'success' => false,
                'message' => __('app.actions.upload.error'),
            ];
        }

        /**
         * @param Request $request
         *
         * @return array
         */
        public function importItemWithExtraData(Request $request): array
        {
            if ($request->hasFile('file')) {
                try {
                    $import = new ItemListWithExtraData();
                    $import->import($request->file('file'), null, Excel::XLSX);
                    $data = $import->getData();
                    return [
                        'success' => true,
                        'message' => __('app.actions.upload.success'),
                        'data' => $data
                    ];
                } catch (Exception $e) {
                    return [
                        'success' => false,
                        'message' => $e->getMessage()
                    ];
                }
            }
            return [
                'success' => false,
                'message' => __('app.actions.upload.error'),
            ];
        }

        public function getDataHistory($id)
        {

            $item = Item::findOrFail($id);

            return [
                'warehouses' => $item->warehouses->transform(function ($row) use ($item) {
                    return [
                        'warehouse_id' => $row->warehouse->id,
                        'warehouse_description' => $row->warehouse->description,
                        'stock' => $row->stock,
                        'item_id' => $item->id,
                        'series_enabled' => (bool)$item->series_enabled,
                    ];
                })
            ];

        }


        public function availableSeriesRecords(Request $request)
        {

            $form = json_decode($request->form);

            $records = ItemLot::where('has_sale', false)
                ->where(function ($query) {
                    $query->where('state', 'Activo')
                        ->orWhereNull('state')
                        ->orWhere('state', '');
                })
                ->where('item_id', $form->item_id)
                ->where('warehouse_id', $form->warehouse_id)
                ->withItemForList()
                ->latest();

            return new ItemLotCollection($records->paginate(config('tenant.items_per_page_simple_d_table_params')));

        }


        public function itemHistorySales(Request $request)
        {

            $form = json_decode($request->form);
            $saleItemIds = $this->getSaleHistoryItemIds((int) $form->item_id);

            $perPage = (int) config('tenant.items_per_page_simple_d_table_params');
            $page = Paginator::resolveCurrentPage();
            $offset = ($page - 1) * $perPage;

            // toBase(): los ítems tienen $with (afectación, ISC, tipo de precio) que aquí no se usan.
            $sale_notes = SaleNoteItem::whereIn('sale_note_items.item_id', $saleItemIds)
                ->join('sale_notes', 'sale_note_items.sale_note_id', '=', 'sale_notes.id')
                ->join('persons', 'sale_notes.customer_id', '=', 'persons.id')
                ->toBase();

            $documents = DocumentItem::whereIn('document_items.item_id', $saleItemIds)
                ->join('documents', 'document_items.document_id', '=', 'documents.id')
                ->join('persons', 'documents.customer_id', '=', 'persons.id')
                ->toBase();

            // Total con dos COUNT por índice, en vez de contar sobre la unión completa.
            $total = (clone $documents)->count() + (clone $sale_notes)->count();

            // Cada rama solo aporta las filas que pueden caer en la página pedida;
            // así MySQL no ordena todo el historial para mostrar una página.
            $sale_notes->select(DB::raw("sale_note_items.id as id, sale_notes.series as series, sale_notes.number as number,
                                            sale_note_items.unit_price as price, sale_notes.date_of_issue as date_of_issue, sale_notes.total as total,
                                            persons.number as customer_number, persons.name as customer_name, sale_note_items.quantity as quantity,
                                            sale_notes.created_at as created_at"))
                ->orderBy('sale_notes.created_at', 'desc')
                ->limit($offset + $perPage);

            $documents->select(DB::raw("document_items.id as id, documents.series as series, documents.number as number,
                                            document_items.unit_price as price, documents.date_of_issue as date_of_issue, documents.total as total,
                                            persons.number as customer_number, persons.name as customer_name, document_items.quantity as quantity,
                                            documents.created_at as created_at"))
                ->orderBy('documents.created_at', 'desc')
                ->limit($offset + $perPage);

            // UNION ALL: son filas de tablas distintas, no hay duplicados que eliminar.
            $records = $documents->unionAll($sale_notes)
                ->orderBy('created_at', 'desc')
                ->offset($offset)
                ->limit($perPage)
                ->get();

            $paginator = new LengthAwarePaginator($records, $total, $perPage, $page, [
                'path' => Paginator::resolveCurrentPath(),
            ]);

            return new ItemHistorySalesCollection($paginator);

        }

        /**
         * IDs de ítems a consultar en historial de ventas: el producto y packs que lo contienen.
         */
        private function getSaleHistoryItemIds(int $itemId): array
        {
            $packIds = ItemSet::where('individual_item_id', $itemId)->pluck('item_id')->toArray();

            return array_values(array_unique(array_merge([$itemId], $packIds)));
        }


        public function itemHistoryPurchases(Request $request)
        {

            $form = json_decode($request->form);

            $purchases = PurchaseItem::where('item_id', $form->item_id)
                ->join('purchases', 'purchase_items.purchase_id', '=', 'purchases.id')
                ->join('persons', 'purchases.supplier_id', '=', 'persons.id')
                ->select(DB::raw("purchase_items.id as id, purchases.series as series, purchases.number as number,
                                    purchases.supplier as supplier,purchase_items.unit_price as price, purchases.date_of_issue as date_of_issue, purchases.total as total,
                                    persons.number as supplier_number, persons.name as supplier_name, purchase_items.quantity as quantity,
                                    purchases.created_at as created_at"));


            return new ItemHistoryPurchasesCollection($purchases->orderBy('created_at', 'desc')->paginate(config('tenant.items_per_page_simple_d_table_params')));

        }

        public function searchItemsKardex(Request $request)
        {

            $items = SearchItemController::getItemsGeneral($request);

            return compact('items');

        }

        public function itemtLastSale(Request $request) {

            $type_document = $request->type_document;
            $customer_id = $request->customer_id;
            $item_id = (int) $request->item_id;
            $saleItemIds = $this->getSaleHistoryItemIds($item_id);

            $item = null;
            if($type_document == 'CPE') {

                $item = DocumentItem::whereHas('document', function ($query) use ($customer_id) {
                    $query->where('customer_id', $customer_id);
                })->orderBy('id', 'desc')->whereIn('item_id', $saleItemIds)->first();

            }
            else if($type_document == 'NV') {

                $item = SaleNoteItem::whereHas('sale_note', function ($query) use ($customer_id) {
                    $query->where('customer_id', $customer_id);
                })->orderBy('id', 'desc')->whereIn('item_id', $saleItemIds)->first();

            }
            else  if($type_document == 'QUOTATION') {

                $document_cpe_item = DocumentItem::whereHas('document', function ($query) use ($customer_id) {
                    $query->where('customer_id', $customer_id);
                })->orderBy('id', 'desc')->whereIn('item_id', $saleItemIds)->first();


                $sale_note_item = SaleNoteItem::whereHas('sale_note', function ($query) use ($customer_id) {
                    $query->where('customer_id', $customer_id);
                })->orderBy('id', 'desc')->whereIn('item_id', $saleItemIds)->first();

                if($document_cpe_item && $sale_note_item) {

                    if(Carbon::parse($document_cpe_item->document->created_at)->gte(Carbon::parse($sale_note_item->sale_note->created_at)) ){
                        $item = $document_cpe_item;
                    }
                    else {
                        $item = $sale_note_item;
                    }
                }
                else {
                    if ($document_cpe_item) {
                        $item = $document_cpe_item;
                    }elseif($sale_note_item){
                        $item = $sale_note_item;
                    }
                }
            }

            $parent = $item ? ($item instanceof SaleNoteItem ? $item->sale_note : $item->document) : null;

            return [
                'unit_price' => $item ? $item->unit_price: null,
                'item_id' => $item ? $item->id: null,
                'currency_type_id' => $parent ? $parent->currency_type_id : null,
            ];

        }

        /**
         *
         * Importar excel para actualizar los precios de forma masiva
         *
         * @param Request $request
         *
         * @return array
         */
        public function importItemUpdatePrices(Request $request)
        {
            if ($request->hasFile('file')) {
                try {
                    $map = ImportColumnMap::make(
                        ImportColumnCatalog::FORMAT_ITEMS_UPDATE_PRICES,
                        $request->input('columns')
                    );

                    // Sin establecimiento se actualiza el precio general del
                    // producto; con establecimiento, el precio de ese local.
                    $destination = ImportDestination::make($request->input('establishment_id'));

                    $import = new ItemUpdatePriceImport($map, $destination->warehouseId());
                    $import->import($request->file('file'), null, Excel::XLSX);
                    $data = $import->getData();
                    return [
                        'success' => true,
                        'message' => __('app.actions.upload.success'),
                        'data' => $data
                    ];
                } catch (Exception $e) {
                    return [
                        'success' => false,
                        'message' => $e->getMessage()
                    ];
                }
            }
            return [
                'success' => false,
                'message' => __('app.actions.upload.error'),
            ];
        }

        /**
         * Importar variaciones de producto por código interno (Excel aparte).
         *
         * @param Request $request
         * @return array
         */
        public function importItemVariations(Request $request)
        {
            if ($request->hasFile('file')) {
                try {
                    $map = ImportColumnMap::make(
                        ImportColumnCatalog::FORMAT_ITEM_VARIATIONS,
                        $request->input('columns')
                    );

                    $destination = ImportDestination::make($request->input('establishment_id'));

                    $import = new ItemVariationsImport($map, $destination->warehouseId());
                    $import->import($request->file('file'), null, Excel::XLSX);
                    $data = $import->getData();
                    $message = !empty($data['message'])
                        ? $data['message']
                        : __('app.actions.upload.success');

                    return [
                        'success' => true,
                        'message' => $message,
                        'data' => $data
                    ];
                } catch (Exception $e) {
                    return [
                        'success' => false,
                        'message' => $e->getMessage()
                    ];
                }
            }

            return [
                'success' => false,
                'message' => __('app.actions.upload.error'),
            ];
        }

        public function ItemExportStock()
        {
            // se trae de una sola vez lo que getCollectionData consultaba por cada producto
            $configuration = \App\Models\Tenant\Configuration::first();
            $records = Item::where('internal_id', '!=', null)->get();
            Item::preloadCollectionData($records, $configuration);

            $records = $records->transform(function ($row) use ($configuration) {
                $data = $row->getCollectionData($configuration);
                // dd($data);
                return [
                    'sku' => $data['internal_id'],
                    'stock' => $data['stock'],
                    'price' => $data['sale_unit_price_with_igv']
                ];
            });
            return $records;
        }

        
        /**
         * 
         * Obtener el ultimo costo ponderado del producto
         *
         * @param  int $item_id
         * @return float
         */
        public function getWeightedCost($item_id)
        {
            return WeightedAverageCostHelper::onlyWeightedAverageCost($item_id);
        }

        
        /**
         * @param  int $item_id
         */
        public function showItemDetail($item_id)
        {
            return view('item::items.item-detail', compact('item_id'));
        }

        public function importItemUpdatePricesEstablishment(Request $request)
        {
            if ($request->hasFile('file')) {
                try {
                    $import = new ItemUpdatePriceEstablishmentImport();
                    $import->import($request->file('file'), null, Excel::XLSX);
                    $data = $import->getData();
                    return [
                        'success' => true,
                        'message' => __('app.actions.upload.success'),
                        'data' => $data
                    ];
                } catch (Exception $e) {
                    return [
                        'success' => false,
                        'message' => $e->getMessage()
                    ];
                }
            }
            return [
                'success' => false,
                'message' => __('app.actions.upload.error'),
            ];
        }

        public function pricesEstablishmentExport(Request $request)
        {

            $records = Warehouse::all();

            return (new PricesEstablishmentFormatExport)
                    ->records($records)
                    ->download('Items_update_prices_warehouses.xlsx');

        }

    }
