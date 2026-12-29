<?php

namespace Modules\Hotel\Http\Controllers;

use App\Models\Tenant\Company;
use App\Models\Tenant\Establishment;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Modules\Hotel\Exports\HotelViewExport;

/**
 * Hoteles → Reporte de ocupación (por mes y sucursal).
 *
 * A diferencia de la "Estadística de ocupación" de recepción (que cuenta las
 * boletas/facturas emitidas en el día), este reporte mira las estadías:
 *
 *  - Una habitación está ocupada la noche D si input_date <= D < output_date.
 *    Los alquileres por horas (o los que entran y salen el mismo día) ocupan
 *    una sola vez el día de ingreso.
 *  - Las reservas (is_reserve = 1) no cuentan: todavía no son estadías.
 *  - Montos: siempre item->total del JSON de hotel_rent_items. Los ítems PAY
 *    son adelantos (dinero recibido), nunca se suman como venta.
 *
 * Indicadores:
 *  - % ocupación = noches ocupadas / (habitaciones × días del mes)
 *  - Noches vendidas = pares (habitación, noche) ocupados en el mes
 *  - ADR (tarifa promedio) = ingreso de habitaciones / noches vendidas
 *  - RevPAR = ingreso de habitaciones / noches disponibles
 *  - Ingreso de productos = ítems PRO agregados a la habitación en el mes
 */
class HotelOccupancyController extends Controller
{
    private const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    private const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    public function index()
    {
        return view('hotel::reports.occupancy_report');
    }

    public function data(Request $request)
    {
        $data = $this->build($request);
        unset($data['company'], $data['establishment']);

        return response()->json(['success' => true] + $data);
    }

    public function export(Request $request)
    {
        $data = $this->build($request);
        $name = 'Reporte-ocupacion-' . $data['month'];

        if ($request->get('format') === 'xlsx') {
            return (new HotelViewExport('hotel::reports.occupancy_report_excel', $data))->download($name . '.xlsx');
        }

        return $this->pdf('hotel::reports.occupancy_report_pdf', $data, $name);
    }

    private function build(Request $request): array
    {
        $user = auth()->user();
        $isAdmin = $user->type === 'admin';
        $establishmentId = ($isAdmin && $request->filled('establishment_id'))
            ? (int) $request->get('establishment_id')
            : (int) $user->establishment_id;

        $month = preg_match('/^\d{4}-\d{2}$/', (string) $request->get('month')) ? $request->get('month') : Carbon::today()->format('Y-m');
        $from = Carbon::parse($month . '-01')->startOfDay();
        $to = $from->copy()->endOfMonth()->startOfDay();
        $periodText = null;
        // Entre fechas (Junior 29/12): date_start/date_end en lugar del mes, hasta 93 días
        $isDate = function ($v) { return is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v); };
        if ($isDate($request->get('date_start')) && $isDate($request->get('date_end'))) {
            $from = Carbon::parse($request->get('date_start'))->startOfDay();
            $to = Carbon::parse($request->get('date_end'))->startOfDay();
            if ($from->gt($to)) {
                [$from, $to] = [$to, $from];
            }
            if ($from->diffInDays($to) > 92) {
                $to = $from->copy()->addDays(92);
            }
            $month = $from->format('Y-m-d') . '_' . $to->format('Y-m-d');
            $periodText = $from->format('d/m/Y') . ' al ' . $to->format('d/m/Y');
        }
        $daysInMonth = $from->diffInDays($to) + 1;
        $db = DB::connection('tenant');

        // ----------------------------------------------------------- estadías
        // Toda estadía que toque el mes (la de horas sale el mismo día)
        $rents = $db->table('hotel_rents')
            ->where('establishment_id', $establishmentId)
            ->where(function ($q) { $q->where('is_reserve', false)->orWhereNull('is_reserve'); })
            ->where('input_date', '<=', $to->format('Y-m-d'))
            ->where('output_date', '>=', $from->format('Y-m-d'))
            ->get(['id', 'hotel_room_id', 'input_date', 'output_date', 'rental_period_type']);

        $habTotals = $this->itemTotalsByRent($rents->pluck('id')->all(), 'HAB');

        $occupied = [];     // [Y-m-d][room_id] = true
        $dayRevenue = [];   // [Y-m-d] => ingreso de habitaciones atribuido a esa noche
        $roomRevenue = [];  // [room_id] => ingreso de habitaciones del mes
        $roomStays = [];    // [room_id] => estadías que ingresaron en el mes
        foreach ($rents as $rent) {
            $in = Carbon::parse($rent->input_date)->startOfDay();
            $out = Carbon::parse($rent->output_date)->startOfDay();
            $nights = [];
            if ($rent->rental_period_type === 'hour' || $out->lte($in)) {
                $nights[] = $in->copy();
            } else {
                for ($d = $in->copy(); $d->lt($out); $d->addDay()) {
                    $nights[] = $d->copy();
                }
            }

            // Ingreso de habitaciones prorrateado por noche: el total HAB de la
            // estadía se reparte en partes iguales entre sus noches y al mes sólo
            // le toca lo de las noches que caen dentro de él. Así una estadía del
            // 30/11 al 03/12 no infla noviembre ni diciembre, y ADR/RevPAR quedan
            // consistentes con las noches vendidas del mismo mes.
            $perNight = count($nights) ? (float) ($habTotals[$rent->id] ?? 0) / count($nights) : 0;
            foreach ($nights as $night) {
                if ($night->lt($from) || $night->gt($to)) {
                    continue;
                }
                $key = $night->format('Y-m-d');
                $occupied[$key][$rent->hotel_room_id] = true;
                $dayRevenue[$key] = ($dayRevenue[$key] ?? 0) + $perNight;
                $roomRevenue[$rent->hotel_room_id] = ($roomRevenue[$rent->hotel_room_id] ?? 0) + $perNight;
            }
            if ($in->gte($from) && $in->lte($to)) {
                $roomStays[$rent->hotel_room_id] = ($roomStays[$rent->hotel_room_id] ?? 0) + 1;
            }
        }

        // ------------------------------------------------------- habitaciones
        // Activas + las inactivas que igual tuvieron huésped en el mes (si no,
        // la ocupación podría pasar del 100 %).
        $usedRoomIds = [];
        foreach ($occupied as $byRoom) {
            $usedRoomIds += $byRoom;
        }
        $usedRoomIds = array_keys($usedRoomIds);
        $rooms = $db->table('hotel_rooms as r')
            ->leftJoin('hotel_categories as c', 'c.id', '=', 'r.hotel_category_id')
            ->where('r.establishment_id', $establishmentId)
            ->where(function ($q) use ($usedRoomIds) {
                $q->where('r.active', true)->orWhereNull('r.active')
                    ->orWhereIn('r.id', $usedRoomIds ?: [0]);
            })
            ->orderBy('r.name')
            ->get(['r.id', 'r.name', 'r.hotel_category_id', 'c.description as category']);
        $roomIds = $rooms->pluck('id')->all();
        $totalRooms = count($roomIds);

        // Noches por habitación (sólo de las habitaciones de la sucursal)
        $roomNights = array_fill_keys($roomIds, 0);
        foreach ($occupied as $key => $byRoom) {
            foreach ($byRoom as $roomId => $_) {
                if (isset($roomNights[$roomId])) {
                    $roomNights[$roomId]++;
                }
            }
        }

        // ---------------------------------------------------------- productos
        // Consumos (PRO) por la fecha en que se cargaron a la habitación
        $products = $db->table('hotel_rent_items as i')
            ->join('hotel_rents as r', 'r.id', '=', 'i.hotel_rent_id')
            ->where('r.establishment_id', $establishmentId)
            ->where(function ($q) { $q->where('r.is_reserve', false)->orWhereNull('r.is_reserve'); })
            ->where('i.type', 'PRO')
            ->whereRaw('DATE(COALESCE(i.created_at, r.input_date)) BETWEEN ? AND ?', [$from->format('Y-m-d'), $to->format('Y-m-d')])
            ->get(['i.item', 'r.hotel_room_id']);
        $productRevenue = 0.0;
        $roomProducts = [];
        foreach ($products as $p) {
            $total = $this->itemTotal($p->item);
            $productRevenue += $total;
            $roomProducts[$p->hotel_room_id] = ($roomProducts[$p->hotel_room_id] ?? 0) + $total;
        }

        // ------------------------------------------------------------- diario
        $days = [];
        for ($d = $from->copy(); $d->lte($to); $d->addDay()) {
            $key = $d->format('Y-m-d');
            $count = count(array_intersect_key($occupied[$key] ?? [], $roomNights));
            $days[] = [
                'date'     => $key,
                'label'    => $d->format('d/m'),
                'day'      => $d->day,
                'weekday'  => self::WEEKDAYS[$d->dayOfWeek],
                'occupied' => $count,
                'free'     => max(0, $totalRooms - $count),
                'percent'  => $totalRooms > 0 ? round(min(100, $count * 100 / $totalRooms), 1) : 0,
                'revenue'  => round($dayRevenue[$key] ?? 0, 2),
            ];
        }

        $available = $totalRooms * $daysInMonth;
        $nightsSold = array_sum($roomNights);
        $revenue = (float) array_sum(array_intersect_key($roomRevenue, $roomNights));

        // ------------------------------------------------ ranking habitación
        $byRoom = [];
        foreach ($rooms as $room) {
            $nights = $roomNights[$room->id];
            $rev = (float) ($roomRevenue[$room->id] ?? 0);
            $byRoom[] = [
                'id'       => $room->id,
                'name'     => $room->name,
                'category' => $room->category ?: 'Sin categoría',
                'stays'    => (int) ($roomStays[$room->id] ?? 0),
                'nights'   => $nights,
                'percent'  => $daysInMonth > 0 ? round($nights * 100 / $daysInMonth, 1) : 0,
                'revenue'  => round($rev, 2),
                'adr'      => $nights > 0 ? round($rev / $nights, 2) : 0,
                'products' => round((float) ($roomProducts[$room->id] ?? 0), 2),
            ];
        }
        usort($byRoom, function ($a, $b) {
            return [$b['nights'], $b['revenue']] <=> [$a['nights'], $a['revenue']];
        });

        // ------------------------------------------------ ranking categoría
        $byCategory = [];
        foreach ($byRoom as $r) {
            $c = $r['category'];
            if (!isset($byCategory[$c])) {
                $byCategory[$c] = ['category' => $c, 'rooms' => 0, 'nights' => 0, 'revenue' => 0.0, 'products' => 0.0];
            }
            $byCategory[$c]['rooms']++;
            $byCategory[$c]['nights'] += $r['nights'];
            $byCategory[$c]['revenue'] += $r['revenue'];
            $byCategory[$c]['products'] += $r['products'];
        }
        $byCategory = array_values(array_map(function ($c) use ($daysInMonth) {
            $avail = $c['rooms'] * $daysInMonth;
            $c['available'] = $avail;
            $c['percent'] = $avail > 0 ? round($c['nights'] * 100 / $avail, 1) : 0;
            $c['adr'] = $c['nights'] > 0 ? round($c['revenue'] / $c['nights'], 2) : 0;
            $c['revpar'] = $avail > 0 ? round($c['revenue'] / $avail, 2) : 0;
            $c['revenue'] = round($c['revenue'], 2);
            $c['products'] = round($c['products'], 2);

            return $c;
        }, $byCategory));
        usort($byCategory, function ($a, $b) {
            return [$b['percent'], $b['revenue']] <=> [$a['percent'], $a['revenue']];
        });

        $best = collect($days)->sortByDesc('occupied')->first();

        return $this->header($establishmentId) + [
            'title'            => 'Reporte de ocupación',
            'month'            => $month,
            'monthText'        => $periodText ?: ucfirst(self::MONTHS[$from->month - 1]) . ' ' . $from->year,
            'is_range'         => $periodText !== null,
            'date_start'       => $from->format('Y-m-d'),
            'date_end'         => $to->format('Y-m-d'),
            'is_admin'         => $isAdmin,
            'establishment_id' => $establishmentId,
            'establishments'   => $isAdmin
                ? Establishment::query()->orderBy('id')->get(['id', 'description'])
                : Establishment::query()->where('id', $establishmentId)->get(['id', 'description']),
            'days_in_month'    => $daysInMonth,
            'total_rooms'      => $totalRooms,
            'days'             => $days,
            'rooms'            => $byRoom,
            'categories'       => $byCategory,
            'totals'           => [
                'available'        => $available,
                'nights'           => $nightsSold,
                'percent'          => $available > 0 ? round($nightsSold * 100 / $available, 1) : 0,
                'room_revenue'     => round($revenue, 2),
                'adr'              => $nightsSold > 0 ? round($revenue / $nightsSold, 2) : 0,
                'revpar'           => $available > 0 ? round($revenue / $available, 2) : 0,
                'product_revenue'  => round($productRevenue, 2),
                'stays'            => array_sum($roomStays),
                'avg_rooms'        => $daysInMonth > 0 ? round($nightsSold / $daysInMonth, 1) : 0,
                'best'             => $best && $best['occupied'] > 0 ? $best['weekday'] . ' ' . $best['label'] . ' (' . $best['occupied'] . ' hab.)' : '-',
            ],
        ];
    }

    /** Σ item->total (JSON) por estadía para un tipo de ítem. */
    private function itemTotalsByRent(array $rentIds, string $type): array
    {
        $totals = [];
        if (!$rentIds) {
            return $totals;
        }
        foreach (array_chunk($rentIds, 1000) as $chunk) {
            $items = DB::connection('tenant')->table('hotel_rent_items')
                ->whereIn('hotel_rent_id', $chunk)
                ->where('type', $type)
                ->get(['hotel_rent_id', 'item']);
            foreach ($items as $i) {
                $totals[$i->hotel_rent_id] = ($totals[$i->hotel_rent_id] ?? 0) + $this->itemTotal($i->item);
            }
        }

        return $totals;
    }

    private function itemTotal($json): float
    {
        $item = is_string($json) ? json_decode($json) : $json;

        return (float) (is_object($item) && isset($item->total) && is_numeric($item->total) ? $item->total : 0);
    }

    private function header($establishmentId): array
    {
        $company = Company::first();
        $establishment = Establishment::find($establishmentId);

        return [
            'company'       => $company,
            'establishment' => $establishment,
            'hotelName'     => optional($establishment)->description ?: (optional($company)->trade_name ?: optional($company)->name),
            'printedAt'     => now()->format('d/m/Y H:i'),
            'userName'      => optional(auth()->user())->name,
        ];
    }

    private function pdf(string $view, array $data, string $name)
    {
        $html = view($view, $data)->render();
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
        $pdf->SetTitle($data['title'] ?? $name);
        $pdf->WriteHTML($html);
        $file = $name . '-' . now()->format('Ymd-Hi') . '.pdf';

        return response($pdf->Output($file, \Mpdf\Output\Destination::STRING_RETURN), 200, [
            'Content-Type'        => 'application/pdf',
            'Content-Disposition' => 'inline; filename="' . $file . '"',
        ]);
    }
}
