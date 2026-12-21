<?php

namespace Modules\Hotel\Services\GuestBot;

use App\CoreFacturalo\Helpers\Storage\StorageDocument;
use App\Http\Controllers\Tenant\WhatsappEvolutionController;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Modules\Hotel\Http\Controllers\HotelLandingController;
use Modules\Hotel\Http\Controllers\HotelRateRulesController;
use Modules\Hotel\Http\Controllers\HotelReservationCalendarController;
use Modules\Hotel\Http\Controllers\HotelSettingsController;
use Modules\Hotel\Models\HotelRent;
use Modules\Hotel\Models\HotelRentChange;
use Modules\Hotel\Models\HotelRentItem;
use Modules\Hotel\Models\HotelRentOrder;
use Modules\Hotel\Models\HotelRoom;

/**
 * Lo que el asistente puede consultar o hacer en el sistema del hotel. Todo lo
 * que devuelve son datos simples (arrays) para la IA; nunca expone cuántas
 * habitaciones están ocupadas ni datos de otros huéspedes.
 */
class GuestBotHotel
{
    use StorageDocument;

    /** @var array */
    private $config;

    public function __construct(array $config)
    {
        $this->config = $config;
    }

    // ------------------------------------------------------------ información

    public function info(): array
    {
        $company = DB::connection('tenant')->table('companies')->first();
        $branches = DB::connection('tenant')->table('establishments')->orderBy('id')->get()
            ->map(function ($e) {
                $address = trim((string) (($e->trade_address ?? null) ?: $e->address));

                return [
                    'establishment_id' => $e->id,
                    'nombre'           => $e->description,
                    'direccion'        => $address,
                    'telefono'         => $e->telephone,
                ];
            })->values()->all();

        $categories = $this->rooms()->groupBy(function ($r) {
            return $r['establishment_id'] . '|' . $r['category'];
        })->map(function ($group) {
            $first = $group->first();

            return [
                'sucursal'       => $first['establishment'],
                'tipo'           => $first['category'],
                'precio_noche'   => $group->min('base_price'),
                'capacidad'      => $group->max('capacity'),
            ];
        })->values()->all();

        return [
            'hotel'             => $company ? ($company->trade_name ?: $company->name) : '',
            'sucursales'        => $branches,
            'hora_ingreso'      => HotelLandingController::DEFAULT_INPUT_TIME,
            'hora_salida'       => HotelSettingsController::checkoutTime(),
            'tipos_habitacion'  => $categories,
            'informacion'       => (string) $this->config['info'],
            'como_pagar'        => (string) $this->config['payment_info'],
        ];
    }

    // --------------------------------------------------------- disponibilidad

    /** Habitaciones que se pueden reservar (activas y visibles en la web). */
    private function rooms()
    {
        $branches = DB::connection('tenant')->table('establishments')->pluck('description', 'id');

        return HotelRoom::with('category', 'rates.rate')
            ->where('active', true)
            ->where('web_visible', true)
            ->orderBy('name')
            ->get()
            ->map(function ($room) use ($branches) {
                $rate = $room->rates->first();
                $base = $room->web_price > 0 ? (float) $room->web_price : (float) ($rate->price ?? 0);

                return [
                    'id'               => $room->id,
                    'name'             => $room->name,
                    'establishment_id' => $room->establishment_id,
                    'establishment'    => $branches[$room->establishment_id] ?? '',
                    'category'         => $room->category->description ?? 'Habitación',
                    'category_id'      => $room->hotel_category_id,
                    'hotel_rate_id'    => $rate->hotel_rate_id ?? null,
                    'base_price'       => round($base, 2),
                    'capacity'         => $room->capacity ? (int) $room->capacity : null,
                    'beds'             => $room->beds,
                    'description'      => $room->short_description ?: $room->description,
                    'amenities'        => is_array($room->amenities) ? array_values($room->amenities) : [],
                    'images'           => is_array($room->images) ? array_values(array_filter($room->images)) : [],
                    'status'           => $room->status,
                ];
            });
    }

    /** Precio por noche con las tarifas automáticas (temporada / días de la semana). */
    public function stayPrice(array $room, Carbon $in, int $nights): array
    {
        $rules = HotelRateRulesController::activeRules();
        $base = (float) $room['base_price'];
        $total = 0;
        for ($i = 0; $i < $nights; $i++) {
            $date = $in->copy()->addDays($i);
            $price = $base;
            $rule = $this->ruleFor($rules, $date, $room);
            if ($rule && $base > 0) {
                if ($rule['mode'] === 'fixed') {
                    $price = (float) $rule['value'];
                } elseif ($rule['mode'] === 'amount') {
                    $price = $base + (float) $rule['value'];
                } else {
                    $price = $base * (1 + (float) $rule['value'] / 100);
                }
            }
            $total += max(0, round($price, 2));
        }

        return ['unit' => $nights ? round($total / $nights, 2) : $base, 'total' => round($total, 2)];
    }

    private function ruleFor(array $rules, Carbon $date, array $room): ?array
    {
        $ymd = $date->format('Y-m-d');
        $candidates = array_values(array_filter($rules, function ($r) use ($date, $ymd, $room) {
            $r = (array) $r;
            if (empty($r['active'])) {
                return false;
            }
            if (!empty($r['hotel_category_id']) && (int) $r['hotel_category_id'] !== (int) $room['category_id']) {
                return false;
            }
            if (!empty($r['hotel_rate_id']) && (int) $r['hotel_rate_id'] !== (int) $room['hotel_rate_id']) {
                return false;
            }
            if (($r['type'] ?? '') === 'season') {
                return !empty($r['date_from']) && !empty($r['date_to']) && $ymd >= $r['date_from'] && $ymd <= $r['date_to'];
            }

            return in_array($date->dayOfWeek, (array) ($r['weekdays'] ?? []));
        }));
        usort($candidates, function ($a, $b) {
            return (($b['priority'] ?? 0) <=> ($a['priority'] ?? 0)) ?: ((($b['type'] ?? '') === 'season') <=> (($a['type'] ?? '') === 'season'));
        });

        return $candidates ? (array) $candidates[0] : null;
    }

    public function parseDate($value): ?Carbon
    {
        $value = trim((string) $value);
        foreach (['Y-m-d', 'd/m/Y', 'd-m-Y'] as $fmt) {
            try {
                $d = Carbon::createFromFormat($fmt, $value);
                if ($d && $d->format($fmt) === $value) {
                    return $d->startOfDay();
                }
            } catch (\Throwable $e) {
            }
        }

        return null;
    }

    /** Fechas → [in, out, nights] o un error. */
    private function stayDates($checkin, $checkout, $nights)
    {
        $in = $this->parseDate($checkin);
        if (!$in) {
            return 'Fecha de ingreso no válida (use AAAA-MM-DD).';
        }
        if ($in->lt(Carbon::today())) {
            return 'La fecha de ingreso ya pasó.';
        }
        $out = $checkout ? $this->parseDate($checkout) : null;
        if (!$out && $nights) {
            $out = $in->copy()->addDays(max(1, (int) $nights));
        }
        if (!$out || $out->lte($in)) {
            return 'Indique la fecha de salida o cuántas noches.';
        }
        $n = $in->diffInDays($out);
        if ($n > 60) {
            return 'Para estadías de más de 60 noches, el cliente debe hablar con recepción.';
        }

        return [$in, $out, $n];
    }

    private function window(Carbon $in, Carbon $out): array
    {
        return [
            Carbon::parse($in->format('Y-m-d') . ' ' . HotelLandingController::DEFAULT_INPUT_TIME),
            Carbon::parse($out->format('Y-m-d') . ' ' . HotelSettingsController::checkoutTime()),
        ];
    }

    public function availability(array $a): array
    {
        $dates = $this->stayDates($a['checkin'] ?? null, $a['checkout'] ?? null, $a['nights'] ?? null);
        if (is_string($dates)) {
            return ['error' => $dates];
        }
        [$in, $out, $nights] = $dates;
        [$start, $end] = $this->window($in, $out);
        $guests = max(1, (int) ($a['guests'] ?? 1));
        $establishmentId = !empty($a['establishment_id']) ? (int) $a['establishment_id'] : null;
        $wanted = mb_strtolower(trim((string) ($a['room_type'] ?? '')));

        $free = $this->rooms()->filter(function ($r) use ($start, $end, $guests, $establishmentId, $wanted) {
            if ($r['status'] === 'MANTENIMIENTO') {
                return false;
            }
            if ($establishmentId && (int) $r['establishment_id'] !== $establishmentId) {
                return false;
            }
            if ($r['capacity'] && $guests > $r['capacity']) {
                return false;
            }
            if ($wanted !== '' && mb_strpos(mb_strtolower($r['category']), $wanted) === false) {
                return false;
            }

            return HotelRent::findOverlappingRent($r['id'], $start, $end) === null;
        });

        $options = $free->groupBy(function ($r) {
            return $r['establishment_id'] . '|' . $r['category'];
        })->map(function ($group) use ($in, $nights) {
            $best = $group->map(function ($r) use ($in, $nights) {
                return $r + ['price' => $this->stayPrice($r, $in, $nights)];
            })->sortBy(function ($r) {
                return $r['price']['total'];
            })->first();

            return [
                'room_id'      => $best['id'],
                'sucursal'     => $best['establishment'],
                'tipo'         => $best['category'],
                'precio_noche' => $best['price']['unit'],
                'total'        => $best['price']['total'],
                'capacidad'    => $best['capacity'],
                'camas'        => $best['beds'],
                'descripcion'  => $best['description'],
                'comodidades'  => $best['amenities'],
                'tiene_fotos'  => count($best['images']) > 0,
            ];
        })->sortBy('total')->values()->take(10)->all();

        return [
            'ingreso'  => $in->format('Y-m-d') . ' desde las ' . HotelLandingController::DEFAULT_INPUT_TIME,
            'salida'   => $out->format('Y-m-d') . ' hasta las ' . HotelSettingsController::checkoutTime(),
            'noches'   => $nights,
            'personas' => $guests,
            'opciones' => $options,
            'nota'     => $options ? 'Precios en soles. Para reservar use room_id.' : 'No hay habitaciones libres para esas fechas y personas. Ofrezca otras fechas o hablar con recepción.',
        ];
    }

    /** Fotos (rutas en disco) de una habitación. */
    public function roomPhotos(int $roomId): array
    {
        $room = HotelRoom::find($roomId);
        if (!$room || !is_array($room->images)) {
            return [];
        }
        $files = [];
        foreach (array_slice(array_values(array_filter($room->images)), 0, 4) as $image) {
            if (!is_string($image) || str_starts_with($image, 'http')) {
                continue;
            }
            $path = storage_path('app/public/uploads/hotel/rooms/' . basename($image));
            if (is_file($path)) {
                $files[] = $path;
            }
        }

        return $files;
    }

    // ---------------------------------------------------------------- personas

    public function lookupDocument(string $type, string $number): array
    {
        $response = app(HotelLandingController::class)->documentLookup($type, $number);
        $data = json_decode($response->getContent(), true) ?: [];
        if (empty($data['success'])) {
            return ['encontrado' => false, 'mensaje' => $data['message'] ?? 'No se encontró.'];
        }
        $d = (array) $data['data'];

        return [
            'encontrado' => true,
            'nombre'     => $d['name'] ?? ($d['nombre_o_razon_social'] ?? ''),
            'direccion'  => $d['address'] ?? ($d['direccion'] ?? ''),
        ];
    }

    /** Ficha del cliente (crea si no existe) y guarda su celular. */
    private function person(string $docType, string $number, string $name, ?string $phone): ?Person
    {
        $typeId = $docType === 'ruc' ? '6' : ($docType === 'dni' ? '1' : (in_array($docType, ['4', '7', 'ce', 'pasaporte'], true) ? ($docType === 'pasaporte' ? '7' : '4') : '1'));
        $number = in_array($typeId, ['1', '6'], true) ? preg_replace('/\D/', '', $number) : trim($number);
        if (($typeId === '1' && strlen($number) !== 8) || ($typeId === '6' && strlen($number) !== 11) || strlen($number) < 3) {
            return null;
        }
        $person = Person::where('type', 'customers')->where('number', $number)->first();
        if (!$person) {
            $person = new Person();
            $person->type = 'customers';
            $person->identity_document_type_id = $typeId;
            $person->number = $number;
            $person->name = $name;
            $person->country_id = 'PE';
        }
        if ($phone && !$person->telephone) {
            $person->telephone = GuestBotConfig::short($phone);
        }
        $person->save();

        return $person;
    }

    // ----------------------------------------------------------------- reservas

    public function createReservation(array $a, $chat): array
    {
        if (empty($this->config['reservations'])) {
            return ['error' => 'Las reservas por WhatsApp no están activadas. Derive a recepción.'];
        }
        $dates = $this->stayDates($a['checkin'] ?? null, $a['checkout'] ?? null, $a['nights'] ?? null);
        if (is_string($dates)) {
            return ['error' => $dates];
        }
        [$in, $out, $nights] = $dates;
        [$start, $end] = $this->window($in, $out);
        $room = $this->rooms()->firstWhere('id', (int) ($a['room_id'] ?? 0));
        if (!$room || $room['status'] === 'MANTENIMIENTO') {
            return ['error' => 'Esa habitación no se puede reservar. Vuelva a consultar disponibilidad.'];
        }
        $guests = max(1, (int) ($a['guests'] ?? 1));
        if ($room['capacity'] && $guests > $room['capacity']) {
            return ['error' => "Esa habitación es para máximo {$room['capacity']} persona(s)."];
        }
        $name = trim((string) ($a['name'] ?? ''));
        if ($name === '') {
            return ['error' => 'Falta el nombre del titular.'];
        }

        DB::connection('tenant')->beginTransaction();
        try {
            if (HotelRent::findOverlappingRent($room['id'], $start, $end)) {
                DB::connection('tenant')->rollBack();

                return ['error' => 'Esa habitación acaba de ocuparse para esas fechas. Consulte disponibilidad otra vez.'];
            }
            $price = $this->stayPrice($room, $in, $nights);
            $person = !empty($a['document_number'])
                ? $this->person(strtolower((string) ($a['document_type'] ?? 'dni')), (string) $a['document_number'], $name, $chat->phone)
                : null;
            $customer = [
                'name'                      => $person ? ($person->name ?: $name) : $name,
                'number'                    => $person->number ?? null,
                'identity_document_type_id' => $person->identity_document_type_id ?? '1',
                'telephone'                 => $chat->phone ? GuestBotConfig::short($chat->phone) : null,
                'email'                     => null,
                'address'                   => $person->address ?? null,
            ];
            if ($person) {
                $customer['id'] = $person->id;
                $customer['description'] = trim($person->number . ' - ' . $person->name, ' -');
            }
            $notes = 'Reserva por WhatsApp (asistente)';
            if (!empty($a['notes'])) {
                $notes .= ' · ' . mb_substr((string) $a['notes'], 0, 300);
            }
            $columns = DB::connection('tenant')->getSchemaBuilder()->getColumnListing('hotel_rents');
            $rentData = [
                'customer_id'      => $person->id ?? 0,
                'customer'         => $customer,
                'notes'            => $notes,
                'adults'           => $guests,
                'children'         => 0,
                'towels'           => 1,
                'hotel_room_id'    => $room['id'],
                'hotel_rate_id'    => $room['hotel_rate_id'],
                'rental_price'     => $price['unit'],
                'duration'         => $nights,
                'quantity_persons' => $guests,
                'data_persons'     => null,
                'payment_status'   => 'DEBT',
                'input_date'       => $in->format('Y-m-d'),
                'input_time'       => HotelLandingController::DEFAULT_INPUT_TIME,
                'output_date'      => $out->format('Y-m-d'),
                'output_time'      => HotelSettingsController::checkoutTime(),
                'is_reserve'       => true,
                'status'           => 'ACTIVE',
                'establishment_id' => $room['establishment_id'],
            ];
            $rent = HotelRent::create($rentData);
            if (in_array('reservation_origin', $columns, true)) {
                DB::connection('tenant')->table('hotel_rents')->where('id', $rent->id)->update(['reservation_origin' => 'whatsapp']);
            }

            $order = new HotelRentOrder();
            $order->hotel_rent_id = $rent->id;
            $order->order_number = 1;
            $order->order_status = 'DEBT';
            $order->establishment_id = $room['establishment_id'];
            $order->save();

            $roomModel = HotelRoom::find($room['id']);
            $description = trim($room['category'] . ' ' . $room['name']);
            $item = new HotelRentItem();
            $item->type = 'HAB';
            $item->hotel_rent_id = $rent->id;
            $item->item_id = $roomModel->item_id;
            $item->item = [
                'item_id'     => $roomModel->item_id,
                'description' => $description,
                'quantity'    => $nights,
                'unit_price'  => $price['unit'],
                'total'       => $price['total'],
                'item'        => [
                    'description'      => $description,
                    'name_product_pdf' => $description,
                    'unit_price'       => $price['unit'],
                ],
            ];
            $item->quantity = $nights;
            $item->unit_price = $price['unit'];
            $item->total = $price['total'];
            $item->payment_status = 'DEBT';
            $item->hotel_rent_order_id = $order->id;
            $item->save();

            DB::connection('tenant')->commit();
        } catch (\Throwable $e) {
            DB::connection('tenant')->rollBack();
            report($e);

            return ['error' => 'No se pudo registrar la reserva. Derive a recepción.'];
        }

        $chat->person_id = $person->id ?? $chat->person_id;
        $chat->save();
        GuestBotEngine::remember($chat, 'reservas', $rent->id);

        $this->notifyReception($room['establishment_id'],
            "📲 *Nueva reserva por WhatsApp* (asistente)\n"
            . "🛏️ {$description} · {$room['establishment']}\n"
            . "👤 {$customer['name']}" . (!empty($customer['number']) ? " ({$customer['number']})" : '') . "\n"
            . '📅 ' . $in->format('d/m/Y') . ' al ' . $out->format('d/m/Y') . " ({$nights} noche(s))\n"
            . '💰 S/ ' . number_format($price['total'], 2) . "\n"
            . '📞 +' . ($chat->phone ?: '-') . "\n"
            . 'Código R-' . str_pad($rent->id, 6, '0', STR_PAD_LEFT) . '. Está en el calendario de reservas.');

        return [
            'ok'          => true,
            'reserva_id'  => $rent->id,
            'codigo'      => 'R-' . str_pad($rent->id, 6, '0', STR_PAD_LEFT),
            'habitacion'  => $description,
            'sucursal'    => $room['establishment'],
            'ingreso'     => $in->format('d/m/Y') . ' desde las ' . HotelLandingController::DEFAULT_INPUT_TIME,
            'salida'      => $out->format('d/m/Y') . ' hasta las ' . HotelSettingsController::checkoutTime(),
            'noches'      => $nights,
            'total'       => $price['total'],
            'como_pagar'  => (string) $this->config['payment_info'],
        ];
    }

    /** Constancia de reserva en PDF (la misma del calendario). */
    public function voucherPdf(int $rentId): ?string
    {
        try {
            $response = app(HotelReservationCalendarController::class)->reservationVoucher($rentId);
            $content = method_exists($response, 'getContent') ? $response->getContent() : null;

            return $content && substr($content, 0, 4) === '%PDF' ? $content : null;
        } catch (\Throwable $e) {
            report($e);

            return null;
        }
    }

    /** Reservas futuras del cliente de este chat. */
    public function reservationsFor($chat): array
    {
        $ids = (array) (GuestBotEngine::context($chat)['reservas'] ?? []);
        $personIds = $this->personIdsFor($chat);
        $rents = HotelRent::with('room.category')
            ->where('is_reserve', true)
            ->where('status', '!=', 'FINALIZADO')
            ->where('output_date', '>=', Carbon::today()->format('Y-m-d'))
            ->where(function ($q) use ($ids, $personIds) {
                $q->whereIn('id', $ids ?: [0])->orWhereIn('customer_id', $personIds ?: [0]);
            })
            ->orderBy('input_date')->limit(5)->get();

        return $rents->map(function ($r) {
            return [
                'reserva_id' => $r->id,
                'codigo'     => 'R-' . str_pad($r->id, 6, '0', STR_PAD_LEFT),
                'habitacion' => trim((optional(optional($r->room)->category)->description ?? 'Habitación') . ' ' . optional($r->room)->name),
                'ingreso'    => Carbon::parse($r->input_date)->format('d/m/Y'),
                'salida'     => Carbon::parse($r->output_date)->format('d/m/Y'),
                'noches'     => (int) $r->duration,
                'total'      => round((float) $r->items->where('type', '!=', 'PAY')->sum('total'), 2),
            ];
        })->values()->all();
    }

    public function changeReservationDates(array $a, $chat): array
    {
        if (empty($this->config['change_dates'])) {
            return ['error' => 'El cambio de fechas por WhatsApp no está activado. Use avisar_recepcion.'];
        }
        $mine = collect($this->reservationsFor($chat))->pluck('reserva_id')->all();
        $rent = in_array((int) ($a['reserva_id'] ?? 0), $mine, true) ? HotelRent::with('room')->find((int) $a['reserva_id']) : null;
        if (!$rent) {
            return ['error' => 'No encuentro esa reserva a nombre de este cliente. Pida su DNI con identificar_cliente o derive a recepción.'];
        }
        if (Carbon::parse($rent->input_date)->lt(Carbon::today())) {
            return ['error' => 'La reserva ya empezó; el cambio lo hace recepción.'];
        }
        $dates = $this->stayDates($a['checkin'] ?? null, $a['checkout'] ?? null, $a['nights'] ?? null);
        if (is_string($dates)) {
            return ['error' => $dates];
        }
        [$in, $out, $nights] = $dates;
        [$start, $end] = $this->window($in, $out);

        $rooms = $this->rooms();
        $current = $rooms->firstWhere('id', $rent->hotel_room_id);
        $target = null;
        if ($current && !HotelRent::findOverlappingRent($current['id'], $start, $end, $rent->id)) {
            $target = $current;
        } elseif ($current) {
            // Otra habitación del mismo tipo y sucursal
            $target = $rooms->first(function ($r) use ($current, $start, $end, $rent) {
                return $r['category'] === $current['category'] && $r['establishment_id'] === $current['establishment_id']
                    && $r['status'] !== 'MANTENIMIENTO'
                    && !HotelRent::findOverlappingRent($r['id'], $start, $end, $rent->id);
            });
        }
        if (!$target) {
            return ['error' => 'No hay una habitación del mismo tipo libre en esas fechas. Ofrezca consultar disponibilidad para otras fechas.'];
        }
        if (empty($a['confirmed'])) {
            $price = $this->stayPrice($target, $in, $nights);

            return [
                'pendiente_confirmar' => true,
                'nuevo_ingreso'       => $in->format('d/m/Y'),
                'nueva_salida'        => $out->format('d/m/Y'),
                'noches'              => $nights,
                'nuevo_total'         => $price['total'],
                'nota'                => 'Muestre el resumen y pida confirmación; luego llame de nuevo con confirmed=true.',
            ];
        }
        $price = $this->stayPrice($target, $in, $nights);
        $request = Request::create('/', 'PUT', [
            'hotel_room_id' => $target['id'],
            'input_date'    => $in->format('Y-m-d'),
            'input_time'    => HotelLandingController::DEFAULT_INPUT_TIME,
            'output_date'   => $out->format('Y-m-d'),
            'output_time'   => HotelSettingsController::checkoutTime(),
            'duration'      => $nights,
            'rental_price'  => $price['unit'],
        ]);
        $request->headers->set('Accept', 'application/json');
        try {
            $response = app(HotelReservationCalendarController::class)->updateReservation($request, $rent->id);
            $result = json_decode($response->getContent(), true) ?: [];
        } catch (\Throwable $e) {
            report($e);
            $result = ['success' => false];
        }
        if (empty($result['success'])) {
            return ['error' => ($result['message'] ?? 'No se pudo cambiar.') . ' Derive a recepción.'];
        }
        $rent->refresh();
        $total = round((float) $rent->items()->where('type', '!=', 'PAY')->sum('total'), 2);
        $this->notifyReception($target['establishment_id'],
            "📲 *Cambio de fechas por WhatsApp*\nReserva R-" . str_pad($rent->id, 6, '0', STR_PAD_LEFT)
            . "\n🛏️ Habitación " . $target['name'] . "\n📅 Ahora: " . $in->format('d/m/Y') . ' al ' . $out->format('d/m/Y')
            . "\n💰 S/ " . number_format($total, 2) . (!empty($result['warning']) ? "\n⚠️ " . $result['warning'] : ''));

        return [
            'ok'         => true,
            'reserva_id' => $rent->id,
            'habitacion' => $target['category'] . ' ' . $target['name'],
            'ingreso'    => $in->format('d/m/Y'),
            'salida'     => $out->format('d/m/Y'),
            'total'      => $total,
            'aviso'      => $result['warning'] ?? null,
        ];
    }

    // ------------------------------------------------------- huésped alojado

    /** Identifica al huésped alojado: número de habitación + su documento. */
    public function verifyStay(array $a, $chat): array
    {
        $roomName = trim((string) ($a['room'] ?? ''));
        $doc = preg_replace('/\s+/', '', (string) ($a['document_number'] ?? ''));
        if ($roomName === '' || $doc === '') {
            return ['error' => 'Pida el número de habitación y el DNI del huésped.'];
        }
        $rents = HotelRent::with('room')
            ->where('is_reserve', false)->where('status', '!=', 'FINALIZADO')
            ->whereHas('room', function ($q) use ($roomName) {
                $q->where('name', $roomName);
            })->get();
        foreach ($rents as $rent) {
            $customer = $rent->customer ?: (object) [];
            $numbers = [(string) ($customer->number ?? '')];
            foreach ((array) ($rent->data_persons ?: []) as $p) {
                $p = (array) $p;
                $numbers[] = (string) ($p['number'] ?? '');
            }
            if (in_array($doc, array_filter($numbers), true)) {
                $chat->hotel_rent_id = $rent->id;
                if ($rent->customer_id && ($customer->number ?? '') === $doc) {
                    $chat->person_id = $rent->customer_id;
                    $person = Person::find($rent->customer_id);
                    if ($person && !$person->telephone && $chat->phone) {
                        $person->telephone = GuestBotConfig::short($chat->phone);
                        $person->save();
                    }
                }
                $chat->save();

                return ['ok' => true, 'habitacion' => $rent->room->name, 'titular' => $customer->name ?? '', 'sale' => Carbon::parse($rent->output_date)->format('d/m/Y') . ' ' . substr((string) $rent->output_time, 0, 5)];
            }
        }

        return ['error' => 'No coincide: no hay un huésped alojado con ese documento en esa habitación.'];
    }

    /** Estadía en curso del cliente de este chat (verificada o por su celular). */
    public function activeStay($chat): ?HotelRent
    {
        if ($chat->hotel_rent_id) {
            $rent = HotelRent::with('room')->find($chat->hotel_rent_id);
            if ($rent && !$rent->is_reserve && $rent->status !== 'FINALIZADO') {
                return $rent;
            }
        }
        $personIds = $this->personIdsFor($chat, false);
        if (!$personIds) {
            return null;
        }

        return HotelRent::with('room')->where('is_reserve', false)->where('status', '!=', 'FINALIZADO')
            ->whereIn('customer_id', $personIds)->orderByDesc('id')->first();
    }

    /** Fichas de cliente del chat: la verificada y las que tienen su celular. */
    private function personIdsFor($chat, bool $includeVerified = true): array
    {
        $ids = [];
        if ($includeVerified && $chat->person_id) {
            $ids[] = (int) $chat->person_id;
        }
        $short = GuestBotConfig::short($chat->phone);
        if (strlen($short) === 9) {
            $ids = array_merge($ids, Person::where('type', 'customers')
                ->where(function ($q) use ($short) {
                    $q->where('telephone', $short)->orWhere('telephone', '51' . $short)->orWhere('telephone', '+51' . $short)
                        ->orWhere('telephone', '+51 ' . $short);
                })->pluck('id')->all());
        }
        if (!$includeVerified && $chat->person_id) {
            $ids[] = (int) $chat->person_id;
        }

        return array_values(array_unique(array_map('intval', $ids)));
    }

    public function stayInfo($chat): array
    {
        $rent = $this->activeStay($chat);
        if (!$rent) {
            return ['alojado' => false, 'nota' => 'No sé en qué habitación está. Pida número de habitación y DNI y use verificar_huesped.'];
        }
        $customer = $rent->customer ?: (object) [];

        return [
            'alojado'    => true,
            'habitacion' => optional($rent->room)->name,
            'titular'    => $customer->name ?? '',
            'salida'     => Carbon::parse($rent->output_date)->format('d/m/Y') . ' ' . substr((string) $rent->output_time, 0, 5),
        ];
    }

    public function menu(?string $query): array
    {
        if (empty($this->config['room_service'])) {
            return ['error' => 'El servicio a la habitación por WhatsApp no está activado.'];
        }
        $ids = array_filter(array_map('intval', (array) $this->config['menu_item_ids']));
        $q = Item::query()->where('active', true)->where('unit_type_id', '!=', 'ZZ')->where('sale_unit_price', '>', 0);
        if ($ids) {
            $q->whereIn('id', $ids);
        }
        $query = trim((string) $query);
        if ($query !== '') {
            foreach (preg_split('/\s+/', $query) as $word) {
                $word = rtrim(mb_strtolower($word), 's');
                if (mb_strlen($word) >= 2) {
                    $q->where('description', 'like', '%' . $word . '%');
                }
            }
        }
        $items = $q->orderBy('description')->limit(40)->get(['id', 'description', 'sale_unit_price']);

        // El mismo producto puede estar dos veces (uno por sucursal): se muestra una vez
        return [
            'productos' => $items->unique(function ($i) {
                return mb_strtolower(trim($i->description)) . '|' . (float) $i->sale_unit_price;
            })->map(function ($i) {
                return ['item_id' => $i->id, 'nombre' => $i->description, 'precio' => round((float) $i->sale_unit_price, 2)];
            })->values()->all(),
        ];
    }

    /** Pedido a la habitación: se carga a la cuenta del huésped y se avisa a recepción. */
    public function roomServiceOrder(array $a, $chat): array
    {
        if (empty($this->config['room_service'])) {
            return ['error' => 'El servicio a la habitación por WhatsApp no está activado.'];
        }
        $rent = $this->activeStay($chat);
        if (!$rent) {
            return ['error' => 'Primero identifique al huésped (número de habitación y DNI) con verificar_huesped.'];
        }
        $lines = [];
        $allowed = array_filter(array_map('intval', (array) $this->config['menu_item_ids']));
        foreach ((array) ($a['items'] ?? []) as $row) {
            $row = (array) $row;
            $item = Item::where('active', true)->find((int) ($row['item_id'] ?? 0));
            $qty = max(1, min(20, (int) ($row['quantity'] ?? 1)));
            if (!$item || ($allowed && !in_array($item->id, $allowed, true)) || $item->sale_unit_price <= 0) {
                return ['error' => 'Producto no disponible: ' . ($row['item_id'] ?? '?') . '. Use ver_menu.'];
            }
            $lines[] = [$item, $qty];
        }
        if (!$lines) {
            return ['error' => 'No hay productos en el pedido.'];
        }
        $summary = [];
        $total = 0;
        foreach ($lines as [$item, $qty]) {
            $summary[] = $qty . ' x ' . $item->description . ' (S/ ' . number_format($item->sale_unit_price * $qty, 2) . ')';
            $total += $item->sale_unit_price * $qty;
        }
        if (empty($a['confirmed'])) {
            return ['pendiente_confirmar' => true, 'pedido' => $summary, 'total' => round($total, 2), 'habitacion' => $rent->room->name,
                'nota' => 'Muestre el pedido y el total (se carga a su cuenta) y pida confirmación; luego llame con confirmed=true.'];
        }

        DB::connection('tenant')->beginTransaction();
        try {
            foreach ($lines as [$item, $qty]) {
                $json = $this->productJson($item, $qty);
                $row = new HotelRentItem();
                $row->type = 'PRO';
                $row->hotel_rent_id = $rent->id;
                $row->item_id = $item->id;
                $row->item = $json;
                $row->payment_status = 'DEBT';
                $row->hotel_rent_order_id = null;
                $row->save();
                HotelRentChange::create([
                    'hotel_rent_id'    => $rent->id,
                    'change_type'      => 'PRODUCT_ADD',
                    'old_values'       => [],
                    'new_values'       => ['products' => [['item_id' => $row->id, 'name' => $item->description, 'quantity' => $qty, 'total' => $json['total']]], 'item_ids' => [$row->id]],
                    'notes'            => 'Producto pedido por WhatsApp (asistente): ' . $item->description,
                    'price_difference' => (float) $json['total'],
                    'user_id'          => null,
                ]);
            }
            DB::connection('tenant')->commit();
        } catch (\Throwable $e) {
            DB::connection('tenant')->rollBack();
            report($e);

            return ['error' => 'No se pudo registrar el pedido. Derive a recepción.'];
        }

        $note = trim((string) ($a['note'] ?? ''));
        $this->notifyReception($rent->room->establishment_id ?? $rent->establishment_id,
            '🛎️ *Pedido a la habitación ' . $rent->room->name . "* (WhatsApp)\n• " . implode("\n• ", $summary)
            . "\n💰 Total S/ " . number_format($total, 2) . ' (cargado a la cuenta)' . ($note !== '' ? "\n📝 " . $note : ''));

        return ['ok' => true, 'pedido' => $summary, 'total' => round($total, 2), 'nota' => 'Pedido enviado a recepción y cargado a la cuenta de la habitación.'];
    }

    /** JSON del producto igual al que arma recepción (se copia uno real del mismo hotel). */
    private function productJson(Item $item, int $qty): array
    {
        $template = HotelRentItem::where('type', 'PRO')->where('item_id', $item->id)->orderByDesc('id')->value('item')
            ?: HotelRentItem::where('type', 'PRO')->orderByDesc('id')->value('item');
        $template = $template ? json_decode(json_encode($template), true) : [];
        $pct = isset($template['percentage_igv']) ? (float) $template['percentage_igv'] : 18;
        $unit = (float) $item->sale_unit_price;
        $total = round($unit * $qty, 2);
        $affectation = (string) ($item->sale_affectation_igv_type_id ?: '10');
        $taxed = $affectation === '10';
        $base = $taxed ? $total / (1 + $pct / 100) : $total;
        $igv = $total - $base;

        $inner = (array) ($template['item'] ?? []);
        if (($template['item_id'] ?? null) != $item->id) {
            $inner = array_merge($inner, [
                'id'                           => $item->id,
                'item_code'                    => $item->item_code,
                'internal_id'                  => $item->internal_id,
                'description'                  => $item->description,
                'full_description'             => trim(($item->internal_id ? $item->internal_id . ' - ' : '') . $item->description),
                'text_filter'                  => $item->description,
                'name_product_pdf'             => $item->name_product_pdf ?? null,
                'unit_type_id'                 => $item->unit_type_id,
                'original_unit_type_id'        => $item->unit_type_id,
                'sale_unit_price'              => (string) $item->sale_unit_price,
                'sale_affectation_igv_type_id' => $affectation,
                'has_igv'                      => (bool) $item->has_igv,
                'currency_type_id'             => $item->currency_type_id ?: 'PEN',
                'barcode'                      => $item->barcode,
                'lots'                         => [],
                'lots_group'                   => [],
                'warehouses'                   => [],
                'stock'                        => null,
            ]);
        }

        return array_merge($template, [
            'id'                      => null,
            'payment_status'          => 'DEBT',
            'item_id'                 => $item->id,
            'affectation_igv_type_id' => $affectation,
            'name_product_pdf'        => null,
            'percentage_igv'          => $pct,
            'quantity'                => $qty,
            'unit_price'              => $unit,
            'unit_value'              => $taxed ? $unit / (1 + $pct / 100) : $unit,
            'input_unit_price_value'  => number_format($unit, 4, '.', ''),
            'total'                   => $total,
            'total_value'             => round($base, 6),
            'total_base_igv'          => round($base, 6),
            'total_igv'               => round($igv, 6),
            'total_taxes'             => round($igv, 6),
            'total_discount'          => 0,
            'total_charge'            => 0,
            'charges'                 => [],
            'discounts'               => [],
            'description'             => $item->description,
            'item'                    => $inner,
        ]);
    }

    // ------------------------------------------------------------ comprobantes

    public function documentsFor($chat): array
    {
        if (empty($this->config['documents'])) {
            return ['error' => 'El reenvío de comprobantes por WhatsApp no está activado.'];
        }
        $personIds = $this->personIdsFor($chat);
        if ($rent = $this->activeStay($chat)) {
            if ($rent->customer_id) {
                $personIds[] = (int) $rent->customer_id;
            }
        }
        if (!$personIds) {
            return ['error' => 'No sé quién es el cliente. Si está alojado use verificar_huesped; si no, derive a recepción.'];
        }
        $docs = DB::connection('tenant')->table('documents')
            ->whereIn('customer_id', $personIds)->whereIn('document_type_id', ['01', '03'])
            ->orderByDesc('date_of_issue')->orderByDesc('id')->limit(8)
            ->get(['id', 'document_type_id', 'series', 'number', 'date_of_issue', 'total'])
            ->map(function ($d) {
                return ['tipo' => $d->document_type_id === '01' ? 'factura' : 'boleta', 'id' => $d->id, 'numero' => $d->series . '-' . $d->number,
                    'fecha' => Carbon::parse($d->date_of_issue)->format('d/m/Y'), 'total' => (float) $d->total];
            });
        $notes = DB::connection('tenant')->table('sale_notes')
            ->whereIn('customer_id', $personIds)
            ->orderByDesc('date_of_issue')->orderByDesc('id')->limit(5)
            ->get(['id', 'series', 'number', 'date_of_issue', 'total'])
            ->map(function ($d) {
                return ['tipo' => 'nota_venta', 'id' => $d->id, 'numero' => $d->series . '-' . $d->number,
                    'fecha' => Carbon::parse($d->date_of_issue)->format('d/m/Y'), 'total' => (float) $d->total];
            });

        return ['comprobantes' => $docs->merge($notes)->values()->all()];
    }

    /** PDF del comprobante (solo si es del cliente de este chat). [binario, nombre] */
    public function documentPdf(string $type, int $id, $chat): ?array
    {
        $list = $this->documentsFor($chat)['comprobantes'] ?? [];
        $match = collect($list)->first(function ($d) use ($type, $id) {
            return $d['id'] === $id && $d['tipo'] === $type;
        });
        if (!$match) {
            return null;
        }
        $table = $type === 'nota_venta' ? 'sale_notes' : 'documents';
        $row = DB::connection('tenant')->table($table)->find($id);
        if (!$row || empty($row->filename)) {
            return null;
        }
        try {
            $pdf = $this->getGeneratedPdf($row->filename, $type === 'nota_venta' ? 'sale_note' : 'pdf');
        } catch (\Throwable $e) {
            $pdf = null;
        }

        return $pdf ? [$pdf, $match['numero'] . '.pdf'] : null;
    }

    // ---------------------------------------------------------------- avisos

    /** Aviso a recepción (Configuración → Hotel → Asistente → Avisar a recepción). */
    public function notifyReception($establishmentId, string $text): void
    {
        try {
            $map = (array) ($this->config['notify_phones'] ?? []);
            if (!array_filter($map)) {
                $map = (array) (HotelSettingsController::current()['wa_occupied_phones'] ?? []);
            }
            $phones = GuestBotConfig::phoneList(($map['0'] ?? '') . ',' . ($map[(string) $establishmentId] ?? ''));
            $wa = app(WhatsappEvolutionController::class);
            foreach ($phones as $phone) {
                $wa->sendTextMessage($phone, $text, 10);
            }
        } catch (\Throwable $e) {
            report($e);
        }
    }

    public function notifyReceptionImage($establishmentId, string $base64, string $mime, string $caption): void
    {
        try {
            $map = (array) ($this->config['notify_phones'] ?? []);
            if (!array_filter($map)) {
                $map = (array) (HotelSettingsController::current()['wa_occupied_phones'] ?? []);
            }
            $phones = GuestBotConfig::phoneList(($map['0'] ?? '') . ',' . ($establishmentId ? ($map[(string) $establishmentId] ?? '') : implode(',', $map)));
            $wa = app(WhatsappEvolutionController::class);
            foreach ($phones as $phone) {
                $wa->sendMediaToChat($phone, 'image', $base64, $mime ?: 'image/jpeg', null, $caption);
            }
        } catch (\Throwable $e) {
            report($e);
        }
    }

    /** Números del personal y del propio sistema: el asistente nunca les responde. */
    public static function staffNumbers(): array
    {
        $db = DB::connection('tenant');
        $raw = [];
        try {
            $raw = array_merge($raw, $db->table('users')->pluck('personal_cell_phone')->all());
        } catch (\Throwable $e) {
        }
        try {
            $raw = array_merge($raw, $db->table('users')->pluck('telephone')->all());
        } catch (\Throwable $e) {
        }
        $raw = array_merge($raw, $db->table('establishments')->pluck('telephone')->all());
        $settings = HotelSettingsController::current();
        foreach (['wa_cleaning_phones', 'wa_occupied_phones'] as $key) {
            $raw = array_merge($raw, array_values((array) ($settings[$key] ?? [])));
        }
        $raw = array_merge($raw, array_values((array) (GuestBotConfig::current()['notify_phones'] ?? [])));
        $out = [];
        foreach ($raw as $value) {
            foreach (GuestBotConfig::phoneList($value) as $phone) {
                $out[] = GuestBotConfig::short($phone);
            }
        }

        return array_values(array_unique($out));
    }
}
