<?php

namespace Modules\Hotel\Http\Controllers;

use Illuminate\Routing\Controller;
use Modules\Hotel\Models\HotelRoom;
use Modules\Hotel\Models\HotelRoomMaintenance;
use Modules\Hotel\Models\HotelFloor;
use Modules\Hotel\Models\HotelRent;
use Modules\Hotel\Models\HotelRentChange;
use Modules\Hotel\Models\HotelRentItemPayment;
use Illuminate\Http\Request;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\User;
use Carbon\Carbon;
use DB;

class HotelReceptionController extends Controller
{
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

        $user = auth()->user();
        $rooms = HotelRoom::with('category', 'floor', 'rates.rate')
            ->where('establishment_id', $user->establishment_id)
            ->where('active', true);

        // Si el usuario es limpiador, solo mostrar habitaciones asignadas para limpiar
        if ($user->type === 'limpiador') {
            $roomIdsForCleaning = \App\Models\Tenant\HotelCleaning::where('user_id', $user->id)
                ->whereIn('status', ['pending', 'in_progress'])
                ->pluck('hotel_room_id')
                ->toArray();

            $rooms->whereIn('id', $roomIdsForCleaning);
        }

        if ($request->has('hotel_floor_id') && !empty($request->hotel_floor_id)) {
            $rooms->where('hotel_floor_id', $request->hotel_floor_id);
        }
        if ($request->has('hotel_status_room') && !empty($request->hotel_status_room)) {
            $rooms->where('status',  $request->hotel_status_room);
        }
        if ($request->has('hotel_name_room') && !empty($request->hotel_name_room)) {
            $term = trim($request->hotel_name_room);
            // Buscar por nombre de habitación, descripción, o por nombre/numero/
            // documento del cliente del rent activo (real o reserva).
            $rooms->where(function ($q) use ($term) {
                $q->where('name', 'LIKE', "%{$term}%")
                  ->orWhere('description', 'LIKE', "%{$term}%")
                  ->orWhereIn('id', function ($sub) use ($term) {
                      $sub->select('hotel_room_id')
                          ->from('hotel_rents')
                          ->where('status', '!=', 'FINALIZADO')
                          ->where(function ($cq) use ($term) {
                              $cq->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(customer, '$.name')) LIKE ?", ["%{$term}%"])
                                 ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(customer, '$.number')) LIKE ?", ["%{$term}%"])
                                 ->orWhere('license_plate', 'LIKE', "%{$term}%");
                          });
                  });
            });
        }
        $rooms = $rooms->orderBy('name')->get()->each(function ($room) {
            $this->hydrateRoomState($room);
            return $room;
        });

        return response()->json([
            'success' => true,
            'rooms'   => $rooms,
        ], 200);
    }
    /**
     * Devuelve informacion de cuartos disponibles
     *
     * @return \Illuminate\Database\Eloquent\Builder[]|\Illuminate\Database\Eloquent\Collection|\Illuminate\Support\Collection|\Modules\Hotel\Models\HotelRoom[]
     */
    private function getRooms()
    {
        $user = auth()->user();

        // Sincronizar estados con los periodos de mantenimiento programados: las
        // habitaciones cuyo mantenimiento empezó pasan a MANTENIMIENTO y las que
        // terminaron vuelven a DISPONIBLE.
        HotelRoomMaintenance::reconcile($user->establishment_id);

        $rooms = HotelRoom::with('category', 'floor', 'rates.rate', 'establishment')
            ->where('establishment_id', $user->establishment_id)
            ->where('active', true);

        // Si el usuario es limpiador, solo mostrar habitaciones asignadas para limpiar
        if ($user->type === 'limpiador') {
            $roomIdsForCleaning = \App\Models\Tenant\HotelCleaning::where('user_id', $user->id)
                ->whereIn('status', ['pending', 'in_progress'])
                ->pluck('hotel_room_id')
                ->toArray();

            $rooms->whereIn('id', $roomIdsForCleaning);
        }

        if (request('hotel_floor_id')) {
            $rooms->where('hotel_floor_id', request('hotel_floor_id'));
        }
        if (request('status')) {
            $rooms->where('status', request('status'));
        }

        $rooms->orderBy('name');
        return $rooms->get()->each(function ($room) {
            $this->hydrateRoomState($room);
            return $room;
        });
    }

    /**
     * Calcula el estado visible de una habitación combinando:
     *  - El rent real (no reserva) activo, si existe.
     *  - Las reservas activas (is_reserve=true, status != FINALIZADO).
     *
     * Reglas:
     *  - Si hay un rent real activo → mantener el status actual (OCUPADO/etc.)
     *    y el rent visible es ese.
     *  - Si NO hay rent real pero hay una reserva cuya ventana
     *    [input_date+time, output_date+time] cubre AHORA → marcar como
     *    `is_active_reservation`. El rent visible es esa reserva.
     *  - En cualquier otro caso → el status real de la habitación
     *    (DISPONIBLE/LIMPIEZA/MANTENIMIENTO) se preserva.
     *
     * Además expone:
     *  - reservations_count: cantidad de reservas activas en la habitación.
     *  - upcoming_reservations: detalle ligero de cada reserva (para el modal).
     */
    private function hydrateRoomState($room)
    {
        $now = \Carbon\Carbon::now();

        // 1. Rent real (no reserva) más reciente y aún no finalizado
        $activeRent = HotelRent::with('items', 'customer.person_type')
            ->where('hotel_room_id', $room->id)
            ->where('status', '!=', 'FINALIZADO')
            ->where(function ($q) {
                $q->where('is_reserve', false)->orWhereNull('is_reserve');
            })
            ->orderBy('id', 'DESC')
            ->first();

        // 2. Todas las reservas activas (no finalizadas) ordenadas por inicio.
        //    Además se descartan las reservas cuya ventana de tiempo ya venció
        //    (output_date/output_time < AHORA) aunque no se hayan marcado como
        //    FINALIZADO: una reserva expirada NO es una reserva vigente y no
        //    debe contarse en el chip ni listarse en el modal.
        $reservations = HotelRent::with('customer.person_type')
            ->where('hotel_room_id', $room->id)
            ->where('status', '!=', 'FINALIZADO')
            ->where('is_reserve', true)
            ->orderBy('input_date', 'ASC')
            ->orderBy('input_time', 'ASC')
            ->get()
            ->filter(function ($r) use ($now) {
                $end = $this->parseDateTimeSafe($r->output_date, $r->output_time ?? '12:00');
                // Si no se puede parsear el fin, conservar la reserva por seguridad.
                return !$end || $end->gt($now);
            })
            ->values();

        // 3. Reserva cuya ventana cubre AHORA (check-in ya llegó, output no llegó)
        $currentReservation = $reservations->first(function ($r) use ($now) {
            $start = $this->parseDateTimeSafe($r->input_date, $r->input_time ?? '14:00');
            $end   = $this->parseDateTimeSafe($r->output_date, $r->output_time ?? '12:00');
            if (!$start || !$end) return false;
            return $start->lte($now) && $end->gt($now);
        });

        // 4. Resolver rent visible + flags
        if ($activeRent) {
            $this->attachRentBalances($activeRent);
            $room->rent                  = $activeRent;
            $room->has_reservation       = false;
            $room->is_active_reservation = false;
            $room->ready_for_checkin     = false;
        } elseif ($currentReservation) {
            // Sin renta real, un OCUPADO es residual (p. ej. quedó marcado al
            // terminar la limpieza con una reserva pendiente). Se corrige aquí
            // también, si no la habitación llega a su hora de entrada en estado
            // OCUPADO y el check-in se rechazaba por "habitación no disponible".
            if ($room->status === 'OCUPADO') {
                $room->status = 'DISPONIBLE';
                $room->save();
            }
            $this->attachRentBalances($currentReservation);
            $room->rent                  = $currentReservation;
            $room->has_reservation       = true;
            $room->is_active_reservation = true;
            $room->ready_for_checkin     = true;
        } else {
            // Validador: si la habitación está OCUPADA pero no tiene rent activo
            // ni reserva vigente, se corrige automáticamente a DISPONIBLE.
            if ($room->status === 'OCUPADO') {
                $room->status = 'DISPONIBLE';
                $room->save();
            }
            $room->rent                  = [];
            $room->has_reservation       = false;
            $room->is_active_reservation = false;
            $room->ready_for_checkin     = false;
        }

        // 5. Contador y listado para el chip + modal
        $room->reservations_count    = $reservations->count();
        $room->upcoming_reservations = $reservations->map(function ($r) use ($now) {
            $start = $this->parseDateTimeSafe($r->input_date, $r->input_time ?? '14:00');
            $end   = $this->parseDateTimeSafe($r->output_date, $r->output_time ?? '12:00');
            $isCurrent = $start && $end && $start->lte($now) && $end->gt($now);
            $isFuture  = $start && $start->gt($now);
            return [
                'id'             => $r->id,
                'customer_name'  => is_object($r->customer) ? ($r->customer->name ?? '—') : '—',
                'input_date'     => $r->input_date,
                'input_time'     => $r->input_time,
                'output_date'    => $r->output_date,
                'output_time'    => $r->output_time,
                'duration'       => $r->duration,
                'status'         => $r->status,
                'is_current'     => $isCurrent,
                'is_future'      => $isFuture,
                'license_plate'  => $r->license_plate,
                'travel_reason'  => $r->travel_reason,
                'notes'          => $r->notes,
            ];
        })->values();

        // 6. Limpieza (igual que antes)
        if ($room->status === 'LIMPIEZA') {
            $cleaning = \App\Models\Tenant\HotelCleaning::where('hotel_room_id', $room->id)
                ->whereIn('status', ['pending', 'in_progress'])
                ->first();
            $room->has_cleaner_assigned = $cleaning && $cleaning->user_id !== null;
        } else {
            $room->has_cleaner_assigned = false;
        }
    }

    /**
     * Habitaciones ocupadas desde que se abrió la caja del usuario, con lo
     * pagado y lo que deben (pedido de Junior, 2026-12-14). Incluye las que ya
     * salieron en ese turno.
     */
    public function occupiedSummary(Request $request)
    {
        return $this->buildOccupiedSummary($request);
    }

    /**
     * La misma lista de ocupadas en PDF (A4), para previsualizar e imprimir
     * como el reporte de caja. Respeta la vista elegida (ahora / caja / fechas).
     */
    public function occupiedSummaryPdf(Request $request)
    {
        $data = $this->buildOccupiedSummary($request);
        $user = auth()->user();
        $data['establishment'] = Establishment::find($user->establishment_id);
        $data['company'] = \App\Models\Tenant\Company::first();
        $data['user_name'] = $user->name;
        $data['printed_at'] = Carbon::now()->format('d/m/Y H:i');
        $data['title'] = [
            'current' => 'Habitaciones ocupadas',
            'cash'    => 'Habitaciones ocupadas desde la apertura de caja',
            'dates'   => 'Habitaciones ocupadas por fecha',
        ][$data['mode']] ?? 'Habitaciones ocupadas';

        $html = view('hotel::rooms.occupied_pdf', $data)->render();

        $pdf = new \Mpdf\Mpdf([
            'mode'          => 'utf-8',
            'format'        => 'A4',
            'default_font'  => 'dejavusanscondensed',
            'margin_top'    => 10,
            'margin_bottom' => 14,
            'margin_left'   => 8,
            'margin_right'  => 8,
            'margin_footer' => 5,
        ]);
        $pdf->SetTitle($data['title']);
        $pdf->WriteHTML($html);

        $name = 'Ocupadas-' . Carbon::now()->format('Y-m-d-Hi');

        return response(
            $pdf->Output($name . '.pdf', \Mpdf\Output\Destination::STRING_RETURN),
            200,
            [
                'Content-Type'        => 'application/pdf',
                'Content-Disposition' => 'inline; filename="' . $name . '.pdf"',
            ]
        );
    }

    private function buildOccupiedSummary(Request $request)
    {
        $user = auth()->user();
        $cash = \App\Models\Tenant\Cash::where('user_id', $user->id)->where('state', true)
            ->orderByDesc('id')->first();

        $since = $cash
            ? Carbon::parse($cash->date_opening . ' ' . ($cash->time_opening ?: '00:00:00'))
            : Carbon::today();

        $query = HotelRent::with(['room', 'items'])
            ->where('establishment_id', $user->establishment_id)
            ->where('is_reserve', false);

        // Vistas: 'current' (por defecto) = todas las habitaciones ocupadas ahora,
        // sin importar hace cuántos días entraron; 'cash' = ingresos desde la
        // apertura de la caja actual; 'dates' = ingresos entre Fecha inicio y término.
        $isDate = function ($v) { return is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v); };
        $dateStart = $isDate($request->input('date_start')) ? $request->input('date_start') : null;
        $dateEnd = $isDate($request->input('date_end')) ? $request->input('date_end') : null;
        $mode = $request->input('mode');
        if (!in_array($mode, ['current', 'cash', 'dates'], true)) {
            $mode = ($dateStart || $dateEnd) ? 'dates' : 'current';
        }
        $byDates = $mode === 'dates' && ($dateStart || $dateEnd);
        if ($mode === 'dates' && !$byDates) {
            $mode = 'current';
        }

        if ($mode === 'current') {
            $query->where('status', '!=', 'FINALIZADO');
        } elseif ($byDates) {
            $dateStart = $dateStart ?: $dateEnd;
            $dateEnd = $dateEnd ?: $dateStart;
            if ($dateStart > $dateEnd) {
                [$dateStart, $dateEnd] = [$dateEnd, $dateStart];
            }
            $query->whereBetween('input_date', [$dateStart, $dateEnd]);
        } else {
            $query->whereRaw("TIMESTAMP(input_date, COALESCE(input_time, '00:00:00')) >= ?", [$since->format('Y-m-d H:i:s')]);
        }

        $rents = $query->orderBy('input_date')->orderBy('input_time')->get();

        $rows = $rents->map(function (HotelRent $rent) {
            $this->attachRentBalances($rent);
            $customer = $rent->customer ?: (object) [];
            $debt = max(0, round((float) $rent->total_debt, 2));

            return [
                'id'         => $rent->id,
                'room'       => optional($rent->room)->name,
                'customer'   => $customer->name ?? '-',
                'number'     => $customer->number ?? '',
                'input'      => trim($rent->input_date . ' ' . substr((string) $rent->input_time, 0, 5)),
                'output'     => trim($rent->output_date . ' ' . substr((string) $rent->output_time, 0, 5)),
                // Días desde que entró (0 = hoy)
                'days_in'    => $rent->input_date ? max(0, Carbon::parse($rent->input_date)->startOfDay()->diffInDays(Carbon::today(), false)) : 0,
                'in_house'   => $rent->status !== 'FINALIZADO',
                'total'      => round((float) $rent->total_items + (float) ($rent->arrears ?? 0), 2),
                'paid'       => round((float) $rent->total_paid, 2),
                'debt'       => $debt,
                'is_paid'    => $debt <= 0.009,
            ];
        })->values();

        return [
            'mode'    => $mode,
            'since'   => $byDates
                ? Carbon::parse($dateStart)->format('d/m/Y') . ' al ' . Carbon::parse($dateEnd)->format('d/m/Y')
                : $since->format('d/m/Y H:i'),
            'by_dates'=> (bool) $byDates,
            'has_cash'=> (bool) $cash,
            'date_start' => $byDates ? $dateStart : $since->format('Y-m-d'),
            'date_end'   => $byDates ? $dateEnd : Carbon::today()->format('Y-m-d'),
            'rows'    => $rows,
            'totals'  => [
                'rooms' => $rows->count(),
                'paid_rooms' => $rows->where('is_paid', true)->count(),
                'total' => round($rows->sum('total'), 2),
                'paid'  => round($rows->sum('paid'), 2),
                'debt'  => round($rows->sum('debt'), 2),
            ],
        ];
    }

    /**
     * Calcula y adjunta al rent los totales de items, pagos netos y deuda
     * usando la misma fórmula que Checkout.vue (onCalculatePaidAndDebts):
     *
     *   total_debt = Σ items.item.total (excluyendo PAY)
     *              - Σ pagos netos (positivos - devoluciones)
     *              + arrears
     */
    private function attachRentBalances(HotelRent $rent)
    {
        $items = $rent->items ?: collect();

        $totalOriginalItems = $items
            ->filter(function ($i) { return $i->type !== 'PAY'; })
            ->sum(function ($i) {
                $itemObj = $i->item;
                $total = is_object($itemObj) && isset($itemObj->total) ? $itemObj->total : 0;
                return floatval($total);
            });

        $payments = HotelRentItemPayment::whereHas('associated_record_payment', function ($q) use ($rent) {
            $q->where('hotel_rent_id', $rent->id);
        })->get();

        // netPayments = positivos - |negativos| == sum(payment)
        $netPayments = floatval($payments->sum('payment'));
        $totalPositivePayments = floatval($payments->where('payment', '>', 0)->sum('payment'));
        $totalRefunds = floatval($payments->where('payment', '<', 0)->sum(function ($p) {
            return abs(floatval($p->payment));
        }));

        $arrears   = floatval($rent->arrears ?? 0);
        $totalDebt = $totalOriginalItems - $netPayments + $arrears;

        $rent->total_items     = round($totalOriginalItems, 2);
        $rent->total_paid      = round($netPayments, 2);
        $rent->total_payments  = round($totalPositivePayments, 2);
        $rent->total_refunds   = round($totalRefunds, 2);
        $rent->total_debt      = round($totalDebt, 2);
        $rent->saved_payments  = $payments->values();
    }

    /**
     * Parseo defensivo de fecha + hora; devuelve Carbon o null si los datos están mal.
     */
    private function parseDateTimeSafe($date, $time)
    {
        if (!$date) return null;
        $t = $time ?: '00:00';
        // Aceptar HH:MM o HH:MM:SS
        if (strlen($t) === 5) $t .= ':00';
        try {
            return \Carbon\Carbon::createFromFormat('Y-m-d H:i:s', $date . ' ' . $t);
        } catch (\Throwable $e) {
            try {
                return \Carbon\Carbon::parse($date . ' ' . $t);
            } catch (\Throwable $e2) {
                return null;
            }
        }
    }

    public function getItem($id)
    {
        $rent = HotelRent::findOrFail($id);

        // Cargar todos los items del rent, no solo los de tipo HAB
        $items = $rent->items;
        
        $item = $items->where('type', 'HAB')->where('payment_status', 'PAID')->first();
        $item_debt = $items->where('type', 'HAB')->where('payment_status', 'DEBT')->first();

        return response()->json([
            'success' => true,
            'data' => [
                'rent' => $rent,
                'items' => $items, // Agregar todos los items
                'item' => $item,
                'item_debt' => $item_debt
            ],
            'message'   => "Datos encontrados",
        ], 200);
    }

    public function changeUserEstablishment(Request $request)
    {
        // Sin esta validación un envío con establishment_id vacío/nulo dejaba al
        // usuario sin sucursal y el sistema lo mostraba en otra.
        $request->validate([
            'establishment_id' => ['required', 'integer', 'exists:tenant.establishments,id'],
        ]);

        $user = User::findOrFail(auth()->user()->id);
        $establishment_id = (int) $request->input('establishment_id');

        if ((int) $user->establishment_id === $establishment_id) {
            return response()->json([
                'success' => true,
                'changed' => false,
                'establishment_id' => $establishment_id,
                'message'   => "Ya se encuentra en esa sucursal",
            ], 200);
        }

        $user->establishment_id = $establishment_id;
        $user->save();

        return response()->json([
            'success' => true,
            'changed' => true,
            'establishment_id' => $establishment_id,
            'message'   => "Establecimiento actualizado con éxito",
        ], 200);
    }

    /**
     * Obtener habitaciones disponibles para cambio
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function getAvailableRooms()
    {
        $rooms = HotelRoom::with('category', 'floor')
            ->where('establishment_id', auth()->user()->establishment_id)
            ->where('status', 'DISPONIBLE')
            ->where('active', true)
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'rooms' => $rooms,
            'message' => 'Habitaciones disponibles obtenidas correctamente'
        ], 200);
    }

    /**
     * Editar fechas de check-in/check-out
     *
     * @param int $id
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function editDates($id, Request $request)
    {
        try {
            DB::connection('tenant')->beginTransaction();

            $rent = HotelRent::with(['room', 'items'])->findOrFail($id);
            
            // Validar que el rent no esté finalizado
            if ($rent->status === 'FINALIZADO') {
                return response()->json([
                    'success' => false,
                    'message' => 'No se puede editar fechas de un alquiler finalizado'
                ], 400);
            }

            $editInput = $request->input('edit_input', false);
            $editOutput = $request->input('edit_output', false);
            $inputDate = $request->input('input_date');
            $inputTime = $request->input('input_time', '12:00');
            $outputDate = $request->input('output_date');
            $outputTime = $request->input('output_time', '11:59');
            $newPrice = $request->input('new_price');

            // Validar fechas
            $inputDateTime = Carbon::parse("{$inputDate} {$inputTime}");
            $outputDateTime = Carbon::parse("{$outputDate} {$outputTime}");

            if (!$inputDateTime->lt($outputDateTime)) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de salida debe ser posterior a la fecha de ingreso'
                ], 400);
            }

            // Guardar valores originales para el historial
            $oldValues = [
                'input_date' => $rent->input_date,
                'input_time' => $rent->input_time,
                'output_date' => $rent->output_date,
                'output_time' => $rent->output_time,
                'duration' => $rent->duration,
            ];
            // Para poder revertir también el precio (Junior 30/12, hab. 6): se guarda
            // el cargo de habitación tal como estaba.
            $firstHab = $rent->items()->where('type', 'HAB')->orderBy('id')->first();
            if ($firstHab) {
                $oldValues['hab_item'] = [
                    'id'         => $firstHab->id,
                    'item'       => $firstHab->item,
                    'total'      => $firstHab->total,
                    'unit_price' => $firstHab->unit_price,
                    'quantity'   => $firstHab->quantity,
                ];
            }

            // Actualizar fechas
            if ($editInput) {
                $rent->input_date = $inputDate;
                $rent->input_time = $inputTime;
            }
            if ($editOutput) {
                $rent->output_date = $outputDate;
                $rent->output_time = $outputTime;
            }

            // Nueva cantidad de unidades (noches/horas/meses) según el tipo de
            // renta, igual que el cálculo del frontend (ceil de la duración).
            // Se calcula SIEMPRE que cambien las fechas, no solo cuando llega un
            // precio nuevo: `rent->duration` es lo que el checkout lee para
            // mostrar la tarjeta "Noches", así que si no se actualizaba aquí la
            // cantidad de noches quedaba desincronizada de la fecha de salida.
            $rentalType = $rent->rental_period_type;
            if ($rentalType === 'hour') {
                $quantity = (int) max(1, ceil($inputDateTime->diffInMinutes($outputDateTime) / 60));
                $timeUnit = 'hora(s)';
            } elseif ($rentalType === 'month') {
                $quantity = (int) max(1, ceil($inputDateTime->diffInDays($outputDateTime) / 30));
                $timeUnit = 'mes(es)';
            } else {
                $quantity = (int) max(1, ceil($inputDateTime->diffInHours($outputDateTime) / 24));
                $timeUnit = 'noche(s)';
            }

            $rent->duration = $quantity;

            // Actualizar precio si se proporciona. IMPORTANTE: el precio,
            // la cantidad de noches y el total que la UI y los totales del
            // checkout realmente leen NO viven en las columnas unit_price/total
            // del item, sino en el JSON `item` (item.total, item.unit_price,
            // item.quantity). De hecho los items creados en store() ni siquiera
            // setean esas columnas (quedan en 0). Por eso aquí se actualiza el
            // JSON, igual que store()/extendStay; si solo tocáramos las columnas
            // el cambio de precio/duración no se reflejaría en el checkout.
            $newItemPrice = null;
            if ($newPrice !== null && $newPrice > 0) {
                $roomItem = $rent->items()->where('type', 'HAB')->orderBy('id')->first();
                if ($roomItem) {
                    // El precio nuevo es el de TODA la estadía. Si hay otros cargos de
                    // habitación (extensiones), ya cobran sus noches: al primero solo le
                    // toca el resto. Antes se le ponía el total completo y la extensión
                    // se cobraba dos veces (hab. 6, 30/12).
                    $others = $rent->items()->where('type', 'HAB')->where('id', '!=', $roomItem->id)->get();
                    $othersTotal = 0.0;
                    $othersQty = 0;
                    foreach ($others as $o) {
                        $oj = is_object($o->item) ? (array) $o->item : ($o->item ?: []);
                        $othersTotal += (float) ($oj['total'] ?? $o->total ?? 0);
                        $othersQty += (int) round((float) ($oj['quantity'] ?? $o->quantity ?? 0));
                    }
                    if ($othersQty > 0 && $othersQty < $quantity && $othersTotal < $newPrice) {
                        $newPrice = round($newPrice - $othersTotal, 2);
                        $quantity = $quantity - $othersQty;
                    }
                    $unitPrice = $newPrice / $quantity;

                    // Regex para reemplazar el sufijo " x N noche(s)/hora(s)/mes(es)"
                    // en las descripciones por la nueva duración.
                    $suffixRegex = '/\s*x\s*\d+(?:\.\d+)?\s*(?:noche\(s\)|hora\(s\)|mes\(es\))/iu';
                    $newSuffix   = ' x ' . $quantity . ' ' . $timeUnit;

                    // Actualizar el JSON `item` (lo que realmente lee la app).
                    $json = is_object($roomItem->item) ? (array) $roomItem->item : ($roomItem->item ?: []);
                    $json['total']      = $newPrice;
                    $json['unit_price'] = $unitPrice;
                    $json['quantity']   = $quantity;
                    if (isset($json['description'])) {
                        $json['description'] = preg_replace($suffixRegex, '', $json['description']) . $newSuffix;
                    }
                    // Sub-objeto anidado `item.item` (el que termina en el XML/PDF).
                    if (isset($json['item'])) {
                        $nested = (array) $json['item'];
                        $nested['unit_price'] = $unitPrice;
                        if (isset($nested['total'])) {
                            $nested['total'] = $newPrice;
                        }
                        if (isset($nested['description'])) {
                            $nested['description'] = preg_replace($suffixRegex, '', $nested['description']) . $newSuffix;
                        }
                        if (!empty($nested['name_product_pdf'])) {
                            $nested['name_product_pdf'] = \Modules\Hotel\Models\HotelRentItem::pdfNameWithSuffix($nested['name_product_pdf'], $newSuffix);
                        }
                        $json['item'] = $nested;
                    }
                    $roomItem->item = $json;

                    // Mantener las columnas sincronizadas por consistencia.
                    $roomItem->total      = $newPrice;
                    $roomItem->unit_price = $unitPrice;
                    $roomItem->quantity   = $quantity;
                    $roomItem->save();

                    $newItemPrice = [
                        'unit_price' => $unitPrice,
                        'total'      => $newPrice,
                    ];
                }
            }

            $rent->save();

            // Registrar cambio en el historial
            $this->recordChange($rent, 'DATE_EDIT', $oldValues, [
                'input_date' => $editInput ? $inputDate : $rent->input_date,
                'input_time' => $editInput ? $inputTime : $rent->input_time,
                'output_date' => $editOutput ? $outputDate : $rent->output_date,
                'output_time' => $editOutput ? $outputTime : $rent->output_time
            ], $editInput ? 'Edición de fecha de ingreso' : 'Edición de fecha de salida', $request->input('price_difference', 0));

            DB::connection('tenant')->commit();

            return response()->json([
                'success' => true,
                'message' => 'Fechas actualizadas correctamente',
                'rent' => $rent->fresh(['room', 'customer']),
                'new_item_price' => $newItemPrice
            ], 200);

        } catch (\Exception $e) {
            DB::connection('tenant')->rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar las fechas: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener historial de cambios de una habitación
     *
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function getRoomHistory($id)
    {
        try {
            $rent = HotelRent::findOrFail($id);
            
            $history = HotelRentChange::with('user')
                ->where('hotel_rent_id', $id)
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'history' => $history,
                'message' => 'Historial obtenido correctamente'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el historial: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Registrar un cambio en el historial
     *
     * @param HotelRent $rent
     * @param string $changeType
     * @param array $oldValues
     * @param array $newValues
     * @param string|null $notes
     * @param float $priceDifference
     * @return HotelRentChange
     */
    private function recordChange($rent, $changeType, $oldValues, $newValues, $notes = null, $priceDifference = 0)
    {
        return HotelRentChange::create([
            'hotel_rent_id' => $rent->id,
            'change_type' => $changeType,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'notes' => $notes,
            'price_difference' => $priceDifference,
            'user_id' => auth()->id()
        ]);
    }

    /**
     * Obtener datos actualizados de una habitación específica
     *
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function getRoom($id)
    {
        try {
            $user = auth()->user();
            $room = HotelRoom::with('category', 'floor', 'rates.rate', 'establishment')
                ->where('establishment_id', $user->establishment_id)
                ->where('id', $id)
                ->first();

            if (!$room) {
                return response()->json([
                    'success' => false,
                    'message' => 'Habitación no encontrada'
                ], 404);
            }

            // Aplicar la misma lógica que en getRooms() para determinar has_cleaner_assigned
            if ($room->status === 'LIMPIEZA') {
                $cleaning = \App\Models\Tenant\HotelCleaning::where('hotel_room_id', $room->id)
                    ->whereIn('status', ['pending', 'in_progress'])
                    ->first();
                $room->has_cleaner_assigned = $cleaning && $cleaning->user_id !== null;
            } else {
                $room->has_cleaner_assigned = false;
            }

            return response()->json([
                'success' => true,
                'room' => $room
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener la habitación: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Endpoint público para registrar cambios (usado por el frontend)
     *
     * @param int $id
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function recordChangePublic($id, Request $request)
    {
        try {
            $rent = HotelRent::findOrFail($id);
            
            $change = $this->recordChange(
                $rent,
                $request->input('change_type'),
                $request->input('old_values', []),
                $request->input('new_values', []),
                $request->input('notes'),
                $request->input('price_difference', 0)
            );

            return response()->json([
                'success' => true,
                'message' => 'Cambio registrado correctamente',
                'change' => $change
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al registrar el cambio: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Elimina una entrada del historial de cambios SIN deshacer la operación.
     * Solo borra el registro del log (fechas, ítems y cobros quedan intactos).
     *
     * @param int $rentId
     * @param int $changeId
     * @return \Illuminate\Http\JsonResponse
     */
    public function deleteChange($rentId, $changeId)
    {
        try {
            $change = HotelRentChange::where('hotel_rent_id', $rentId)
                ->where('id', $changeId)
                ->firstOrFail();

            $change->delete();

            return response()->json([
                'success' => true,
                'message' => 'Registro del historial eliminado correctamente.'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el registro: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Revierte (deshace) la operación asociada a una entrada del historial:
     *  - EXTENSION   → borra el ítem de extensión y restaura fecha/duración previa.
     *  - PRODUCT_ADD → borra los productos agregados y sus cobros.
     *  - ROOM_CHANGE → regresa el alquiler a la habitación anterior.
     *  - DATE_EDIT   → restaura las fechas anteriores.
     *
     * Bloqueado si algún ítem afectado ya tiene comprobante emitido
     * (document_id / sale_note_id). Tras revertir, la entrada del historial
     * se elimina para evitar reversiones duplicadas.
     *
     * @param int $rentId
     * @param int $changeId
     * @return \Illuminate\Http\JsonResponse
     */
    public function revertChange($rentId, $changeId)
    {
        DB::connection('tenant')->beginTransaction();
        try {
            $rent = HotelRent::findOrFail($rentId);

            if ($rent->status === 'FINALIZADO') {
                DB::connection('tenant')->rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'No se puede revertir cambios de un alquiler finalizado.'
                ], 400);
            }

            $change = HotelRentChange::where('hotel_rent_id', $rentId)
                ->where('id', $changeId)
                ->firstOrFail();

            $old = $change->old_values ?: [];
            $new = $change->new_values ?: [];

            // Una extensión deja de ser revertible si DESPUÉS de ella hubo un
            // cambio de habitación: ese cambio ya consumió/migró las noches de
            // la extensión, así que deshacerla dejaría el alquiler inconsistente.
            if ($change->change_type === 'EXTENSION') {
                $laterRoomChange = HotelRentChange::where('hotel_rent_id', $rentId)
                    ->where('change_type', 'ROOM_CHANGE')
                    ->where('id', '>', $change->id)
                    ->exists();
                if ($laterRoomChange) {
                    DB::connection('tenant')->rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => 'No se puede revertir esta extensión porque luego hubo un cambio de habitación.'
                    ], 400);
                }
            }

            switch ($change->change_type) {
                case 'EXTENSION':
                    $this->revertExtension($rent, $old, $new);
                    break;
                case 'PRODUCT_ADD':
                    $this->revertProductAdd($rent, $new);
                    break;
                case 'ROOM_CHANGE':
                    $this->revertRoomChange($rent, $old, $new);
                    break;
                case 'DATE_EDIT':
                    $this->revertDateEdit($rent, $old);
                    break;
                case 'PRICE_CHANGE':
                    // vuelve cada cargo de habitación a su total anterior (si no tiene comprobante)
                    foreach ((array) ($old['items'] ?? []) as $row) {
                        $item = \Modules\Hotel\Models\HotelRentItem::where('hotel_rent_id', $rent->id)->find($row['id'] ?? 0);
                        if (!$item) {
                            continue;
                        }
                        $this->assertItemNotInvoiced($item);
                        \Modules\Hotel\Services\HotelPoints::setItemTotal($item, round((float) ($row['total'] ?? 0), 2));
                    }
                    break;
                default:
                    DB::connection('tenant')->rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => 'Este tipo de cambio no se puede revertir.'
                    ], 400);
            }

            // Eliminar la entrada del historial tras revertir.
            $change->delete();

            DB::connection('tenant')->commit();

            return response()->json([
                'success' => true,
                'message' => 'Cambio revertido correctamente.'
            ], 200);

        } catch (\Throwable $th) {
            DB::connection('tenant')->rollBack();
            return response()->json([
                'success' => false,
                'message' => $th->getMessage()
            ], 422);
        }
    }

    /**
     * Verifica que un ítem no esté facturado; lanza excepción si lo está.
     */
    private function assertItemNotInvoiced($item)
    {
        if ($item && ($item->document_id !== null || $item->sale_note_id !== null)) {
            throw new \Exception('No se puede revertir: el cargo ya tiene un comprobante emitido.');
        }
    }

    private function revertExtension(HotelRent $rent, array $old, array $new)
    {
        $itemId = $new['item_id'] ?? null;
        if ($itemId) {
            $item = \Modules\Hotel\Models\HotelRentItem::where('hotel_rent_id', $rent->id)
                ->where('id', $itemId)
                ->first();
            $this->assertItemNotInvoiced($item);
            if ($item) {
                // El dinero ya se cobró: al revertir la extensión el pago no se borra,
                // pasa a otra línea de habitación de la estadía y queda como vuelto a
                // favor en el checkout. Sólo si no hay otra línea se elimina con ella.
                $target = \Modules\Hotel\Models\HotelRentItem::where('hotel_rent_id', $rent->id)
                    ->where('id', '!=', $item->id)
                    ->where('type', 'HAB')
                    ->orderByRaw('(document_id is null and sale_note_id is null) desc')
                    ->orderByDesc('id')
                    ->first();

                if ($target) {
                    $item->payments()->update(['hotel_rent_item_id' => $target->id]);
                } else {
                    $item->payments()->delete();
                }
                $item->delete();
            }
        }

        if (array_key_exists('duration', $old))    $rent->duration    = $old['duration'];
        if (array_key_exists('output_date', $old)) $rent->output_date = $old['output_date'];
        if (array_key_exists('output_time', $old)) $rent->output_time = $old['output_time'];
        $rent->save();
    }

    private function revertProductAdd(HotelRent $rent, array $new)
    {
        $itemIds = $new['item_ids'] ?? [];
        if (empty($itemIds) && !empty($new['products'])) {
            $itemIds = array_column($new['products'], 'item_id');
        }

        $items = \Modules\Hotel\Models\HotelRentItem::where('hotel_rent_id', $rent->id)
            ->whereIn('id', $itemIds)
            ->get();

        foreach ($items as $item) {
            $this->assertItemNotInvoiced($item);
        }
        foreach ($items as $item) {
            $item->payments()->delete();
            $item->delete();
        }
    }

    private function revertRoomChange(HotelRent $rent, array $old, array $new)
    {
        // Items creados por el cambio. Cuando la estadía ya estaba facturada el
        // cambio puede generar hasta DOS cargos (noches sin comprobante +
        // diferencia de tarifa) o ninguno, por eso se lee `item_ids` y se cae a
        // `item_id` para los cambios registrados antes de esa mejora.
        $newItemIds = $new['item_ids'] ?? null;
        if (!is_array($newItemIds) || empty($newItemIds)) {
            $newItemIds = array_filter([$new['item_id'] ?? null]);
        }

        $newItems = empty($newItemIds)
            ? collect()
            : \Modules\Hotel\Models\HotelRentItem::where('hotel_rent_id', $rent->id)
                ->whereIn('id', $newItemIds)
                ->get();

        foreach ($newItems as $created) {
            $this->assertItemNotInvoiced($created);
        }

        // El item "principal" es el que conserva los pagos trasladados.
        $newItem = $newItems->first();

        // Snapshots a restaurar. Formato nuevo (varios items HAB abiertos) o el
        // antiguo (un solo item) por compatibilidad con cambios históricos.
        $snapshots = $old['items_snapshot'] ?? null;
        if (!$snapshots && isset($old['item_snapshot'])) {
            $snapshots = [array_merge($old['item_snapshot'], ['id' => $old['item_id'] ?? null])];
        }
        $snapshots = $snapshots ?: [];

        // Verificar que ningún item existente a restaurar esté facturado.
        foreach ($snapshots as $snap) {
            if (!empty($snap['id'])) {
                $existing = \Modules\Hotel\Models\HotelRentItem::where('hotel_rent_id', $rent->id)
                    ->where('id', $snap['id'])->first();
                $this->assertItemNotInvoiced($existing);
            }
        }

        // Conservar los pagos que se hayan trasladado al item nuevo durante el
        // cambio: se devolverán al primer item restaurado para no perder dinero.
        $migratedPaymentIds = $newItem ? $newItem->payments()->pluck('id')->all() : [];

        // Restaurar cada item desde su snapshot: actualizar si todavía existe,
        // recrear si fue eliminado al trasladar sus noches a la nueva habitación.
        $firstRestored = null;
        $restoredIds   = [];
        foreach ($snapshots as $snap) {
            $item = !empty($snap['id'])
                ? \Modules\Hotel\Models\HotelRentItem::where('hotel_rent_id', $rent->id)->where('id', $snap['id'])->first()
                : null;

            if ($item) {
                $item->item_id        = $snap['item_id'] ?? $item->item_id;
                $item->item           = $snap['item'] ?? $item->item;
                $item->quantity       = $snap['quantity'] ?? $item->quantity;
                $item->unit_price     = $snap['unit_price'] ?? $item->unit_price;
                $item->total          = $snap['total'] ?? $item->total;
                $item->description    = $snap['description'] ?? $item->description;
                $item->payment_status = $snap['payment_status'] ?? $item->payment_status;
                $item->save();
            } else {
                $item = \Modules\Hotel\Models\HotelRentItem::create([
                    'type'                => 'HAB',
                    'hotel_rent_id'       => $rent->id,
                    'item_id'             => $snap['item_id'] ?? null,
                    'item'                => $snap['item'] ?? [],
                    'payment_status'      => $snap['payment_status'] ?? 'DEBT',
                    'hotel_rent_order_id' => null,
                    'quantity'            => $snap['quantity'] ?? 1,
                    'unit_price'          => $snap['unit_price'] ?? 0,
                    'total'               => $snap['total'] ?? 0,
                    'description'         => $snap['description'] ?? null,
                ]);
            }

            $restoredIds[] = $item->id;
            if (!$firstRestored) {
                $firstRestored = $item;
            }
        }

        // Eliminar los items de la nueva habitación (salvo que coincidan con uno
        // restaurado, caso de los cambios históricos sin split). Los pagos
        // trasladados se devuelven al primer item restaurado.
        foreach ($newItems as $created) {
            if (in_array($created->id, $restoredIds, true)) {
                continue;
            }

            if ($created->id === ($newItem->id ?? null)) {
                if ($firstRestored && !empty($migratedPaymentIds)) {
                    HotelRentItemPayment::whereIn('id', $migratedPaymentIds)
                        ->update(['hotel_rent_item_id' => $firstRestored->id]);
                } elseif (!$firstRestored) {
                    $created->payments()->delete();
                }
            } else {
                $created->payments()->delete();
            }

            $created->refresh();
            $created->delete();
        }

        // Regresar el alquiler a la habitación/tarifa anterior.
        $oldRoomId = $old['hotel_room_id'] ?? null;
        $newRoomId = $new['hotel_room_id'] ?? null;

        if ($oldRoomId) {
            $rent->hotel_room_id = $oldRoomId;
        }
        if (array_key_exists('hotel_rate_id', $old)) $rent->hotel_rate_id = $old['hotel_rate_id'];
        if (array_key_exists('rental_price', $old))  $rent->rental_price  = $old['rental_price'];
        elseif (array_key_exists('unit_price', $old)) $rent->rental_price = $old['unit_price'];
        $rent->save();

        // Estados de habitaciones: la anterior vuelve a OCUPADO, la nueva queda libre.
        if ($oldRoomId) {
            HotelRoom::where('id', $oldRoomId)->update(['status' => 'OCUPADO']);
        }
        if ($newRoomId && $newRoomId != $oldRoomId) {
            HotelRoom::where('id', $newRoomId)->update(['status' => 'DISPONIBLE']);
        }
    }

    private function revertDateEdit(HotelRent $rent, array $old)
    {
        if (array_key_exists('duration', $old) && $old['duration']) $rent->duration = $old['duration'];
        if (!empty($old['hab_item']['id'])) {
            $item = \Modules\Hotel\Models\HotelRentItem::where('hotel_rent_id', $rent->id)->find($old['hab_item']['id']);
            if ($item) {
                $this->assertItemNotInvoiced($item);
                $item->item       = $old['hab_item']['item'];
                $item->total      = $old['hab_item']['total'];
                $item->unit_price = $old['hab_item']['unit_price'];
                $item->quantity   = $old['hab_item']['quantity'];
                $item->save();
            }
        }
        if (array_key_exists('input_date', $old))  $rent->input_date  = $old['input_date'];
        if (array_key_exists('input_time', $old))  $rent->input_time  = $old['input_time'];
        if (array_key_exists('output_date', $old)) $rent->output_date = $old['output_date'];
        if (array_key_exists('output_time', $old)) $rent->output_time = $old['output_time'];
        $rent->save();
    }
}
