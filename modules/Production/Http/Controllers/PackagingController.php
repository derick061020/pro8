<?php

    namespace Modules\Production\Http\Controllers;


    use App\Http\Controllers\Controller;
    use App\Http\Controllers\SearchItemController;
    use App\Models\Tenant\Catalogs\CatColorsItem;
    use App\Models\Tenant\Establishment;
    use App\Models\Tenant\Item;
    use Barryvdh\DomPDF\Facade\Pdf as PDF;
    use Illuminate\Http\Request;
    use Illuminate\Http\Response;
    use Illuminate\Support\Facades\DB;
    use Modules\Inventory\Models\Inventory;
    use Modules\Inventory\Models\InventoryTransaction;
    use Modules\Inventory\Traits\InventoryTrait;
    use Modules\Production\Exports\PackagingExport;
    use Modules\Production\Http\Requests\PackagingRequest;
    use Modules\Production\Http\Resources\PackagingCollection;
    use Modules\Production\Models\Machine;
    use Modules\Production\Models\Packaging;
    use Modules\Production\Models\Production;
    use App\Models\Tenant\Company;


    class PackagingController extends Controller
    {
        use InventoryTrait;

        /**
         * Display a listing of the resource.
         *
         * @return Response
         */
        public function index()
        {
            return view('production::packaging.index');
        }

        /**
         * Show the form for creating a new resource.
         *
         * @return Response
         */
        public function create()
        {
            return view('production::packaging.form');
        }

        /**
         * Store a newly created resource in storage.
         *
         * @param PackagingRequest $request
         *
         * @return Response
         */
        public function store(PackagingRequest $request)
        {


            // dd($request->all());
            $result = DB::connection('tenant')->transaction(function () use ($request) {

                $model = new Packaging($request->all());
                $item = Item::find($model->item_id);
                $model->item = $item->toArray();

                $model->user_id = \Auth::user()->id;
                $model->soap_type_id = Company::getCompanySoapTypeId();
                $model->push();


                return [
                    'success' => true,
                    'message' => 'Ingreso registrado correctamente'
                ];
            });

            return $result;

        }

        /**
         * Show the specified resource.
         *
         * @param int $id
         *
         * @return Response
         */
        public function show($id)
        {
            return view('production::show');
        }

        /**
         * Show the form for editing the specified resource.
         *
         * @param int $id
         *
         * @return Response
         */
        public function edit($id)
        {
            return view('production::edit');
        }

        /**
         * Update the specified resource in storage.
         *
         * @param Request $request
         * @param int     $id
         *
         * @return Response
         */
        public function update(Request $request, $id)
        {
            //
        }

        /**
         * Remove the specified resource from storage.
         *
         * @param int $id
         *
         * @return Response
         */
        public function destroy($id)
        {
            //
        }

        public function tables()
        {
            $machines = Machine::query()->with('machine_type')->get()->transform(function (Machine $row) {
                return $row->getCollectionData();
            });
            return [
                'warehouses' => $this->optionsWarehouse(),
                'colors' =>CatColorsItem::all(),
                'machines' => $machines,
                'establishments' => Establishment::all(),
                'items' =>  SearchItemController::getItemsToPackageZone(),
            ];
        }

        public static function optionsItemProduction()
        {
            // se trae de una sola vez lo que getCollectionData consultaba por cada producto
            $configuration = \App\Models\Tenant\Configuration::first();
            $items = Item::ProductEnded()->get();
            Item::preloadCollectionData($items, $configuration);

            return $items
                ->transform(function (Item $row) use ($configuration) {
                    $data = $row->getCollectionData($configuration);


                    return $data;

                });
        }

        /**
         * @param Request|null $request
         *
         * @return array
         */
        public function searchItems(Request $request)
        {

            $items = SearchItemController::getItemsToPackageZone($request);

            return compact('items');
        }
        public function records()
        {
            $records = Packaging::query()->with(['item', 'user']);
            return new PackagingCollection($records->paginate(config('tenant.items_per_page')));

        }

        /**
         * @param Request $request
         *
         * @return Response|BinaryFileResponse
         */
        public function excel(Request $request)
        {
            // $records = $this->getData($request);
            $records = Packaging::query()->with(['item', 'user'])->get()->transform(function (Packaging $row) {
                return $row->getCollectionData();
            });

            $packagingExport = new PackagingExport();
            $packagingExport->setCollection($records);
            $filename = 'Reporte de embalaje - ' . date('YmdHis');
            // return $packagingExport->view();
            return $packagingExport->download($filename . '.xlsx');


        }


        public function pdf(Request $request)
        {
            // $records = $this->getData($request);
            $records = Packaging::query()->with(['item', 'user'])->get()->transform(function (Packaging $row) {
                return $row->getCollectionData();
            });

            /** @var \Barryvdh\DomPDF\PDF $pdf */
            $pdf = PDF::loadView('production::packaging.partial.export',
                compact(
                    'records'
                ))
                ->setPaper('a4', 'landscape');


            $filename = 'Reporte de embalaje - ' . date('YmdHis');
            return $pdf->stream($filename . '.pdf');
        }
    }
