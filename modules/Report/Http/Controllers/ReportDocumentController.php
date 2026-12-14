<?php

namespace Modules\Report\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Catalogs\DocumentType;
use App\Models\Tenant\Company;
use App\Models\Tenant\Document;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\Quotation;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Facades\DB;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Modules\Item\Models\Category;
use Modules\Report\Exports\DocumentExport;
use Modules\Report\Http\Resources\DocumentCollection;
use Modules\Report\Http\Resources\SaleNoteCollection;
use Modules\Report\Http\Resources\SaleReportMixedCollection;
use Modules\Report\Http\Resources\SaleReportQuotationCollection;
use Modules\Report\Traits\ReportTrait;
use App\Http\Controllers\Tenant\EmailController;
use Modules\Report\Mail\DocumentEmail;
use Mpdf\Mpdf;
use Modules\Report\Jobs\ProcessDocumentReport;
use App\Models\Tenant\DownloadTray;
use Hyn\Tenancy\Models\Hostname;
use App\Models\System\Client;

use Maatwebsite\Excel\Excel as BaseExcel;
use Maatwebsite\Excel\Facades\Excel;
use App\Traits\JobReportTrait;
use Modules\Report\Exports\DocumentExportStandard;
use Modules\Report\Helpers\ReportPreloadHelper;
use Modules\Report\Helpers\ReportTotalsHelper;


class ReportDocumentController extends Controller
{
    use ReportTrait, JobReportTrait;


    /**
     * Código del filtro para cotizaciones: no están en el catálogo de tipos.
     */
    const QUOTATION_TYPE_ID = 'COT';

    /**
     * Colección que transforma las filas de cada tabla para la vista.
     */
    const RECORD_COLLECTIONS = [
        Document::class => DocumentCollection::class,
        SaleNote::class => SaleNoteCollection::class,
        Quotation::class => SaleReportQuotationCollection::class,
    ];


    /**
     * Comprobantes, notas de venta (80) y cotizaciones (COT) viven en tablas
     * distintas: se separa lo elegido por tabla, con los tipos de comprobante
     * que van al filtro de documents. Sin nada elegido ("Todos"), las tres.
     *
     * @return array [clase del modelo => tipos de comprobante]
     */
    private static function recordGroups($value): array
    {
        $ids = self::reportDocumentTypeIds($value);
        $all = empty($ids);
        $document_ids = array_values(array_diff($ids, ['80', self::QUOTATION_TYPE_ID]));

        $groups = [];
        if ($all || $document_ids) {
            $groups[Document::class] = $document_ids;
        }
        if ($all || in_array('80', $ids, true)) {
            $groups[SaleNote::class] = [];
        }
        if ($all || in_array(self::QUOTATION_TYPE_ID, $ids, true)) {
            $groups[Quotation::class] = [];
        }

        return $groups;
    }


    /**
     * Consulta filtrada de cada tabla elegida, con los mismos filtros.
     *
     * @param array $request
     * @return \Illuminate\Database\Eloquent\Builder[] [clase => consulta]
     */
    private function recordQueries(array $request): array
    {
        $queries = [];

        foreach (self::recordGroups($request['document_type_id'] ?? null) as $class => $ids) {
            $filters = array_merge($request, ['document_type_id' => $ids ? json_encode($ids) : null]);
            $queries[$class] = $this->getRecords($filters, $class);
        }

        return $queries;
    }


    /**
     * Todos los registros del filtro (para PDF, Excel, correo y reporte en
     * cola), de una o varias tablas, del más reciente al más antiguo.
     *
     * @param array $request
     * @return EloquentCollection
     */
    public function getSaleRecords(array $request): EloquentCollection
    {
        $queries = $this->recordQueries($request);

        if (count($queries) === 1) {
            return reset($queries)->get();
        }

        $records = collect();
        foreach ($queries as $query) {
            // concat y no merge: los id se repiten entre tablas
            $records = $records->concat($query->get());
        }

        return new EloquentCollection(
            $records->sortBy([['created_at', 'desc'], ['id', 'desc']])->values()->all()
        );
    }


    /**
     * Totales del pie sobre todo el filtro, sumando cada tabla:
     * NC en negativo, anulados y rechazados en 0.
     */
    private function sumTotals(array $queries): array
    {
        $totals = [];

        foreach ($queries as $class => $query) {
            $options = ($class === Document::class) ? ['zero_rejected' => true] : ['has_document_type' => false];

            foreach (ReportTotalsHelper::documentTotals($query, $options) as $key => $value) {
                $totals[$key] = round(($totals[$key] ?? 0) + $value, 2);
            }
        }

        return $totals;
    }


    /**
     * Página con filas de varias tablas: se pagina una unión liviana
     * (tabla, id, fecha de creación) y luego se cargan solo esas filas.
     */
    private function paginateMixed(array $queries, Request $request)
    {
        $sources = array_keys($queries);
        $union = null;

        foreach ($sources as $index => $class) {
            $table = (new $class())->getTable();
            $base = (clone $queries[$class])->toBase()->reorder();
            $base->columns = null;
            $base->select(DB::raw("{$index} as report_source"), "{$table}.id", "{$table}.created_at");
            $union = $union ? $union->unionAll($base) : $base;
        }

        $page = $union->newQuery()
            ->fromSub($union, 'report_records')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(config('tenant.items_per_page'));

        $rows = [];
        foreach ($page->getCollection()->groupBy('report_source') as $index => $group) {
            $class = $sources[$index];
            $models = $class::whereIn('id', $group->pluck('id')->all())->get()->values();
            $collection = self::RECORD_COLLECTIONS[$class];
            $transformed = collect((new $collection($models))->toArray($request))->values();

            foreach ($models as $position => $model) {
                $rows[$index.'-'.$model->id] = $transformed[$position];
            }
        }

        $page->setCollection($page->getCollection()->map(function ($row) use ($rows) {
            return $rows[$row->report_source.'-'.$row->id] ?? null;
        })->filter()->values());

        return new SaleReportMixedCollection($page);
    }



    public function filter() {

        $document_types = DocumentType::whereIn('id',[
                '01',// factura
                '03',// boleta
                '07', // nota de credito
                '08',// nota de debito
                '80', // nota de venta
            ])->get();
        // Las cotizaciones no están en el catálogo: se agregan con su código
        $document_types->push((new Quotation())->getDocumentType());

        $persons = $this->getPersons('customers');
        $sellers = $this->getSellers();

        $establishments = Establishment::all()->transform(function($row) {
            return [
                'id' => $row->id,
                'name' => $row->description
            ];
        });
        $users = $this->getUsers();
        $web_platforms = $this->getWebPlatforms();

        return compact('document_types','establishments','persons', 'sellers', 'users', 'web_platforms');
    }


    public function index() {
        return view('report::documents.index');
    }

    public function records(Request $request)
    {
        $queries = $this->recordQueries($request->all());
        $totals = $this->sumTotals($queries);

        if (count($queries) > 1) {
            return $this->paginateMixed($queries, $request)->additional(['totals' => $totals]);
        }

        $class = array_key_first($queries);
        $collection = self::RECORD_COLLECTIONS[$class];

        return (new $collection($queries[$class]->paginate(config('tenant.items_per_page'))))
            ->additional(['totals' => $totals]);
    }


    public function pdf(Request $request)
    {
        set_time_limit (1800); // Maximo 30 minutos
        $company = Company::first();
        $establishment = ($request->establishment_id) ? Establishment::findOrFail($request->establishment_id) : auth()->user()->establishment;
        $records = $this->getSaleRecords($request->all());
        ReportPreloadHelper::preloadSaleRecords($records);

        $filters = $request->all();

        $pdf = PDF::loadView('report::documents.report_pdf_standard', compact("records", "company", "establishment", "filters"))
            ->setPaper('a4', 'landscape');

        $filename = 'Reporte_Ventas_'.date('YmdHis');

        return $pdf->download($filename.'.pdf');
    }


    public function pdfSimple(Request $request) {
        set_time_limit (1800); // Maximo 30 minutos
        $company = Company::first();
        $establishment = ($request->establishment_id) ? Establishment::findOrFail($request->establishment_id) : auth()->user()->establishment;
        $records = $this->getSaleRecords($request->all());
        ReportPreloadHelper::preloadSaleRecords($records);

        $filters = $request->all();

        $pdf = PDF::loadView('report::documents.report_pdf_simple', compact("records", "company", "establishment", "filters"))
            ->setPaper('a4', 'landscape');

        $filename = 'Reporte_Ventas_Simple'.date('YmdHis');

        return $pdf->download($filename.'.pdf');
    }


    public function excel(Request $request)
    {
        $company = Company::first();
        $establishment = ($request->establishment_id) ? Establishment::findOrFail($request->establishment_id) : auth()->user()->establishment;

        $records = $this->getSaleRecords($request->all());
        ReportPreloadHelper::preloadSaleRecords($records, $request->include_categories == "true");
        $filters = $request->all();

        //get categories
        $categories = [];
        $categories_services = [];

        if($request->include_categories == "true"){
            $categories = $this->getCategories($records, false);
            $categories_services = $this->getCategories($records, true);
        }

        $documentExport = new DocumentExportStandard();
        $documentExport
            ->records($records)
            ->company($company)
            ->establishment($establishment)
            ->filters($filters)
            ->categories($categories)
            ->categories_services($categories_services);
         // return $documentExport->view();
        return $documentExport->download('Reporte_Ventas_'.Carbon::now().'.xlsx');

    }


    /**
     *
     * Generar reportes en cola
     *
     * @param  Request $request
     * @return array
     */
    public function export(Request $request)
    {
        $host = $request->getHost();
        $columns=json_decode($request->columns);

        $website = $this->getTenantWebsite();
        $user = $this->getCurrentUser();
        $tray = $this->createDownloadTray($user->id, 'REPORT', $request->input('format'), 'Reporte Documentos - Ventas');

        $filters = $request->all();
        $this->setFiltersForJobReport($filters, $user, $request);

        ProcessDocumentReport::dispatch($tray->id, $website->id, $filters, $columns);

        return $this->getJobResponse();

        /*
        $tray = DownloadTray::create([
            'user_id' => auth()->user()->id,
            'module' => 'DOCUMENTS',
            'format' => $request->input('format'),
            'date_init' => date('Y-m-d H:i:s'),
            'type' => 'Reporte Ventas Documentos'
        ]);

        $trayId = $tray->id;

        $company = Company::first();
        $establishment = ($request->establishment_id) ? Establishment::findOrFail($request->establishment_id) : auth()->user()->establishment;

        $records = $this->getSaleRecords($request->all());

        //get categories
        $categories = [];
        $categories_services = [];

        if($request->include_categories == "true"){
            $categories = $this->getCategories($records, false);
            $categories_services = $this->getCategories($records, true);
        }
        */

        /*
        return  [
            'success' => true,
            'message' => 'El reporte se está procesando; puede ver el proceso en bandeja de descargas.'
        ];
        */
    }


    /**
     *
     * Asignar datos para filtros en query
     *
     * @param  mixed $filters
     * @param  mixed $user
     * @param  mixed $request
     * @return void
     */
    private function setFiltersForJobReport(&$filters, $user, $request)
    {
        $filters['establishment_id_for_format'] = $filters['establishment_id'] ?? $user->establishment_id;
        $filters['session_user_id'] = $user->id;
    }


    public function getCategories($records, $is_service) {

        $aux_categories = collect([]);

        foreach ($records as $document) {

            $id_categories = $document->items->filter(function($row) use($is_service){
                return (($is_service) ? (!is_null($row->relation_item->category_id) && $row->item->unit_type_id === 'ZZ') : !is_null($row->relation_item->category_id)) ;
            })->pluck('relation_item.category_id');

            foreach ($id_categories as $value) {
                $aux_categories->push($value);
            }
        }

        return Category::whereIn('id', $aux_categories->unique()->toArray())->get();

    }

    public function email(Request $request) {
        $request->validate(
            ['email' => 'required']
        );
        $data=$request->data;
        $columns=$request->columns;
        $company = Company::active();
        $email = $request->input('email');

        $mailable = new DocumentEmail($company, $this->getPdf($data,$columns), $this->getExcel($data,$columns));
        $sendIt = EmailController::SendMail($email, $mailable);

        return [
            'success' => true
        ];
    }

    private function getPdf($request,$columns, $format = 'ticket', $mm = null)
    {
        $reques=json_decode(json_encode($request, JSON_FORCE_OBJECT));
        set_time_limit (1800); // Maximo 30 minutos
        $columns=json_decode(json_encode($columns));
        $company = Company::first();
        $establishment = ($reques->establishment_id) ? Establishment::findOrFail($reques->establishment_id) : auth()->user()->establishment;
        $records = $this->getSaleRecords($request);
        ReportPreloadHelper::preloadSaleRecords($records);

        $filters = $request;
        // dd($data);

        $quantity_rows = 30;//$cash->cash_documents()->count();

        $width = 78;
        if($mm != null) {
            $width = $mm - 2;
        }

        $view = view('report::documents.report_pdf', compact("records", "company", "establishment", "filters", "columns"));
        $html = $view->render();
        $pdf = new Mpdf([
                            'mode' => 'utf-8',
                            'format' => 'A4-L',
                        ]);
        $pdf->WriteHTML($html);

        return $pdf->output('', 'S');
    }


    private function getExcel($request,$columns)
    {
        $reques=json_decode(json_encode($request, JSON_FORCE_OBJECT));
        set_time_limit (1800); // Maximo 30 minutos
        $columns=json_decode(json_encode($columns));
        $company = Company::first();
        $establishment = ($reques->establishment_id) ? Establishment::findOrFail($reques->establishment_id) : auth()->user()->establishment;
        $records = $this->getSaleRecords($request);
        ReportPreloadHelper::preloadSaleRecords($records, $reques->include_categories == "true");

        $filters = $request;

        $categories = [];
        $categories_services = [];

        if($reques->include_categories == "true"){
            $categories = $this->getCategories($records, false);
            $categories_services = $this->getCategories($records, true);
        }
        // dd($data);
        $documentExport = new DocumentExport();
        $documentExport
            ->records($records)
            ->company($company)
            ->establishment($establishment)
            ->filters($filters)
            ->categories($categories)
            ->categories_services($categories_services)
            ->columns($columns);
        $attachment = Excel::raw($documentExport,
            BaseExcel::XLSX
        );

        return $attachment;
    }


}
