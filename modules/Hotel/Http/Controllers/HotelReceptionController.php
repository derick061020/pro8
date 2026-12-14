<?php

namespace Modules\Hotel\Http\Controllers;

use Illuminate\Routing\Controller;
use Modules\Hotel\Models\HotelRoom;
use Modules\Hotel\Models\HotelFloor;
use Modules\Hotel\Models\HotelRent;
use Illuminate\Http\Request;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\User;
use Modules\Hotel\Traits\FindsByUserEstablishment;

class HotelReceptionController extends Controller
{
    use FindsByUserEstablishment;

	public function index()
	{
		$rooms = $this->getRooms();

		if (request()->ajax()) {
			return response()->json([
				'success' => true,
				'rooms'   => $rooms,
			], 200);
		}
        
		$floors = HotelFloor::where('active', true)
                ->where('establishment_id',auth()->user()->establishment_id)
				->orderBy('description')
				->get();

		$roomStatus = HotelRoom::$status;

        $userType = auth()->user()->type;
		$establishmentId = auth()->user()->establishment_id;
        $establishments = Establishment::select('id','description')->get();

		return view('hotel::rooms.reception', compact('rooms', 'floors', 'roomStatus','userType','establishmentId','establishments'));
	}

    function data()
    {
        $rooms = $this->getRooms();

        $floors = HotelFloor::where('active', true)
                ->where('establishment_id',auth()->user()->establishment_id)
				->orderBy('description')
				->get();

        $roomStatus = HotelRoom::$status;

        $userType = auth()->user()->type;
		$establishmentId = auth()->user()->establishment_id;
        $establishments = Establishment::select('id','description')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'rooms' => $rooms,
                'floors' => $floors,
                'roomStatus' => $roomStatus,
                'userType' => $userType,
                'establishmentId' => $establishmentId,
                'establishments' => $establishments
            ],
            'message'   => "Datos encontrados",
        ], 200);
    }

    /**
     * Busqueda avanzada de cuartos.
     *
     * @param \Illuminate\Http\Request $request
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function  searchRooms(Request $request ){

        $rooms = HotelRoom::with('category', 'floor', 'rates')
            ->where('establishment_id',auth()->user()->establishment_id);

        // "Mostrar habitación" apagado la ocultaba solo del listado de
        // habitaciones; una ocupada se sigue mostrando hasta su check-out.
        $rooms->where(function ($query) {
            $query->where('active', true)->orWhere('status', 'OCUPADO');
        });

        if ($request->has('hotel_floor_id') && !empty($request->hotel_floor_id)) {
            $rooms->where('hotel_floor_id', $request->hotel_floor_id);
        }
        if ($request->has('hotel_status_room') && !empty($request->hotel_status_room)) {
            $rooms->where('status',  $request->hotel_status_room);
        }
        if ($request->has('hotel_name_room') && !empty($request->hotel_name_room)) {
            $rooms->where('name','LIKE',  "%{$request->hotel_name_room}%");
        }
        $rooms = $rooms->orderBy('name')->get();
        $last_rents = $this->getLastRentsByRoom($rooms);

        $rooms = $rooms->each(function ($room) use ($last_rents) {
            if ($room->status === 'OCUPADO') {
                $rent = $last_rents->get($room->id);
                $room->rent = $rent;
            } else {
                $room->rent = [];
            }

            return $room;
        });

        return response()->json([
            'success' => true,
            'rooms'   => $rooms,
        ], 200);
    }
    /**
     * Ultimo alquiler de cada cuarto ocupado, en dos consultas para todo el listado
     * en lugar de una por cuarto.
     *
     * @param  \Illuminate\Support\Collection $rooms
     * @return \Illuminate\Support\Collection  alquileres por hotel_room_id
     */
    private function getLastRentsByRoom($rooms)
    {
        $room_ids = $rooms->where('status', 'OCUPADO')->pluck('id');

        if ($room_ids->isEmpty()) return collect();

        $rent_ids = HotelRent::whereIn('hotel_room_id', $room_ids)
            ->selectRaw('MAX(id) as id')
            ->groupBy('hotel_room_id')
            ->pluck('id');

        return HotelRent::whereIn('id', $rent_ids)->get()->keyBy('hotel_room_id');
    }

    /**
     * Devuelve informacion de cuartos disponibles
     *
     * @return \Illuminate\Database\Eloquent\Builder[]|\Illuminate\Database\Eloquent\Collection|\Illuminate\Support\Collection|\Modules\Hotel\Models\HotelRoom[]
     */
    private function getRooms()
    {
        $rooms = HotelRoom::with('category', 'floor', 'rates', 'establishment')
            ->where('establishment_id',auth()->user()->establishment_id);

        // "Mostrar habitación" apagado la ocultaba solo del listado de
        // habitaciones; una ocupada se sigue mostrando hasta su check-out.
        $rooms->where(function ($query) {
            $query->where('active', true)->orWhere('status', 'OCUPADO');
        });

        if (request('hotel_floor_id')) {
            $rooms->where('hotel_floor_id', request('hotel_floor_id'));
        }
        if (request('status')) {
            $rooms->where('status', request('status'));
        }

        $rooms->orderBy('name');
        $rooms = $rooms->get();
        $last_rents = $this->getLastRentsByRoom($rooms);

        return $rooms->each(function ($room) use ($last_rents) {
            if ($room->status === 'OCUPADO') {
                $rent = $last_rents->get($room->id);
                $room->rent = $rent;
            } else {
                $room->rent = [];
            }

            return $room;
        });
    }

    public function getItem($id)
    {
        $rent = $this->findForUser(HotelRent::class, $id);

        $item = $rent->items->where('type', 'HAB')->where('payment_status', 'PAID')->first();
        $item_debt = $rent->items->where('type', 'HAB')->where('payment_status', 'DEBT')->first();

        return response()->json([
            'success' => true,
            'data' => [
                'item' => $item,
                'item_debt' => $item_debt
            ],
            'message'   => "Datos encontrados",
        ], 200);
    }

    public function changeUserEstablishment(Request $request)
    {
        // Solo el admin ve el selector de sucursales; sin esto un recepcionista
        // se pasaba a otra sucursal y operaba sus habitaciones y series.
        if (auth()->user()->type !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Solo un administrador puede cambiar de establecimiento.',
            ], 403);
        }

        $request->validate([
            'establishment_id' => ['required', 'integer', 'exists:tenant.establishments,id'],
        ]);

        $user = User::findOrFail(auth()->user()->id);
        $user->establishment_id = $request->establishment_id;
        $user->save();

        auth()->user()->setAttribute('establishment_id', $user->establishment_id);

        return response()->json([
            'success' => true,
            'message'   => "Establecimiento actualizado con éxito",
        ], 200);
    }
}
