<?php

    namespace Modules\Report\Http\Controllers;

    use App\Http\Controllers\Controller;
    use App\Models\Tenant\Catalogs\IdentityDocumentType;
    use App\Models\Tenant\Company;
    use App\Models\Tenant\Document;
    use App\Models\Tenant\Establishment;
    use App\Models\Tenant\Person;
    use App\Models\Tenant\SaleNote;
    use Barryvdh\DomPDF\Facade\Pdf as PDF;
    use Carbon\Carbon;
    use Illuminate\Contracts\View\Factory;
    use Illuminate\Database\Query\Builder;
    use Illuminate\Foundation\Application;
    use Illuminate\Http\RedirectResponse;
    use Illuminate\Http\Request;
    use Illuminate\Http\Response;
    use Illuminate\Pagination\LengthAwarePaginator;
    use Illuminate\Support\Collection;
    use Illuminate\Support\Facades\DB;
    use Illuminate\View\View;
    use Modules\BusinessTurn\Models\BusinessTurn;
    use Modules\BusinessTurn\Models\DocumentHotel;
    use Modules\Hotel\Models\HotelRent;
    use Modules\Report\Exports\DocumentHotelExport;
    use Modules\Report\Http\Resources\DocumentHotelCollection;
    use Symfony\Component\HttpFoundation\BinaryFileResponse;

    /**
     * Reporte "Giro negocio hoteles".
     *
     * Une dos orígenes de huéspedes:
     *  - document_hotels: datos de hotel llenados en el formulario del comprobante/POS.
     *  - Recepción del hotel (módulo Hotel): comprobantes y notas de venta con hotel_rent_id,
     *    que nunca generan registros en document_hotels.
     */
    class ReportDocumentHotelController extends Controller
    {
        /**
         * Estados que el reporte considera válidos (excluye anulados y rechazados).
         */
        const ACCEPTED_STATE_TYPES = ['01', '03', '05', '07', '13'];

        /**
         * @return array
         */
        public function filter()
        {

            $document_types = [];

            $user = auth()->user();
            $establishments = Establishment::query();
            if ($user && $user->type !== 'admin') {
                $establishments->where('id', $user->establishment_id);
            }

            $establishments = $establishments->get()->transform(function (Establishment $row) {
                return [
                    'id' => $row->id,
                    'name' => $row->description
                ];
            });

            return compact('document_types', 'establishments');
        }


        /**
         * @return Factory|Application|RedirectResponse|View
         */
        public function index()
        {
            $record = BusinessTurn::where('value', 'hotel')->where('active', true)->first();

            if (!$record) {
                return redirect()->route('tenant.reports.sale_notes.index');
            }


            return view('report::document_hotels.index');
        }

        /**
         * @param Request $request
         *
         * @return DocumentHotelCollection
         */
        public function records(Request $request)
        {
            /** @var LengthAwarePaginator $paginator */
            $paginator = $this->getRecords($request->all())->paginate(config('tenant.items_per_page'));
            $paginator->setCollection($this->hydrateRows($paginator->getCollection()));

            return new DocumentHotelCollection($paginator);
        }

        /**
         * Consulta (sin ejecutar) con una fila liviana por registro: source, source_id, sort_date.
         *
         * @param array $request
         *
         * @return Builder
         */
        public function getRecords($request)
        {
            $date_start = $request['date_start'] ?? null;
            $date_end = $request['date_end'] ?? null;
            $establishment_id = $this->resolveEstablishmentId($request['establishment_id'] ?? null);

            return $this->data($date_start, $date_end, $establishment_id);
        }

        /**
         * Los usuarios no administradores solo ven su propio establecimiento.
         *
         * @param mixed $establishment_id
         *
         * @return int|null
         */
        private function resolveEstablishmentId($establishment_id)
        {
            $user = auth()->user();
            if ($user && $user->type !== 'admin') {
                return $user->establishment_id ? (int)$user->establishment_id : null;
            }

            return $establishment_id ? (int)$establishment_id : null;
        }

        /**
         * @param string|null $date_start
         * @param string|null $date_end
         * @param int|null    $establishment_id
         *
         * @return Builder
         */
        private function data($date_start, $date_end, $establishment_id)
        {
            $connection = DB::connection('tenant');

            // Datos de hotel ingresados desde el formulario del comprobante
            $hotels = $connection->table('document_hotels')
                ->join('documents', 'documents.id', '=', 'document_hotels.document_id')
                ->whereIn('documents.state_type_id', self::ACCEPTED_STATE_TYPES)
                ->select([
                    DB::raw("'hotel' as source"),
                    'document_hotels.id as source_id',
                    'document_hotels.created_at as sort_date',
                ]);
            if ($date_start) {
                $hotels->where('document_hotels.date_entry', '>=', $date_start);
            }
            if ($date_end) {
                $hotels->where('document_hotels.date_exit', '<=', $date_end);
            }
            if ($establishment_id) {
                $hotels->where('documents.establishment_id', $establishment_id);
            }

            // Comprobantes emitidos desde la recepción del hotel
            $documents = $connection->table('documents')
                ->join('hotel_rents', 'hotel_rents.id', '=', 'documents.hotel_rent_id')
                ->whereIn('documents.state_type_id', self::ACCEPTED_STATE_TYPES)
                // si el comprobante ya tiene datos de hotel propios, se lista por esa vía
                ->whereNotExists(function ($query) {
                    $query->select(DB::raw(1))
                        ->from('document_hotels')
                        ->whereColumn('document_hotels.document_id', 'documents.id');
                })
                ->select([
                    DB::raw("'document' as source"),
                    'documents.id as source_id',
                    'documents.created_at as sort_date',
                ]);
            $this->applyRentFilters($documents, 'documents', $date_start, $date_end, $establishment_id);

            // Notas de venta emitidas desde la recepción del hotel
            $sale_notes = $connection->table('sale_notes')
                ->join('hotel_rents', 'hotel_rents.id', '=', 'sale_notes.hotel_rent_id')
                ->whereIn('sale_notes.state_type_id', self::ACCEPTED_STATE_TYPES)
                // nota convertida en un comprobante del mismo alquiler: ya se lista el comprobante
                ->whereNotExists(function ($query) {
                    $query->select(DB::raw(1))
                        ->from('documents as converted')
                        ->whereColumn('converted.sale_note_id', 'sale_notes.id')
                        ->whereColumn('converted.hotel_rent_id', 'sale_notes.hotel_rent_id')
                        ->whereIn('converted.state_type_id', self::ACCEPTED_STATE_TYPES);
                })
                ->select([
                    DB::raw("'sale_note' as source"),
                    'sale_notes.id as source_id',
                    'sale_notes.created_at as sort_date',
                ]);
            $this->applyRentFilters($sale_notes, 'sale_notes', $date_start, $date_end, $establishment_id);

            $union = $hotels->unionAll($documents)->unionAll($sale_notes);

            return $connection->query()
                ->fromSub($union, 'hotel_report')
                ->orderByDesc('sort_date')
                ->orderBy('source')
                ->orderByDesc('source_id');
        }

        /**
         * Mismo criterio de fechas que document_hotels: ingreso >= inicio y salida <= fin.
         *
         * @param Builder     $query
         * @param string      $table
         * @param string|null $date_start
         * @param string|null $date_end
         * @param int|null    $establishment_id
         */
        private function applyRentFilters(Builder $query, $table, $date_start, $date_end, $establishment_id)
        {
            if ($date_start) {
                $query->where('hotel_rents.input_date', '>=', $date_start);
            }
            if ($date_end) {
                $query->where('hotel_rents.output_date', '<=', $date_end);
            }
            if ($establishment_id) {
                $query->where($table . '.establishment_id', $establishment_id);
            }
        }

        /**
         * Convierte las filas livianas de la consulta al formato del listado/excel/pdf,
         * cargando cada origen en lote (sin N+1).
         *
         * @param Collection $keys
         *
         * @return Collection
         */
        private function hydrateRows(Collection $keys)
        {
            $ids = $keys->groupBy('source')->map(function (Collection $group) {
                return $group->pluck('source_id')->all();
            });

            $hotels = collect();
            if (!empty($ids['hotel'])) {
                $hotels = DocumentHotel::with([
                    'identity_document_type',
                    'document' => function ($query) {
                        $query->whereFilterWithOutRelations()->with('items');
                    },
                ])->whereIn('id', $ids['hotel'])->get()->keyBy('id');
            }

            $documents = collect();
            if (!empty($ids['document'])) {
                $documents = Document::whereFilterWithOutRelations()
                    ->with('items')
                    ->whereIn('id', $ids['document'])
                    ->get()
                    ->keyBy('id');
            }

            $sale_notes = collect();
            if (!empty($ids['sale_note'])) {
                $sale_notes = SaleNote::whereFilterWithOutRelations()
                    ->with('items')
                    ->whereIn('id', $ids['sale_note'])
                    ->get()
                    ->keyBy('id');
            }

            $rent_ids = $documents->pluck('hotel_rent_id')
                ->merge($sale_notes->pluck('hotel_rent_id'))
                ->filter()
                ->unique()
                ->values();

            $rents = collect();
            if ($rent_ids->isNotEmpty()) {
                $rents = HotelRent::with('room')->whereIn('id', $rent_ids)->get()->keyBy('id');
            }

            $customer_ids = $rents->pluck('customer_id')->filter()->unique()->values();
            $persons = collect();
            if ($customer_ids->isNotEmpty()) {
                $persons = Person::withOut(['department', 'province', 'district'])
                    ->with(['identity_document_type', 'country', 'nationality'])
                    ->whereIn('id', $customer_ids)
                    ->get()
                    ->keyBy('id');
            }

            $identity_type_ids = $rents->map(function (HotelRent $rent) {
                $customer = $rent->customer;
                return isset($customer->identity_document_type_id) ? $customer->identity_document_type_id : null;
            })->filter()->unique()->values();
            $identity_types = collect();
            if ($identity_type_ids->isNotEmpty()) {
                $identity_types = IdentityDocumentType::whereIn('id', $identity_type_ids)->get()->keyBy('id');
            }

            return $keys->map(function ($key) use ($hotels, $documents, $sale_notes, $rents, $persons, $identity_types) {
                switch ($key->source) {
                    case 'hotel':
                        $hotel = $hotels->get($key->source_id);
                        return $hotel ? $this->formatDocumentHotel($hotel) : null;
                    case 'document':
                        $document = $documents->get($key->source_id);
                        return $document ? $this->formatRentRow('document', $document, $rents, $persons, $identity_types) : null;
                    case 'sale_note':
                        $sale_note = $sale_notes->get($key->source_id);
                        return $sale_note ? $this->formatRentRow('sale_note', $sale_note, $rents, $persons, $identity_types) : null;
                }
                return null;
            })->filter()->values();
        }

        /**
         * @param DocumentHotel $row
         *
         * @return array
         */
        private function formatDocumentHotel(DocumentHotel $row)
        {
            $document = $row->document;

            return [
                'id' => $row->id,
                'source' => 'hotel',
                'name' => $row->name,
                'number' => $row->number,
                'identity_document_type_description' => optional($row->identity_document_type)->description,
                'sex' => $row->sex,
                'age' => $row->age,
                'civil_status' => $row->civil_status,
                'ocupation' => $row->ocupation,
                'nacionality' => $row->nacionality,
                'origin' => $row->origin,
                'room_number' => $row->room_number,
                'date_entry' => $this->formatDate($row->date_entry),
                'time_entry' => $row->time_entry,
                'date_exit' => $this->formatDate($row->date_exit),
                'time_exit' => $row->time_exit,
                'document' => $document ? $document->number_full : null,
                'total' => $document ? $document->total : null,
                'items' => $document ? $document->items : collect(),
            ];
        }

        /**
         * Fila de un comprobante o nota de venta emitido desde la recepción del hotel.
         *
         * @param string            $source
         * @param Document|SaleNote $document
         * @param Collection        $rents
         * @param Collection        $persons
         * @param Collection        $identity_types
         *
         * @return array
         */
        private function formatRentRow($source, $document, Collection $rents, Collection $persons, Collection $identity_types)
        {
            /** @var HotelRent|null $rent */
            $rent = $rents->get($document->hotel_rent_id);
            $customer = $rent ? $rent->customer : null;
            $person = $rent ? $persons->get($rent->customer_id) : null;

            $identity_type_id = isset($customer->identity_document_type_id) ? $customer->identity_document_type_id : null;
            $identity_type = $identity_type_id ? $identity_types->get($identity_type_id) : null;
            if (!$identity_type && $person) {
                $identity_type = $person->identity_document_type;
            }

            return [
                'id' => $document->id,
                'source' => $source,
                'name' => isset($customer->name) ? $customer->name : optional($person)->name,
                'number' => isset($customer->number) ? $customer->number : optional($person)->number,
                'identity_document_type_description' => optional($identity_type)->description,
                'sex' => null,
                'age' => null,
                'civil_status' => null,
                'ocupation' => null,
                'nacionality' => $person ? optional($person->nationality)->description : null,
                'origin' => $person ? optional($person->country)->description : null,
                'room_number' => ($rent && $rent->room) ? $rent->room->name : null,
                'date_entry' => $rent ? $this->formatDate($rent->input_date) : null,
                'time_entry' => $rent ? $rent->input_time : null,
                'date_exit' => $rent ? $this->formatDate($rent->output_date) : null,
                'time_exit' => $rent ? $rent->output_time : null,
                'document' => $document->number_full,
                'total' => $document->total,
                'items' => $document->items,
            ];
        }

        /**
         * @param mixed $date
         *
         * @return string|null
         */
        private function formatDate($date)
        {
            if (!$date) {
                return null;
            }

            return $date instanceof \DateTimeInterface ? $date->format('Y-m-d') : (string)$date;
        }

        /**
         * Todas las filas (sin paginar) para excel y pdf.
         *
         * @param Request $request
         *
         * @return Collection
         */
        private function getAllRows(Request $request)
        {
            return $this->hydrateRows($this->getRecords($request->all())->get());
        }

        /**
         * @param Request $request
         *
         * @return Response
         */
        public function pdf(Request $request)
        {
            $company = Company::first();
            $records = $this->getAllRows($request);

            $pdf = PDF::loadView('report::document_hotels.report_pdf', compact('records', 'company'))
                ->setPaper('a4', 'landscape');

            return $pdf->download('Reporte_Hoteles_' . date('YmdHis') . '.pdf');
        }

        /**
         * @param Request $request
         *
         * @return Response|BinaryFileResponse
         */
        public function excel(Request $request)
        {

            $company = Company::first();

            $records = $this->getAllRows($request);

            $documentHotelExport = new DocumentHotelExport();
            $documentHotelExport
                ->records($records)
                ->company($company);

            return $documentHotelExport->download('Reporte_Hoteles_' . Carbon::now() . '.xlsx');

        }

    }
