<?php
//report_hotels
    namespace Modules\Report\Http\Controllers;

    use App\Http\Controllers\Controller;
    use App\Models\Tenant\Company;
    use App\Models\Tenant\Establishment;
    use Barryvdh\DomPDF\Facade\Pdf as PDF;
    use Carbon\Carbon;
    use Illuminate\Contracts\View\Factory;
    use Illuminate\Database\Query\Builder;
    use Illuminate\Foundation\Application;
    use Illuminate\Http\RedirectResponse;
    use Illuminate\Http\Request;
    use Illuminate\Http\Response;
    use Illuminate\View\View;
    use Modules\BusinessTurn\Models\BusinessTurn;
    use Modules\BusinessTurn\Models\DocumentHotel;
    use Modules\Hotel\Models\HotelFloor;
    use Modules\Hotel\Models\HotelRent;
    use Modules\Hotel\Models\HotelRoom;
    use Modules\Report\Exports\DocumentHotelExport;
    use Modules\Report\Exports\ReportHotelExport;
    use Modules\Report\Http\Resources\DocumentHotelCollection;
    use Modules\Report\Http\Resources\RentHotelCollection;
    use Symfony\Component\HttpFoundation\BinaryFileResponse;

    class ReportHotelController extends Controller
    {
        // use ReportTrait;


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
            return view('report::report_hotels.index');

            $rooms = $this->getRooms();

            if (request()->ajax()) {
                return response()->json([
                    'success' => true,
                    'rooms'   => $rooms,
                ], 200);
            }
            $floors = HotelFloor::where('active', true)
                ->orderBy('description')
                ->get();

            $roomStatus = HotelRoom::$status;

            return view('hotel::report_hotels.index', compact('rooms', 'floors', 'roomStatus'));
        }

        /**
         * @param Request $request
         *
         * @return RentHotelCollection
         */
        public function records(Request $request)
        {
            $records = $this->getRecords($request->all());

            return new RentHotelCollection($records->paginate(config('tenant.items_per_page')));
        }

        /**
         * @param $request
         *
         * @return \Illuminate\Database\Eloquent\Builder|Builder|DocumentHotel
         */
        public function getRecords($request)
        {

            $date_start = $request['date_start'] ?? null;
            $date_end = $request['date_end'] ?? null;
            $establishment_id = $this->resolveEstablishmentId($request['establishment_id'] ?? null);
            $customer = $request['customer'] ?? null;

            return $this->data($date_start, $date_end, $establishment_id, $customer);

        }

        /**
         * Los usuarios no administradores solo ven su propio establecimiento,
         * sin importar lo que envíe el request.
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
         * @param string|null $customer  nombre o documento del huésped (propio)
         *
         * @return \Illuminate\Database\Eloquent\Builder|Builder|HotelRent
         */
        private function data($date_start, $date_end, $establishment_id = null, $customer = null)
        {
            $rooms = HotelRent::with('room','room.rates', 'rate','room.category', 'items', 'products')
			->orderBy('id', 'DESC');

            $rooms = $rooms->SearchByDate($date_start, $date_end);

            if ($establishment_id) {
                $rooms->where('establishment_id', $establishment_id);
            }

            if ($customer) {
                $rooms->whereHas('customer', function ($query) use ($customer) {
                    $query->where('name', 'like', "%{$customer}%")
                          ->orWhere('number', 'like', "%{$customer}%");
                });
            }

            return $rooms->latest();
        }

        /**
         * @param Request $request
         *
         * @return Response|BinaryFileResponse
         */
        public function excel(Request $request)
        {

            $company = Company::first();

            $records = $this->getRecords($request->all())->get();

            $rooms = $this->getRoomsByEstablishment($request);

            $documentHotelExport = new ReportHotelExport();
            $documentHotelExport
                ->records($records)
                ->rooms($rooms)
                ->company($company);

            return $documentHotelExport->download('Reporte_Hoteles_' . Carbon::now() . '.xlsx');

        }

        /**
         * @param Request $request
         *
         * @return Response
         */
        public function pdf(Request $request)
        {
            $company = Company::first();

            $records = $this->getRecords($request->all())->get();

            $pdf = PDF::loadView('report::report_hotels.report_pdf', compact('records', 'company'))
                ->setPaper('a4', 'landscape');

            return $pdf->download('Reporte_Habitaciones_' . date('YmdHis') . '.pdf');
        }

        /**
         * Habitaciones del resumen del excel, respetando el filtro de establecimiento.
         *
         * @param Request $request
         *
         * @return \Illuminate\Database\Eloquent\Collection|HotelRoom[]
         */
        private function getRoomsByEstablishment(Request $request)
        {
            $establishment_id = $this->resolveEstablishmentId($request->input('establishment_id'));

            $rooms = HotelRoom::query();
            if ($establishment_id) {
                $rooms->where('establishment_id', $establishment_id);
            }

            return $rooms->get();
        }




        /**
         * Devuelve informacion de cuartos disponibles
         *
         * @return \Illuminate\Database\Eloquent\Builder[]|\Illuminate\Database\Eloquent\Collection|\Illuminate\Support\Collection|\Modules\Hotel\Models\HotelRoom[]
         */
        private function getRooms()
        {
            $rooms = HotelRoom::with('category', 'floor', 'rates');

            if (request('hotel_floor_id')) {
                $rooms->where('hotel_floor_id', request('hotel_floor_id'));
            }
            if (request('status')) {
                $rooms->where('status', request('status'));
            }

            $rooms->orderBy('name');
            return $rooms->get()->each(function ($room) {
                if ($room->status === 'OCUPADO') {
                    $rent = HotelRent::where('hotel_room_id', $room->id)
                        ->orderBy('id', 'DESC')
                        ->first();
                    $room->rent = $rent;
                } else {
                    $room->rent = [];
                }

                return $room;
            });
        }
    }
