<?php

namespace Modules\Hotel\Http\Controllers;

use App\Models\Tenant\Company;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Person;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Modules\Hotel\Exports\HotelViewExport;
use Modules\Hotel\Models\HotelRent;

/**
 * Mejoras del hotel pedidas por Junior (2026-12-16):
 *  - Aviso de caja abierta hace más de N horas.
 *  - Reporte de deudores (PDF / Excel).
 *  - Libro de huéspedes mensual (PDF / Excel).
 */
class HotelExtrasController extends Controller
{
    // ------------------------------------------------------------ caja abierta

    /**
     * Cajas abiertas hace más de N horas. El usuario ve la suya; el administrador
     * ve además las de los demás usuarios.
     */
    public function cashAlert()
    {
        $settings = HotelSettingsController::current();
        if (empty($settings['cash_alert_enabled'])) {
            return ['enabled' => false, 'items' => []];
        }

        $hours = max(1, (int) $settings['cash_alert_hours']);
        $user = auth()->user();
        $now = Carbon::now();

        $query = DB::connection('tenant')->table('cash')
            ->join('users', 'users.id', '=', 'cash.user_id')
            ->where('cash.state', true)
            ->select('cash.id', 'cash.user_id', 'cash.date_opening', 'cash.time_opening', 'users.name as user_name');
        if ($user->type !== 'admin') {
            $query->where('cash.user_id', $user->id);
        }

        $items = $query->orderBy('cash.date_opening')->get()->map(function ($c) use ($now, $hours, $user) {
            $opened = Carbon::parse($c->date_opening . ' ' . ($c->time_opening ?: '00:00:00'));
            $openHours = $opened->diffInHours($now);
            if ($openHours < $hours) {
                return null;
            }

            return [
                'id'        => $c->id,
                'user'      => $c->user_name,
                'is_mine'   => (int) $c->user_id === (int) $user->id,
                'opened_at' => $opened->format('d/m/Y H:i'),
                'hours'     => $openHours,
                'days'      => intdiv($openHours, 24),
            ];
        })->filter()->values();

        return ['enabled' => true, 'hours' => $hours, 'items' => $items];
    }

    // ---------------------------------------------------------------- deudores

    /**
     * Estadías con saldo pendiente. status: in_house (en curso) | finished | all.
     * Las finalizadas se filtran por fecha de ingreso.
     */
    public function debtors(Request $request)
    {
        $data = $this->debtorsData($request);

        if ($request->get('format') === 'pdf') {
            return $this->pdf('hotel::reports.debtors_pdf', $data, 'Deudores', 'A4-L');
        }
        if ($request->get('format') === 'xlsx') {
            return (new HotelViewExport('hotel::reports.debtors_excel', $data))
                ->download('Deudores-' . now()->format('Ymd-Hi') . '.xlsx');
        }

        return $data;
    }

    private function debtorsData(Request $request): array
    {
        $user = auth()->user();
        $status = in_array($request->get('status'), ['in_house', 'finished', 'all'], true) ? $request->get('status') : 'all';
        $establishmentId = ($user->type === 'admin' && $request->filled('establishment_id'))
            ? (int) $request->get('establishment_id')
            : $user->establishment_id;
        [$from, $to] = $this->range($request, Carbon::now()->startOfYear(), Carbon::today());

        $query = HotelRent::with(['room', 'items'])
            ->where('establishment_id', $establishmentId)
            ->where('is_reserve', false);
        if ($status === 'in_house') {
            $query->where('status', '!=', 'FINALIZADO');
        } else {
            $query->whereBetween('input_date', [$from->format('Y-m-d'), $to->format('Y-m-d')]);
            if ($status === 'finished') {
                $query->where('status', 'FINALIZADO');
            }
        }
        $rents = $query->orderBy('input_date')->orderBy('input_time')->get();

        // Pagos netos por estadía en una sola consulta (positivos − devoluciones)
        $paid = DB::connection('tenant')->table('hotel_rent_item_payments as p')
            ->join('hotel_rent_items as i', 'i.id', '=', 'p.hotel_rent_item_id')
            ->whereIn('i.hotel_rent_id', $rents->pluck('id')->all() ?: [0])
            ->groupBy('i.hotel_rent_id')
            ->select('i.hotel_rent_id', DB::raw('SUM(p.payment) as paid'))
            ->pluck('paid', 'hotel_rent_id');

        $phones = Person::whereIn('id', $rents->pluck('customer_id')->filter()->unique()->all() ?: [0])
            ->pluck('telephone', 'id');

        $rows = [];
        foreach ($rents as $rent) {
            // Misma fórmula que el checkout: Σ items (sin PAY) + mora − pagos netos
            $total = $rent->items->filter(function ($i) { return $i->type !== 'PAY'; })
                ->sum(function ($i) {
                    $item = $i->item;

                    return (float) (is_object($item) && isset($item->total) ? $item->total : 0);
                }) + (float) ($rent->arrears ?? 0);
            $totalPaid = (float) ($paid[$rent->id] ?? 0);
            $debt = round($total - $totalPaid, 2);
            if ($debt <= 0.009) {
                continue;
            }
            $customer = $rent->customer ?: (object) [];
            $rows[] = [
                'room'     => optional($rent->room)->name,
                'customer' => $customer->name ?? '-',
                'number'   => $customer->number ?? '',
                'phone'    => $phones[$rent->customer_id] ?? ($customer->telephone ?? ''),
                'input'    => Carbon::parse($rent->input_date)->format('d/m/Y') . ' ' . substr((string) $rent->input_time, 0, 5),
                'output'   => Carbon::parse($rent->output_date)->format('d/m/Y') . ' ' . substr((string) $rent->output_time, 0, 5),
                'in_house' => $rent->status !== 'FINALIZADO',
                'total'    => round($total, 2),
                'paid'     => round($totalPaid, 2),
                'debt'     => $debt,
                'days'     => max(0, Carbon::parse($rent->input_date)->startOfDay()->diffInDays(Carbon::today(), false)),
            ];
        }

        $collection = collect($rows);

        return $this->header($establishmentId) + [
            'title'     => 'Reporte de deudores',
            'status'    => $status,
            'statusText'=> ['in_house' => 'Estadías en curso', 'finished' => 'Estadías finalizadas', 'all' => 'En curso y finalizadas'][$status],
            'period'    => $status === 'in_house' ? null : $from->format('d/m/Y') . ' al ' . $to->format('d/m/Y'),
            'date_start'=> $from->format('Y-m-d'),
            'date_end'  => $to->format('Y-m-d'),
            'rows'      => $rows,
            'totals'    => [
                'count' => $collection->count(),
                'total' => round($collection->sum('total'), 2),
                'paid'  => round($collection->sum('paid'), 2),
                'debt'  => round($collection->sum('debt'), 2),
            ],
        ];
    }

    // --------------------------------------------------------- libro de huéspedes

    /** Todos los huéspedes (titular y acompañantes) que ingresaron en el mes. */
    public function guestBook(Request $request)
    {
        $user = auth()->user();
        $month = preg_match('/^\d{4}-\d{2}$/', (string) $request->get('month')) ? $request->get('month') : Carbon::today()->format('Y-m');
        $from = Carbon::parse($month . '-01')->startOfMonth();
        $to = $from->copy()->endOfMonth();
        $establishmentId = ($user->type === 'admin' && $request->filled('establishment_id'))
            ? (int) $request->get('establishment_id')
            : $user->establishment_id;

        $rents = HotelRent::with('room')
            ->where('establishment_id', $establishmentId)
            ->where('is_reserve', false)
            ->whereBetween('input_date', [$from->format('Y-m-d'), $to->format('Y-m-d')])
            ->orderBy('input_date')->orderBy('input_time')->orderBy('id')
            ->get();

        $persons = Person::with('identity_document_type', 'nationality', 'country')
            ->whereIn('id', $rents->pluck('customer_id')->filter()->unique()->all() ?: [0])
            ->get()->keyBy('id');
        $relation = app(HotelReservationRelationController::class);
        $reasons = ['trabajo' => 'Trabajo', 'visita' => 'Visita', 'turismo' => 'Turismo', 'salud' => 'Salud', 'estudio' => 'Estudios', 'estudios' => 'Estudios', 'negocios' => 'Negocios', 'familia' => 'Familia', 'otros' => 'Otros'];

        $rows = [];
        foreach ($rents as $rent) {
            $person = $persons[$rent->customer_id] ?? null;
            foreach ($relation->guests($rent) as $guest) {
                $rows[] = [
                    'n'          => count($rows) + 1,
                    'date'       => Carbon::parse($rent->input_date)->format('d/m/Y'),
                    'time'       => substr((string) $rent->input_time, 0, 5),
                    'name'       => $guest['name'],
                    'doc'        => $guest['doc'],
                    'number'     => $guest['number'],
                    'is_main'    => $guest['is_main'],
                    'address'    => $guest['is_main'] && $person ? (string) $person->address : '',
                    // Nacionalidad (Junior 28/12): la del cliente; acompañante con DNI = Perú
                    'nationality'=> $guest['is_main'] && $person
                        ? mb_strtoupper((string) (optional($person->nationality)->description ?: optional($person->country)->description ?: ''))
                        : (preg_match('/DNI/i', (string) $guest['doc']) ? 'PERÚ' : ''),
                    'phone'      => $guest['is_main'] && $person ? (string) $person->telephone : '',
                    'reason'     => $reasons[strtolower((string) $rent->travel_reason)] ?? (string) $rent->travel_reason,
                    'room'       => optional($rent->room)->name,
                    'output'     => Carbon::parse($rent->output_date)->format('d/m/Y') . ' ' . substr((string) $rent->output_time, 0, 5),
                    'nights'     => (int) $rent->duration,
                ];
            }
        }

        $months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
        $data = $this->header($establishmentId) + [
            'title'      => 'Libro de huéspedes',
            'monthText'  => ucfirst($months[$from->month - 1]) . ' ' . $from->year,
            'rows'       => $rows,
            'stays'      => $rents->count(),
        ];

        if ($request->get('format') === 'xlsx') {
            return (new HotelViewExport('hotel::reports.guest_book_excel', $data))
                ->download('Libro-huespedes-' . $month . '.xlsx');
        }

        return $this->pdf('hotel::reports.guest_book_pdf', $data, 'Libro-huespedes-' . $month, 'A4-L');
    }

    // ------------------------------------------------------- ocupación por día

    /**
     * Estadística de ocupación por día (pedido de Junior, 17/12): según las
     * boletas y facturas emitidas ese día para habitaciones del hotel (directas o
     * desde una nota de venta del hotel). Anuladas y rechazadas no cuentan.
     */
    public function occupancy(Request $request)
    {
        $data = $this->occupancyData($request);

        if ($request->get('format') === 'pdf') {
            return $this->pdf('hotel::reports.occupancy_pdf', $data, 'Ocupacion');
        }
        if ($request->get('format') === 'xlsx') {
            return (new HotelViewExport('hotel::reports.occupancy_excel', $data))
                ->download('Ocupacion-' . $data['date_start'] . '-' . $data['date_end'] . '.xlsx');
        }

        return $data;
    }

    private function occupancyData(Request $request): array
    {
        $user = auth()->user();
        $establishmentId = ($user->type === 'admin' && $request->filled('establishment_id'))
            ? (int) $request->get('establishment_id')
            : $user->establishment_id;
        [$from, $to] = $this->range($request, Carbon::today()->startOfMonth(), Carbon::today());
        if ($from->diffInDays($to) > 366) {
            $from = $to->copy()->subDays(366);
        }
        $db = DB::connection('tenant');

        $totalRooms = (int) $db->table('hotel_rooms')->where('establishment_id', $establishmentId)
            ->where(function ($q) { $q->where('active', true)->orWhereNull('active'); })->count();

        $documents = $db->table('documents')
            ->where('establishment_id', $establishmentId)
            ->whereIn('document_type_id', ['01', '03'])
            ->whereNotIn('state_type_id', ['09', '11'])
            ->whereBetween('date_of_issue', [$from->format('Y-m-d'), $to->format('Y-m-d')])
            ->get(['id', 'date_of_issue', 'document_type_id', 'total', 'sale_note_id']);

        // Habitación de cada comprobante: por el ítem de la habitación (HAB) que
        // lo tiene, o por la nota de venta del hotel desde la que se emitió.
        $byDocument = $db->table('hotel_rent_items as i')
            ->join('hotel_rents as r', 'r.id', '=', 'i.hotel_rent_id')
            ->where('i.type', 'HAB')
            ->whereIn('i.document_id', $documents->pluck('id')->all() ?: [0])
            ->select('i.document_id', 'r.hotel_room_id')->get()
            ->groupBy('document_id');
        $bySaleNote = $db->table('hotel_rent_items as i')
            ->join('hotel_rents as r', 'r.id', '=', 'i.hotel_rent_id')
            ->where('i.type', 'HAB')
            ->whereIn('i.sale_note_id', $documents->pluck('sale_note_id')->filter()->all() ?: [0])
            ->select('i.sale_note_id', 'r.hotel_room_id')->get()
            ->groupBy('sale_note_id');

        $days = [];
        foreach ($documents as $doc) {
            $rooms = collect($byDocument[$doc->id] ?? [])
                ->merge($doc->sale_note_id ? ($bySaleNote[$doc->sale_note_id] ?? []) : [])
                ->pluck('hotel_room_id')->unique();
            if ($rooms->isEmpty()) {
                continue; // no es de una habitación del hotel
            }
            $key = substr((string) $doc->date_of_issue, 0, 10);
            if (!isset($days[$key])) {
                $days[$key] = ['rooms' => [], 'boletas' => 0, 'facturas' => 0, 'amount' => 0.0];
            }
            $days[$key]['rooms'] = array_unique(array_merge($days[$key]['rooms'], $rooms->all()));
            $days[$key][$doc->document_type_id === '01' ? 'facturas' : 'boletas']++;
            $days[$key]['amount'] += (float) $doc->total;
        }

        $names = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        $rows = [];
        for ($d = $from->copy(); $d->lte($to); $d->addDay()) {
            $day = $days[$d->format('Y-m-d')] ?? ['rooms' => [], 'boletas' => 0, 'facturas' => 0, 'amount' => 0.0];
            $occupied = count($day['rooms']);
            $rows[] = [
                'date'     => $d->format('d/m/Y'),
                'weekday'  => $names[$d->dayOfWeek],
                'occupied' => $occupied,
                'free'     => max(0, $totalRooms - $occupied),
                'percent'  => $totalRooms > 0 ? round(min(100, $occupied * 100 / $totalRooms), 1) : 0,
                'boletas'  => $day['boletas'],
                'facturas' => $day['facturas'],
                'amount'   => round($day['amount'], 2),
            ];
        }

        $collection = collect($rows);
        $count = max(1, $collection->count());
        $best = $collection->sortByDesc('occupied')->first();

        return $this->header($establishmentId) + [
            'title'       => 'Estadística de ocupación',
            'period'      => $from->format('d/m/Y') . ' al ' . $to->format('d/m/Y'),
            'date_start'  => $from->format('Y-m-d'),
            'date_end'    => $to->format('Y-m-d'),
            'total_rooms' => $totalRooms,
            'rows'        => $rows,
            'totals'      => [
                'occupied' => $collection->sum('occupied'),
                'avg_rooms'=> round($collection->sum('occupied') / $count, 1),
                'percent'  => $totalRooms > 0 ? round($collection->sum('occupied') * 100 / ($totalRooms * $count), 1) : 0,
                'boletas'  => $collection->sum('boletas'),
                'facturas' => $collection->sum('facturas'),
                'amount'   => round($collection->sum('amount'), 2),
                'best'     => $best && $best['occupied'] > 0 ? $best['date'] . ' (' . $best['occupied'] . ' hab.)' : '-',
            ],
        ];
    }

    // ------------------------------------------------------------------ helpers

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

    private function range(Request $request, Carbon $defaultFrom, Carbon $defaultTo): array
    {
        $isDate = function ($v) { return is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v); };
        $from = $isDate($request->get('date_start')) ? Carbon::parse($request->get('date_start')) : $defaultFrom;
        $to = $isDate($request->get('date_end')) ? Carbon::parse($request->get('date_end')) : $defaultTo;
        if ($from->greaterThan($to)) {
            [$from, $to] = [$to, $from];
        }

        return [$from, $to];
    }

    private function pdf(string $view, array $data, string $name, string $format = 'A4')
    {
        $html = view($view, $data)->render();
        $pdf = new \Mpdf\Mpdf([
            'mode'          => 'utf-8',
            'format'        => $format,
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
