<?php

namespace Modules\Hotel\Http\Controllers;

use App\Models\Tenant\Person;
use App\Models\Tenant\Series;
use App\Services\SeriesResolver;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Request;
use Modules\Hotel\Models\HotelRent;
use Modules\Hotel\Models\HotelRentItem;
use Modules\Hotel\Models\HotelRentItemPayment;
use Modules\Hotel\Models\HotelRoom;
use Modules\Hotel\Models\HotelRoomRate;
use Modules\Hotel\Models\HotelRate;
use Modules\Hotel\Models\HotelRentChange;
use Modules\Hotel\Models\HotelRentNote;
use App\Models\Tenant\Item;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Company;
use App\Models\Tenant\Establishment;
use Modules\Hotel\Models\HotelRentOrder;
use App\Models\Tenant\PaymentMethodType;
use Modules\Finance\Traits\FinanceTrait;
use App\Models\Tenant\Catalogs\DocumentType;
use Modules\Hotel\Http\Requests\HotelRentRequest;
use App\Models\Tenant\Catalogs\AffectationIgvType;
use Modules\Hotel\Http\Requests\HotelRentItemRequest;
use Modules\Hotel\Exports\HotelRentExport;
use Carbon\Carbon;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\Document;
use App\Http\Controllers\Tenant\SaleNoteController;

class HotelRentController extends Controller
{
    use FinanceTrait;

	public function rent($roomId)
	{
		$room = HotelRoom::with('category', 'rates.rate')
			->findOrFail($roomId);

		$affectation_igv_types = AffectationIgvType::whereActive()->get();
		$series = app(SeriesResolver::class)->applyContext(Series::where('establishment_id',  auth()->user()->establishment_id))->get();

		// Verificar si es un check-in de reserva
		$isCheckin = request()->get('checkin', false);
		$reservation = null;

		if ($isCheckin) {
			// Reservas vigentes (no finalizadas) de la habitación, ordenadas por
			// inicio. Se busca la que corresponde al check-in:
			//  1. La indicada explícitamente por la recepción (reservation_id).
			//  2. La que está vigente AHORA (entrada ya llegó, salida no).
			//  3. La próxima por empezar (llegada anticipada).
			// Antes se tomaba la de mayor id, lo que cargaba una reserva futura
			// (o una ya finalizada) cuando la habitación tenía varias.
			$now = Carbon::now();

			$reservations = HotelRent::with('customer', 'items.payments')
				->where('hotel_room_id', $roomId)
				->where('is_reserve', true)
				->where('status', '!=', 'FINALIZADO')
				->orderBy('input_date', 'ASC')
				->orderBy('input_time', 'ASC')
				->get();

			$requestedId = request()->get('reservation_id');
			$reservation = $requestedId
				? $reservations->firstWhere('id', (int) $requestedId)
				: null;

			if (!$reservation) {
				$reservation = $reservations->first(function ($r) use ($now) {
					$start = Carbon::parse($r->input_date . ' ' . ($r->input_time ?: '14:00'));
					$end   = Carbon::parse($r->output_date . ' ' . ($r->output_time ?: '12:00'));
					return $start->lte($now) && $end->gt($now);
				});
			}

			if (!$reservation) {
				$reservation = $reservations->first(function ($r) use ($now) {
					$end = Carbon::parse($r->output_date . ' ' . ($r->output_time ?: '12:00'));
					return $end->gt($now);
				});
			}

			if (!$reservation) {
				return redirect()->back()->with('error', 'No se encontró una reserva para check-in');
			}

			// Adelanto ya abonado en la reserva (suma de pagos de sus items).
			// Se expone al frontend para mostrarlo y descontarlo del saldo.
			$advancePaid = 0;
			foreach ($reservation->items as $resItem) {
				if ($resItem->payments) {
					$advancePaid += (float) $resItem->payments->payment;
				}
			}
			$reservation->advance_paid = round($advancePaid, 2);
		}

		return view('hotel::rooms.rent', compact('room', 'affectation_igv_types','series', 'reservation'));
	}

	/**
	 * "Factura a empresa" del ingreso: deja la empresa como cliente (RUC) para que el
	 * checkout la proponga como cliente del comprobante. Null si no se marcó.
	 */
	public function companyInvoiceData($data)
	{
		if (!is_array($data) || empty($data['enabled'])) {
			return null;
		}
		$ruc = preg_replace('/\D/', '', (string) ($data['ruc'] ?? ''));
		$name = trim((string) ($data['name'] ?? ''));
		if (strlen($ruc) !== 11) {
			return null;
		}
		$personId = null;
		try {
			$person = Person::where('type', 'customers')->where('number', $ruc)->first();
			if (!$person && $name !== '') {
				$person = new Person();
				$person->type = 'customers';
				$person->identity_document_type_id = '6';
				$person->number = $ruc;
				$person->name = $name;
				$person->country_id = 'PE';
				$person->address = trim((string) ($data['address'] ?? '')) ?: null;
				$person->telephone = trim((string) ($data['phone'] ?? '')) ?: null;
				$person->save();
			}
			if ($person) {
				$personId = $person->id;
				$name = $name ?: $person->name;
			}
		} catch (\Throwable $e) {
			report($e);
		}

		return [
			'person_id' => $personId,
			'ruc'       => $ruc,
			'name'      => $name,
			'amount'    => is_numeric($data['amount'] ?? null) ? round((float) $data['amount'], 2) : null,
			'phone'     => trim((string) ($data['phone'] ?? '')) ?: null,
			'note'      => trim((string) ($data['note'] ?? '')) ?: null,
		];
	}

	public function store(HotelRentRequest $request, $roomId)
	{
		DB::connection('tenant')->beginTransaction();
		try {
			$room = HotelRoom::findOrFail($roomId);

			// Detectar si es una reserva (no check-in inmediato)
			$isReservationFlag = (bool) $request->input('is_reservation', false);
			$refererHeader     = request()->header('referer');
			$isFromCalendar    = $refererHeader && strpos($refererHeader, 'reservations/calendar') !== false;
			$isReservationCtx  = $isReservationFlag || $isFromCalendar || $request->input('source') === 'calendar';

			// Check-in que proviene de una reserva existente: la reserva de origen
			// cubre el mismo rango de fechas, por lo que NO debe contar como un
			// conflicto consigo misma. La excluimos del chequeo de solapamiento.
			$isCheckinFromReservation = (bool) $request->input('is_checkin_from_reservation', false);
			$sourceReservationId      = $request->input('reservation_id');
			$excludeReservationId     = ($isCheckinFromReservation && $sourceReservationId)
				? $sourceReservationId
				: null;

			// Validación de estado de la habitación.
			// Para check-in inmediato: la habitación debe estar DISPONIBLE.
			// Para reservas futuras: aceptamos cualquier estado salvo MANTENIMIENTO
			// (la disponibilidad real se valida por solapamiento de fechas más abajo).
			if ($room->status === 'MANTENIMIENTO') {
				DB::connection('tenant')->rollBack();
				return response()->json([
					'success' => false,
					'message' => 'La habitación está en mantenimiento y no puede recibir reservas.',
				], 422);
			}
			// El check-in de una reserva ya existente tampoco se valida por el
			// estado actual: la habitación puede haber quedado en LIMPIEZA (tras
			// el checkout anterior) o con un OCUPADO obsoleto, y aun así la
			// reserva tiene derecho a entrar. El solapamiento de fechas de más
			// abajo es la validación real de disponibilidad.
			if (!$isReservationCtx && !$isCheckinFromReservation && $room->status !== 'DISPONIBLE') {
				DB::connection('tenant')->rollBack();
				$label = ['OCUPADO' => 'ocupada', 'LIMPIEZA' => 'en limpieza', 'MANTENIMIENTO' => 'en mantenimiento'][$room->status] ?? strtolower((string) $room->status);
				return response()->json([
					'success' => false,
					'message' => "La habitación está {$label} y no puede recibir un check-in.",
				], 422);
			}

			// Verificar solapamiento (fecha + hora) con cualquier alquiler/reserva activo
			$newStart = Carbon::parse(
				$request->input('input_date') . ' ' . ($request->input('input_time') ?: '14:00')
			);
			$newEnd   = Carbon::parse(
				$request->input('output_date') . ' ' . ($request->input('output_time') ?: '12:00')
			);

			$conflict = HotelRent::findOverlappingRent($roomId, $newStart, $newEnd, $excludeReservationId);
			if ($conflict) {
				DB::connection('tenant')->rollBack();
				$cStart = Carbon::parse($conflict->input_date . ' ' . ($conflict->input_time ?: '14:00'))->format('d/m/Y H:i');
				$cEnd   = Carbon::parse($conflict->output_date . ' ' . ($conflict->output_time ?: '12:00'))->format('d/m/Y H:i');
				return response()->json([
					'success' => false,
					'message' => "La habitación ya está reservada del {$cStart} al {$cEnd}.",
				], 422);
			}

			$request->merge(['hotel_room_id' => $roomId]);
			$request->merge(['establishment_id' => $room->establishment_id]);
			
			// Detectar si es una reserva
			$isReservation = $request->input('is_reservation', false);
			// También verificar por referer para mayor seguridad
			$referer = request()->header('referer');
			$isFromCalendar = $referer && strpos($referer, 'reservations/calendar') !== false;
			// Verificar si hay parámetros GET que indiquen reserva
			$hasGetParams = count($request->query()) > 0;
			// Verificar user agent para detectar iframe
			$userAgent = request()->header('User-Agent');
			$isIframe = $userAgent && (strpos($userAgent, 'Mozilla') !== false || strpos($userAgent, 'Chrome') !== false);
			// Verificar parámetro source
			$source = $request->input('source', '');
			$isFromCalendarSource = $source === 'calendar';
			
			\Log::info('Detectando reserva - is_reservation parameter: ' . $isReservation);
			\Log::info('Referer: ' . $referer);
			\Log::info('Is from calendar: ' . $isFromCalendar);
			\Log::info('Has GET params: ' . $hasGetParams);
			\Log::info('Is iframe: ' . $isIframe);
			\Log::info('Source parameter: ' . $source);
			\Log::info('Is from calendar source: ' . $isFromCalendarSource);
			\Log::info('All request data: ' . json_encode($request->all()));
			
			// Capturar el estado de pago solicitado por el usuario ANTES de cualquier
			// override por reserva, para no perder la intención de adelanto.
			$requestedPaymentStatus = $request->input('payment_status');
			$isAdvancePayment = $requestedPaymentStatus === 'ADVANCE';
			$isPaidPayment    = $requestedPaymentStatus === 'PAID';

			if ($isReservation || $isFromCalendar || ($hasGetParams && $isIframe) || $isFromCalendarSource) {
				$request->merge(['is_reserve' => true]);
				// Las reservas empiezan como pendientes, salvo que el usuario:
				//  - registre un adelanto: la reserva queda como DEBT (pago parcial)
				//    y el adelanto se registra más abajo, o
				//  - la marque como PAGADO: la reserva queda como PAID y se registra
				//    el pago total más abajo (antes se sobrescribía a PENDING y la
				//    reserva pagada aparecía como no pagada).
				if (!$isAdvancePayment && !$isPaidPayment) {
					$request->merge(['payment_status' => 'PENDING']);
				}
				\Log::info('Reserva detectada - is_reserve set to true');
			}

			if ($isAdvancePayment) {
				// El adelanto es un pago parcial: la renta se mantiene en DEBT.
				$request->merge(['payment_status' => 'DEBT']);
			}

			// Calcular fecha y hora de renta basada en el período
			$rentalDateTime = null;
			$rentalPrice = $request->input('rental_price');
			$rentalPeriodType = $request->input('rental_period_type', 'day'); // default: day
			
			if ($rentalPeriodType === 'hour') {
				$rentalDateTime = \Carbon\Carbon::createFromFormat(
					'Y-m-d H:i:s', 
					$request->input('input_date') . ' ' . $request->input('input_time') . ':00'
				);
			} elseif ($rentalPeriodType === 'month') {
				$rentalDateTime = \Carbon\Carbon::createFromFormat(
					'Y-m-d', 
					$request->input('input_date')
				)->startOfMonth();
			} else { // day (default)
				$rentalDateTime = \Carbon\Carbon::createFromFormat(
					'Y-m-d', 
					$request->input('input_date')
				)->setTimeFromTimeString($request->input('input_time', '14:00'));
			}
			
			$rentData = $request->only('customer_id', 'customer', 'notes', 'license_plate', 'travel_reason', 'reservation_origin', 'adults', 'children', 'towels', 'hotel_room_id', 'hotel_rate_id', 'duration', 'quantity_persons', 'payment_status', 'output_date', 'output_time', 'input_date', 'input_time','data_persons','establishment_id','is_reserve');
			$rentData['rental_date_time'] = $rentalDateTime;
			$rentData['rental_price'] = $rentalPrice;
			if ($request->has('company_invoice')) {
				$rentData['company_invoice'] = $this->companyInvoiceData($request->input('company_invoice'));
			}
			$rentData['rental_period_type'] = $rentalPeriodType;

			// La tarifa siempre se guarda con el id del catálogo (`hotel_rates`);
			// si llega el id de la tarifa asignada a la habitación se traduce, y
			// si no corresponde a ninguna se omite en lugar de romper la FK.
			if (!empty($rentData['hotel_rate_id'])) {
				$resolvedRateId = HotelRate::resolveCatalogId(
					$rentData['hotel_rate_id'],
					$rentData['hotel_room_id'] ?? null
				);

				if ($resolvedRateId) {
					$rentData['hotel_rate_id'] = $resolvedRateId;
				} else {
					unset($rentData['hotel_rate_id']);
				}
			}
			
			\Log::info('Rent data before save: ' . json_encode($rentData));
			
			// Check-in que proviene de una reserva: en lugar de crear un nuevo
			// HotelRent (lo que dejaba la reserva original FINALIZADA y la renta
			// como DOS registros separados en calendario/reportes), reutilizamos
			// la propia reserva y la convertimos en renta. Así queda UN SOLO
			// registro que conserva su id, su historial y sus adelantos.
			$rent                  = null;
			$convertedReservation  = false;
			$oldReservationItemIds = collect();
			if ($isCheckinFromReservation && $sourceReservationId) {
				$existingReservation = HotelRent::find($sourceReservationId);
				if ($existingReservation && $existingReservation->is_reserve) {
					// Ítems HAB que la reserva ya tenía: más abajo se crea un
					// ítem HAB nuevo para la renta, así que guardamos los viejos
					// para trasladarles los pagos (adelantos) y luego eliminarlos.
					$oldReservationItemIds = HotelRentItem::where('hotel_rent_id', $existingReservation->id)
						->where('type', 'HAB')
						->pluck('id');
					// Las órdenes previas de la reserva se eliminan para no
					// duplicarlas con la orden nueva de la renta. Pero los ítems HAB
					// de la reserva todavía las apuntan vía hotel_rent_order_id; la
					// FK impide borrar las órdenes mientras algún ítem las referencie
					// (los ítems viejos se eliminan más abajo, no aquí). Por eso
					// primero desvinculamos los ítems de esas órdenes.
					$oldOrderIds = HotelRentOrder::where('hotel_rent_id', $existingReservation->id)->pluck('id');
					if ($oldOrderIds->isNotEmpty()) {
						HotelRentItem::whereIn('hotel_rent_order_id', $oldOrderIds)
							->update(['hotel_rent_order_id' => null]);
						HotelRentOrder::whereIn('id', $oldOrderIds)->delete();
					}

					$existingReservation->fill($rentData);
					$existingReservation->is_reserve         = false;
					// 'status' no admite NULL (default 'INICIADO'); una renta activa
					// usa ese mismo valor, así que lo fijamos explícitamente al
					// convertir la reserva en renta.
					$existingReservation->status             = 'INICIADO';
					$existingReservation->rental_date_time   = $rentalDateTime;
					$existingReservation->rental_price       = $rentalPrice;
					$existingReservation->rental_period_type = $rentalPeriodType;
					$existingReservation->save();

					$rent                 = $existingReservation;
					$convertedReservation = true;
					\Log::info('Reserva convertida en renta (mismo registro)', ['rent_id' => $rent->id]);
				}
			}

			if (!$rent) {
				$rent = HotelRent::create($rentData);
			}

			\Log::info('Rent created with is_reserve: ' . $rent->is_reserve);

			// Solo cambiar estado a OCUPADO si no es una reserva
			if (!$rent->is_reserve) {
				$room->status = 'OCUPADO';
				$room->save();
			} else {
				// Para reservas, mantener la habitación como disponible
				\Log::info('Reserva creada, manteniendo habitación como DISPONIBLE');
			}

			// Inicializar variable $order para evitar undefined
			$order = null;
			
			// Solo generar orden si NO es renta como pagado
			// Si es renta como pagado, NO generar comprobante automáticamente
			if ($request->payment_status !== 'PAID') {
				$order = new HotelRentOrder();
				$order->hotel_rent_id = $rent->id;
				$order->order_number = 1;
				$order->order_status = $request->payment_status;
				$order->sale_note_id = $request->sale_note_id;
				$order->establishment_id = $room->establishment_id;
				$order->save();
			}
			
			// Si es renta como pagado, NO generar orden pero sí redirigir
			if ($request->payment_status === 'PAID') {
				// No crear orden, solo redirigir a recepción
				// La habitación ya está marcada como ocupada por el flujo normal
			}
			
			// (Antes aquí se confirmaba la transacción y el cargo de la habitación y su pago se
			// guardaban fuera de ella: si el cobro fallaba quedaba la estadía sin cargo o sin
			// pago. Ahora todo se confirma junto más abajo — Junior 28/12, cobros todo o nada.)

			// Agregando la habitación a la lista de productos
			$item = new HotelRentItem();
			$item->type = 'HAB';
			$item->hotel_rent_id = $rent->id;
			$item->item_id = $request->product['item_id'];

			// Agregar la unidad de tiempo correcta a la descripción del item
			$product = $request->product;
			$timeUnit = 'noche(s)';
			if ($rentalPeriodType === 'hour') {
				$timeUnit = 'hora(s)';
			} elseif ($rentalPeriodType === 'month') {
				$timeUnit = 'mes(es)';
			}

			// Modificar la descripción del item para incluir la unidad de tiempo.
			// El sufijo debe aplicarse tanto a la descripción "externa" (la que ven
			// las vistas del checkout) como a la descripción "anidada"
			// ($product['item']['description']), que es la que termina en el XML/PDF
			// del comprobante (Facturalo lee $it->item->description). Si solo se
			// modifica la externa, el comprobante muestra "Habitación X" sin noches.
			$durationSuffix = ' x ' . $request->input('duration') . ' ' . $timeUnit;

			if (isset($product['description'])) {
				$product['description'] = $product['description'] . $durationSuffix;
			}

			if (isset($product['item']) && is_array($product['item'])) {
				if (isset($product['item']['description'])) {
					$product['item']['description'] = $product['item']['description'] . $durationSuffix;
				}
				if (isset($product['item']['name_product_pdf']) && !empty($product['item']['name_product_pdf'])) {
					// En la misma línea que el nombre aunque venga en HTML (<p>…</p>)
					$product['item']['name_product_pdf'] = HotelRentItem::pdfNameWithSuffix($product['item']['name_product_pdf'], $durationSuffix);
				}
			}

			$item->item = $product;
			// ADVANCE = pago parcial — el item queda como DEBT pero registramos el pago
			$isAdvance = $isAdvancePayment;
			$item->payment_status = $isAdvance ? 'DEBT' : $request->payment_status;
			$item->hotel_rent_order_id = $order ? $order->id : null;
			$item->save();

			// Canje de puntos al registrar el ingreso (Junior, 22/12): baja el precio de la
			// habitación antes de registrar el pago, así lo cobrado ya va con el descuento.
			// Si el canje no procede la estadía igual queda registrada y se avisa.
			$pointsWarning = null;
			$pointsToRedeem = (int) $request->input('points_redeem', 0);
			if ($pointsToRedeem > 0 && !$rent->is_reserve) {
				try {
					DB::connection('tenant')->transaction(function () use ($rent, $pointsToRedeem) {
						\Modules\Hotel\Services\HotelPoints::redeem(HotelRent::lockForUpdate()->find($rent->id), (float) $pointsToRedeem);
					});
					$item->refresh();
					$product = json_decode(json_encode($item->item), true) ?: $product;
				} catch (\Throwable $e) {
					$pointsWarning = 'No se canjearon los puntos: ' . $e->getMessage();
				}
			}

			// Check-in de una reserva con adelanto: trasladar los pagos (adelantos)
			// que ya estaban registrados en la reserva original al nuevo item ANTES
			// de registrar el pago, para que cuenten como abonado y no se dupliquen
			// ni dejen saldo. Se reasignan (no se duplican).
			if ($isCheckinFromReservation && $sourceReservationId) {
				// Al convertir la reserva en renta usamos los ítems HAB viejos
				// capturados antes de crear el nuevo (si no, la consulta por
				// hotel_rent_id incluiría también el ítem recién creado).
				$reservationItemIds = $convertedReservation
					? $oldReservationItemIds
					: HotelRentItem::where('hotel_rent_id', $sourceReservationId)->pluck('id');
				if ($reservationItemIds->isNotEmpty()) {
					HotelRentItemPayment::whereIn('hotel_rent_item_id', $reservationItemIds)
						->update(['hotel_rent_item_id' => $item->id]);

					// La nota de venta / comprobante emitido desde la reserva pertenece
					// a la habitación: pasa al ítem nuevo. Antes se perdía al borrar
					// los ítems viejos, desaparecía del historial de comprobantes y la
					// habitación volvía a figurar como pendiente de facturar.
					$invoiced = HotelRentItem::whereIn('id', $reservationItemIds)
						->where('type', 'HAB')
						->where(function ($q) {
							$q->whereNotNull('sale_note_id')->orWhereNotNull('document_id');
						})
						->orderByDesc('id')
						->first(['sale_note_id', 'document_id']);
					if ($invoiced) {
						$item->sale_note_id = $invoiced->sale_note_id;
						$item->document_id  = $invoiced->document_id;
						$item->save();
						if ($invoiced->sale_note_id) {
							SaleNote::where('id', $invoiced->sale_note_id)->update(['hotel_rent_id' => $rent->id]);
						}
					}
				}
				// Reserva reutilizada: eliminar los ítems HAB originales (ya sin
				// pagos) para no dejar dos ítems de habitación en la misma renta.
				if ($convertedReservation && $reservationItemIds->isNotEmpty()) {
					HotelRentItem::whereIn('id', $reservationItemIds)->delete();
				}
			}

			// Registrar el pago.
			if ($isAdvance) {
				// ADVANCE = pago parcial: se registra exactamente el monto indicado
				// por el usuario; el resto queda como deuda.
				if ($request->rent_payment && ($request->rent_payment['payment'] ?? 0) > 0) {
					$advancePayment = HotelRentItemPayment::create([
						'hotel_rent_item_id'     => $item->id,
						'date_of_payment'        => date('Y-m-d H:i:s'),
						'payment_method_type_id' => $request->rent_payment['payment_method_type_id'],
						'reference'              => $request->rent_payment['reference'] ?? null,
						'payment'                => $request->rent_payment['payment'],
					]);

					$this->linkRentPaymentToOpenCash($advancePayment, $request->rent_payment['payment_destination_id'] ?? null);
				}
			} elseif ($request->payment_status === 'PAID') {
				// PAGADO: el pago debe cubrir el TOTAL del item. El front enviaba
				// sólo el saldo (total - adelanto), por lo que en estadías de
				// varios días quedaba un saldo "no pagado" en el checkout. Se toma
				// el total real del item (rate x duración) y se descuenta lo ya
				// abonado (adelantos trasladados de la reserva) para registrar el
				// saldo completo y que la deuda quede en 0.
				$itemTotal   = (float) ($product['total'] ?? ($request->rent_payment['payment'] ?? 0));
				$alreadyPaid = (float) $item->payments()->sum('payment');
				$remaining   = round($itemTotal - $alreadyPaid, 2);
				if ($remaining > 0) {
					$paidPayment = $item->payments()->create([
						'date_of_payment'        => date('Y-m-d H:i:s'),
						'payment_method_type_id' => $request->rent_payment['payment_method_type_id'] ?? null,
						'reference'              => $request->rent_payment['reference'] ?? null,
						'payment'                => $remaining,
					]);

					$this->linkRentPaymentToOpenCash($paidPayment, $request->rent_payment['payment_destination_id'] ?? null);
				}
			}

			// Cochera guardada en la reserva: pasa a la estadía nueva (si no se reutilizó la misma)
			if ($isCheckinFromReservation && $sourceReservationId && (int) $sourceReservationId !== (int) $rent->id
				&& \Illuminate\Support\Facades\Schema::connection('tenant')->hasTable('hotel_parking_spots')) {
				DB::connection('tenant')->table('hotel_parking_spots')
					->where('hotel_rent_id', $sourceReservationId)
					->update(['hotel_rent_id' => $rent->id, 'updated_at' => now()]);
			}

			// Si el adelanto cubre el total del item, marcarlo como pagado.
			if ($isCheckinFromReservation && $sourceReservationId) {
				$this->applyAdvanceCreditToDebtItems($rent);
			}

			// Todo guardado (estadía, cargo, pagos): se confirma de una vez antes de avisar
			DB::connection('tenant')->commit();

			// Cochera automática si se escribió la placa (Junior 30/12)
			$parkingName = \Modules\Hotel\Http\Controllers\HotelParkingController::autoAssign($rent);

			// Aviso por WhatsApp de habitación ocupada (Configuración → Hotel)
			if (!$rent->is_reserve) {
				\Modules\Hotel\Services\HotelWhatsappNotifier::notifyOccupied($rent);
				// Bienvenida al huésped (WiFi y hora de salida)
				\Modules\Hotel\Services\HotelWhatsappNotifier::notifyWelcome($rent);
			}

			// Si es renta como pagado, redirigir a recepción
			if ($request->payment_status === 'PAID') {
				return response()->json([
					'success' => true,
					'message' => 'Habitación rentada como pagada correctamente.' . ($parkingName ? ' Cochera asignada: ' . $parkingName . '.' : ''),
					'parking' => $parkingName,
					'redirect' => '/hotels/reception',
					'rent_id' => $rent->id,
					'points_warning' => $pointsWarning,
				], 200);
			}

			DB::connection('tenant')->commit();

			return response()->json([
				'success' => true,
				'message' => 'Habitación rentada de forma correcta.' . ($parkingName ? ' Cochera asignada: ' . $parkingName . '.' : ''),
				'parking' => $parkingName,
				'rent_id' => $rent->id,
				'points_warning' => $pointsWarning,
			], 200);
		} catch (\Throwable $th) {
			DB::connection('tenant')->rollBack();

			return response()->json([
				'success' => false,
				'message' => 'No se puede procesar su transacción. Detalles: ' . $th->getMessage(),
			], 500);
		}
	}

	/**
	 * Cambio de tarifa desde el checkout (Junior, 26/12): solo sin comprobante emitido, con
	 * motivo, y protegido por la clave de eliminación (RequireDeletePassword, lista ALSO).
	 * Por día/mes la tarifa es por noche/mes (total = tarifa x cantidad de cada cargo); por
	 * horas es el precio del bloque (cargo base).
	 */
	public function changeRate(Request $request, $id)
	{
		$request->validate([
			'price'  => 'required|numeric|min:0.01',
			'reason' => 'required|string|min:3|max:255',
		], [
			'reason.required' => 'Escriba el motivo del cambio.',
			'reason.min'      => 'Escriba el motivo del cambio.',
		]);

		try {
			$result = DB::connection('tenant')->transaction(function () use ($request, $id) {
				$rent = HotelRent::lockForUpdate()->findOrFail($id);
				if ($rent->status === 'FINALIZADO') {
					throw new \Exception('La estadía ya terminó.');
				}
				$invoiced = HotelRentItem::where('hotel_rent_id', $rent->id)
					->where(function ($q) {
						$q->whereNotNull('document_id')->orWhereNotNull('sale_note_id');
					})->exists();
				if ($invoiced) {
					throw new \Exception('Ya hay un comprobante emitido en esta estadía: la tarifa no se puede cambiar.');
				}
				if ((float) $rent->points_redeemed > 0) {
					throw new \Exception('Esta estadía tiene un canje de puntos: quítelo antes de cambiar la tarifa.');
				}

				$price = round((float) $request->input('price'), 2);
				$items = HotelRentItem::where('hotel_rent_id', $rent->id)->where('type', 'HAB')->orderBy('id')->get();
				if ($items->isEmpty()) {
					throw new \Exception('La estadía no tiene cargo de habitación.');
				}
				$isHour = $rent->rental_period_type === 'hour';
				$old = [];
				$new = [];
				foreach ($items as $index => $item) {
					if ($isHour && $index > 0) {
						continue; // por horas el precio es del bloque base
					}
					$json = json_decode(json_encode($item->item), true) ?: [];
					$qty = (float) ($json['quantity'] ?? $item->quantity ?? 1) ?: 1;
					$before = round((float) ($json['total'] ?? $item->total ?? 0), 2);
					$after = $isHour ? $price : round($price * $qty, 2);
					\Modules\Hotel\Services\HotelPoints::setItemTotal($item, $after);
					$old[] = ['id' => $item->id, 'total' => $before];
					$new[] = ['id' => $item->id, 'total' => $after];
				}

				$diff = round(collect($new)->sum('total') - collect($old)->sum('total'), 2);
				HotelRentChange::create([
					'hotel_rent_id'    => $rent->id,
					'change_type'      => 'PRICE_CHANGE',
					'old_values'       => ['items' => $old],
					'new_values'       => ['items' => $new, 'price' => $price],
					'notes'            => 'Cambio de tarifa a S/ ' . number_format($price, 2) . ($isHour ? '' : ' por ' . ($rent->rental_period_type === 'month' ? 'mes' : 'noche'))
						. '. Motivo: ' . trim((string) $request->input('reason')),
					'price_difference' => $diff,
					'user_id'          => auth()->id(),
				]);

				return $diff;
			});
		} catch (\Throwable $e) {
			return ['success' => false, 'message' => $e->getMessage()];
		}

		return ['success' => true, 'message' => 'Tarifa cambiada (' . ($result >= 0 ? '+' : '') . 'S/ ' . number_format($result, 2) . ').'];
	}

	/** Puntos del cliente elegido en el registro de ingreso. */
	public function customerPoints($customerId)
	{
		return ['success' => true, 'points' => \Modules\Hotel\Services\HotelPoints::customerInfo($customerId)];
	}

	/**
	 * Cliente frecuente (Junior 29/12): visitas anteriores, noches, gasto y última visita,
	 * para mostrarlo al registrar el ingreso. ?exclude= deja fuera la reserva que se está
	 * convirtiendo en ingreso.
	 */
	public function customerHistory(Request $request, $customerId)
	{
		$db = DB::connection('tenant');
		$exclude = (int) $request->get('exclude');
		$rents = $db->table('hotel_rents as r')
			->leftJoin('hotel_rooms as h', 'h.id', '=', 'r.hotel_room_id')
			->where('r.customer_id', (int) $customerId)
			->where(function ($q) {
				$q->where('r.is_reserve', false)->orWhereNull('r.is_reserve');
			})
			->when($exclude, function ($q) use ($exclude) {
				$q->where('r.id', '!=', $exclude);
			})
			->whereIn('r.status', ['INICIADO', 'FINALIZADO'])
			->orderByDesc('r.input_date')
			->get(['r.id', 'r.input_date', 'r.duration', 'r.rental_period_type', 'h.name as room']);

		$spent = 0.0;
		if ($rents->isNotEmpty()) {
			// el importe real va en el JSON del ítem; los PAY son adelantos y no suman
			foreach ($db->table('hotel_rent_items')->whereIn('hotel_rent_id', $rents->pluck('id')->all())
				->where('type', '!=', 'PAY')->get(['item', 'total']) as $row) {
				$json = is_string($row->item) ? json_decode($row->item) : $row->item;
				$spent += isset($json->total) && is_numeric($json->total) ? (float) $json->total : (float) $row->total;
			}
		}
		$last = $rents->first();
		$rooms = $rents->pluck('room')->filter()->countBy()->sortDesc();

		return [
			'success'    => true,
			'visits'     => $rents->count(),
			'nights'     => (int) $rents->where('rental_period_type', '!=', 'hour')->sum('duration'),
			'spent'      => round($spent, 2),
			'last_visit' => $last ? \Carbon\Carbon::parse($last->input_date)->format('d/m/Y') : null,
			'last_room'  => $last ? $last->room : null,
			'first_visit'=> $rents->isNotEmpty() ? \Carbon\Carbon::parse($rents->last()->input_date)->format('d/m/Y') : null,
			'top_room'   => $rooms->keys()->first(),
		];
	}

	private function getOrderNumberHotelRent($establishment_id)
	{
		
	}

	/**
	 *
	 * Registrar pago si la habitacion/producto fueron pagados
	 *
	 * @param  array $rent_payment
	 * @param  HotelRentItem $item
	 * @return void
	 */
	/**
	 *
	 * Registrar el pago en caja/finanzas (pago global) usando el destino
	 * seleccionado, igual que en el resto del sistema. Si no hay destino no se
	 * registra el movimiento de caja (compatibilidad con pagos antiguos).
	 *
	 * @param  HotelRentItemPayment $payment
	 * @param  string|int|null      $paymentDestinationId
	 * @return void
	 */
	private function registerRentPaymentInCash(HotelRentItemPayment $payment, $paymentDestinationId)
	{
		if (empty($paymentDestinationId)) {
			return;
		}

		// pro9: Yape/Plin/transferencia no entran al cajón; van a la cuenta del método.
		$paymentDestinationId = $this->hotelDestinationForMethod($payment->payment_method_type_id, $paymentDestinationId);

		// Validar que la caja esté abierta antes de registrar el ingreso.
		if ($paymentDestinationId === 'cash') {
			$cash = $this->getCash();
			if (!$cash || empty($cash['cash_id'])) {
				throw new \Exception('La caja se encuentra cerrada. Debes abrirla antes de registrar el pago.');
			}
		}

		// Si ya tiene pago global, createGlobalPayment lo actualiza (método/destino).
		// Antes se borraba aquí pero la relación quedaba cargada: pro9 intentaba
		// actualizar el registro borrado y fallaba ("Error al guardar el pago"
		// al cambiar Yape ↔ Efectivo).
		$payment->load('global_payment');

		$this->createGlobalPayment($payment, [
			'payment_destination_id' => $paymentDestinationId,
		]);
	}

	/**
	 *
	 * Vincular a la caja abierta un pago de hotel registrado en flujos que no
	 * envían un destino explícito (adelantos al crear/editar la renta, pagos de
	 * productos, extensiones). A diferencia de la pantalla de pago, NO bloquea la
	 * operación si la caja está cerrada: simplemente no se vincula a caja.
	 *
	 * Crea un global_payment con destino = caja para que el pago aparezca en el
	 * cierre y reportes de caja chica como el resto de ingresos.
	 *
	 * @param  HotelRentItemPayment $payment
	 * @param  string|int|null      $paymentDestinationId
	 * @return void
	 */
	private function linkRentPaymentToOpenCash(HotelRentItemPayment $payment, $paymentDestinationId = null)
	{
		// Si no se indica destino, por defecto va a caja general.
		if (empty($paymentDestinationId)) {
			$paymentDestinationId = 'cash';
		}
		// pro9: Yape/Plin/transferencia no entran al cajón; van a la cuenta del método.
		$paymentDestinationId = $this->hotelDestinationForMethod($payment->payment_method_type_id, $paymentDestinationId);

		// Solo se registra el movimiento en caja si hay una caja abierta. No se
		// interrumpe la operación de hotel cuando la caja está cerrada.
		if ($paymentDestinationId === 'cash') {
			$cash = $this->getCash();
			if (!$cash || empty($cash['cash_id'])) {
				return;
			}
		}

		// Si ya tiene pago global, createGlobalPayment lo actualiza (método/destino).
		// Antes se borraba aquí pero la relación quedaba cargada: pro9 intentaba
		// actualizar el registro borrado y fallaba ("Error al guardar el pago"
		// al cambiar Yape ↔ Efectivo).
		$payment->load('global_payment');

		$this->createGlobalPayment($payment, [
			'payment_destination_id' => $paymentDestinationId,
		]);
	}

	public function saveHotelRentItemPayment($rent_payment, HotelRentItem $item)
	{
		if($item->isPaid())
		{
			$record = $item->payments()->create([
				'date_of_payment' => date('Y-m-d H:i:s'),
				'payment_method_type_id' => $rent_payment['payment_method_type_id'],
				'reference' => $rent_payment['reference'],
				'payment' => $rent_payment['payment'],
			]);

			$this->linkRentPaymentToOpenCash($record, $rent_payment['payment_destination_id'] ?? null);
		}
	}


	/**
	 *
	 * Eliminar pago
	 *
	 * @param  HotelRentItem $item
	 * @return void
	 */
	public function deleteHotelRentItemPayment(HotelRentItem $item)
	{
		if(!is_null($item->payments))
		{
			$item->payments->delete();
		}
	}

  /**
   * Crea el item HAB de una extensión de estadía, clonando el JSON del último
   * item HAB del alquiler para preservar IGV/charges/afectación. Lo comparten
   * extendTime (extender desde recepción) y extendStay (extender desde el
   * checkout), que antes construían el item de formas distintas: el de
   * extendStay salía sin campos de IGV y rompía la emisión del comprobante.
   *
   * @param  HotelRent      $rent
   * @param  HotelRoom|null $room
   * @param  int            $quantity
   * @param  float          $unitPrice
   * @param  float          $totalExt
   * @param  string         $description
   * @return HotelRentItem
   */
  private function createExtensionItem($rent, $room, $quantity, $unitPrice, $totalExt, $description)
  {
    // Construir JSON del item de extensión basado en el item original (para preservar IGV/charges)
    $baseItem = $rent->items()->where('type', 'HAB')->orderByDesc('id')->first();
    $baseJson = $baseItem && is_object($baseItem->item) ? (array) $baseItem->item : [];

    $percentage_igv  = isset($baseJson['percentage_igv']) ? floatval($baseJson['percentage_igv']) : 18;
    $total_base_igv  = $totalExt / (1 + ($percentage_igv / 100));
    $total_igv       = $totalExt - $total_base_igv;

    // Sub-objeto interno (lo que las vistas leen como it.item.item.description)
    $baseInner = isset($baseJson['item']) ? $baseJson['item'] : [];
    if (is_object($baseInner)) $baseInner = (array) $baseInner;
    if (!is_array($baseInner)) $baseInner = [];

    $innerNew = array_merge($baseInner, [
      'description'      => $description,
      'full_description' => $description,
      'unit_price'       => round($unitPrice, 4),
    ]);

    $extensionJson = array_merge($baseJson, [
      'description'            => $description,
      'full_description'       => $description,
      'name_product_pdf'       => $description,
      'quantity'               => $quantity,
      'unit_value'             => round($unitPrice, 4),
      'unit_price'             => round($unitPrice, 4),
      'unit_price_value'       => round($unitPrice, 4),
      'input_unit_price_value' => round($unitPrice, 4),
      'total'                  => round($totalExt, 4),
      'total_value'            => round($total_base_igv, 4),
      'total_base_igv'         => round($total_base_igv, 4),
      'total_igv'              => round($total_igv, 4),
      'total_taxes'            => round($total_igv, 4),
      // Marca para que Checkout pueda separar extensiones del HAB original
      'is_extension'           => true,
      // Sub-objeto interno (las tablas de pagados/pendientes leen aquí)
      'item'                   => $innerNew,
    ]);

    $extensionItem = new HotelRentItem();
    $extensionItem->type = 'HAB';
    $extensionItem->hotel_rent_id = $rent->id;
    $extensionItem->item_id = $baseItem ? $baseItem->item_id : ($room ? $room->item_id : null);
    $extensionItem->item = $extensionJson;
    $extensionItem->quantity = $quantity;
    $extensionItem->unit_price = $unitPrice;
    $extensionItem->total = $totalExt;
    $extensionItem->description = $description;
    $extensionItem->payment_status = 'DEBT';
    $extensionItem->hotel_rent_order_id = null;
    $extensionItem->save();

    return $extensionItem;
  }

  public function extendTime(Request $request, $rentId)
  {
    try {
      DB::connection('tenant')->beginTransaction(); // la conexión por defecto es 'system'

      $rent = HotelRent::findOrFail($rentId);

      $previousDuration = (int) ($rent->duration ?? 0);
      $newTotalDuration = (int) $request->duration;
      $additional       = max(0, $newTotalDuration - $previousDuration);

      // Generar SIEMPRE un nuevo item HAB para la extensión, de modo que se pueda
      // emitir un comprobante por separado y el checkout muestre el cargo nuevo.
      $period     = $rent->rental_period_type ?: 'day';
      $unitLabel  = $period === 'hour' ? 'hora(s)' : ($period === 'month' ? 'mes(es)' : 'noche(s)');
      $unitPrice  = (float) ($request->item['item']['unit_price'] ?? 0);
      if ($unitPrice <= 0) {
        $unitPrice = (float) ($request->price_per_day ?? 0);
      }
      $quantity   = $additional > 0 ? $additional : 1;

      // Total de la extensión. Si el front envía un total personalizado
      // (extension_total editable), se usa tal cual y el precio unitario se
      // deriva de él; si no, se calcula como precio × cantidad.
      $customTotal = (float) ($request->extension_total ?? 0);
      if ($customTotal > 0) {
        $totalExt  = round($customTotal, 4);
        $unitPrice = $quantity > 0 ? round($totalExt / $quantity, 4) : $totalExt;
      } else {
        $totalExt  = round($unitPrice * $quantity, 4);
      }

      $room = HotelRoom::find($rent->hotel_room_id);
      $roomName = $room ? $room->name : 'Habitación';
      $description = sprintf('Extensión %s - %d %s', $roomName, $quantity, $unitLabel);

      $extensionItem = $this->createExtensionItem($rent, $room, $quantity, $unitPrice, $totalExt, $description);

      // Guardar fechas/duración antiguas para el historial
      $oldDuration   = $previousDuration;
      $oldOutputDate = $rent->output_date;
      $oldOutputTime = $rent->output_time;

      // Actualizar fechas y duración total del rent
      $rent->duration = $newTotalDuration;
      $rent->output_date = $request->output_date;
      $rent->output_time = $request->output_time;

      // La tarifa vigente del alquiler pasa a ser la de esta extensión: si el
      // recepcionista extiende con otro precio, ese es el precio que debe
      // mostrarse en la habitación y proponerse en la siguiente extensión.
      // Antes rental_price conservaba la tarifa del check-in y la extensión
      // siguiente volvía a arrancar con el precio antiguo.
      if ($unitPrice > 0) {
        $rent->rental_price = $unitPrice;
      }

      // Si la extensión se hizo eligiendo una tarifa del catálogo, esa pasa a
      // ser la tarifa vigente de la reserva. El id se normaliza contra
      // `hotel_rates`: el modal envía la tarifa asignada a la habitación y un
      // id que no exista en el catálogo rompía la FK con un error SQL. Si no se
      // puede resolver, se conserva la tarifa anterior (el precio de la
      // extensión ya quedó guardado en el item y en `rental_price`).
      if ($request->filled('hotel_rate_id')) {
        $resolvedRateId = HotelRate::resolveCatalogId(
          $request->input('hotel_rate_id'),
          $rent->hotel_room_id
        );

        if ($resolvedRateId) {
          $rent->hotel_rate_id = $resolvedRateId;
        }
      }

      $rent->save();

      // Aplicar adelantos disponibles antes de registrar el historial — si
      // el huésped ya pagó de más, la extensión se marca PAID automáticamente.
      $this->applyAdvanceCreditToDebtItems($rent);

      // Registrar en el historial de cambios — antes esto NO se grababa, por
      // eso las extensiones no aparecían en "Historial de cambios".
      HotelRentChange::create([
        'hotel_rent_id'    => $rent->id,
        'change_type'      => 'EXTENSION',
        'old_values'       => [
          'duration'      => $oldDuration,
          'output_date'   => $oldOutputDate,
          'output_time'   => $oldOutputTime,
          'hotel_room_id' => $rent->hotel_room_id,
          'room_name'     => $roomName,
        ],
        'new_values'       => [
          'duration'      => $newTotalDuration,
          'output_date'   => $request->output_date,
          'output_time'   => $request->output_time,
          'added'         => $additional,
          'unit'          => $unitLabel,
          'unit_price'    => $unitPrice,
          'item_id'       => $extensionItem->id,
          'hotel_room_id' => $rent->hotel_room_id,
          'room_name'     => $roomName,
        ],
        'notes'            => "Extensión de {$additional} {$unitLabel} en {$roomName}",
        'price_difference' => round($totalExt, 4),
        'user_id'          => auth()->id(),
      ]);

      // Procesar pago si se incluye - se aplica a la extensión recién creada
      if ($request->include_payment && $request->payment_amount > 0) {
        // Preferir el id real del método de pago enviado por el front (tomado de
        // la API de métodos de pago); compatibilidad con el flujo antiguo que
        // enviaba un alias de texto en payment_method.
        $paymentMethodId = $request->filled('payment_method_type_id')
          ? $request->payment_method_type_id
          : $this->getPaymentMethodId($request->payment_method);

        if (!$paymentMethodId) {
          throw new \Exception('No se encontró un método de pago válido. Por favor, configure los métodos de pago en el sistema.');
        }

        $payment = new HotelRentItemPayment();
        $payment->hotel_rent_item_id = $extensionItem->id;
        $payment->date_of_payment = date('Y-m-d H:i:s');
        $payment->payment_method_type_id = $paymentMethodId;
        $payment->reference = $request->payment_reference ?? null;
        $payment->payment = $request->payment_amount;
        $payment->save();

        $this->linkRentPaymentToOpenCash($payment, $request->input('payment_destination_id'));

        if ($request->payment_amount >= $totalExt) {
          $extensionItem->payment_status = 'PAID';
          $extensionItem->save();
        }
      }

      DB::connection('tenant')->commit();

      return response()->json([
        'success' => true,
        'message' => 'Estadía extendida y registrada como cargo separado.',
      ], 200);

    } catch (\Exception $e) {
      DB::connection('tenant')->rollBack();

      return response()->json([
        'success' => false,
        'message' => 'Error al actualizar la habitación: ' . $e->getMessage(),
      ], 500);
    }
  }

  /**
   * Obtener el ID del método de pago según el método seleccionado
   */
  private function getPaymentMethodId($method)
  {
    // Obtener el ID real de la base de datos
    $paymentMethod = PaymentMethodType::where('description', 'like', '%'.ucfirst($method).'%')
      ->orWhere('id', $method) // Si ya es un ID numérico
      ->first();
    
    // Si no encuentra, buscar el método por defecto (efectivo)
    if (!$paymentMethod) {
      $paymentMethod = PaymentMethodType::where('description', 'Efectivo')
        ->orWhere('description', 'like', '%Efectivo%')
        ->first();
    }
    
    // Último fallback: usar el primer método disponible
    if (!$paymentMethod) {
      $paymentMethod = PaymentMethodType::first();
    }
    
    return $paymentMethod ? $paymentMethod->id : null;
  }

  /**
   * Eliminar una rent y sus documentos relacionados
   *
   * @param  int $rentId
   * @return Response
   */
  public function destroy($rentId)
  {
    try {
      DB::connection('tenant')->beginTransaction();
      
      $rent = HotelRent::findOrFail($rentId);
      
      // Eliminar documentos relacionados primero
      if ($rent->documents) {
        $rent->documents()->delete();
      }
      
      // Eliminar items de la rent
      if ($rent->items) {
        foreach ($rent->items as $item) {
          // Eliminar pagos del item
          if ($item->payments) {
            $item->payments()->delete();
          }
          $item->delete();
        }
      }
      
      // Eliminar la rent
      $rent->delete();
      
      DB::connection('tenant')->commit();
      
      return response()->json([
        'success' => true,
        'message' => 'Alquiler eliminado correctamente.',
      ], 200);
      
    } catch (\Exception $e) {
      DB::connection('tenant')->rollBack();
      
      return response()->json([
        'success' => false,
        'message' => 'Error al eliminar el alquiler: ' . $e->getMessage(),
      ], 500);
    }
  }


	public function searchCustomers()
	{
		$customers = $this->customers();

		return response()->json([
			'customers' => $customers,
		], 200);
	}

	public function showFormAddProduct($rentId){
		$rent = HotelRent::with('room')
			->findOrFail($rentId);

		$establishment = Establishment::query()->find(auth()->user()->establishment_id);
		$configuration = Configuration::first();

		$products = HotelRentItem::select(
				'hotel_rent_items.*', 
				DB::raw("IFNULL(CONCAT(sale_notes.series, '-', sale_notes.number), '') as document")
			)
			->leftJoin('hotel_rent_orders', 'hotel_rent_items.hotel_rent_order_id', '=', 'hotel_rent_orders.id')
			->leftJoin('sale_notes', 'hotel_rent_orders.sale_note_id', '=', 'sale_notes.id')
			->where('hotel_rent_items.hotel_rent_id', $rentId)
			->where('hotel_rent_items.type', 'PRO')
			->get();

		$series = app(SeriesResolver::class)->applyContext(Series::where('establishment_id',  auth()->user()->establishment_id))->get();

		return view('hotel::rooms.add-product-to-room', compact('rent', 'configuration', 'products', 'establishment','series'));
	}


	/**
	 *
	 * Agregar productos al rentar habitacion
	 *
	 * @param  HotelRentItemRequest $request
	 * @param  int $rentId
	 * @return array
	 */
	public function addProductsToRoom(HotelRentItemRequest $request, $rentId)
	{
		// Todo o nada: si el cobro falla (p. ej. "abre una caja"), no debe quedar un producto
		// a medias sin datos que deja el checkout en blanco (hab. 16, 27/12).
		return DB::connection('tenant')->transaction(function () use ($request, $rentId) {
			return $this->addProductsToRoomTx($request, $rentId);
		});
	}

	private function addProductsToRoomTx(HotelRentItemRequest $request, $rentId)
	{
		$rent = HotelRent::findOrFail($rentId);

		if( isset($request->sale_note_id) && $request->sale_note_id !=null) {
			$order = new HotelRentOrder();
			$order->hotel_rent_id = $rentId;
			$order->order_number = 1;
			$order->order_status = 'PAID';
			$order->sale_note_id = $request->sale_note_id;
			$order->establishment_id = $rent->establishment_id;
			$order->save();
		}
		
		// Productos recién agregados en esta petición (para registrar en el
		// historial de cambios y poder revertirlos luego).
		$addedProducts = [];

		foreach ($request->products as $product) {
			$item = HotelRentItem::where('hotel_rent_id', $rentId)
				->where('id', $product['id'])
				->first();
			$isNew = false;
			if (!$item) {
				$item = new HotelRentItem();
				$item->type = 'PRO';
				$item->hotel_rent_id = $rentId;
				$item->item_id = $product['item_id'];
				$item->payment_status = $product['payment_status'];
				$item->item = $product;
				$item->save();

				$this->saveHotelRentItemPayment($product['rent_payment'], $item);
				$isNew = true;
			}
			$item->item = $product;
			$item->payment_status = $product['payment_status'];
			$item->hotel_rent_order_id =  null;
			$item->save();
            $idInRequest[] = $item->id;

			if ($isNew) {
				$inner = $product['item'] ?? [];
				if (is_object($inner)) $inner = (array) $inner;
				$name = $product['description']
					?? ($inner['description'] ?? ($inner['name'] ?? ($product['name'] ?? 'Producto')));
				$addedProducts[] = [
					'item_id'     => $item->id,
					'name'        => $name,
					'quantity'    => $product['quantity'] ?? 1,
					'total'       => floatval($product['total'] ?? 0),
				];
			}
		}

		// Auto-aplicar adelantos disponibles a items con deuda
		$this->applyAdvanceCreditToDebtItems($rent);

		// Registrar en el historial de cambios los productos recién agregados,
		// de modo que aparezcan en el historial de la habitación y se puedan
		// revertir (eliminar el producto y su cobro). Se crea UN registro por
		// producto para que cada uno sea un movimiento independiente y se pueda
		// revertir individualmente sin afectar a los demás.
		foreach ($addedProducts as $addedProduct) {
			HotelRentChange::create([
				'hotel_rent_id'    => $rent->id,
				'change_type'      => 'PRODUCT_ADD',
				'old_values'       => [],
				'new_values'       => [
					'products'  => [$addedProduct],
					'item_ids'  => [$addedProduct['item_id']],
				],
				'notes'            => 'Producto agregado: ' . $addedProduct['name'],
				'price_difference' => floatval($addedProduct['total'] ?? 0),
				'user_id'          => auth()->id(),
			]);
		}

		return response()->json([
			'success' => true,
			'message' => 'Información actualizada.'
		], 200);
	}

	/**
	 * Aplica los pagos previos en exceso (adelantos) a los items con deuda.
	 * Calcula cuánto se debe (suma de items DEBT) vs cuánto ya se pagó en
	 * total. Si los pagos cubren la deuda de algún item, ese item se marca
	 * como PAID automáticamente.
	 */
	private function applyAdvanceCreditToDebtItems(HotelRent $rent)
	{
		$debtItems = HotelRentItem::where('hotel_rent_id', $rent->id)
			->where('payment_status', 'DEBT')
			->orderBy('id', 'asc')
			->get();

		if ($debtItems->isEmpty()) return;

		// Total ya pagado: suma de todos los HotelRentItemPayment del rent
		$totalPaid = HotelRentItemPayment::whereHas('associated_record_payment', function ($q) use ($rent) {
			$q->where('hotel_rent_id', $rent->id);
		})->sum('payment');

		// Total ya cobrado en items distintos a los que tienen deuda
		// (los items PAID ya están "cubiertos" por su parte del pago).
		$paidItemsTotal = HotelRentItem::where('hotel_rent_id', $rent->id)
			->where('payment_status', 'PAID')
			->where('type', '!=', 'PAY')
			->get()
			->sum(function ($i) {
				$json = is_object($i->item) ? (array) $i->item : ($i->item ?: []);
				return floatval($json['total'] ?? 0);
			});

		$availableCredit = floatval($totalPaid) - floatval($paidItemsTotal);

		if ($availableCredit <= 0) return;

		foreach ($debtItems as $item) {
			if ($availableCredit <= 0) break;
			$json = is_object($item->item) ? (array) $item->item : ($item->item ?: []);
			$itemTotal = floatval($json['total'] ?? 0);
			if ($itemTotal <= 0) continue;
			if ($availableCredit >= $itemTotal) {
				$item->payment_status = 'PAID';
				$item->save();
				$availableCredit -= $itemTotal;
			}
		}
	}

  public function showFormChekout($rentId)
  {
    $rent = HotelRent::with('room', 'room.category', 'items')
      ->findOrFail($rentId);

    // Reconciliar el estado de pago de los items con lo realmente pagado antes
    // de mostrar el checkout. Sin esto, una reserva pagada por adelantado (o
    // pagada al reservar por la web) abría el checkout con los items todavía en
    // DEBT y se veía como "falta pagar" aunque ya estuviera pagada. Es
    // idempotente: solo marca PAID lo que el crédito disponible cubre.
    try {
        $this->applyAdvanceCreditToDebtItems($rent);
        $rent->refresh();
    } catch (\Throwable $th) {
        // No bloquear la carga del checkout si la reconciliación falla.
    }
    // refresh() recarga 'room' sin su categoría: sin esto el checkout quedaba en blanco
    // (habitación 16, Junior 27/12)
    $rent->loadMissing('room.category', 'room.rates.rate');

	// "Comprobante" del item: si la NV ya se pasó a boleta/factura se muestra esa (como en el pro8, Junior 28/12)
	$items = HotelRentItem::select(
			'hotel_rent_items.*',
			DB::raw("COALESCE(
				CASE WHEN documents.id IS NOT NULL THEN CONCAT(documents.series, '-', documents.number) END,
				CASE WHEN sale_notes.id IS NOT NULL THEN (SELECT CONCAT(dn.series, '-', dn.number) FROM documents dn WHERE dn.sale_note_id = sale_notes.id AND dn.state_type_id NOT IN ('09', '11') ORDER BY dn.id DESC LIMIT 1) END,
				CASE WHEN sale_notes.id IS NOT NULL THEN CONCAT(sale_notes.series, '-', sale_notes.number) END,
				''
			) as document"),
			DB::raw("COALESCE(documents.total, sale_notes.total, 0) as sale_note_total")
		)
		->leftJoin('sale_notes', 'hotel_rent_items.sale_note_id', '=', 'sale_notes.id')
		->leftJoin('documents', 'hotel_rent_items.document_id', '=', 'documents.id')
		->where('hotel_rent_items.hotel_rent_id', $rent->id)
		->get();
	
	// HAB más reciente (activo) — tras un cambio de habitación, ese item es el vigente.
	$room = $items->where('type', 'HAB')->last();

    $customer = Person::withOut('department', 'province', 'district')
      ->findOrFail($rent->customer_id);

        $payment_method_types = self::incomePaymentMethodTypes();
        $payment_destinations = $this->getPaymentDestinations();
        $series = app(SeriesResolver::class)->applyContext(Series::where('establishment_id',  auth()->user()->establishment_id))->get();
        $document_types_invoice = DocumentType::whereIn('id', ['01', '03', '80'])->get();
    	$affectation_igv_types = AffectationIgvType::whereActive()->get();
		
		// Obtener todos los pagos asociados a los items de este rent
		$payments = HotelRentItemPayment::whereHas('associated_record_payment', function ($query) use ($rentId) {
			$query->whereHas('hotel_rent', function ($query) use ($rentId) {
				$query->where('id', $rentId);
			});
		})->with('associated_record_payment')->get();

    return view('hotel::rooms.checkout', compact(
            'rent', 'room',
            'customer',
            'payment_method_types',
            'payment_destinations',
            'series',
            'document_types_invoice',
      		'affectation_igv_types',
			'payments',
			'items'
        ));
  }

  /**
   * Obtener datos del checkout para AJAX
   */
  public function getCheckoutData($rentId)
  {
    // con las tarifas de la habitación: el checkout recarga la estadía con esto y sin ellas
    // la lista de "Cambiar tarifa" aparecía y desaparecía (Junior 27/12)
    $rent = HotelRent::with('room', 'room.category', 'room.rates.rate', 'items')
      ->findOrFail($rentId);

	// "Comprobante" del item: si la NV ya se pasó a boleta/factura se muestra esa (como en el pro8, Junior 28/12)
	$items = HotelRentItem::select(
			'hotel_rent_items.*',
			DB::raw("COALESCE(
				CASE WHEN documents.id IS NOT NULL THEN CONCAT(documents.series, '-', documents.number) END,
				CASE WHEN sale_notes.id IS NOT NULL THEN (SELECT CONCAT(dn.series, '-', dn.number) FROM documents dn WHERE dn.sale_note_id = sale_notes.id AND dn.state_type_id NOT IN ('09', '11') ORDER BY dn.id DESC LIMIT 1) END,
				CASE WHEN sale_notes.id IS NOT NULL THEN CONCAT(sale_notes.series, '-', sale_notes.number) END,
				''
			) as document"),
			DB::raw("COALESCE(documents.total, sale_notes.total, 0) as sale_note_total")
		)
		->leftJoin('sale_notes', 'hotel_rent_items.sale_note_id', '=', 'sale_notes.id')
		->leftJoin('documents', 'hotel_rent_items.document_id', '=', 'documents.id')
		->where('hotel_rent_items.hotel_rent_id', $rent->id)
		->get();
	
	// HAB más reciente (activo) — tras un cambio de habitación, ese item es el vigente.
	$room = $items->where('type', 'HAB')->last();

    $customer = Person::withOut('department', 'province', 'district')
      ->findOrFail($rent->customer_id);

        $payment_method_types = self::incomePaymentMethodTypes();
        $payment_destinations = $this->getPaymentDestinations();
        $series = Series::where('establishment_id', auth()->user()->establishment_id)->get();
        $document_types_invoice = DocumentType::whereIn('id', ['01', '03', '80'])->get();
    	$affectation_igv_types = AffectationIgvType::whereActive()->get();
		
		// Obtener todos los pagos asociados a los items de este rent
		$payments = HotelRentItemPayment::whereHas('associated_record_payment', function ($query) use ($rentId) {
			$query->whereHas('hotel_rent', function ($query) use ($rentId) {
				$query->where('id', $rentId);
			});
		})->with('associated_record_payment')->get();

    return response()->json([
            'success' => true,
            'data' => [
                'rent' => $rent,
                'room' => $room,
                'customer' => $customer,
                'payment_method_types' => $payment_method_types,
                'payment_destinations' => $payment_destinations,
                'series' => $series,
                'document_types_invoice' => $document_types_invoice,
                'affectation_igv_types' => $affectation_igv_types,
                'payments' => $payments,
                'items' => $items
            ]
        ]);
  }

  public function finalizeRent($rentId)
  {
    try {
      DB::connection('tenant')->beginTransaction();

      $rent = HotelRent::findOrFail($rentId);
      $items = HotelRentItem::where('hotel_rent_id', $rentId)->get();

      // arrears NUNCA debe ser null para no romper la columna NOT NULL.
      $arrears = request('arrears');
      $arrears = is_numeric($arrears) ? (int) $arrears : 0;

      // Registrar la salida real: se sobreescribe output_date/output_time con
      // el momento exacto en que se marca el checkout, para que el reporte
      // muestre la hora real de salida (no la programada).
      $checkoutAt = Carbon::now();

      $rent->update([
        'arrears'        => $arrears,
        'payment_status' => 'PAID',
        'status'         => 'FINALIZADO',
        'output_date'    => $checkoutAt->format('Y-m-d'),
        'output_time'    => $checkoutAt->format('H:i:s'),
      ]);

      foreach ($items as $item) {
        $item->update([
          'payment_status' => 'PAID',
        ]);
      }

      // Solo cambiar el estado de la habitación a LIMPIEZA. El registro en
      // hotel_cleanings se crea cuando recepción asigna un limpiador (la
      // columna user_id es NOT NULL, así que no podemos precrearlo nulo).
      $room = HotelRoom::find($rent->hotel_room_id);
      if ($room) {
        $room->status = 'LIMPIEZA';
        $room->save();
      }

      // Puntos del cliente por toda la estadía (una sola vez) y cochera libre
      $pointsEarned = 0;
      try {
        $pointsEarned = \Modules\Hotel\Services\HotelPoints::accrue($rent->fresh());
      } catch (\Throwable $e) {
        report($e);
      }
      \Modules\Hotel\Http\Controllers\HotelParkingController::releaseRent((int) $rent->id);

      DB::connection('tenant')->commit();

      // Aviso por WhatsApp a limpieza (Configuración → Hotel)
      \Modules\Hotel\Services\HotelWhatsappNotifier::notifyCleaning($room);
      // Agradecimiento al huésped con sus puntos
      \Modules\Hotel\Services\HotelWhatsappNotifier::notifyGoodbye($rent, (float) $pointsEarned);

      $rent = HotelRent::with('room', 'room.category', 'items')->findOrFail($rentId);
      return response()->json([
        'success'     => true,
        'message'     => 'Información procesada de forma correcta.',
        'currentRent' => $rent,
      ], 200);
    } catch (\Throwable $th) {
      DB::connection('tenant')->rollBack();
      return response()->json([
        'success' => false,
        'message' => 'Error al finalizar el alquiler: ' . $th->getMessage(),
      ], 500);
    }
  }

	/**
	 * Marca los items pasados como facturados, asociandolos al sale_note recien creado.
	 * Se llama desde el frontend luego de POST /sale-notes para "lockear" los items facturados.
	 */
	public function markItemsInvoiced(Request $request, $rentId)
	{
		$saleNoteId = $request->input('sale_note_id');
		$documentId = $request->input('document_id');
		$itemIds = $request->input('item_ids', []);

		\Log::info('markItemsInvoiced called', [
			'rentId' => $rentId,
			'saleNoteId' => $saleNoteId,
			'documentId' => $documentId,
			'itemIds' => $itemIds,
		]);

		if (!$saleNoteId && !$documentId) {
			return response()->json([
				'success' => false,
				'message' => 'Debe proporcionar sale_note_id o document_id.'
			], 422);
		}

		if (empty($itemIds)) {
			return response()->json([
				'success' => false,
				'message' => 'No se recibieron item_ids para marcar.'
			], 422);
		}

		try {
			$updated = HotelRentItem::where('hotel_rent_id', $rentId)
				->whereIn('id', $itemIds)
				->update([
					'sale_note_id' => $saleNoteId,
					'document_id' => $documentId,
					'invoiced_at' => now(),
					'payment_status' => 'PAID',
				]);
		} catch (\Exception $e) {
			\Log::error('markItemsInvoiced error: ' . $e->getMessage());
			return response()->json([
				'success' => false,
				'message' => 'Error SQL: ' . $e->getMessage(),
			], 500);
		}

		\Log::info('markItemsInvoiced result', ['updated_count' => $updated]);

		return response()->json([
			'success' => true,
			'message' => "Items marcados como facturados ({$updated}).",
			'updated_count' => $updated,
		]);
	}

	/**
	 * Genera una nota de venta con los consumos pendientes de una reserva/renta.
	 *
	 * Pensado para el modal de detalle del calendario de reservas: permite emitir
	 * la NV sin pasar por el checkout, pero SOLO cuando la reserva ya está
	 * pagada (deuda <= 0). Reutiliza SaleNoteController::storeWithData, que es
	 * el mismo camino que usa el checkout al hacer POST /sale-notes.
	 *
	 * La nota queda ligada a la renta (hotel_rent_id) para que la caja NO la
	 * cuente dos veces: el ingreso de hotel se reporta por los pagos de la
	 * reserva (ver Cash::getHotelRentIncome). Por la misma razón los pagos
	 * copiados llevan `hotel_rent_item_payment_id`, marcador que savePayments
	 * usa para no volver a registrarlos en caja.
	 */
	public function generateSaleNoteFromRent($rentId)
	{
		$rent = HotelRent::with('items')->findOrFail($rentId);

		// Reconciliar adelantos → items PAID antes de evaluar la deuda (misma
		// llamada que hace el checkout al abrirse).
		try {
			$this->applyAdvanceCreditToDebtItems($rent);
			$rent->refresh();
			$rent->load('items');
		} catch (\Throwable $th) {
			// No bloquear la emisión si la reconciliación falla.
		}

		$debt = $this->calculateRentDebt($rent);
		if ($debt > 0.009) {
			return response()->json([
				'success' => false,
				'message' => 'La reserva tiene un saldo pendiente de S/ ' . number_format($debt, 2)
					. '. Solo se puede generar la nota de venta cuando está pagada.',
			], 422);
		}

		$pendingItems = HotelRentItem::where('hotel_rent_id', $rent->id)
			->whereNotIn('type', ['PAY', '9'])
			->whereNull('sale_note_id')
			->whereNull('document_id')
			->orderBy('id', 'asc')
			->get();

		if ($pendingItems->isEmpty()) {
			return response()->json([
				'success' => false,
				'message' => 'Todos los consumos de esta reserva ya cuentan con comprobante.',
			], 422);
		}

		$establishmentId = $rent->establishment_id ?: auth()->user()->establishment_id;

		$series = app(SeriesResolver::class)->applyContext(
			Series::where('establishment_id', $establishmentId)->where('document_type_id', '80')
		)->first();

		if (!$series) {
			return response()->json([
				'success' => false,
				'message' => 'No hay una serie configurada para notas de venta en esta sucursal.',
			], 422);
		}

		// Filas del comprobante: el JSON guardado en hotel_rent_items.item ya es
		// la fila calculada por calculateRowItem (el mismo objeto que arma el
		// checkout), así que se reutiliza tal cual.
		$rows = [];
		$itemIds = [];

		foreach ($pendingItems as $rentItem) {
			$row = $rentItem->item;
			$row = is_object($row) ? json_decode(json_encode($row), true) : (is_array($row) ? $row : []);

			if (empty($row) || empty($row['item'])) {
				continue;
			}

			// `record_id` apunta a filas de otro comprobante; en una nota nueva
			// debe ir en null para que SaleNoteItem cree registros nuevos.
			$row['record_id'] = null;
			unset($row['id']);

			foreach ([
				'quantity', 'unit_value', 'unit_price', 'total_base_igv', 'percentage_igv',
				'total_igv', 'total_base_isc', 'percentage_isc', 'total_isc',
				'total_base_other_taxes', 'percentage_other_taxes', 'total_other_taxes',
				'total_taxes', 'total_value', 'total_charge', 'total_discount', 'total',
				'total_plastic_bag_taxes',
			] as $numeric) {
				$row[$numeric] = isset($row[$numeric]) ? (float) $row[$numeric] : 0;
			}

			$row['attributes'] = $row['attributes'] ?? [];
			$row['charges']    = $row['charges'] ?? [];
			$row['discounts']  = $row['discounts'] ?? [];

			$rows[] = $row;
			$itemIds[] = $rentItem->id;
		}

		if (empty($rows)) {
			return response()->json([
				'success' => false,
				'message' => 'La reserva no tiene consumos facturables.',
			], 422);
		}

		$totals = $this->calculateSaleNoteTotals($rows);

		$inputs = [
			'customer_id'              => $rent->customer_id,
			'establishment_id'         => $establishmentId,
			'series_id'                => $series->id,
			'prefix'                   => 'NV',
			'date_of_issue'            => date('Y-m-d'),
			'time_of_issue'            => date('H:i:s'),
			'due_date'                 => date('Y-m-d'),
			'currency_type_id'         => 'PEN',
			'purchase_order'           => null,
			'exchange_rate_sale'       => 0,
			'operation_type_id'        => '0101',
			'items'                    => $rows,
			'charges'                  => [],
			'discounts'                => [],
			'attributes'               => [],
			'guides'                   => [],
			'payments'                 => $this->buildSaleNotePaymentsFromRent($rent, $totals['total']),
			'additional_information'   => null,
			'actions'                  => ['format_pdf' => 'a4'],
			'hotel_data_persons'       => $rent->data_persons,
			'source_module'            => 'HOTEL',
			'hotel_rent_id'            => $rent->id,
		] + $totals;

		$result = (new SaleNoteController())->storeWithData($inputs);

		if (!isset($result['success']) || !$result['success']) {
			return response()->json([
				'success' => false,
				'message' => $result['message'] ?? 'No se pudo generar la nota de venta.',
			], 500);
		}

		$saleNoteId = $result['data']['id'];

		HotelRentItem::where('hotel_rent_id', $rent->id)
			->whereIn('id', $itemIds)
			->update([
				'sale_note_id'   => $saleNoteId,
				'invoiced_at'    => now(),
				'payment_status' => 'PAID',
			]);

		return response()->json([
			'success'     => true,
			'message'     => 'Nota de venta ' . ($result['data']['number_full'] ?? '') . ' generada.',
			'sale_note_id' => $saleNoteId,
			'number_full' => $result['data']['number_full'] ?? null,
		]);
	}

	/**
	 * Totales del comprobante a partir de sus filas. Réplica de
	 * onCalculateTotals() de Checkout.vue para que la NV emitida desde el
	 * calendario cuadre igual que la emitida desde el checkout.
	 */
	private function calculateSaleNoteTotals(array $rows)
	{
		$taxed = $exonerated = $unaffected = $free = $exportation = 0;
		$igv = $value = $total = $plasticBag = $discount = $charge = 0;

		foreach ($rows as $row) {
			$affectation = (string) ($row['affectation_igv_type_id'] ?? '');

			$discount += (float) $row['total_discount'];
			$charge   += (float) $row['total_charge'];

			if ($affectation === '10') {
				$taxed += (float) $row['total_value'];
			}

			if ($affectation === '20') {
				$exonerated += (float) $row['total_value'];
			}

			if (!in_array($affectation, ['10', '20', '30', '40'], true)) {
				$free += (float) $row['total_value'];
			} else {
				$igv   += (float) $row['total_igv'];
				$total += (float) $row['total'];
			}

			$value      += (float) $row['total_value'];
			$plasticBag += (float) $row['total_plastic_bag_taxes'];
		}

		$plasticBag = round($plasticBag, 2);
		$documentTotal = round($total + $plasticBag, 2);

		return [
			'total_prepayment'        => 0,
			'total_charge'            => round($charge, 2),
			'total_discount'          => round($discount, 2),
			'total_exportation'       => round($exportation, 2),
			'total_free'              => round($free, 2),
			'total_taxed'             => round($taxed, 2),
			'total_unaffected'        => round($unaffected, 2),
			'total_exonerated'        => round($exonerated, 2),
			'total_igv'               => round($igv, 2),
			'total_base_isc'          => 0,
			'total_isc'               => 0,
			'total_base_other_taxes'  => 0,
			'total_other_taxes'       => 0,
			'total_taxes'             => round($igv, 2),
			'total_value'             => round($value, 2),
			'total_plastic_bag_taxes' => $plasticBag,
			'total'                   => $documentTotal,
			'subtotal'                => $documentTotal,
		];
	}

	/**
	 * Pagos de la reserva a copiar en la nota de venta, escalados al total del
	 * comprobante (puede haber consumos ya facturados en otro comprobante).
	 * Cada fila lleva `hotel_rent_item_payment_id` para que NO se vuelva a
	 * registrar el pago en caja: ya está contabilizado por la reserva.
	 */
	private function buildSaleNotePaymentsFromRent(HotelRent $rent, $documentTotal)
	{
		$documentTotal = round((float) $documentTotal, 2);

		if ($documentTotal <= 0) {
			return [];
		}

		// Solo formas de cobro reales (no condiciones como "Crédito"/"Contado",
		// que el sistema rechaza como cobro de la nota de venta).
		$mediumIds = self::incomePaymentMethodTypes()->pluck('id')->map(function ($id) { return (string) $id; })->all();
		$payments = HotelRentItemPayment::whereHas('associated_record_payment', function ($q) use ($rent) {
			$q->where('hotel_rent_id', $rent->id);
		})->orderBy('id', 'asc')->get()
			->filter(function ($p) use ($mediumIds) {
				return (float) $p->payment > 0 && in_array((string) $p->payment_method_type_id, $mediumIds, true);
			})->values();

		$paidTotal = round((float) $payments->sum('payment'), 2);

		if ($payments->isEmpty() || $paidTotal <= 0) {
			return [];
		}

		$rows = [];
		$remaining = $documentTotal;
		$lastIndex = $payments->count() - 1;

		foreach ($payments->values() as $index => $payment) {
			$amount = $index === $lastIndex
				? round($remaining, 2)
				: round(((float) $payment->payment * $documentTotal) / $paidTotal, 2);

			$remaining = round($remaining - $amount, 2);

			if ($amount <= 0) {
				continue;
			}

			$rows[] = [
				'id'                         => null,
				'sale_note_id'               => null,
				'hotel_rent_item_payment_id' => $payment->id,
				'date_of_payment'            => $payment->date_of_payment
					? Carbon::parse($payment->date_of_payment)->format('Y-m-d')
					: date('Y-m-d'),
				'payment_method_type_id'     => $payment->payment_method_type_id,
				'reference'                  => $payment->reference,
				'payment'                    => $amount,
				'change'                     => 0,
			];
		}

		return $rows;
	}

	/**
	 * Historial de comprobantes generados para una renta.
	 */
	public function invoicesHistory($rentId)
	{
		$saleNoteIds = HotelRentItem::where('hotel_rent_id', $rentId)
			->whereNotNull('sale_note_id')
			->pluck('sale_note_id')
			->unique()
			->values();

		$documentIds = HotelRentItem::where('hotel_rent_id', $rentId)
			->whereNotNull('document_id')
			->pluck('document_id')
			->unique()
			->values();

		$saleNotes = SaleNote::whereIn('id', $saleNoteIds)
			->get()
			->map(function ($s) use ($rentId) {
				$itemsCount = HotelRentItem::where('hotel_rent_id', $rentId)
					->where('sale_note_id', $s->id)
					->count();
				return [
					'id' => $s->id,
					'type' => 'sale_note',
					'document_type' => 'Nota de Venta',
					'series' => $s->series,
					'number' => $s->number,
					'identifier' => $s->series . '-' . $s->number,
					'total' => $s->total,
					'currency_type_id' => $s->currency_type_id,
					'created_at' => $s->created_at ? $s->created_at->format('Y-m-d H:i:s') : null,
					'items_count' => $itemsCount,
					'external_id' => $s->external_id,
				];
			});

		$documents = Document::whereIn('id', $documentIds)
			->get()
			->map(function ($d) use ($rentId) {
				$itemsCount = HotelRentItem::where('hotel_rent_id', $rentId)
					->where('document_id', $d->id)
					->count();
				return [
					'id' => $d->id,
					'type' => 'document',
					'document_type' => optional($d->document_type)->description ?? 'Comprobante',
					'series' => $d->series,
					'number' => $d->number,
					'identifier' => $d->series . '-' . $d->number,
					'total' => $d->total,
					'currency_type_id' => $d->currency_type_id,
					'created_at' => $d->created_at ? $d->created_at->format('Y-m-d H:i:s') : null,
					'items_count' => $itemsCount,
					'external_id' => $d->external_id,
				];
			});

		return response()->json([
			'success' => true,
			'data' => $saleNotes->concat($documents)->sortByDesc('created_at')->values()
		]);
	}


	private function customers()
	{
		$query = request('input');
		$search_by_barcode = (bool)request('search_by_barcode');

		$customers = Person::with('addresses')
			->whereType('customers')
			->whereIsEnabled()
			// DNI, CE, RUC, pasaporte y demás documentos de extranjeros. Antes solo
			// [1, 4, 6]: un huésped con pasaporte no aparecía al buscarlo.
			->whereIn('identity_document_type_id', ['0', '1', '4', '6', '7', 'A', 'B', 'C', 'D', 'E'])
			->orderBy('name');

		// Sin término: devolver los primeros 20 (para que aparezca lista al
		// hacer clic). Con término: filtrar.
		if (!empty($query)) {
			if ($search_by_barcode) {
				$customers = $customers->where('barcode', 'like', "%{$query}%");
			} else {
				if (is_numeric($query)) {
					$customers = $customers->where('number', 'like', "%{$query}%");
				} else {
					// Pasaporte/CE llevan letras (p. ej. RD8582515): buscar también
					// por número, no solo por nombre.
					$customers = $customers->where(function ($q) use ($query) {
						$q->where('name', 'like', "%{$query}%")
						  ->orWhere('number', 'like', "%{$query}%");
					});
				}
			}
		}

		$customers = $customers->take(20)
			->get()
			->transform(function ($row) {
				return [
					'id'                          => $row->id,
					'description'                 => $row->number . ' - ' . $row->name,
					'name'                        => $row->name,
					'number'                      => $row->number,
					'identity_document_type_id'   => $row->identity_document_type_id,
					'identity_document_type_code' => $row->identity_document_type->code,
					'addresses'                   => $row->addresses,
					'address'                     => $row->address,
					'telephone'                   => $row->telephone,
					'internal_code'               => $row->internal_code,
					'barcode'					  => $row->barcode,
					'observation'                 => $row->observation
				];
			});

		return $customers;
	}

	/**
	 * Métodos con los que se cobra en el hotel: sin condiciones de pago
	 * (Crédito, Contado, A 30 días…) ni métodos ocultos o solo de egreso.
	 * Cada uno lleva logo_url / initials para pintar su icono.
	 */
	public static function incomePaymentMethodTypes()
	{
		return PaymentMethodType::getPaymentMethodTypes()
			->filter(function ($m) {
				return !$m->is_credit && $m->is_payment_medium && $m->use_for_income
					&& ($m->is_visible === null || $m->is_visible);
			})
			->values();
	}

	public function tables()
	{
		$customers = $this->customers();
		$configuration = Configuration::select('affectation_igv_type_id')->first();

        // Con el destino de cada método (pro9) para que la pantalla elija sola
        // caja o cuenta: efectivo → caja, Yape/Plin/transferencia → su cuenta.
        $payment_method_types = self::incomePaymentMethodTypes();
        $payment_destinations = $this->getPaymentDestinations();

		return response()->json([
			'customers' => $customers,
			'configuration' => $configuration,
			'payment_method_types' => $payment_method_types,
			'payment_destinations' => $payment_destinations,
			// Ingreso de madrugada: salida el mismo día (Configuración → Hotel)
			'dawn_checkin' => HotelCheckinSettingsController::current(),
			// Hora de salida normal y tarifas automáticas (Configuración → Hotel)
			'checkout_time' => HotelSettingsController::checkoutTime(),
			'rate_rules' => HotelRateRulesController::activeRules(),
		], 200);
	}


	/**
	 *
	 * Datos relacionados para agregar productos al rentar habitacion
	 *
	 * @return array
	 */
	public function rentProductsTables()
	{
        // Con el destino de cada método (pro9) para que la pantalla elija sola
        // caja o cuenta: efectivo → caja, Yape/Plin/transferencia → su cuenta.
        $payment_method_types = self::incomePaymentMethodTypes();
        $payment_destinations = $this->getPaymentDestinations();

		return [
			'payment_method_types' => $payment_method_types,
			'payment_destinations' => $payment_destinations
		];
	}

    public function report($start, $end, $establishment_id)
    {
		$user = auth()->user();
		$establishment = $user->establishment;
		$query = HotelRent::whereBetween('input_date', [$start, $end]);

		if ($establishment_id && $user->type === 'admin') {
			$query->where('establishment_id', $establishment_id);
			$establishment = Establishment::findOrFail($establishment_id);
		}

		if ($user->type != 'admin') {
			$query->where('establishment_id', $user->establishment_id);
		}
		
        $documents = $query->get();

        $records = collect($documents)->transform(function ($row) {

			$data_persons = collect((array) $row->data_persons)
				->map(function ($person) {
					$name = isset($person->name) ? $person->name : '';
					$number = isset($person->number) ? $person->number : '';
					return trim("{$name} {$number}", " ");
				})
				->implode('; ');

			$document_number = "";
			$document_date = "";
			$total = "";

			$document = Document::where('hotel_rent_id',$row->id)->first();

			if($document){
				$document_number = $document->series.'-'.$document->number;
				$document_date = $document->date_of_issue;
				$total = $document->total;
			}

			$sale_note = SaleNote::where('hotel_rent_id',$row->id)->first();

			if($sale_note){
				$document_number = $sale_note->series.'-'.$sale_note->number;
				$document_date = $sale_note->date_of_issue;
				$total = $sale_note->total;
			}

            return [
                'id' => $row->id,
                'customer' => isset($row->customer->description)
                    ? $row->customer->description
                    : (isset($row->customer->name) ? $row->customer->name : ''),
                'document_number' => $document_number,
                'document_date' => $document_date,
                'total' => $total,
                'input_date' => $row->input_date,
                'input_time' => $row->input_time,
				'output_date' => $row->output_date,
                'output_time' => $row->output_time,
                'duration' => $row->duration,
                'quantity_persons' => $row->quantity_persons,
                'category' => $row->room->category->description,
				'data_persons' => $data_persons,
            ];
        });

        $filename = "Reporte_Recepción";
		$company = Company::first();

		return (new HotelRentExport)
			->records($records)
			->company($company)
            ->establishment($establishment)
			->download($filename . Carbon::now() . '.xlsx');
		
    }

    /**
     * Actualizar las observaciones de un registro de alquiler
     * @param int $id
     * @param Request $request
     * @return Response
     */
    public function updateObservations($id, Request $request)
    {
        try {
            $rent = HotelRent::findOrFail($id);
            
            $rent->notes = $request->input('notes');
            $rent->save();

            return response()->json([
                'success' => true,
                'message' => 'Observaciones actualizadas exitosamente',
                'data' => $rent
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'Ocurrió un error al actualizar las observaciones: ' . $th->getMessage()
            ], 500);
        }
    }

    /**
     * Hilo de observaciones de la habitación.
     *
     * Antes era un campo único que se sobrescribía en cada edición: no se sabía
     * quién había anotado qué ni cuándo, y cada cambio borraba lo anterior.
     * Ahora cada observación es un mensaje con autor y fecha.
     */
    public function observationNotes($id)
    {
        try {
            $rent = HotelRent::findOrFail($id);

            $this->seedFirstNoteFromLegacyField($rent);

            return response()->json([
                'success'      => true,
                'notes'        => $this->notesPayload($rent->id),
                // Para la inicial del avatar del redactor.
                'current_user' => optional(auth()->user())->name,
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'No se pudo cargar el historial de observaciones: ' . $th->getMessage()
            ], 500);
        }
    }

    /**
     * Añade una observación al hilo.
     */
    public function storeObservationNote($id, Request $request)
    {
        $body = trim((string) $request->input('body'));

        if ($body === '') {
            return response()->json([
                'success' => false,
                'message' => 'Escribe la observación antes de enviarla.'
            ], 422);
        }

        try {
            $rent = HotelRent::findOrFail($id);
            $user = auth()->user();

            $this->seedFirstNoteFromLegacyField($rent);

            HotelRentNote::create([
                'hotel_rent_id' => $rent->id,
                'user_id'       => $user->id ?? null,
                'user_name'     => $user->name ?? null,
                'body'          => $body,
            ]);

            $this->syncLegacyNotesField($rent);

            return response()->json([
                'success' => true,
                'message' => 'Observación agregada.',
                'notes'   => $this->notesPayload($rent->id),
                'notes_field' => $rent->notes,
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'No se pudo guardar la observación: ' . $th->getMessage()
            ], 500);
        }
    }

    /**
     * Edita una observación del hilo.
     *
     * Mismas reglas que el borrado: cada quien edita las suyas y quien
     * administra habitaciones puede editar cualquiera. No se cambia el autor ni
     * la fecha original; el mensaje queda marcado como editado.
     */
    public function updateObservationNote($id, $noteId, Request $request)
    {
        $body = trim((string) $request->input('body'));

        if ($body === '') {
            return response()->json([
                'success' => false,
                'message' => 'La observación no puede quedar vacía.'
            ], 422);
        }

        try {
            $rent = HotelRent::findOrFail($id);
            $note = HotelRentNote::where('hotel_rent_id', $rent->id)->findOrFail($noteId);

            if (!$this->canManageNote($note)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Sólo puedes editar tus propias observaciones.'
                ], 403);
            }

            $note->body = $body;
            $note->save();

            $this->syncLegacyNotesField($rent);

            return response()->json([
                'success'     => true,
                'message'     => 'Observación actualizada.',
                'notes'       => $this->notesPayload($rent->id),
                'notes_field' => $rent->notes,
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'No se pudo editar la observación: ' . $th->getMessage()
            ], 500);
        }
    }

    /**
     * ¿El usuario puede tocar esta observación? La suya siempre; el resto sólo
     * quien administra.
     */
    private function canManageNote(HotelRentNote $note)
    {
        $user = auth()->user();

        if (!$user) {
            return false;
        }

        if ($note->user_id && (int) $note->user_id === (int) $user->id) {
            return true;
        }

        return in_array($user->type, ['admin', 'superadmin'], true);
    }

    /**
     * Elimina una observación del hilo. Cada quien borra las suyas; quien
     * administra habitaciones puede borrar cualquiera.
     */
    public function destroyObservationNote($id, $noteId)
    {
        try {
            $rent = HotelRent::findOrFail($id);
            $note = HotelRentNote::where('hotel_rent_id', $rent->id)->findOrFail($noteId);

            if (!$this->canManageNote($note)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Sólo puedes eliminar tus propias observaciones.'
                ], 403);
            }

            $note->delete();

            $this->syncLegacyNotesField($rent);

            return response()->json([
                'success' => true,
                'message' => 'Observación eliminada.',
                'notes'   => $this->notesPayload($rent->id),
                'notes_field' => $rent->notes,
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'No se pudo eliminar la observación: ' . $th->getMessage()
            ], 500);
        }
    }

    /**
     * El hilo, del más reciente al más antiguo.
     */
    private function notesPayload($rentId)
    {
        $userId = auth()->id();

        return HotelRentNote::with('user:id,name')
            ->where('hotel_rent_id', $rentId)
            ->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->get()
            ->map(function (HotelRentNote $note) use ($userId) {
                // Se considera editada cuando updated_at se separó de
                // created_at; así no hace falta una columna extra.
                $edited = $note->created_at && $note->updated_at
                    && $note->updated_at->diffInSeconds($note->created_at) > 1;

                return [
                    'id'         => $note->id,
                    'body'       => $note->body,
                    'author'     => $note->author,
                    'created_at' => optional($note->created_at)->format('Y-m-d H:i:s'),
                    'edited'     => (bool) $edited,
                    'edited_at'  => $edited ? $note->updated_at->format('Y-m-d H:i:s') : null,
                    'mine'       => $note->user_id && $userId && (int) $note->user_id === (int) $userId,
                    'can_edit'   => $this->canManageNote($note),
                    'can_delete' => $this->canManageNote($note),
                ];
            })
            ->values();
    }

    /**
     * Pasa al hilo la observación que estuviera guardada en el campo antiguo.
     *
     * Así no se pierde lo ya escrito al estrenar el historial. Se hace una sola
     * vez: en cuanto el hilo tiene mensajes, el campo pasa a ser un reflejo de
     * ellos y deja de ser la fuente.
     */
    private function seedFirstNoteFromLegacyField(HotelRent $rent)
    {
        $legacy = trim((string) $rent->notes);

        if ($legacy === '' || HotelRentNote::where('hotel_rent_id', $rent->id)->exists()) {
            return;
        }

        // Los timestamps no son fillable: se fijan a mano para que el mensaje
        // conserve la fecha del registro y no la de hoy. Eloquent respeta un
        // created_at ya asignado al guardar.
        $note = new HotelRentNote();
        $note->hotel_rent_id = $rent->id;
        $note->user_id       = null;
        $note->user_name     = null;
        $note->body          = $legacy;
        $note->created_at    = $rent->created_at ?: now();
        $note->updated_at    = $note->created_at;
        $note->save();
    }

    /**
     * Mantiene `hotel_rents.notes` con la última observación del hilo.
     *
     * De ese campo dependen el indicador y el tooltip de la tarjeta de
     * recepción, el calendario y la columna Observaciones del reporte, así que
     * se conserva en lugar de vaciarlo.
     */
    private function syncLegacyNotesField(HotelRent $rent)
    {
        $last = HotelRentNote::where('hotel_rent_id', $rent->id)
            ->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->first();

        $rent->notes = $last ? $last->body : null;
        $rent->save();
    }

    /**
     * Cambiar de habitación un registro de alquiler.
     *
     * Flujo:
     *  1. Valida la nueva habitación + tarifa.
     *  2. Calcula los períodos ya consumidos en la habitación anterior
     *     (en función de input_date/time y la fecha del cambio) y los
     *     restantes hasta output_date/time.
     *  3. Cierra el item HAB vigente: ajusta quantity = consumidos,
     *     total = unit_price * consumidos, y actualiza la descripción.
     *  4. Clona el item HAB con la nueva habitación/tarifa: quantity =
     *     restantes, unit_price = precio nueva tarifa, total recalculado.
     *  5. Actualiza estados de las habitaciones, datos del alquiler y
     *     registra la operación en el historial (ROOM_CHANGE).
     */
    public function changeRoom($id, Request $request)
    {
        DB::connection('tenant')->beginTransaction();
        try {
            $newRoomId = (int) $request->input('new_room_id');
            $newRateId = $request->input('new_rate_id');

            if (!$newRoomId || !$newRateId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Debe seleccionar la nueva habitación y la tarifa.'
                ], 422);
            }

            $rent = HotelRent::with(['items', 'room'])->findOrFail($id);

            if ($rent->status === 'FINALIZADO') {
                return response()->json([
                    'success' => false,
                    'message' => 'No se puede cambiar la habitación de un alquiler finalizado.'
                ], 400);
            }

            if ((int) $rent->hotel_room_id === $newRoomId) {
                return response()->json([
                    'success' => false,
                    'message' => 'La habitación seleccionada es la misma que la actual.'
                ], 400);
            }

            $oldRoom = HotelRoom::findOrFail($rent->hotel_room_id);

            $newRoom = HotelRoom::where('id', $newRoomId)
                ->where('status', 'DISPONIBLE')
                ->where('active', true)
                ->first();

            if (!$newRoom) {
                return response()->json([
                    'success' => false,
                    'message' => 'La habitación seleccionada no está disponible.'
                ], 400);
            }

            // Precio de la tarifa para la nueva habitación
            $newRoomRate = HotelRoomRate::where('hotel_room_id', $newRoomId)
                ->where('hotel_rate_id', $newRateId)
                ->first();

            if (!$newRoomRate) {
                return response()->json([
                    'success' => false,
                    'message' => 'La tarifa seleccionada no está configurada para la nueva habitación.'
                ], 400);
            }

            $newUnitPrice = (float) $newRoomRate->price;

            $inputAt  = Carbon::parse("{$rent->input_date} {$rent->input_time}");
            $outputAt = Carbon::parse("{$rent->output_date} {$rent->output_time}");

            // Fecha/hora del cambio (default: ahora). Si llega fuera del rango
            // de la estadía (reloj del cliente desfasado, sobre-estadía, etc.)
            // se acota silenciosamente para que el split siempre sea válido.
            $changeDate = $request->input('change_date', Carbon::now()->format('Y-m-d'));
            $changeTime = $request->input('change_time', Carbon::now()->format('H:i'));
            $changeAt   = Carbon::parse("{$changeDate} {$changeTime}");

            if ($changeAt->lte($inputAt)) {
                $changeAt = $inputAt->copy()->addMinute();
            }
            if ($changeAt->gte($outputAt)) {
                $changeAt = $outputAt->copy()->subMinute();
            }

            // Snapshot del estado actual para el historial
            $period         = $rent->rental_period_type ?: 'day';
            $oldHotelRateId = $rent->hotel_rate_id;

            // Todos los items HAB abiertos (no facturados), del más antiguo al
            // más reciente. Tras una o varias EXTENSIONES la estadía queda
            // repartida en VARIOS items HAB; el cambio de habitación debe
            // tratarlos en conjunto. La versión anterior solo modificaba el
            // último item pero calculaba las noches restantes contra la
            // duración TOTAL del alquiler, de modo que las noches de los items
            // que no se tocaban se seguían cobrando ADEMÁS de las nuevas →
            // doble cobro.
            $openHabItems = $rent->items()
                ->where('type', 'HAB')
                ->whereNull('sale_note_id')
                ->whereNull('document_id')
                ->orderBy('id')
                ->get();

            // Resuelve la cantidad real de noches de un item. OJO: los items
            // creados en store() NO setean la columna `quantity` (queda en su
            // valor por defecto = 1); las noches reales viven en el JSON
            // `item.quantity`. El resto de la app (UI, totales) lee el JSON, así
            // que aquí también se prefiere el JSON, con fallback a la columna.
            $resolveQuantity = function (HotelRentItem $it) {
                $json = is_object($it->item) ? (array) $it->item : ($it->item ?: []);
                $jq   = isset($json['quantity']) ? (float) $json['quantity'] : 0.0;
                if ($jq > 0) return (int) round($jq);
                $col = (int) $it->quantity;
                return $col > 0 ? $col : 1;
            };

            // Resuelve el precio unitario real de un item (la columna unit_price
            // viene como "0.0000" en items antiguos → preferir el JSON).
            $resolveUnit = function (HotelRentItem $it) {
                $json = is_object($it->item) ? (array) $it->item : ($it->item ?: []);
                $col  = (float) $it->unit_price;
                $j    = (float) ($json['unit_price'] ?? $json['unit_price_value'] ?? 0);
                return $col > 0 ? $col : $j;
            };

            if ($openHabItems->isEmpty()) {
                // === Cambio de habitación cuando la estadía YA tiene comprobantes ===
                // Todos los items HAB están facturados (document_id / sale_note_id),
                // así que no hay nada "abierto" que cerrar/dividir: las noches
                // restantes YA fueron cobradas en el comprobante a la tarifa de la
                // habitación anterior y no se pueden recortar.
                //
                // Por eso aquí NO se vuelve a cobrar la estadía restante (eso era
                // un doble cobro: con la misma tarifa aparecía una deuda igual al
                // valor de las noches que faltaban, aunque el huésped ya las
                // hubiera pagado). Solo se cobra la DIFERENCIA de tarifa:
                //
                //   - noches ya cubiertas por el comprobante → (nueva − antigua)
                //     y únicamente si la nueva es más cara. Si la nueva es igual
                //     o más barata no se genera ningún cargo (una devolución
                //     sobre un comprobante emitido exige nota de crédito).
                //   - noches NO cubiertas por ningún comprobante (caso raro:
                //     comprobante parcial) → tarifa nueva completa.
                $allHab  = $rent->items()->where('type', 'HAB')->orderBy('id')->get();
                $lastHab = $allHab->last();

                // Tarifa realmente facturada de la habitación anterior (del item,
                // no de rent->rental_price, que puede estar desactualizado).
                $oldUnitPrice = $lastHab ? $resolveUnit($lastHab) : 0.0;
                if ($oldUnitPrice <= 0) {
                    $oldUnitPrice = (float) $rent->rental_price;
                }

                // Noches cubiertas por los comprobantes ya emitidos.
                $invoicedUnits = (int) $allHab->sum(function (HotelRentItem $it) use ($resolveQuantity) {
                    return $resolveQuantity($it);
                });

                $totalDuration = max(1, (int) ($rent->duration ?? 0), $invoicedUnits);

                [$consumed, $remaining, $unitLabel] = $this->calculateRoomChangeSplit(
                    $period,
                    $inputAt,
                    $changeAt,
                    $totalDuration
                );

                // De las noches restantes, cuántas están cubiertas por el
                // comprobante (las facturadas se imputan desde el ingreso).
                $coveredRemaining   = max(0, min($remaining, $invoicedUnits - $consumed));
                $uncoveredRemaining = max(0, $remaining - $coveredRemaining);

                // Diferencia de tarifa por noche; solo se cobra si es a favor
                // del hotel (upgrade). Un downgrade no genera nota de crédito
                // automática.
                $unitDifference = round($newUnitPrice - $oldUnitPrice, 4);
                $chargeableDiff = $unitDifference > 0 ? $unitDifference : 0.0;

                // JSON base tomado del último HAB (aunque esté facturado) para
                // preservar la estructura de IGV/charges en el nuevo item.
                $baseJsonForNew = $lastHab && is_object($lastHab->item)
                    ? (array) $lastHab->item
                    : ($lastHab->item ?? []);
                if (!is_array($baseJsonForNew)) $baseJsonForNew = [];

                $newItemRecord = Item::find($newRoom->item_id);

                // Cargo por las noches que NO cubre ningún comprobante (tarifa
                // nueva completa) + cargo por la diferencia de tarifa en las que
                // sí lo están.
                $fullTotal = round($newUnitPrice * $uncoveredRemaining, 4);
                $diffTotal = round($chargeableDiff * $coveredRemaining, 4);
                $newTotal  = round($fullTotal + $diffTotal, 4);

                $createdItems = [];

                if ($uncoveredRemaining > 0 && $fullTotal > 0) {
                    $fullDescription = sprintf(
                        'Estadía en %s - %d %s (%s → %s)',
                        $newRoom->name,
                        $uncoveredRemaining,
                        $unitLabel,
                        $changeAt->format('d/m/Y H:i'),
                        $outputAt->format('d/m/Y H:i')
                    );

                    $createdItems[] = HotelRentItem::create([
                        'type'                => 'HAB',
                        'hotel_rent_id'       => $rent->id,
                        'item_id'             => $newRoom->item_id,
                        'item'                => $this->rewriteHotelItemForRoom(
                            $baseJsonForNew,
                            $newItemRecord,
                            $newRoom,
                            $fullDescription,
                            $newUnitPrice,
                            $uncoveredRemaining,
                            $fullTotal
                        ),
                        'payment_status'      => 'DEBT',
                        'hotel_rent_order_id' => null,
                        'quantity'            => $uncoveredRemaining,
                        'unit_price'          => $newUnitPrice,
                        'total'               => $fullTotal,
                        'description'         => $fullDescription,
                    ]);
                }

                if ($coveredRemaining > 0 && $diffTotal > 0) {
                    $diffDescription = sprintf(
                        'Diferencia de tarifa por cambio a %s - %d %s (%s → %s)',
                        $newRoom->name,
                        $coveredRemaining,
                        $unitLabel,
                        $changeAt->format('d/m/Y H:i'),
                        $outputAt->format('d/m/Y H:i')
                    );

                    $createdItems[] = HotelRentItem::create([
                        'type'                => 'HAB',
                        'hotel_rent_id'       => $rent->id,
                        'item_id'             => $newRoom->item_id,
                        'item'                => $this->rewriteHotelItemForRoom(
                            $baseJsonForNew,
                            $newItemRecord,
                            $newRoom,
                            $diffDescription,
                            $chargeableDiff,
                            $coveredRemaining,
                            $diffTotal
                        ),
                        'payment_status'      => 'DEBT',
                        'hotel_rent_order_id' => null,
                        'quantity'            => $coveredRemaining,
                        'unit_price'          => $chargeableDiff,
                        'total'               => $diffTotal,
                        'description'         => $diffDescription,
                    ]);
                }

                $newItem = count($createdItems) ? $createdItems[count($createdItems) - 1] : null;

                // Actualizar alquiler y estados de habitaciones.
                $rent->hotel_room_id = $newRoom->id;
                $rent->hotel_rate_id = $newRateId;
                $rent->rental_price  = $newUnitPrice;
                $rent->save();

                $oldRoom->status = 'LIMPIEZA';
                $oldRoom->save();
                $newRoom->status = 'OCUPADO';
                $newRoom->save();
                \Modules\Hotel\Services\HotelWhatsappNotifier::notifyCleaning($oldRoom);

                // Aplicar crédito disponible (saldo a favor) a la nueva deuda.
                $this->applyAdvanceCreditToDebtItems($rent);

                if ($newTotal > 0) {
                    $resultMessage = 'Habitación cambiada. Se cobró solo la diferencia de tarifa de las noches restantes (S/ '
                        . number_format($newTotal, 2) . ').';
                } elseif ($unitDifference < 0) {
                    $resultMessage = 'Habitación cambiada. La nueva tarifa es menor y la estadía ya está facturada: no se generó deuda; '
                        . 'si corresponde devolver la diferencia, emita una nota de crédito.';
                } else {
                    $resultMessage = 'Habitación cambiada. La tarifa es la misma y la estadía ya está facturada: no se generó ninguna deuda.';
                }

                HotelRentChange::create([
                    'hotel_rent_id'    => $rent->id,
                    'change_type'      => 'ROOM_CHANGE',
                    'old_values'       => [
                        'hotel_room_id' => $oldRoom->id,
                        'room_name'     => $oldRoom->name,
                        'hotel_rate_id' => $oldHotelRateId,
                        'unit_price'    => $oldUnitPrice,
                        'item_id'       => $lastHab->id ?? null,
                        'invoiced'      => true,
                    ],
                    'new_values'       => [
                        'hotel_room_id'       => $newRoom->id,
                        'room_name'           => $newRoom->name,
                        'hotel_rate_id'       => (int) $newRateId,
                        'unit_price'          => $newUnitPrice,
                        'item_id'             => $newItem->id ?? null,
                        'item_ids'            => collect($createdItems)->pluck('id')->all(),
                        'consumed'            => $consumed,
                        'remaining'           => $remaining,
                        'covered_remaining'   => $coveredRemaining,
                        'uncovered_remaining' => $uncoveredRemaining,
                        'unit_difference'     => $unitDifference,
                        'unit'                => $unitLabel,
                        'changed_at'          => $changeAt->toDateTimeString(),
                    ],
                    'notes'            => "Cambio de habitación (con comprobante): {$oldRoom->name} → {$newRoom->name}",
                    'price_difference' => $newTotal,
                    'user_id'          => auth()->id(),
                ]);

                DB::connection('tenant')->commit();

                $rent->load(['room', 'customer', 'items']);

                return response()->json([
                    'success' => true,
                    'message' => $resultMessage,
                    'data'    => [
                        'rent'             => $rent,
                        'old_room'         => $oldRoom->name,
                        'new_room'         => $newRoom->name,
                        'consumed'         => $consumed,
                        'remaining'        => $remaining,
                        'unit'             => $unitLabel,
                        'new_item_id'      => $newItem->id ?? null,
                        'price_difference' => $newTotal,
                    ],
                ], 200);
            }

            // Duración realmente abierta = suma de las noches (del JSON) de TODOS
            // los HAB abiertos (estadía original + todas las extensiones).
            $openDuration = max(1, (int) $openHabItems->sum(function (HotelRentItem $it) use ($resolveQuantity) {
                return $resolveQuantity($it);
            }));

            // Noches YA facturadas (items HAB con comprobante/nota de venta).
            // Corresponden a los primeros días de la estadía, así que las noches
            // transcurridas se imputan primero a ellas: sin este descuento el
            // tramo abierto "consumía" noches que en realidad ya estaban
            // cobradas en otro item y se pasaban de más a la habitación nueva.
            $closedHabUnits = (int) $rent->items()
                ->where('type', 'HAB')
                ->where(function ($q) {
                    $q->whereNotNull('sale_note_id')->orWhereNotNull('document_id');
                })
                ->get()
                ->sum(function (HotelRentItem $it) use ($resolveQuantity) {
                    return $resolveQuantity($it);
                });

            [$consumed, $remaining, $unitLabel] = $this->calculateRoomChangeSplit(
                $period,
                $inputAt,
                $changeAt,
                $openDuration,
                $closedHabUnits
            );

            // Snapshot de TODOS los items abiertos para poder revertir con fidelidad.
            $itemsSnapshot = $openHabItems->map(function (HotelRentItem $it) {
                return [
                    'id'             => $it->id,
                    'item_id'        => $it->item_id,
                    'item'           => is_object($it->item) ? (array) $it->item : ($it->item ?: []),
                    'quantity'       => $it->quantity,
                    'unit_price'     => $it->unit_price,
                    'total'          => $it->total,
                    'description'    => $it->description,
                    'payment_status' => $it->payment_status,
                ];
            })->values()->all();

            // Precio unitario representativo de la habitación anterior y JSON base
            // para el nuevo item (preserva IGV/charges del último HAB abierto).
            $lastOpen       = $openHabItems->last();
            $oldUnitPrice   = $resolveUnit($lastOpen);
            $baseJsonForNew = is_object($lastOpen->item) ? (array) $lastOpen->item : ($lastOpen->item ?: []);

            // Item de la nueva habitación (para reescribir identidad en el JSON)
            $newItemRecord  = Item::find($newRoom->item_id);
            $newTotal       = round($newUnitPrice * $remaining, 4);
            $newDescription = sprintf(
                'Estadía en %s - %d %s (%s → %s)',
                $newRoom->name,
                $remaining,
                $unitLabel,
                ($consumed === 0 ? $inputAt : $changeAt)->format('d/m/Y H:i'),
                $outputAt->format('d/m/Y H:i')
            );

            $newItemJson = $this->rewriteHotelItemForRoom(
                $baseJsonForNew,
                $newItemRecord,
                $newRoom,
                $newDescription,
                $newUnitPrice,
                $remaining,
                $newTotal
            );

            // Crear PRIMERO el item de la nueva habitación (las `remaining`
            // noches), para poder reasignarle los pagos de las noches futuras.
            $newItem = HotelRentItem::create([
                'type'                => 'HAB',
                'hotel_rent_id'       => $rent->id,
                'item_id'             => $newRoom->item_id,
                'item'                => $newItemJson,
                'payment_status'      => 'DEBT',
                'hotel_rent_order_id' => null,
                'quantity'            => $remaining,
                'unit_price'          => $newUnitPrice,
                'total'               => $newTotal,
                'description'         => $newDescription,
            ]);

            // Trasladar TODOS los pagos de los items HAB que se están cambiando
            // al nuevo item. El dinero ya pagado debe seguir a la habitación
            // nueva; luego applyAdvanceCreditToDebtItems lo re-aplica (item más
            // antiguo primero) según el crédito disponible, de modo que solo se
            // cobre —o devuelva— la DIFERENCIA real respecto a la tarifa nueva.
            // Antes los pagos quedaban en el item anterior (ya recortado o
            // eliminado) y la habitación nueva aparecía como deuda total / con
            // vuelto, aunque la nueva tarifa fuera mayor.
            $openIds = $openHabItems->pluck('id')->all();
            HotelRentItemPayment::whereIn('hotel_rent_item_id', $openIds)
                ->update(['hotel_rent_item_id' => $newItem->id]);

            // Retira las noches "futuras" de los items abiertos, empezando por
            // los más recientes (los primeros días corresponden a la habitación
            // anterior ya consumida). Los items afectados pasan a DEBT para que
            // el crédito ya pagado los re-marque como pagados si alcanza.
            $toRemove       = $remaining;   // noches que dejan la habitación anterior
            $oldFutureTotal = 0.0;          // valor (a tarifa antigua) de esas noches
            $oldAnchorItem  = null;         // último item que permanece (ancla histórico)

            foreach ($openHabItems->reverse()->values() as $it) {
                if ($toRemove <= 0) {
                    // Noche(s) ya consumida(s) en la habitación anterior: se
                    // mantienen. A DEBT para que el crédito las re-marque.
                    $it->payment_status = 'DEBT';
                    $it->save();
                    if (!$oldAnchorItem) {
                        $oldAnchorItem = $it;
                    }
                    continue;
                }

                $q      = $resolveQuantity($it);
                $itUnit = $resolveUnit($it);

                if ($toRemove >= $q) {
                    // Item completo en la zona futura → sus noches pasan a la
                    // nueva habitación; el item anterior se elimina (sus pagos
                    // ya fueron trasladados al nuevo item).
                    $oldFutureTotal += round($itUnit * $q, 4);
                    $it->delete();
                    $toRemove -= $q;
                } else {
                    // Item en el límite: parte consumida (se queda en la
                    // habitación anterior), parte futura (pasa a la nueva).
                    $keep            = $q - $toRemove;
                    $oldFutureTotal += round($itUnit * $toRemove, 4);

                    $keepTotal       = round($itUnit * $keep, 4);
                    $keepDescription = sprintf(
                        'Estadía en %s - %d %s (%s → %s)',
                        $oldRoom->name,
                        $keep,
                        $unitLabel,
                        $inputAt->format('d/m/Y H:i'),
                        $changeAt->format('d/m/Y H:i')
                    );

                    $itJson          = is_object($it->item) ? (array) $it->item : ($it->item ?: []);
                    $it->item        = $this->rewriteHotelItemDescription(
                        $itJson, $keepDescription, $itUnit, $keep, $keepTotal
                    );
                    $it->quantity       = $keep;
                    $it->unit_price     = $itUnit;
                    $it->total          = $keepTotal;
                    $it->description    = $keepDescription;
                    $it->payment_status = 'DEBT';
                    $it->save();

                    $oldAnchorItem = $it;
                    $toRemove = 0;
                }
            }

            // 3) Actualizar alquiler
            $rent->hotel_room_id = $newRoom->id;
            $rent->hotel_rate_id = $newRateId;
            $rent->rental_price  = $newUnitPrice;
            $rent->save();

            // 4) Estados de habitaciones — la antigua pasa a limpieza para preparar
            $oldRoom->status = 'LIMPIEZA';
            $oldRoom->save();

            $newRoom->status = 'OCUPADO';
            $newRoom->save();
            \Modules\Hotel\Services\HotelWhatsappNotifier::notifyCleaning($oldRoom);

            // Aplicar adelantos disponibles a la nueva deuda (o liberar saldo a
            // favor si la nueva habitación resulta más barata).
            $this->applyAdvanceCreditToDebtItems($rent);

            // 5) Historial de cambios. La diferencia real es el costo de las
            // noches nuevas menos el de las noches retiradas de la habitación
            // anterior (negativo si la nueva tarifa es menor).
            $priceDifference = round($newTotal - $oldFutureTotal, 4);

            HotelRentChange::create([
                'hotel_rent_id'    => $rent->id,
                'change_type'      => 'ROOM_CHANGE',
                'old_values'       => [
                    'hotel_room_id'  => $oldRoom->id,
                    'room_name'      => $oldRoom->name,
                    'hotel_rate_id'  => $oldHotelRateId,
                    'unit_price'     => $oldUnitPrice,
                    'item_id'        => $oldAnchorItem->id ?? null,
                    'rental_price'   => $oldUnitPrice,
                    'items_snapshot' => $itemsSnapshot,
                ],
                'new_values'       => [
                    'hotel_room_id'  => $newRoom->id,
                    'room_name'      => $newRoom->name,
                    'hotel_rate_id'  => (int) $newRateId,
                    'unit_price'     => $newUnitPrice,
                    'item_id'        => $newItem->id,
                    'consumed'       => $consumed,
                    'remaining'      => $remaining,
                    'unit'           => $unitLabel,
                    'changed_at'     => $changeAt->toDateTimeString(),
                ],
                'notes'            => "Cambio de habitación: {$oldRoom->name} → {$newRoom->name}",
                'price_difference' => $priceDifference,
                'user_id'          => auth()->id(),
            ]);

            DB::connection('tenant')->commit();

            $rent->load(['room', 'customer', 'items']);

            return response()->json([
                'success' => true,
                'message' => 'Habitación cambiada exitosamente.',
                'data'    => [
                    'rent'             => $rent,
                    'old_room'         => $oldRoom->name,
                    'new_room'         => $newRoom->name,
                    'consumed'         => $consumed,
                    'remaining'        => $remaining,
                    'unit'             => $unitLabel,
                    'old_item_id'      => $oldAnchorItem->id ?? null,
                    'new_item_id'      => $newItem->id,
                    'price_difference' => $priceDifference,
                ],
            ], 200);

        } catch (\Throwable $th) {
            DB::connection('tenant')->rollback();
            return response()->json([
                'success' => false,
                'message' => 'Error al cambiar de habitación: ' . $th->getMessage()
            ], 500);
        }
    }

    /**
     * Calcula períodos consumidos y restantes para un cambio de habitación.
     *
     * NOCHES (period = day): se cuentan por CALENDARIO, no por bloques de 24 h.
     * Un huésped que entra el 20 a las 14:00 y cambia de habitación el 22 a las
     * 10:00 ya durmió 2 noches en la habitación anterior (20→21 y 21→22), aunque
     * hayan transcurrido solo 1.83 días "flotantes". Antes se usaba
     * floatDiffInDays + floor, que devolvía 1 → se cobraba una noche de menos en
     * la habitación vieja y una de más (a la tarifa nueva) en la habitación nueva.
     *
     * HORAS / MESES: se sigue usando el período completo transcurrido (floor), de
     * modo que un cambio a los pocos minutos del check-in da `consumed = 0` y
     * arriba se hace reemplazo directo sin split.
     *
     * @param  int $closedUnits  Períodos que ya están cubiertos por items HAB
     *                           facturados (y por lo tanto NO forman parte del
     *                           tramo abierto que se va a dividir). Las noches
     *                           transcurridas se descuentan contra ellos antes de
     *                           imputarse al tramo abierto.
     * @return array{0:int,1:int,2:string} [consumidos, restantes, etiqueta]
     */
    private function calculateRoomChangeSplit($period, Carbon $inputAt, Carbon $changeAt, $duration, $closedUnits = 0)
    {
        switch ($period) {
            case 'hour':
                $unit    = 'hora(s)';
                $elapsed = (int) floor($inputAt->floatDiffInHours($changeAt));
                break;
            case 'month':
                $unit    = 'mes(es)';
                $elapsed = (int) floor($inputAt->floatDiffInMonths($changeAt));
                break;
            case 'day':
            default:
                $unit    = 'noche(s)';
                // Noches de calendario entre la fecha de ingreso y la del cambio.
                $elapsed = (int) $inputAt->copy()->startOfDay()
                    ->diffInDays($changeAt->copy()->startOfDay());
                break;
        }

        // Los períodos ya facturados corresponden a los primeros días de la
        // estadía: se descuentan para saber cuánto del tramo ABIERTO se consumió.
        $elapsed = max(0, $elapsed - max(0, (int) $closedUnits));

        $duration  = max(1, (int) $duration);
        // consumed acotado a [0, duration-1] para que siempre quede al menos 1 para la nueva habitación
        $consumed  = max(0, min($elapsed, $duration - 1));
        $remaining = max(1, $duration - $consumed);

        return [$consumed, $remaining, $unit];
    }

    /**
     * Reescribe el JSON del item HAB con la identidad de una habitación.
     *
     * Sobrescribe todas las claves que la app usa para mostrar/imprimir
     * el item (nombre, descripción, internal_id, item_id, totales) — tanto
     * en el nivel exterior del payload como en el sub-objeto `item` interno
     * que produce calculateRowItem.
     */
    private function rewriteHotelItemForRoom(
        array $base,
        ?Item $newItem,
        HotelRoom $newRoom,
        $description,
        $unitPrice,
        $quantity,
        $total
    ) {
        $itemId     = $newItem ? (int) $newItem->id : (int) $newRoom->item_id;
        $internalId = $newItem ? $newItem->internal_id : ($base['internal_id'] ?? null);
        $name       = $newItem ? $newItem->name : ($base['name'] ?? $newRoom->name);

        // Sub-objeto `item` interno (lo que las vistas leen como it.item.name / it.item.description)
        $innerCurrent = $base['item'] ?? [];
        if (is_object($innerCurrent)) {
            $innerCurrent = (array) $innerCurrent;
        }
        $innerNew = array_merge(is_array($innerCurrent) ? $innerCurrent : [], [
            'id'               => $itemId,
            'item_id'          => $itemId,
            'internal_id'      => $internalId,
            'name'             => $name,
            'description'      => $description,
            'full_description' => $description,
            'unit_price'       => $unitPrice,
        ]);

        // Nivel exterior — claves de identidad y de precio/cantidad/total.
        // `is_extension` se limpia explícitamente: el JSON base puede venir de un
        // item de extensión y, si se heredara la marca, el checkout trataría el
        // cargo de la habitación NUEVA como una extensión y lo fusionaría con la
        // habitación original promediando la tarifa.
        return array_merge($base, [
            'id'                     => $itemId,
            'item_id'                => $itemId,
            'internal_id'            => $internalId,
            'name'                   => $name,
            'is_extension'           => false,
            'description'            => $description,
            'full_description'       => $description,
            'name_product_pdf'       => $description,
            'quantity'               => $quantity,
            'unit_value'             => $unitPrice,
            'unit_price'             => $unitPrice,
            'unit_price_value'       => $unitPrice,
            'input_unit_price_value' => $unitPrice,
            'total'                  => $total,
            'item'                   => $innerNew,
        ]);
    }

    /**
     * Reescribe solo la descripción, cantidad y total del item HAB
     * (preservando la identidad original de la habitación que se cierra).
     */
    private function rewriteHotelItemDescription(array $base, $description, $unitPrice, $quantity, $total)
    {
        $innerCurrent = $base['item'] ?? [];
        if (is_object($innerCurrent)) {
            $innerCurrent = (array) $innerCurrent;
        }
        $innerNew = array_merge(is_array($innerCurrent) ? $innerCurrent : [], [
            'description'      => $description,
            'full_description' => $description,
            'unit_price'       => $unitPrice,
        ]);

        return array_merge($base, [
            'description'            => $description,
            'full_description'       => $description,
            'name_product_pdf'       => $description,
            'quantity'               => $quantity,
            'unit_value'             => $unitPrice,
            'unit_price'             => $unitPrice,
            'unit_price_value'       => $unitPrice,
            'input_unit_price_value' => $unitPrice,
            'total'                  => $total,
            // El tramo que queda en la habitación anterior es un cargo de
            // habitación, no una extensión: si conservara la marca el checkout
            // lo fusionaría con otra línea promediando la tarifa.
            'is_extension'           => false,
            'item'                   => $innerNew,
        ]);
    }

    /**
     * Extender estadía de un registro de alquiler
     * @param int $id
     * @param Request $request
     * @return Response
     */
    public function extendStay($id, Request $request)
    {
        DB::connection('tenant')->beginTransaction();
        try {
            $rent = HotelRent::findOrFail($id);
            
            // Validar que el alquiler siga vigente. OJO: la columna `status`
            // guarda 'INICIADO' (default) / 'FINALIZADO'; nunca 'ACTIVE'. Antes
            // se comparaba contra 'ACTIVE' y por eso TODA extensión desde el
            // checkout se rechazaba con "no está activo".
            if ($rent->status === 'FINALIZADO') {
                return response()->json([
                    'success' => false,
                    'message' => 'No se puede extender la estadía de un alquiler finalizado'
                ], 400);
            }
            
            $days = $request->input('days', 1);
            $newOutputDate = $request->input('new_output_date');
            $newOutputTime = $request->input('new_output_time');
            
            // Validar que los días sea un número positivo
            if (!is_numeric($days) || $days <= 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'El número de días debe ser un valor positivo'
                ], 400);
            }
            
            // Calcular nueva fecha de salida si no se proporciona
            if (!$newOutputDate) {
                $currentOutputDate = Carbon::parse($rent->output_date . ' ' . $rent->output_time);
                $newOutputDate = $currentOutputDate->addDays($days)->format('Y-m-d');
                $newOutputTime = $currentOutputDate->format('H:i');
            }
            
            // Validar que la nueva fecha sea posterior a la actual
            $currentOutput = Carbon::parse($rent->output_date . ' ' . $rent->output_time);
            $newOutput = Carbon::parse($newOutputDate . ' ' . $newOutputTime);
            
            if ($newOutput <= $currentOutput) {
                return response()->json([
                    'success' => false,
                    'message' => 'La nueva fecha de salida debe ser posterior a la actual'
                ], 400);
            }
            
            // Actualizar duración y fechas del alquiler
            $rent->duration += $days;
            $rent->output_date = $newOutputDate;
            $rent->output_time = $newOutputTime;
            $rent->save();

            // Crear un nuevo item de cargo por la extensión.
            $room = $rent->room;

            // Precio unitario: manda el `price_per_day` que el usuario ve y puede
            // editar en el modal del checkout. Antes se ignoraba y siempre se
            // cobraba la tarifa configurada, así que editar el precio no tenía
            // efecto. Se cae a la tarifa del alquiler y, si tampoco está, al
            // precio del último item HAB.
            $unitPrice = (float) $request->input('price_per_day', 0);
            if ($unitPrice <= 0 && $room) {
                $rate = $room->rates()->where('id', $rent->hotel_rate_id)->first();
                $unitPrice = $rate ? (float) $rate->rate_price : 0;
            }
            if ($unitPrice <= 0) {
                $unitPrice = (float) ($rent->rental_price ?? 0);
            }

            // El precio de la última extensión pasa a ser la tarifa vigente del
            // alquiler (mismo criterio que extendTime).
            if ($unitPrice > 0 && (float) $rent->rental_price !== $unitPrice) {
                $rent->rental_price = $unitPrice;
                $rent->save();
            }

            $description    = "Extensión de estadía - {$days} día(s) adicional(es)";
            $extensionTotal = round($unitPrice * $days, 4);

            // El item se construye con el mismo helper que usa extendTime, para
            // que herede IGV/afectación del item original; el JSON plano que se
            // creaba aquí dejaba la extensión sin datos de impuestos.
            $extensionItem = $this->createExtensionItem($rent, $room, $days, $unitPrice, $extensionTotal, $description);

            // Si se incluye pago al extender, registrarlo y marcar pagado
            // cuando cubra el total de la extensión.
            if ($request->boolean('include_payment') && (float) $request->input('payment_amount', 0) > 0) {
                $paymentMethodId = $this->getPaymentMethodId($request->input('payment_method'));
                if (!$paymentMethodId) {
                    throw new \Exception('No se encontró un método de pago válido para registrar la extensión.');
                }

                $paymentAmount = (float) $request->input('payment_amount', 0);
                $extensionPayment = HotelRentItemPayment::create([
                    'hotel_rent_item_id' => $extensionItem->id,
                    'date_of_payment' => date('Y-m-d H:i:s'),
                    'payment_method_type_id' => $paymentMethodId,
                    'reference' => $request->input('payment_reference'),
                    'payment' => $paymentAmount,
                ]);

                $this->linkRentPaymentToOpenCash($extensionPayment, $request->input('payment_destination_id'));

                if ($paymentAmount >= $extensionTotal) {
                    $extensionItem->payment_status = 'PAID';
                    $extensionItem->save();
                }
            }

            // Aplicar adelantos existentes a items con deuda.
            $this->applyAdvanceCreditToDebtItems($rent);

            DB::connection('tenant')->commit();
            
            // Cargar el alquiler actualizado con sus relaciones
            $rent->load(['room', 'customer', 'items']);
            
            return response()->json([
                'success' => true,
                'message' => 'Estadía extendida correctamente',
                'rent' => $rent
            ], 200);
            
        } catch (\Throwable $th) {
            DB::connection('tenant')->rollback();
            return response()->json([
                'success' => false,
                'message' => 'Error al extender la estadía: ' . $th->getMessage()
            ], 500);
        }
    }

    /**
     * Calcula la deuda real de un alquiler con la misma fórmula que usa el
     * frontend (Checkout.vue) y HotelReceptionController::attachRentBalances:
     *
     *   deuda = Σ(total de items, excluyendo PAY) - Σ(pagos) + arrears
     *
     * Es la fuente de verdad para la deuda: NO depende del payment_status de
     * los items (que puede quedar en PAID al emitir un comprobante sin pago).
     */
    private function calculateRentDebt(HotelRent $rent)
    {
        $items = $rent->items ?: collect();

        $totalOriginalItems = $items
            ->filter(function ($i) { return $i->type !== 'PAY'; })
            ->sum(function ($i) {
                $itemObj = $i->item;
                return (is_object($itemObj) && isset($itemObj->total)) ? floatval($itemObj->total) : 0;
            });

        $netPayments = floatval(
            HotelRentItemPayment::whereHas('associated_record_payment', function ($q) use ($rent) {
                $q->where('hotel_rent_id', $rent->id);
            })->sum('payment')
        );

        $arrears = floatval($rent->arrears ?? 0);

        return round($totalOriginalItems - $netPayments + $arrears, 2);
    }

    /**
     * Guardar pago parcial
     * @param int $id
     * @param Request $request
     * @return Response
     */
    public function savePayment($id, Request $request)
    {
        DB::connection('tenant')->beginTransaction();
        try {
            $rent = HotelRent::findOrFail($id);
            
            $amount = $request->input('amount', 0);
            $method = $request->input('method', 'cash');
            $reference = $request->input('reference', '');
            $received = $request->input('received', 0);
            $change = $request->input('change', 0);
            $paymentId = $request->input('payment_id'); // Para edición

            // Método de pago: priorizar el id real del sistema enviado desde la
            // vista (se sincroniza automáticamente con los métodos configurados).
            // Se mantiene el mapeo legacy por compatibilidad si no llega el id.
            $paymentMethodTypeId = $request->input('payment_method_type_id');
            if (empty($paymentMethodTypeId)) {
                $paymentMethodTypeId = $this->getPaymentMethodTypeId($method);
            }

            // Destino del pago (caja general o cuenta bancaria) para registrar el
            // movimiento en finanzas/caja como en el resto del sistema.
            $paymentDestinationId = $request->input('payment_destination_id');
            
            // Determinar si es edición o creación
            $isEditing = !empty($paymentId);
            
            // Validar monto (permitir negativos para devoluciones)
            if ($amount == 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'El monto no puede ser 0'
                ], 400);
            }
            
            // Si es edición, buscar el pago existente y actualizarlo
            if ($isEditing) {
                $payment = HotelRentItemPayment::findOrFail($paymentId);
                
                // Actualizar datos del pago
                $payment->payment = $amount;
                $payment->payment_method_type_id = $paymentMethodTypeId;
                $payment->reference = $reference;
                $payment->change = $change;
                $payment->save();

                // Re-sincronizar el movimiento de caja con el nuevo método/destino.
                $this->registerRentPaymentInCash($payment, $paymentDestinationId);

                // No crear nuevos items, solo actualizar el pago existente
                $debtItem = null; // Para evitar lógica de creación abajo
                
                \Log::info('Pago actualizado. ID: ' . $payment->id . ', Nuevo monto: ' . $amount);
                
            } else {
                // Lógica original para nuevos pagos
                // Determinar si es una devolución (pago negativo)
                $isRefund = $amount < 0;
                
                if ($isRefund) {
                    // Para devoluciones / vuelto: buscar un item al cual asociar el
                    // pago negativo. Se prioriza el último item pagado; si no existe,
                    // se usa cualquier item base disponible del alquiler.
                    $debtItem = HotelRentItem::where('hotel_rent_id', $rent->id)
                        ->where('payment_status', 'PAID')
                        ->where('type', '!=', 'PAY')
                        ->orderBy('id', 'desc')
                        ->first();

                    $refundItemId = $debtItem
                        ? $debtItem->id
                        : $this->resolvePaymentItemId($rent);

                    if (!$refundItemId) {
                        DB::connection('tenant')->rollBack();
                        return response()->json([
                            'success' => false,
                            'message' => 'No se pudo registrar la devolución porque no se encontró un item para asociar el vuelto.'
                        ], 422);
                    }

                    // El destino del vuelto sale de caja (egreso). Si no llega el
                    // destino desde la vista, se asume caja general.
                    if (empty($paymentDestinationId)) {
                        $paymentDestinationId = 'cash';
                    }
                    $paymentDestinationId = $this->hotelDestinationForMethod($paymentMethodTypeId, $paymentDestinationId);

                    // Registrar la devolución como un pago negativo asociado al item.
                    $refundPayment = new HotelRentItemPayment();
                    $refundPayment->hotel_rent_item_id = $refundItemId;
                    $refundPayment->payment = $amount; // negativo
                    $refundPayment->payment_method_type_id = $paymentMethodTypeId;
                    $refundPayment->reference = $reference;
                    $refundPayment->change = 0;
                    $refundPayment->date_of_payment = \Carbon\Carbon::now()->format('Y-m-d H:i:s');
                    $refundPayment->save();

                    // Registrar el egreso en caja/finanzas.
                    $this->registerRentPaymentInCash($refundPayment, $paymentDestinationId);

                    DB::connection('tenant')->commit();

                    return response()->json([
                        'success'      => true,
                        'message'      => 'Vuelto/devolución registrado correctamente.',
                        'payment_id'   => $refundPayment->id,
                        'total_amount' => $amount,
                        'is_refund'    => true,
                    ], 200);
                } else {
                    // PAGO NORMAL.
                    //
                    // Mora (arrears): el checkout la mantiene solo en pantalla
                    // hasta finalizar el alquiler, así que si llega en el pago se
                    // persiste ANTES de calcular la deuda. Si no, el backend
                    // cobraba de menos y devolvía la mora como vuelto.
                    $requestArrears = $request->input('arrears');
                    if (is_numeric($requestArrears) && (int) $requestArrears !== (int) ($rent->arrears ?? 0)) {
                        $rent->arrears = (int) $requestArrears;
                        $rent->save();
                    }

                    // La deuda REAL siempre se calcula con la fórmula
                    // Σ items no-PAY − Σ pagos + mora (calculateRentDebt), NUNCA
                    // con `payment_status`: un item puede estar en PENDING
                    // (habitación rentada sin pagar), en PAID (se emitió el
                    // comprobante sin cobrar) o la deuda puede venir de la mora,
                    // que no cuelga de ningún item. Antes el pago solo se repartía
                    // entre los items en estado DEBT, así que todo lo que no
                    // calzaba ahí se devolvía como VUELTO: se cobraba 0 (o de
                    // menos) y se entregaba de vuelto el monto pagado.
                    $realDebt = round($this->calculateRentDebt($rent), 2);

                    // Sin deuda real -> el pago es un ADELANTO/crédito que queda
                    // disponible para futuros cargos (no genera vuelto).
                    if ($realDebt <= 0.009) {
                        $paymentItemId = $this->resolvePaymentItemId($rent);
                        if (!$paymentItemId) {
                            DB::connection('tenant')->rollBack();
                            return response()->json([
                                'success' => false,
                                'message' => 'No se pudo registrar el adelanto porque no se encontró un item base para asociar el pago.'
                            ], 422);
                        }

                        $creditItem = new HotelRentItem();
                        $creditItem->hotel_rent_id = $rent->id;
                        $creditItem->item_id = $paymentItemId;
                        $creditItem->type = 'PAY';
                        $creditItem->payment_status = 'PAID';
                        $creditItem->item = (object) [
                            'description' => 'Adelanto de pago',
                            'total'       => abs($amount),
                        ];
                        $creditItem->save();

                        $creditPayment = new HotelRentItemPayment();
                        $creditPayment->hotel_rent_item_id = $creditItem->id;
                        $creditPayment->payment = $amount;
                        $creditPayment->payment_method_type_id = $paymentMethodTypeId;
                        $creditPayment->reference = $reference;
                        $creditPayment->change = 0;
                        $creditPayment->date_of_payment = \Carbon\Carbon::now()->format('Y-m-d H:i:s');
                        $creditPayment->save();

                        // Registrar el adelanto en caja/finanzas.
                        $this->registerRentPaymentInCash($creditPayment, $paymentDestinationId);

                        DB::connection('tenant')->commit();

                        return response()->json([
                            'success'      => true,
                            'message'      => 'Adelanto registrado correctamente. Quedará disponible para futuros cargos.',
                            'payment_id'   => $creditPayment->id,
                            'total_amount' => $amount,
                            'is_advance'   => true,
                        ], 200);
                    }

                    // Hay deuda: se cobra como máximo la deuda real y solo el
                    // excedente es VUELTO (el `change` nunca reduce la deuda ni
                    // entra a caja).
                    $appliedToDebt = round(min($amount, $realDebt), 2);
                    $change        = round($amount - $appliedToDebt, 2);

                    // Items cobrables del alquiler (habitación, extensiones y
                    // productos). Se recorren todos, sin filtrar por
                    // `payment_status`, y el saldo de cada uno sale de sus propios
                    // pagos.
                    $chargeableItems = HotelRentItem::where('hotel_rent_id', $rent->id)
                        ->where('type', '!=', 'PAY')
                        ->orderBy('id', 'asc')
                        ->get();

                    if ($chargeableItems->isEmpty()) {
                        DB::connection('tenant')->rollBack();
                        return response()->json([
                            'success' => false,
                            'message' => 'No se pudo registrar el pago porque no se encontró un item al cual asociarlo.'
                        ], 422);
                    }

                    $remainingAmount = $appliedToDebt;
                    $paymentItems    = [];
                    $lastPayment     = null;

                    foreach ($chargeableItems as $rentItem) {
                        if ($remainingAmount <= 0.009) break;

                        $itemData  = $rentItem->item;
                        $itemTotal = (is_object($itemData) && isset($itemData->total)) ? floatval($itemData->total) : 0;
                        if ($itemTotal <= 0) continue;

                        $totalPaid = floatval(
                            HotelRentItemPayment::where('hotel_rent_item_id', $rentItem->id)->sum('payment')
                        );

                        $remainingDebt = round($itemTotal - $totalPaid, 2);
                        if ($remainingDebt <= 0) {
                            // Item ya cubierto: se aprovecha para corregir su
                            // estado si había quedado como deuda.
                            if ($rentItem->payment_status !== 'PAID') {
                                $rentItem->payment_status = 'PAID';
                                $rentItem->save();
                            }
                            continue;
                        }

                        $paymentAmount = round(min($remainingAmount, $remainingDebt), 2);

                        $payment = new HotelRentItemPayment();
                        $payment->hotel_rent_item_id = $rentItem->id;
                        $payment->payment = $paymentAmount;
                        $payment->payment_method_type_id = $paymentMethodTypeId;
                        $payment->reference = $reference;
                        $payment->change = 0; // el vuelto se asigna al final, sobre el último pago
                        $payment->date_of_payment = \Carbon\Carbon::now()->format('Y-m-d H:i:s');
                        $payment->save();
                        $lastPayment = $payment;

                        // Registrar el pago en caja/finanzas.
                        $this->registerRentPaymentInCash($payment, $paymentDestinationId);

                        // Actualizar estado del item si quedó completamente pagado.
                        $newTotalPaid = round($totalPaid + $paymentAmount, 2);
                        if ($newTotalPaid >= $itemTotal) {
                            $rentItem->payment_status = 'PAID';
                            $rentItem->save();
                        }

                        $remainingAmount = round($remainingAmount - $paymentAmount, 2);

                        $paymentItems[] = [
                            'item_id'        => $rentItem->id,
                            'payment_id'     => $payment->id,
                            'item_total'     => $itemTotal,
                            'total_paid'     => $newTotalPaid,
                            'remaining_debt' => max(0, round($itemTotal - $newTotalPaid, 2)),
                        ];
                    }

                    // Sobrante de lo aplicado a la deuda: corresponde a conceptos
                    // que no cuelgan de un item con saldo (típicamente la MORA).
                    // Se asocia al último item facturable para que la deuda real
                    // quede saldada y el monto entre a caja.
                    if ($remainingAmount > 0.009) {
                        $targetItem = $chargeableItems->last();

                        $payment = new HotelRentItemPayment();
                        $payment->hotel_rent_item_id = $targetItem->id;
                        $payment->payment = $remainingAmount;
                        $payment->payment_method_type_id = $paymentMethodTypeId;
                        $payment->reference = $reference;
                        $payment->change = 0;
                        $payment->date_of_payment = \Carbon\Carbon::now()->format('Y-m-d H:i:s');
                        $payment->save();
                        $lastPayment = $payment;

                        $this->registerRentPaymentInCash($payment, $paymentDestinationId);

                        $remainingAmount = 0;
                    }

                    // El vuelto se guarda sobre el último pago creado: aparece en
                    // el historial y nunca se computa como ingreso ni como abono.
                    if ($change > 0 && $lastPayment) {
                        $lastPayment->change = $change;
                        $lastPayment->save();
                    }

                    DB::connection('tenant')->commit();

                    return response()->json([
                        'success'        => true,
                        'message'        => $change > 0
                            ? 'Pago registrado correctamente. Vuelto: S/ ' . number_format($change, 2)
                            : 'Pago guardado correctamente',
                        'payment_id'     => $lastPayment ? $lastPayment->id : null,
                        'payment_items'  => $paymentItems,
                        'total_amount'   => $appliedToDebt,
                        'change'         => $change,
                        'debt_before'    => $realDebt,
                        'remaining_debt' => round($realDebt - $appliedToDebt, 2),
                    ], 200);
                }
            }
            
            // Solo llega aquí la EDICIÓN de un pago existente: los pagos nuevos,
            // los adelantos y las devoluciones responden en su propia rama.
            DB::connection('tenant')->commit();

            return response()->json([
                'success' => true,
                'message' => 'Pago actualizado correctamente',
                'payment_id' => $paymentId,
                'total_amount' => $amount,
            ], 200);
            
        } catch (\Throwable $th) {
            DB::connection('tenant')->rollback();
            return response()->json([
                'success' => false,
                'message' => 'Error al guardar pago: ' . $th->getMessage()
            ], 500);
        }
    }

    /**
     * Revertir pago
     * @param int $id
     * @param Request $request
     * @return Response
     */
    public function reversePayment($id, Request $request)
    {
        DB::connection('tenant')->beginTransaction();
        try {
            $rent = HotelRent::findOrFail($id);
            $paymentId = $request->input('payment_id');
            
            // Buscar el pago
            Log::info('Buscando pago para revertir. Rent ID: ' . $rent->id . ', Payment ID: ' . $paymentId);
            
            // Verificar items del rent para depuración
            $rentItems = HotelRentItem::where('hotel_rent_id', $rent->id)->get();
            Log::info('Items del Rent ID ' . $rent->id . ': ' . json_encode($rentItems->pluck('id')->toArray()));
            
            
            
            $payment = HotelRentItemPayment::where('id', $paymentId)
                ->first();
                
            
            if (!$payment) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se encontró el pago (ID: ' . $paymentId . '). Verifique que el pago exista e intente nuevamente.',
                    'debug' => [
                        'success' => false,
                        'message' => 'No hay items pagados para aplicar esta devolución'
                    ]
                ], 400);
            }
            if($payment){
                // Obtener el item asociado al pago
                $associatedItem = HotelRentItem::find($payment->hotel_rent_item_id);

                // Eliminar el movimiento de caja/finanzas asociado para no dejar
                // un ingreso huérfano en el cierre de caja.
                $payment->load('global_payment');
                if ($payment->global_payment) {
                    $payment->global_payment()->delete();
                }

                // Eliminar el pago
                $payment->delete();
                
                // Resetear el estado del item a PENDING
                if($associatedItem){
                    $associatedItem->payment_status = 'PENDING';
                    $associatedItem->save();
                }
            }
            
            DB::connection('tenant')->commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Pago revertido correctamente'
            ], 200);
            
        } catch (\Throwable $th) {
            DB::connection('tenant')->rollback();
            return response()->json([
                'success' => false,
                'message' => 'Error al revertir pago: ' . $th->getMessage(),
            ], 500);
        }
    }

    /**
     * Obtiene un item_id válido para registrar movimientos tipo PAY.
     *
     * @param  HotelRent $rent
     * @param  HotelRentItem|null $referenceItem
     * @return int|null
     */
    private function resolvePaymentItemId(HotelRent $rent, ?HotelRentItem $referenceItem = null)
    {
        if ($referenceItem && !empty($referenceItem->item_id)) {
            return (int) $referenceItem->item_id;
        }

        $habItem = HotelRentItem::where('hotel_rent_id', $rent->id)
            ->where('type', 'HAB')
            ->whereNotNull('item_id')
            ->orderByDesc('id')
            ->first();

        if ($habItem && !empty($habItem->item_id)) {
            return (int) $habItem->item_id;
        }

        if (!$rent->relationLoaded('room')) {
            $rent->load('room');
        }

        if ($rent->room && !empty($rent->room->item_id)) {
            return (int) $rent->room->item_id;
        }

        $fallbackItem = HotelRentItem::where('hotel_rent_id', $rent->id)
            ->whereNotNull('item_id')
            ->orderByDesc('id')
            ->first();

        return $fallbackItem ? (int) $fallbackItem->item_id : null;
    }

    /**
     * Obtener ID del método de pago
     * @param string $method
     * @return int
     */
    private function getPaymentMethodTypeId($method)
    {
        $methodMap = [
            'cash' => '01',         // Efectivo
            'credit_card' => '02',  // Tarjeta de crédito
            'debit_card' => '03',   // Tarjeta de débito
            'transfer' => '04',     // Transferencia
            'yape_plin' => '05'     // Yape/Plin
        ];
        
        $methodCode = $methodMap[$method] ?? '01';
        
        // Buscar el payment method type real en la base de datos
        $paymentMethod = PaymentMethodType::where('id', $methodCode)->first();
        
        return $paymentMethod ? $paymentMethod->id : '01';
    }

    /**
     * Obtener label del método de pago
     * @param string $method
     * @return string
     */
    private function getPaymentMethodLabel($method)
    {
        $methodMap = [
            'cash' => '01',         // Efectivo
            'credit_card' => '02',  // Tarjeta de crédito
            'debit_card' => '03',   // Tarjeta de débito
            'transfer' => '04',     // Transferencia
            'yape_plin' => '05'     // Yape/Plin
        ];
        
        $methodCode = $methodMap[$method] ?? '01';
        
        // Buscar el payment method type real en la base de datos
        $paymentMethod = PaymentMethodType::where('id', $methodCode)->first();
        
        return $paymentMethod ? $paymentMethod->description : 'Efectivo';
    }

}
