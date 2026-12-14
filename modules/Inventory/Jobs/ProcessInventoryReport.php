<?php

    namespace Modules\Inventory\Jobs;

    use Illuminate\Bus\Queueable;
    use Illuminate\Queue\SerializesModels;
    use Illuminate\Queue\InteractsWithQueue;
    use Illuminate\Contracts\Queue\ShouldQueue;
    use Illuminate\Foundation\Bus\Dispatchable;
    use Hyn\Tenancy\Models\Website;
    use Illuminate\Support\Facades\Log;
    use Illuminate\Support\Facades\Storage;
    use App\Models\Tenant\DownloadTray;
    use Hyn\Tenancy\Environment;
    use App\CoreFacturalo\Helpers\Storage\StorageDocument;
    use App\Models\Tenant\Company;
    use App\Models\Tenant\Establishment;
    use Modules\Inventory\Exports\InventoryExport;
    use Barryvdh\DomPDF\Facade\Pdf as PDF;
    use Modules\Inventory\Models\ItemWarehouse;
    use Modules\Inventory\Models\Warehouse;
    use Mpdf\HTMLParserMode;
    use Mpdf\Mpdf;
    use Mpdf\Config\ConfigVariables;
    use Mpdf\Config\FontVariables;
    use App\Models\Tenant\ExchangeRate;
    use Modules\Inventory\Models\InventoryKardex;

    class ProcessInventoryReport implements ShouldQueue
    {
        use Dispatchable;
        use InteractsWithQueue;
        use Queueable;
        use SerializesModels;
        use StorageDocument;

        public $website_id;
        public $tray_id;
        public $warehouse_id;
        public $filter;
        public $params;


        /**
         * Create a new job instance.
         *
         * @return void
         */
        public function __construct(int $website_id, int $tray_id, int $warehouse_id, string $filter, array $params)
        {
            $this->website_id = $website_id;
            $this->tray_id = $tray_id;
            $this->warehouse_id = $warehouse_id;
            $this->filter = $filter;
            $this->params = $params;
        }

        /**
         * Execute the job.
         *
         * @return void
         */
        public function handle()
        {
            Log::debug("ProcessInventoryReport Start WebsiteId => " . $this->website_id);

            $website = Website::find($this->website_id);
            $tenancy = app(Environment::class);
            $tenancy->tenant($website);

            $tray = DownloadTray::find($this->tray_id);
            $path = null;

            $website_id = $this->website_id;
            $tray_id = $this->tray_id;
            $warehouse_id = $this->warehouse_id;
            $filter = $this->filter;
            if (empty($tray)) {

                \Log::debug("No hay datos
                    $ website_id        =>" . var_export($website_id, true) . "
                    $ tray_id       =>" . var_export($tray_id, true) . "
                    $ warehouse_id      =>" . var_export($warehouse_id, true) . "
                    $ filter        =>" . var_export($filter, true) . "
                    ");

            } else {
                try {
                    $company = Company::query()->first();
                    $establishment = $this->resolveEstablishment($this->warehouse_id);
                    ini_set('max_execution_time', 0);
                    ini_set('memory_limit', '2048M'); // Aumentar drásticamente para prevenir errores silenciosos de mPDF

                    $records = $this->getRecordsTranform($this->warehouse_id, $this->filter);

                    if (!is_object($tray)) {
                        //Log::debug('DE ' . var_export($tray, true));
                    }
                    $format = $tray->format;

                    if ($format === 'pdf') {

                        ini_set("pcre.backtrack_limit", "50000000");

                        Log::debug("Render pdf init");

                        $html = view('inventory::reports.inventory.report', compact('records', 'company', 'establishment', 'format'))->render();

                        ////////////////////////////////

                        $base_template = optional($establishment)->template_pdf ?: 'default';
                        $custom_font_path = app_path('CoreFacturalo'.DIRECTORY_SEPARATOR.'Templates'.
                                                        DIRECTORY_SEPARATOR.'pdf'.
                                                        DIRECTORY_SEPARATOR.$base_template.
                                                        DIRECTORY_SEPARATOR.'font');
                        if (!is_dir($custom_font_path)) {
                            $custom_font_path = app_path('CoreFacturalo'.DIRECTORY_SEPARATOR.'Templates'.
                                                        DIRECTORY_SEPARATOR.'pdf'.
                                                        DIRECTORY_SEPARATOR.'default'.
                                                        DIRECTORY_SEPARATOR.'font');
                        }

                        $defaultConfig = (new ConfigVariables())->getDefaults();
                        $fontDirs = $defaultConfig['fontDir'];

                        $defaultFontConfig = (new FontVariables())->getDefaults();
                        $fontData = $defaultFontConfig['fontdata'];

                        $pdf_font_regular = config('tenant.pdf_name_regular');
                        $pdf_font_bold = config('tenant.pdf_name_bold');

                        $mpdf_config = [
                            'format' => 'A4-L',
                        ];
                        if (is_dir($custom_font_path)) {
                            $mpdf_config['fontDir'] = array_merge($fontDirs, [$custom_font_path]);
                            $mpdf_config['fontdata'] = $fontData + [
                                'custom_bold' => [
                                    'R' => $pdf_font_bold.'.ttf',
                                ],
                                'custom_regular' => [
                                    'R' => $pdf_font_regular.'.ttf',
                                ],
                            ];
                        }

                        $pdf = new Mpdf($mpdf_config);

                        $path_css = app_path('CoreFacturalo'.DIRECTORY_SEPARATOR.'Templates'.
                                             DIRECTORY_SEPARATOR.'pdf'.
                                             DIRECTORY_SEPARATOR.'default'.
                                             DIRECTORY_SEPARATOR.'style.css');

                        $stylesheet = file_get_contents($path_css);

                        $pdf->WriteHTML($stylesheet, HTMLParserMode::HEADER_CSS);
                        $pdf->WriteHTML($html, HTMLParserMode::HTML_BODY);

                        $filename = 'INVENTORY_ReporteInv_' . date('YmdHis') . '-' . $tray->user_id;
                        Log::debug("Render pdf finish");

                        Log::debug("Upload pdf init");


                        $this->uploadStorage($filename, $pdf->output('', 'S'), 'download_tray_pdf');
                        Log::debug("Upload pdf finish");

                        $tray->file_name = $filename;
                        $path = 'download_tray_pdf';


                    } else {

                        $filename = 'INVENTORY_ReporteInv_' . date('YmdHis') . '-' . $tray->user_id;
                        Log::debug("Render excel init");
                        $inventoryExport = new InventoryExport();
                        $inventoryExport
                            ->records($records)
                            ->company($company)
                            ->establishment($establishment)
                            ->format($format);
                        Log::debug("Render excel finish");

                        Log::debug("Upload excel init");

                        $stored = 'download_tray_xlsx' . DIRECTORY_SEPARATOR . $filename . '.xlsx';
                        $inventoryExport->store($stored, 'tenant');
                        if (!Storage::disk('tenant')->exists($stored)) {
                            throw new \RuntimeException('No se pudo guardar el Excel del inventario.');
                        }

                        Log::debug("Upload excel finish");
                        $tray->file_name = $filename;
                        $path = 'download_tray_xlsx';
                    }

                    $tray->date_end = date('Y-m-d H:i:s');
                    $tray->status = 'FINISHED';
                    $tray->path = $path;
                    $tray->save();

                } catch (\Throwable $e) {
                    Log::error("ProcessInventoryReport Error: " . $e->getMessage() . ' - Line: ' . $e->getLine());
                    $tray->file_name = null;
                    $tray->status = 'ERROR';
                    $tray->path = $e->getMessage() . ' (Line: ' . $e->getLine() . ') en ' . basename($e->getFile());
                    $tray->date_end = date('Y-m-d H:i:s');
                    $tray->save();
                }
            }

            Log::debug("ProcessInventoryReport Finish transaction");
        }

        public function getRecordsTranform($warehouse_id, $filter)
        {
            Log::debug("warehouse_id" . $warehouse_id);

            Log::debug("getRecordsTranform init" . date('H:i:s'));
            $records = $this->getRecords($warehouse_id, $filter);

            $data = [];

            // tipo de cambio: una sola consulta para todo el reporte (antes se leia la tabla completa por cada fila)
            $exchange = ExchangeRate::get()->last();

            $records->chunk(1000, function ($items) use (&$data, $exchange) {
                $prepayment_quantities = InventoryKardex::prepaymentQuantitiesByItemWarehouse(
                    $items->pluck('item_id')->all()
                );
                foreach ($items as $row) {
                    $item = $row->item;
                    if (!$item) {
                        continue;
                    }
                    $sale_unit_price = $item->sale_unit_price;
                    $purchase_unit_price = $item->purchase_unit_price;
                    $exchange_sale = optional($exchange)->sale;
                    if ($item->currency_type_id === 'USD' && $exchange_sale) {
                        $sale_unit_price = $sale_unit_price * $exchange_sale;
                        $purchase_unit_price = $purchase_unit_price * $exchange_sale;
                    }
                    $data[] = [
                        'barcode' => $item->barcode,
                        'internal_id' => $item->internal_id,
                        'name' => $item->description,
                        'description' => $item->name,
                        'item_category_name' => optional($item->category)->name,
                        'stock_min' => $item->stock_min,
                        'stock' => InventoryKardex::stockWithoutPrepayment($row->stock, $row->item_id, $row->warehouse_id, $prepayment_quantities),
                        'sale_unit_price' => $sale_unit_price,
                        'purchase_unit_price' => $purchase_unit_price,
                        'profit' => number_format($sale_unit_price - $purchase_unit_price, 2, '.', ''),
                        'model' => $item->model,
                        'brand_name' => optional($item->brand)->name,
                        'date_of_due' => optional($item->date_of_due)->format('d/m/Y'),
                        'warehouse_name' => optional($row->warehouse)->description,
                        'currency_type_id' => $item->currency_type_id,
                        'sale_unit_price_pen' => $item->sale_unit_price,
                        'exchange' => optional($exchange)->sale,
                    ];

                }
            });

            Log::debug("getRecordsTranform finish" . date('H:i:s'));

            return $data;
        }

        private function getRecords($warehouse_id = 0, $filter)
        {
            // duplicado en modules\Inventory\Http\Controllers\ReportInventoryController.php
            $query = ItemWarehouse::with(['warehouse', 'item' => function ($query) {
                $query->select('id', 'barcode', 'name', 'internal_id', 'description', 'category_id', 'brand_id', 'stock_min', 'sale_unit_price', 'purchase_unit_price', 'model', 'date_of_due', 'currency_type_id');
                $query->with(['category', 'brand', 'currency_type']);
                $query->without(['item_type', 'unit_type', 'warehouses', 'item_unit_types', 'tags', 'item_lots']);
            }])
                ->whereHas('item', function ($q) {
                    $q->where([
                        ['item_type_id', '01'],
                        ['unit_type_id', '!=', 'ZZ'],
                    ])
                        ->whereNotIsSet();

                    // Mismos filtros que la vista (estado y rango de fecha de vencimiento).
                    $active = $this->params['active'] ?? null;
                    if (!is_null($active) && $active !== '') {
                        $q->where('active', $active == '01');
                    }
                    if (!empty($this->params['date_start'])) {
                        $q->where('date_of_due', '>=', $this->params['date_start']);
                    }
                    if (!empty($this->params['date_end'])) {
                        $q->where('date_of_due', '<=', $this->params['date_end']);
                    }
                });

            if ($filter === '02') {
                //$add = ($stock < 0);
                $query->where('stock', '<=', 0);

            }

            if ($filter === '03') {
                //$add = ($stock == 0);
                $query->where('stock', 0);
            }

            if ($filter === '04') {
                //$add = ($stock > 0 && $stock <= $item->stock_min);
                //$query->where('stock', 0);

                $query = ItemWarehouse::with(['warehouse', 'item' => function ($query) {
                    $query->select('id', 'barcode', 'name', 'internal_id', 'description', 'category_id', 'brand_id', 'stock_min', 'sale_unit_price', 'purchase_unit_price', 'model', 'date_of_due', 'currency_type_id');
                    $query->with(['category', 'brand', 'currency_type']);
                    $query->without(['item_type', 'unit_type', 'warehouses', 'item_unit_types', 'tags', 'item_lots']);
                }])
                    ->whereHas('item', function ($q) {
                        $q->where([
                            ['item_type_id', '01'],
                            ['unit_type_id', '!=', 'ZZ'],
                        ])
                            ->whereNotIsSet()
                            ->whereStockMin();
                    })->where('stock', '>', 0);

            }


            if ($filter === '05') {
                //$add = ($stock > $item->stock_min);

                $query = ItemWarehouse::with(['warehouse', 'item' => function ($query) {
                    $query->select('id', 'barcode', 'name', 'internal_id', 'description', 'category_id', 'brand_id', 'stock_min', 'sale_unit_price', 'purchase_unit_price', 'model', 'date_of_due', 'currency_type_id');
                    $query->with(['category', 'brand', 'currency_type']);
                    $query->without(['item_type', 'unit_type', 'warehouses', 'item_unit_types', 'tags', 'item_lots']);
                }])
                    ->whereHas('item', function ($q) {
                        $q->where([
                            ['item_type_id', '01'],
                            ['unit_type_id', '!=', 'ZZ'],
                        ])
                            ->whereNotIsSet()
                            ->whereStockMinValidate();
                    });
            }

            if ($filter === '06') {
                $query->where('stock', '>', 0);
            }    


            if ($warehouse_id != 0) {
                $query->where('item_warehouse.warehouse_id', $warehouse_id);
            }

            if ($this->params['category_id'] ?? null) $query->whereItemCategory($this->params['category_id']);

            if ($this->params['brand_id'] ?? null) $query->whereItemBrand($this->params['brand_id']);

            return $query;

        }

        /**
         * El id del almacén no es el id del establecimiento.
         *
         * @param int $warehouse_id
         * @return Establishment|null
         */
        private function resolveEstablishment($warehouse_id)
        {
            $establishment = null;

            if ($warehouse_id != 0) {
                $warehouse = Warehouse::find($warehouse_id);
                if ($warehouse) {
                    $establishment = $warehouse->establishment;
                }
            }

            if (!$establishment) {
                $establishment = Establishment::query()->first();
            }

            return $establishment;
        }

        /**
         * The job failed to process.
         *
         * @param \Throwable $exception
         *
         * @return void
         */
        public function failed(\Throwable $exception)
        {
            Log::error($exception->getMessage());

            try {
                $website = Website::find($this->website_id);
                if ($website) {
                    app(Environment::class)->tenant($website);
                }
                $tray = DownloadTray::find($this->tray_id);
                if ($tray && $tray->status !== 'FINISHED') {
                    $tray->file_name = null;
                    $tray->status = 'ERROR';
                    $tray->path = $exception->getMessage();
                    $tray->date_end = date('Y-m-d H:i:s');
                    $tray->save();
                }
            } catch (\Throwable $e) {
                Log::error($e->getMessage());
            }
        }
    }
