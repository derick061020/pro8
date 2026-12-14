<?php

namespace Modules\Report\Http\Controllers;

use App\Models\Tenant\Catalogs\DocumentType;
use App\Http\Controllers\Controller;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Illuminate\Http\Request;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Company;
use App\Models\Tenant\Item;
use Carbon\Carbon;
use Modules\Report\Http\Resources\SaleConsolidatedCollection;
use Modules\Report\Traits\ReportTrait;
use App\Models\Tenant\SaleNoteItem;
use App\Models\Tenant\DocumentItem;
use Illuminate\Support\Facades\DB;
use Modules\Report\Exports\SaleConsolidatedExport;
use Modules\Report\Exports\SaleConsolidatedTotalExport;
use Modules\Report\Traits\ConsolidatedReportTrayTrait;


class ReportSaleConsolidatedController extends Controller
{
    use ReportTrait;
    use ConsolidatedReportTrayTrait;

    /**
     * Relacion en memoria con el producto del que se lee la marca de cada fila
     */
    const BRAND_ITEM_RELATION = 'report_brand_item';

    public function filter()
    {


        $persons = $this->getPersons('customers');
        $date_range_types = $this->getDateRangeTypes(true);
        $order_state_types = [];
        $sellers = $this->getSellers();
        $document_types = $this->getCIDocumentTypes();
        $establishment_id = $this->getEstablishment();
        $series = $this->getSeries($document_types);
        $users = $this->getUsers();

        return compact(
             'users',
             'persons',
             'date_range_types',
             'order_state_types',
             'sellers',
             'document_types',
             'series',
             'establishment_id'
        );
    }


    public function index() {

        return view('report::sales_consolidated.index');
    }

    public function records(Request $request)
    {
        $records = $this->getRecordsSalesConsolidated($request->all());

        // Totales del pie sobre todo el filtro (no solo la página)
        $totals = $this->getTotalsSalesConsolidated($records);

        return (new SaleConsolidatedCollection($records->paginate(config('tenant.items_per_page'))))
            ->additional($totals);
    }

    /**
     * Cantidad y total vendido de todo el filtro, con la regla de SaleConsolidatedCollection:
     * total = item.unit_price * cantidad (unit_price = 1 si la línea no lo tiene).
     *
     * @param  \Illuminate\Database\Eloquent\Builder $records
     * @return array
     */
    private function getTotalsSalesConsolidated($records)
    {
        $unit_price = "CASE WHEN item IS NOT NULL AND JSON_CONTAINS_PATH(item, 'one', '$.unit_price') "
            . "THEN COALESCE(JSON_UNQUOTE(JSON_EXTRACT(item, '$.unit_price')) + 0, 0) ELSE 1 END";

        $base = $records->toBase();
        $row = $base->newQuery()
            ->fromSub($base, 'consolidated')
            ->selectRaw("COALESCE(SUM(quantity), 0) as totals, COALESCE(SUM(({$unit_price}) * quantity), 0) as totals_sale")
            ->first();

        return [
            'totals' => round((float) optional($row)->totals, 4),
            'totals_sale' => round((float) optional($row)->totals_sale, 2),
        ];
    }


    public function totalsByItem(Request $request)
    {

        // $records = $this->getRecordsSalesConsolidated($request->all())->groupBy('item_id')->get();
        $records = $this->groupTotalsByItem($this->preloadRecordsSalesConsolidated($this->getRecordsSalesConsolidated($request->all())->get()));


        return $records->map(function(\Illuminate\Database\Eloquent\Collection $row, $key){
            $unit_type_id = 'ZZ';
            $first =$row->first();
            $quantity = $row->sum('quantity');
            $brand = "";
            $category = "";
            $unit_price = 1;


            if (property_exists($first->item, 'presentation') && $first->item->presentation) {
                $unit_type_id = $first->item->presentation->unit_type_id;
            }
            if($unit_type_id !== 'ZZ'){
                $item = $first->relationLoaded(self::BRAND_ITEM_RELATION)
                    ? $first->getRelation(self::BRAND_ITEM_RELATION)
                    : \App\Models\Tenant\Item::select('brand_id')->where('internal_id',$first->item->internal_id)->first();
                if(!empty($item)){
                    $brand = $item->brand;
                    $brand = $brand['name'];
                    $category = $item->category;
                    $category = $category['name'];
                }
            }
            if (property_exists($first->item,'unit_price')) {
                $unit_price = $first->item->unit_price * 1;
                if(!is_numeric($unit_price)){
                    $unit_price = 1;
                }
            }
            $total_sale = $unit_price * ($row->sum('quantity') * 1);

            // obtener item id y unit_type_id
            $item_unit_type = explode('-', $key);
            $row_item_id = $item_unit_type[0] ?? $first->item_id;
            $row_unit_type_id = $item_unit_type[1] ?? $first->relation_item->unit_type_id;
            
            return [
                'item_id' => $row_item_id,
                // 'item_id' => $key,
                'brand' => $brand,
                'total_sale' => $total_sale,
                'category' => $category,
                'item_internal_id' => $first->relation_item->internal_id,
                'item_unit_type_id' => $row_unit_type_id,
                // 'item_unit_type_id' => $first->relation_item->unit_type_id,
                'item_description' => $first->item->description,
                'quantity' => number_format($quantity, 4, ".", ""),
            ];
        });

    }

        
    /**
     * 
     * Agrupar items por item_id y unit_type_id, para ventas individuales y por presentaciones
     *
     * @param  array $records
     * @return array
     */
    public function groupTotalsByItem($records)
    {
        return $records->groupBy(function($row){

                    $item_unit_type_id = $row->item->unit_type_id ?? false;
                    $group_key = $row->item_id;

                    if($item_unit_type_id)
                    {
                        $group_key .= "-".$item_unit_type_id; 
                    }

                    return $group_key; 
                });
    }


    /**
     * Producto de cada linea (con su categoria) y producto del que se lee la marca:
     * se consultan una sola vez para todos los registros, no por cada fila.
     *
     * @param  \Illuminate\Database\Eloquent\Collection $records
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function preloadRecordsSalesConsolidated($records)
    {
        if ($records->isEmpty()) return $records;

        $records->loadMissing(['relation_item' => function ($query) {
            $query->whereFilterWithOutRelations()->with('category');
        }]);

        $internal_ids = $records->map(function ($row) {
            return data_get($row->item, 'internal_id');
        })->filter()->unique()->values()->all();

        if (empty($internal_ids)) return $records;

        $items_by_internal_id = \App\Models\Tenant\Item::select('brand_id', 'internal_id')
                                    ->whereFilterWithOutRelations()
                                    ->with('brand')
                                    ->whereIn('internal_id', $internal_ids)
                                    ->get()
                                    ->groupBy('internal_id');

        foreach ($records as $row) {
            $internal_id = data_get($row->item, 'internal_id');

            // si no se encontro, la fila conserva su consulta individual
            if ($internal_id && $items_by_internal_id->has($internal_id)) {
                $row->setRelation(self::BRAND_ITEM_RELATION, $items_by_internal_id->get($internal_id)->first());
            }
        }

        return $records;
    }


    public function getRecordsSalesConsolidated($request){

        // dd($request);
        $records = $this->dataSalesConsolidated($request);

        return $records;

    }


    private function dataSalesConsolidated($request)
    {

        $document_types = [];
        if (isset($request['document_type_id'])) {
            $raw = $request['document_type_id'];
            if (is_array($raw)) {
                $document_types = $raw;
            } elseif (is_string($raw) && $raw !== '') {
                $decoded = json_decode($raw, true);
                $document_types = is_array($decoded) ? $decoded : [];
            }
        }

        $document_items = DocumentItem::whereDefaultDocumentType($request);
        if (!empty($document_types)) {
            $nota_venta = null;
            $document_items = $document_items->wherein('document_type_id', $document_types);
            if (in_array('80', $document_types)) {
                $request['document_type_id'] = '80';
                $nota_venta = SaleNoteItem::whereDefaultDocumentType($request);
            }
            $data = ($nota_venta != null) ? $document_items->union($nota_venta) : $document_items;
        } else {
            $sale_note_items = SaleNoteItem::whereDefaultDocumentType($request);
            $data = $document_items->union($sale_note_items);
        }


        return $data;

        $document_type_id = $request['document_type_id'];

        switch ($document_type_id) {

            case '01':
            case '03':
                $data = DocumentItem::whereDefaultDocumentType($request)->whereDocumentTypeId($document_type_id);
                break;

            case '80':
                $data = SaleNoteItem::whereDefaultDocumentType($request);
                break;

            default:
                $document_items = DocumentItem::whereDefaultDocumentType($request);
                $sale_note_items = SaleNoteItem::whereDefaultDocumentType($request);
                $data = $document_items->union($sale_note_items);

                break;
        }

        return $data;

    }


    private function consolidatedDetailCount(Request $request): int
    {
        return $this->getRecordsSalesConsolidated($request->all())->count();
    }

    private function consolidatedTotalsCount(Request $request): int
    {
        return $this->totalsByItem($request)->count();
    }

    private function consolidatedCompanyAndEstablishment(Request $request): array
    {
        $company = Company::first();
        $establishment = ($request->establishment_id)
            ? Establishment::findOrFail($request->establishment_id)
            : auth()->user()->establishment;

        return [$company, $establishment];
    }


    public function pdf(Request $request)
    {
        if ($trayResponse = $this->dispatchConsolidatedReportToTray(
            $request,
            'pdf',
            'detail',
            'sales',
            'Consolidado de items de ventas',
            $this->consolidatedDetailCount($request)
        )) {
            return $trayResponse;
        }

        [$company, $establishment] = $this->consolidatedCompanyAndEstablishment($request);
        $records = $this->preloadRecordsSalesConsolidated($this->getRecordsSalesConsolidated($request->all())->get());
        $params = $request->all();

        $pdf = PDF::loadView('report::sales_consolidated.report_pdf', compact('records', 'company', 'establishment', 'params'));
        $filename = 'Reporte_Consolidado_Items_Ventas_'.date('YmdHis');

        return $pdf->stream($filename.'.pdf');
    }


    public function excel(Request $request) {
        if ($trayResponse = $this->dispatchConsolidatedReportToTray(
            $request,
            'xlsx',
            'detail',
            'sales',
            'Consolidado de items de ventas',
            $this->consolidatedDetailCount($request)
        )) {
            return $trayResponse;
        }

        [$company, $establishment] = $this->consolidatedCompanyAndEstablishment($request);
        $records = $this->preloadRecordsSalesConsolidated($this->getRecordsSalesConsolidated($request->all())->get());
        $params = $request->all();
        $filename = 'Reporte_Consolidado_Items_Ventas_'.date('YmdHis');

        $saleConsolidatedExport = new SaleConsolidatedExport();
        $saleConsolidatedExport
            ->records($records)
            ->company($company)
            ->establishment($establishment)
            ->params($params);

        return $saleConsolidatedExport->download($filename.'.xlsx');
    }


    public function pdfTotals(Request $request) {
        if ($trayResponse = $this->dispatchConsolidatedReportToTray(
            $request,
            'pdf',
            'totals',
            'sales',
            'Consolidado de items de ventas - totales',
            $this->consolidatedTotalsCount($request)
        )) {
            return $trayResponse;
        }

        [$company, $establishment] = $this->consolidatedCompanyAndEstablishment($request);
        $records = $this->totalsByItem($request)->sortBy('item_id');
        $params = $request->all();

        $pdf = PDF::loadView('report::sales_consolidated.report_pdf_totals', compact("records", "company", "establishment", "params"));
        $filename = 'Reporte_Consolidado_Items_Ventas_Totales_'.date('YmdHis');

        return $pdf->stream($filename.'.pdf');
    }


    public function pdfTicketsTotal(Request $request) {
        if ($trayResponse = $this->dispatchConsolidatedReportToTray(
            $request,
            'pdf',
            'ticket',
            'sales',
            'Consolidado de items de ventas - totales ticket',
            $this->consolidatedTotalsCount($request)
        )) {
            return $trayResponse;
        }

        [$company, $establishment] = $this->consolidatedCompanyAndEstablishment($request);
        $records = $this->totalsByItem($request)->sortBy('item_id');
        $params = $request->all();
        $height = (5.8 / 2.54) * 72;
        $customPaper = [0, 0, $height, 1440];
        $pdf = PDF::loadView('report::sales_consolidated.report_pdf_totals_ticket', compact("records", "company", "establishment", "params"))
            ->setPaper($customPaper);
        $filename = 'Reporte_Consolidado_Items_Ventas_Totales_'.date('YmdHis');

        return $pdf->stream($filename.'.pdf');
    }

    public function pdfTicketsTotal80(Request $request) {
        if ($trayResponse = $this->dispatchConsolidatedReportToTray(
            $request,
            'pdf',
            'ticket80',
            'sales',
            'Consolidado de items de ventas - totales ticket 80',
            $this->consolidatedTotalsCount($request)
        )) {
            return $trayResponse;
        }

        [$company, $establishment] = $this->consolidatedCompanyAndEstablishment($request);
        $records = $this->totalsByItem($request)->sortBy('item_id');
        $params = $request->all();
        $height = (8 / 2.54) * 72;
        $customPaper = [0, 0, $height, 1440];
        $pdf = PDF::loadView('report::sales_consolidated.report_pdf_totals_ticket_80', compact("records", "company", "establishment", "params"))
            ->setPaper($customPaper);
        $filename = 'Reporte_Consolidado_Items_Ventas_Totales_'.date('YmdHis');

        return $pdf->stream($filename.'.pdf');
    }


    public function excelTotals(Request $request) {
        if ($trayResponse = $this->dispatchConsolidatedReportToTray(
            $request,
            'xlsx',
            'totals',
            'sales',
            'Consolidado de items de ventas - totales',
            $this->consolidatedTotalsCount($request)
        )) {
            return $trayResponse;
        }

        [$company, $establishment] = $this->consolidatedCompanyAndEstablishment($request);
        $records = $this->totalsByItem($request)->sortBy('item_id');
        $params = $request->all();
        $filename = 'Reporte_Consolidado_Items_Ventas_Totales_'.date('YmdHis');

        return (new SaleConsolidatedTotalExport)
                ->records($records)
                ->company($company)
                ->establishment($establishment)
                ->params($params)
                ->download($filename.'.xlsx');
    }

}
