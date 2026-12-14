<?php

namespace Modules\Report\Http\Controllers;

use App\Models\Tenant\Catalogs\DocumentType;
use App\Http\Controllers\Controller;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Illuminate\Http\Request;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Company;
use Carbon\Carbon;
use Modules\Report\Exports\OrderNoteConsolidatedTotalExport;
use Modules\Report\Http\Resources\OrderNoteConsolidatedCollection;
use Modules\Report\Traits\ReportTrait;
use Modules\Report\Traits\ConsolidatedReportTrayTrait;
use Modules\Order\Models\OrderNoteItem;


class ReportOrderNoteConsolidatedController extends Controller
{
    use ReportTrait;
    use ConsolidatedReportTrayTrait;

    public function filter() {


        $persons = $this->getPersons('customers');
        $date_range_types = $this->getDateRangeTypes();
        $order_state_types = $this->getOrderStateTypes();
        $sellers = $this->getSellers();

        return compact('persons', 'date_range_types', 'order_state_types', 'sellers');
    }


    public function index() {

        return view('report::order_notes_consolidated.index');
    }

    public function records(Request $request)
    {
        $records = $this->getRecordsOrderNotes($request->all(), OrderNoteItem::class);

        // Totales del pie sobre todo el filtro (no solo la página)
        $totals = $this->getTotalsOrderNotes($records);

        return (new OrderNoteConsolidatedCollection($records->paginate(config('tenant.items_per_page'))))
            ->additional($totals);
    }

    /**
     * Cantidad y total de todo el filtro, con la regla de OrderNoteConsolidatedCollection:
     * el total de un pedido en USD se convierte con su tipo de cambio.
     *
     * @param  \Illuminate\Database\Eloquent\Builder $records
     * @return array
     */
    private function getTotalsOrderNotes($records)
    {
        $base = (clone $records)->toBase();
        $row = $base->newQuery()
            ->fromSub($base, 'consolidated')
            ->join('order_notes', 'order_notes.id', '=', 'consolidated.order_note_id')
            ->selectRaw("COALESCE(SUM(consolidated.quantity), 0) as totals, "
                . "COALESCE(SUM(CASE WHEN order_notes.currency_type_id = 'USD' THEN consolidated.total * order_notes.exchange_rate_sale ELSE consolidated.total END), 0) as totals_amount")
            ->first();

        return [
            'totals' => round((float) optional($row)->totals, 4),
            'totals_amount' => round((float) optional($row)->totals_amount, 2),
        ];
    }


    /**
     * @param array                $request
     * @param OrderNoteItem::class $model
     *
     * @return $this|\Illuminate\Database\Query\Builder
     */
    public function getRecordsOrderNotes($request,  $model){

        // dd($request);

        $records = $this->dataOrderNotes($request, $model);

        return $records;

    }


    /**
     * @param array         $request
     * @param OrderNoteItem $model
     *
     * @return mixed
     */
    private function dataOrderNotes($request,  $model)
    {
        $order_state_type_id = $request['order_state_type_id'];
        switch ($order_state_type_id) {

            case 'pending':
                $data = $model::wherePendingState($request);
                break;

            case 'processed':
                $data = $model::whereProcessedState($request);
                break;

            default:
                $data = $model::whereDefaultState($request);
                // El select envia el id del estado del pedido ('01', '03', ...) o 'all_states'
                if ($order_state_type_id && $order_state_type_id !== 'all_states') {
                    $data->whereHas('order_note', function ($q) use ($order_state_type_id) {
                        $q->where('state_type_id', $order_state_type_id);
                    });
                }
                break;
        }

        // Pedido y producto de cada linea: los leen el listado, los totales y el pdf
        return $data->with([
            'order_note',
            'relation_item' => function ($query) {
                $query->whereFilterWithOutRelations();
            },
        ]);

    }


    public function pdf(Request $request) {

        if ($trayResponse = $this->dispatchConsolidatedReportToTray(
            $request,
            'pdf',
            'detail',
            'order_notes',
            'Consolidado de items de pedidos',
            $this->getRecordsOrderNotes($request->all(), OrderNoteItem::class)->count()
        )) {
            return $trayResponse;
        }

        $company = Company::first();
        $establishment = ($request->establishment_id) ? Establishment::findOrFail($request->establishment_id) : auth()->user()->establishment;
        $records = $this->getRecordsOrderNotes($request->all(), OrderNoteItem::class)->get()->sortBy(function($row){return $row->order_note->user->name;});
        $params = $request->all();

        $pdf = PDF::loadView('report::order_notes_consolidated.report_pdf', compact("records", "company", "establishment", "params"));

        $filename = 'Reporte_Consolidado_Items_'.date('YmdHis');

        return $pdf->download($filename.'.pdf');
    }


    /**
     * @param \Illuminate\Http\Request $request
     *
     * @return \Illuminate\Support\Collection
     */
    public function totalsByItem(Request $request) {

        // dd($request->all());
        //$records = $this->getRecordsSalesConsolidated($request->all())->get()->groupBy('item_id');
        $records = $this->getRecordsOrderNotes($request->all(), OrderNoteItem::class)->get()->groupBy('item_id');

        return $records->map(function ($row, $key) {
            /**
             * @var \Illuminate\Database\Eloquent\Collection $row
             * @var \Modules\Order\Models\OrderNoteItem $item
             */
            $item = $row->first();
            return [
                'item_id'           => $key,
                'item_internal_id'  => $item->relation_item->internal_id,
                'item_unit_type_id' => $item->relation_item->unit_type_id,
                'item_description'  => $item->item->description,
                'quantity'          => number_format($row->sum('quantity'), 4, '.', ''),
            ];
        });

    }

    /**
     * @param \Illuminate\Http\Request $request
     *
     * @return \Illuminate\Http\Response|\Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function pdfTotals(Request $request) {

        if ($trayResponse = $this->dispatchConsolidatedReportToTray(
            $request,
            'pdf',
            'totals',
            'order_notes',
            'Consolidado de items de pedidos - totales',
            $this->totalsByItem($request)->count()
        )) {
            return $trayResponse;
        }

        $company = Company::first();
        $establishment = ($request->establishment_id) ? Establishment::findOrFail($request->establishment_id)
            : auth()->user()->establishment;
        $records = $this->totalsByItem($request)->sortBy('item_id');
        $params = $request->all();
        $pdf = PDF::loadView('report::order_notes_consolidated.report_pdf_totals',
                             compact('records', 'company', 'establishment', 'params'));
        $filename = 'Reporte_Consolidado_Items_Pedidos_Totales_'.date('YmdHis');

        return $pdf->download($filename.'.pdf');
    }


    /**
     * @param \Illuminate\Http\Request $request
     *
     * @return \Illuminate\Http\Response|\Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function excelTotals(Request $request) {

        if ($trayResponse = $this->dispatchConsolidatedReportToTray(
            $request,
            'xlsx',
            'totals',
            'order_notes',
            'Consolidado de items de pedidos - totales',
            $this->totalsByItem($request)->count()
        )) {
            return $trayResponse;
        }

        $company = Company::first();
        $establishment = ($request->establishment_id) ? Establishment::findOrFail($request->establishment_id)
            : auth()->user()->establishment;
        $records = $this->totalsByItem($request)->sortBy('item_id');
        $params = $request->all();
        $filename = 'Reporte_Consolidado_Items_Pedidos_Totales_'.date('YmdHis');
        $SaleConsolidatedTotalExport = new OrderNoteConsolidatedTotalExport();
        $SaleConsolidatedTotalExport->setRecords($records)
                                    ->setCompany($company)
                                    ->setEstablishment($establishment)
                                    ->setParams($params);

        return $SaleConsolidatedTotalExport->download($filename.'.xlsx');

    }

    // public function excel(Request $request) {

    //     $company = Company::first();
    //     $establishment = ($request->establishment_id) ? Establishment::findOrFail($request->establishment_id) : auth()->user()->establishment;

    //     $records = $this->getRecordsCustomers($request->all(), Document::class)->get();

    //     return (new CustomerExport)
    //             ->records($records)
    //             ->company($company)
    //             ->establishment($establishment)
    //             ->download('Reporte_Ventas_por_Cliente_'.Carbon::now().'.xlsx');

    // }

}
