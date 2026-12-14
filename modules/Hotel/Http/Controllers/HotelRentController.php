<?php

namespace Modules\Hotel\Http\Controllers;

use App\Models\Tenant\Person;
use App\Models\Tenant\Series;
use App\Services\SeriesResolver;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Modules\Hotel\Models\HotelRent;
use Modules\Hotel\Models\HotelRoom;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Company;
use App\Models\Tenant\Establishment;
use Modules\Hotel\Models\HotelRentOrder;
use Modules\Hotel\Models\HotelRentItem;
use App\Models\Tenant\PaymentMethodType;
use Modules\Finance\Traits\FinanceTrait;
use App\Models\Tenant\Catalogs\DocumentType;
use Modules\Hotel\Http\Requests\HotelRentRequest;
use App\Models\Tenant\Catalogs\AffectationIgvType;
use Modules\Hotel\Http\Requests\HotelRentItemRequest;
use Modules\Hotel\Models\HotelRentItemPayment;
use Modules\Hotel\Exports\HotelRentExport;
use Carbon\Carbon;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\Document;
use App\Models\Tenant\Item;
use App\Models\Tenant\Catalogs\IdentityDocumentType;
use Modules\Hotel\Models\HotelRoomRate;
use Modules\Hotel\Traits\FindsByUserEstablishment;

class HotelRentController extends Controller
{
    use FinanceTrait, FindsByUserEstablishment;

	public function rent($roomId)
	{
		$room = $this->findForUser(HotelRoom::with('category', 'rates.rate'), $roomId);

		$affectation_igv_types = AffectationIgvType::whereActive()->get();
		$series = app(SeriesResolver::class)->applyContext(Series::where('establishment_id',  auth()->user()->establishment_id))->get();
		$can_edit_price = $this->canEditPrice();

		return view('hotel::rooms.rent', compact('room', 'affectation_igv_types','series', 'can_edit_price'));
	}

	/**
	 * Valida el check-in sin guardarlo.
	 *
	 * La nota de venta se emite antes de registrar la habitación: si el registro
	 * fallaba después (habitación ocupada, notas muy largas...), el cobro quedaba
	 * hecho y la habitación libre. El formulario llama a esto antes de cobrar.
	 *
	 * @param  HotelRentRequest $request
	 * @param  int $roomId
	 * @return \Illuminate\Http\JsonResponse
	 */
	public function validateRent(HotelRentRequest $request, $roomId)
	{
		$room = $this->findForUser(HotelRoom::class, $roomId);

		if ($room->status !== 'DISPONIBLE') {
			return $this->rejectRent('La habitación seleccionada no esta disponible');
		}

		if ($error = $this->validateRentProduct($request, $room)) {
			return $this->rejectRent($error);
		}

		return response()->json(['success' => true]);
	}

	public function store(HotelRentRequest $request, $roomId)
	{
		// Una habitación pagada sin nota de venta quedaba como cobrada sin que
		// el dinero entrara a ninguna caja.
		if ($request->payment_status === 'PAID' && empty($request->sale_note_id)) {
			return $this->rejectRent('La habitación pagada necesita su nota de venta: vuelve a intentar el cobro.');
		}

		DB::connection('tenant')->beginTransaction();
		try {
			// Bloqueo: dos check-in simultáneos de la misma habitación pasaban ambos.
			$room = $this->findForUser(HotelRoom::query()->lockForUpdate(), $roomId);
			if ($room->status !== 'DISPONIBLE') {
				DB::connection('tenant')->rollBack();

				return $this->rejectRent('La habitación seleccionada no esta disponible');
			}

			$error = $this->validateRentProduct($request, $room);
			if (!$error && $request->payment_status === 'PAID') {
				$error = $this->validateSaleNote($request->sale_note_id, $room->establishment_id, null, (float) ($request->product['total'] ?? 0));
			}
			if ($error) {
				DB::connection('tenant')->rollBack();

				return $this->rejectRent($error);
			}

			$request->merge(['hotel_room_id' => $roomId]);
			$request->merge(['establishment_id' => $room->establishment_id]);
			$now = now();
			$request->merge(['input_date' => $now->format('Y-m-d')]);
			$rent = HotelRent::create($request->only('customer_id', 'customer', 'notes', 'towels', 'hotel_room_id', 'hotel_rate_id', 'duration', 'quantity_persons', 'payment_status', 'output_date', 'output_time', 'input_date', 'input_time','data_persons','establishment_id'));

			$room->status = 'OCUPADO';
			$room->save();

			$order = new HotelRentOrder();
			$order->hotel_rent_id = $rent->id;
			$order->order_number = 1;
			$order->order_status = $request->payment_status;
			$order->sale_note_id = $request->sale_note_id;
			$order->establishment_id = $room->establishment_id;
			$order->save();

			// Agregando la habitación a la lista de productos
			$item = new HotelRentItem();
			$item->type = 'HAB';
			$item->hotel_rent_id = $rent->id;
			$item->item_id = $room->item_id;
			$item->item = $request->product;
			$item->payment_status = $request->payment_status;
			$item->hotel_rent_order_id = $order->id;
			$item->save();

			//registrar pago
			$this->saveHotelRentItemPayment($request->rent_payment, $item);

			$this->linkSaleNoteToRent($request->sale_note_id, $rent->id);

			DB::connection('tenant')->commit();

			return response()->json([
				'success' => true,
				'message' => 'Habitación rentada de forma correcta.',
			], 200);
		} catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
			DB::connection('tenant')->rollBack();

			throw $e;
		} catch (\Throwable $th) {
			DB::connection('tenant')->rollBack();

			return response()->json([
				'success' => false,
				'message' => 'No se puede procesar su transacción. Detalles: ' . $th->getMessage(),
			], 500);
		}
	}

	/**
	 * El usuario puede cobrar un precio distinto al de la tarifa o del producto.
	 *
	 * Mismo permiso que en ventas: admin, o "editar precio unitario" activado
	 * para vendedores en la configuración.
	 *
	 * @return bool
	 */
	private function canEditPrice()
	{
		if (auth()->user()->type === 'admin') {
			return true;
		}

		return (bool) optional(Configuration::first())->allow_edit_unit_price_to_seller;
	}

	/**
	 * El precio de la habitación lo armaba el navegador y se guardaba tal cual:
	 * cambiando la petición se hacía el check-in a S/ 0.01.
	 *
	 * @param  Request $request
	 * @param  HotelRoom $room
	 * @return string|null mensaje de error
	 */
	private function validateRentProduct(Request $request, HotelRoom $room)
	{
		$product = (array) $request->product;

		if ((int) ($product['item_id'] ?? 0) !== (int) $room->item_id) {
			return 'El producto no corresponde a la habitación.';
		}

		$room_rate = HotelRoomRate::where('hotel_room_id', $room->id)
			->where('hotel_rate_id', $request->hotel_rate_id)
			->first();

		if (!$room_rate) {
			return 'La tarifa seleccionada no pertenece a la habitación.';
		}

		if (abs((float) ($product['quantity'] ?? 0) - (float) $request->duration) > 0.001) {
			return 'La cantidad de noches no coincide con la duración de la estadía.';
		}

		$unit_price = (float) ($product['input_unit_price_value'] ?? $product['unit_price'] ?? 0);

		if (!$this->canEditPrice() && abs($unit_price - (float) $room_rate->price) > 0.01) {
			return 'El precio por noche debe ser el de la tarifa (S/ '.number_format($room_rate->price, 2).'): no tienes permiso para cambiarlo.';
		}

		if ($this->rowTotalDiffers($product, true)) {
			return 'El total de la habitación no coincide con el precio por noche y la cantidad de noches.';
		}

		return null;
	}

	/**
	 * Total del ítem distinto de precio x cantidad.
	 *
	 * @param  array $row
	 * @param  bool $strict  si es false solo cuenta un total menor (descuento)
	 * @return bool
	 */
	private function rowTotalDiffers(array $row, $strict)
	{
		$quantity = (float) ($row['quantity'] ?? 0);
		$expected = (float) ($row['unit_price'] ?? 0) * $quantity;
		$total = (float) ($row['total'] ?? 0);
		$tolerance = max(0.05, $quantity * 0.01);

		if ($quantity <= 0 || $total < 0) {
			return true;
		}

		return $strict ? abs($total - $expected) > $tolerance : $total + $tolerance < $expected;
	}

	/**
	 * La nota de venta del cobro se emite antes de guardar y llegaba solo su id:
	 * se aceptaba cualquiera (anulada, de otra sucursal o ya usada) y la estadía
	 * quedaba como pagada.
	 *
	 * @param  int|null $sale_note_id
	 * @param  int $establishment_id
	 * @param  int|null $rent_id  estadía a la que puede estar ya vinculada
	 * @param  float $amount  monto que debe cubrir
	 * @return string|null mensaje de error
	 */
	private function validateSaleNote($sale_note_id, $establishment_id, $rent_id, $amount)
	{
		$sale_note = $sale_note_id ? SaleNote::find($sale_note_id) : null;

		if (!$sale_note) {
			return 'No se encontró la nota de venta del cobro: vuelve a intentar el cobro.';
		}

		if (in_array($sale_note->state_type_id, ['09', '11', '13'])) {
			return 'La nota de venta del cobro está anulada.';
		}

		if ((int) $sale_note->establishment_id !== (int) $establishment_id) {
			return 'La nota de venta del cobro es de otra sucursal.';
		}

		if ($sale_note->hotel_rent_id && (int) $sale_note->hotel_rent_id !== (int) $rent_id) {
			return 'La nota de venta del cobro ya pertenece a otra estadía.';
		}

		if (HotelRentOrder::where('sale_note_id', $sale_note->id)->exists()) {
			return 'La nota de venta del cobro ya se usó en otro cobro.';
		}

		if ((float) $sale_note->total + 0.01 < round($amount, 2)) {
			return 'La nota de venta (S/ '.number_format($sale_note->total, 2).') no cubre el monto cobrado (S/ '.number_format($amount, 2).').';
		}

		return null;
	}

	/**
	 * Rechazo con mensaje para el usuario (422, como las reglas de caja).
	 *
	 * @param  string $message
	 * @return \Illuminate\Http\JsonResponse
	 */
	private function rejectRent($message)
	{
		return response()->json([
			'success' => false,
			'message' => $message,
		], 422);
	}

	/**
	 * La nota de venta se emite antes de que exista la renta; sin este vínculo
	 * el reporte del hotel no la encontraba.
	 *
	 * @param  int|null $sale_note_id
	 * @param  int $rent_id
	 * @return void
	 */
	private function linkSaleNoteToRent($sale_note_id, $rent_id)
	{
		if (empty($sale_note_id)) {
			return;
		}

		SaleNote::where('id', $sale_note_id)
			->whereNull('hotel_rent_id')
			->update(['hotel_rent_id' => $rent_id]);
	}

	/**
	 *
	 * Registrar pago si la habitacion/producto fueron pagados
	 *
	 * @param  array $rent_payment
	 * @param  HotelRentItem $item
	 * @return void
	 */
	public function saveHotelRentItemPayment($rent_payment, HotelRentItem $item)
	{
		if($item->isPaid())
		{
			$record = $item->payments()->create([
				'date_of_payment' => date('Y-m-d'),
				'payment_method_type_id' => $rent_payment['payment_method_type_id'],
				'reference' => $rent_payment['reference'],
				'payment' => $rent_payment['payment'],
			]);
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
	 * Editar estadía (cambiar la cantidad de noches).
	 *
	 * Las noches extra se calculan aquí con el precio ya registrado: antes el
	 * navegador mandaba el ítem armado (precio y total incluidos), sin cambiar
	 * las noches llegaba sin ítem (error 500) y al bajarlas quedaba una
	 * cantidad negativa.
	 *
	 * @param  Request $request
	 * @param  int $rentId
	 * @return \Illuminate\Http\JsonResponse
	 */
	public function extendTime(Request $request, $rentId)
	{
		$request->validate([
			'duration'    => 'required|integer|min:1',
			'output_date' => 'required|date_format:Y-m-d',
			'output_time' => ['required', 'regex:/^\d{2}:\d{2}(:\d{2})?$/'],
		]);

		return DB::connection('tenant')->transaction(function () use ($request, $rentId) {
			$rent = $this->findForUser(HotelRent::query()->lockForUpdate(), $rentId);

			if ($rent->status === 'FINALIZADO') {
				return $this->rejectRent('La estadía ya fue finalizada.');
			}

			$room_items = HotelRentItem::where('hotel_rent_id', $rent->id)
				->where('type', 'HAB')
				->get();
			$paid_items = $room_items->where('payment_status', 'PAID');
			$debt_item = $room_items->where('payment_status', 'DEBT')->first();

			$paid_nights = (int) round($paid_items->sum(function ($item) {
				return (float) ($item->item->quantity ?? 0);
			}));
			$duration = (int) $request->duration;

			if ($duration < $paid_nights) {
				return $this->rejectRent("La estadía tiene {$paid_nights} noche(s) pagada(s): no puede durar menos.");
			}

			$extra_nights = $duration - $paid_nights;

			if ($extra_nights > 0) {
				$base = $debt_item ?: $paid_items->first();

				if (!$base) {
					return $this->rejectRent('La estadía no tiene la habitación registrada.');
				}

				if (!$debt_item) {
					$debt_item = new HotelRentItem();
					$debt_item->type = 'HAB';
					$debt_item->hotel_rent_id = $rent->id;
					$debt_item->item_id = $base->item_id;
					$debt_item->payment_status = 'DEBT';
					// Las noches extra son deuda: colgarlas de la orden de la noche ya pagada
					// las mostraba en el checkout con la nota de venta de esa noche.
					$debt_item->hotel_rent_order_id = null;
				}

				$debt_item->item = $this->roomRowForNights(json_decode(json_encode($base->item), true), $extra_nights);
				$debt_item->save();
			} elseif ($debt_item) {
				// Sin noches por cobrar ya no hay deuda de habitación.
				$debt_item->delete();
			}

			$rent->duration = $duration;
			$rent->output_date = $request->output_date;
			$rent->output_time = $request->output_time;
			$rent->save();

			return response()->json([
				'success' => true,
				'message' => 'Habitación actualizada de forma correcta.',
			], 200);
		});
	}

	/**
	 * Ítem de habitación para N noches con el precio por noche ya registrado.
	 *
	 * @param  array $row  ítem guardado en el check-in
	 * @param  int $nights
	 * @return array
	 */
	private function roomRowForNights(array $row, $nights)
	{
		$unit_price = (float) ($row['unit_price'] ?? 0);
		$percentage_igv = (float) ($row['percentage_igv'] ?? 18);
		// 10-17: operaciones gravadas con IGV.
		$taxed = (int) ($row['affectation_igv_type_id'] ?? 10) < 20;

		$total = $unit_price * $nights;
		$total_value = $taxed ? $total / (1 + $percentage_igv / 100) : $total;
		$total_igv = $total - $total_value;

		return array_merge($row, [
			'quantity'                        => $nights,
			'unit_value'                      => round($taxed ? $unit_price / (1 + $percentage_igv / 100) : $unit_price, 6),
			'total'                           => round($total, 2),
			'total_base_igv'                  => round($total_value, 2),
			'total_value'                     => round($total_value, 2),
			'total_taxes'                     => round($total_igv, 2),
			'total_igv'                       => round($total_igv, 2),
			'total_value_without_rounding'    => $total_value,
			'total_base_igv_without_rounding' => $total_value,
			'total_igv_without_rounding'      => $total_igv,
			'total_taxes_without_rounding'    => $total_igv,
			'total_without_rounding'          => $total,
		]);
	}


	public function searchCustomers()
	{
		$customers = $this->customers();

		return response()->json([
			'customers' => $customers,
		], 200);
	}

	public function showFormAddProduct($rentId){
		$rent = $this->findForUser(HotelRent::with('room'), $rentId);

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
	/**
	 * Valida los productos sin guardarlos, antes de emitir su nota de venta.
	 *
	 * @param  HotelRentItemRequest $request
	 * @param  int $rentId
	 * @return \Illuminate\Http\JsonResponse
	 */
	public function validateProducts(HotelRentItemRequest $request, $rentId)
	{
		$rent = $this->findForUser(HotelRent::class, $rentId);

		if ($error = $this->validateNewProducts($rent, $request->products ?? [])) {
			return $this->rejectRent($error);
		}

		return response()->json(['success' => true]);
	}

	/**
	 * Consumos nuevos: el precio venía del navegador y se guardaba tal cual.
	 *
	 * @param  HotelRent $rent
	 * @param  array $products
	 * @return string|null mensaje de error
	 */
	private function validateNewProducts(HotelRent $rent, array $products)
	{
		if ($rent->status === 'FINALIZADO') {
			return 'La estadía ya fue finalizada.';
		}

		$can_edit_price = $this->canEditPrice();

		foreach ($products as $product) {
			if (!empty($product['id'])) {
				continue;
			}

			$item = Item::find($product['item_id'] ?? null);

			if (!$item) {
				return 'Uno de los productos no existe.';
			}

			if ($this->rowTotalDiffers($product, false) && !$can_edit_price) {
				return "No tienes permiso para aplicar descuentos ({$item->description}).";
			}

			if ($can_edit_price) {
				continue;
			}

			$unit_price = (float) ($product['input_unit_price_value'] ?? $product['unit_price'] ?? 0);
			$min_price = $this->minimumItemPrice($item);

			if ($min_price !== null && $unit_price + 0.01 < $min_price) {
				return "El precio de {$item->description} no puede ser menor a S/ ".number_format($min_price, 2).': no tienes permiso para cambiarlo.';
			}
		}

		return null;
	}

	/**
	 * Precio más bajo con el que se puede vender el producto sin permiso para
	 * editar precios: el de venta, el de sus presentaciones o el de un almacén.
	 *
	 * @param  Item $item
	 * @return float|null  null si el producto no se vende en soles
	 */
	private function minimumItemPrice(Item $item)
	{
		if ($item->currency_type_id && $item->currency_type_id !== 'PEN') {
			return null;
		}

		$prices = collect([(float) $item->sale_unit_price]);

		foreach ($item->item_unit_types as $unit_type) {
			$prices = $prices->merge([$unit_type->price1, $unit_type->price2, $unit_type->price3]);
		}

		$prices = $prices->merge($item->warehousePrices()->pluck('price'));

		$prices = $prices->map(function ($price) {
			return (float) $price;
		})->filter(function ($price) {
			return $price > 0;
		});

		return $prices->isEmpty() ? null : $prices->min();
	}

	public function addProductsToRoom(HotelRentItemRequest $request, $rentId)
	{
		$rent = $this->findForUser(HotelRent::class, $rentId);
		// Solo se registran consumos nuevos: el formulario no reenvía los ya
		// guardados, y aceptarlos permitía cambiar su precio o marcar una deuda
		// como pagada sin cobrarla.
		$products = collect($request->products ?? [])->filter(function ($product) {
			return empty($product['id']);
		})->values()->all();
		$paid_total = collect($products)->filter(function ($product) {
			return ($product['payment_status'] ?? null) === 'PAID';
		})->sum(function ($product) {
			return (float) ($product['total'] ?? 0);
		});

		if ($error = $this->validateNewProducts($rent, $products)) {
			return $this->rejectRent($error);
		}

		// Un producto pagado sin nota de venta quedaba cobrado sin que el dinero
		// entrara a caja (y sin orden, la variable $order no existía: error 500
		// con el producto ya guardado a medias).
		if ($paid_total > 0 && empty($request->sale_note_id)) {
			return $this->rejectRent('Los productos pagados necesitan su nota de venta: vuelve a intentar el cobro.');
		}

		if ($paid_total > 0 && ($error = $this->validateSaleNote($request->sale_note_id, $rent->establishment_id, $rent->id, $paid_total))) {
			return $this->rejectRent($error);
		}

		DB::connection('tenant')->transaction(function () use ($request, $rent, $rentId, $products, $paid_total) {
			$order = null;

			if (!empty($request->sale_note_id) && $paid_total > 0) {
				$order = new HotelRentOrder();
				$order->hotel_rent_id = $rentId;
				$order->order_number = 1;
				$order->order_status = 'PAID';
				$order->sale_note_id = $request->sale_note_id;
				$order->establishment_id = $rent->establishment_id;
				$order->save();

				$this->linkSaleNoteToRent($request->sale_note_id, $rent->id);
			}

			// Solo se quitan consumos cargados a la habitación: uno pagado ya
			// tiene su nota de venta y se corrige anulándola.
			if (!empty($request->removed_ids)) {
				HotelRentItem::where('hotel_rent_id', $rentId)
					->where('type', 'PRO')
					->where('payment_status', 'DEBT')
					->whereIn('id', (array) $request->removed_ids)
					->delete();
			}

			foreach ($products as $product) {
				$item = new HotelRentItem();
				$item->type = 'PRO';
				$item->hotel_rent_id = $rentId;
				$item->item_id = $product['item_id'];
				$item->payment_status = $product['payment_status'];
				$item->save();

				$this->saveHotelRentItemPayment($product['rent_payment'] ?? [], $item);

				$item->item = $product;
				$item->payment_status = $product['payment_status'];
				$item->hotel_rent_order_id = ($product['payment_status'] == 'PAID' && $order) ? $order->id : null;
				$item->save();
			}
		});

		return response()->json([
			'success' => true,
			'message' => 'Información actualizada.'
		], 200);
	}

  public function showFormChekout($rentId)
  {
    $rent = $this->findForUser(HotelRent::with('room', 'room.category', 'items'), $rentId);

	$items = HotelRentItem::select(
			'hotel_rent_items.*', 
			DB::raw("IFNULL(CONCAT(sale_notes.series, '-', sale_notes.number), '') as document"),
			DB::raw("IFNULL(sale_notes.total, 0) as sale_note_total")
		)
		->leftJoin('hotel_rent_orders', 'hotel_rent_items.hotel_rent_order_id', '=', 'hotel_rent_orders.id')
		->leftJoin('sale_notes', 'hotel_rent_orders.sale_note_id', '=', 'sale_notes.id')
		->where('hotel_rent_items.hotel_rent_id', $rent->id)
		->get();
	
	$room = $items->firstWhere('type', 'HAB');

    $customer = Person::withOut('department', 'province', 'district')
      ->findOrFail($rent->customer_id);

        $payment_method_types = PaymentMethodType::getPaymentMethodTypes();
        $payment_destinations = $this->getPaymentDestinations();
        $series = app(SeriesResolver::class)->applyContext(Series::where('establishment_id',  auth()->user()->establishment_id))->get();
        $document_types_invoice = DocumentType::whereIn('id', ['01', '03', '80'])->get();
    	$affectation_igv_types = AffectationIgvType::whereActive()->get();
		$payments = HotelRentItemPayment::whereHas('associated_record_payment', function ($query) use($rentId) {
			$query->whereHas('hotel_rent', function ($query) use ($rentId) {
				$query->where('id', $rentId);
			});
		})->get();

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
	 * Check-out.
	 *
	 * Antes marcaba todo como pagado y liberaba la habitación sin mirar la
	 * deuda: llamando a esta ruta se cerraba la estadía sin cobrar. Ahora, si
	 * hay deuda, exige el comprobante del cobro emitido para esta estadía y que
	 * cubra la deuda.
	 *
	 * @param  Request $request
	 * @param  int $rentId
	 * @return \Illuminate\Http\JsonResponse
	 */
	public function finalizeRent(Request $request, $rentId)
	{
		$request->validate([
			'arrears'      => 'nullable|numeric|min:0',
			'document_id'  => 'nullable|integer',
			'sale_note_id' => 'nullable|integer',
		]);

		return DB::connection('tenant')->transaction(function () use ($request, $rentId) {
			$rent = $this->findForUser(HotelRent::query()->lockForUpdate(), $rentId);

			// Repetir el check-out de una estadía vieja pasaba a LIMPIEZA la
			// habitación con el huésped actual.
			if ($rent->status === 'FINALIZADO') {
				return $this->rejectRent('Esta estadía ya fue finalizada.');
			}

			$arrears = round((float) $request->input('arrears', 0), 2);
			$items = HotelRentItem::where('hotel_rent_id', $rent->id)->get();
			$debt = round($items->where('payment_status', 'DEBT')->sum(function ($item) {
				return (float) ($item->item->total ?? 0);
			}) + $arrears, 2);

			if ($debt > 0 && ($error = $this->validateCheckoutReceipt($request, $rent, $debt))) {
				return $this->rejectRent($error);
			}

			$rent->update([
				'arrears' => $arrears,
				'payment_status' => 'PAID',
				'status'  => 'FINALIZADO'
			]);

			HotelRentItem::where('hotel_rent_id', $rent->id)->update(['payment_status' => 'PAID']);

			$other_active_rent = HotelRent::where('hotel_room_id', $rent->hotel_room_id)
				->where('id', '!=', $rent->id)
				->where('status', '!=', 'FINALIZADO')
				->exists();

			if (!$other_active_rent) {
				HotelRoom::where('id', $rent->hotel_room_id)
					->where('status', 'OCUPADO')
					->update(['status' => 'LIMPIEZA']);
			}

			$rent = HotelRent::with('room', 'room.category', 'items')->findOrFail($rent->id);

			return response()->json([
				'success' => true,
				'message' => 'Información procesada de forma correcta.',
				'currentRent' => $rent
			], 200);
		});
	}

	/**
	 * Comprobante (o nota de venta) del cobro del check-out.
	 *
	 * @param  Request $request
	 * @param  HotelRent $rent
	 * @param  float $debt
	 * @return string|null mensaje de error
	 */
	private function validateCheckoutReceipt(Request $request, HotelRent $rent, $debt)
	{
		$pending = 'La estadía tiene una deuda de S/ '.number_format($debt, 2).': emite el comprobante del cobro antes de finalizar.';

		if ($request->filled('document_id')) {
			$receipt = Document::find($request->document_id);
		} elseif ($request->filled('sale_note_id')) {
			$receipt = SaleNote::find($request->sale_note_id);

			if ($receipt && HotelRentOrder::where('sale_note_id', $receipt->id)->exists()) {
				return 'Esa nota de venta ya se usó en otro cobro de la estadía.';
			}
		} else {
			return $pending;
		}

		if (!$receipt || (int) $receipt->hotel_rent_id !== (int) $rent->id) {
			return 'El comprobante del cobro no corresponde a esta estadía.';
		}

		if (in_array($receipt->state_type_id, ['09', '11', '13'])) {
			return 'El comprobante del cobro está anulado o rechazado.';
		}

		if ((float) $receipt->total + 0.01 < $debt) {
			return 'El comprobante (S/ '.number_format($receipt->total, 2).') no cubre la deuda (S/ '.number_format($debt, 2).').';
		}

		return null;
	}

	private function customers()
	{
		$customers = Person::with('addresses')
			->whereType('customers')
			->whereIsEnabled()
			// Antes solo DNI, CE y RUC: los huéspedes con pasaporte no aparecían.
			->whereIn('identity_document_type_id', IdentityDocumentType::where('active', true)->pluck('id'))
			->orderBy('name');

		$query = request('input');
		$search_by_barcode = (bool)request('search_by_barcode');
		if ($query && $search_by_barcode) {

			$customers = $customers->where('barcode', 'like', "%{$query}%");
		}else{
			if (is_numeric($query)) {
				$customers = $customers->where('number', 'like', "%{$query}%");
			} elseif ($query) {
				// Con letras se buscaba solo por nombre: un pasaporte (p. ej. PA1234567) no
				// aparecía al buscarlo por su número.
				$customers = $customers->where(function ($q) use ($query) {
					$q->where('name', 'like', "%{$query}%")
						->orWhere('number', 'like', "%{$query}%");
				});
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
					'internal_code'               => $row->internal_code,
					'barcode'					  => $row->barcode
				];
			});

		return $customers;
	}

	public function tables()
	{
		$customers = $this->customers();
		$configuration = Configuration::select('affectation_igv_type_id')->first();

        // Con el registro completo: el formulario necesita saber qué método va
        // a la caja y cuál a una cuenta. Solo con id y descripción, el efectivo
        // no ofrecía la caja y se listaban condiciones como "Contado".
        $payment_method_types = PaymentMethodType::getPaymentMethodTypes();
        $payment_destinations = $this->getPaymentDestinations();

		return response()->json([
			'customers' => $customers,
			'configuration' => $configuration,
			'payment_method_types' => $payment_method_types,
			'payment_destinations' => $payment_destinations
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
        // Con el registro completo: el formulario necesita saber qué método va
        // a la caja y cuál a una cuenta. Solo con id y descripción, el efectivo
        // no ofrecía la caja y se listaban condiciones como "Contado".
        $payment_method_types = PaymentMethodType::getPaymentMethodTypes();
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
		
        $documents = $query->with('room.category')->get();

		// Comprobantes y notas de venta de cada alquiler en una consulta por lote, no dos por fila.
		$rent_documents = collect();
		$rent_sale_notes = collect();

		foreach ($documents->pluck('id')->chunk(1000) as $rent_ids) {
			$rent_documents = $rent_documents->concat(
				Document::whereFilterWithOutRelations()
					->whereIn('hotel_rent_id', $rent_ids)
					->orderBy('id')
					->get(['id', 'hotel_rent_id', 'series', 'number', 'date_of_issue', 'total'])
			);
			$rent_sale_notes = $rent_sale_notes->concat(
				SaleNote::whereFilterWithOutRelations()
					->whereIn('hotel_rent_id', $rent_ids)
					->orderBy('id')
					->get(['id', 'hotel_rent_id', 'series', 'number', 'date_of_issue', 'total'])
			);
		}

		$rent_documents = $rent_documents->groupBy('hotel_rent_id');
		$rent_sale_notes = $rent_sale_notes->groupBy('hotel_rent_id');

        $records = collect($documents)->transform(function ($row) use ($rent_documents, $rent_sale_notes) {

			$data_persons = collect((array) $row->data_persons)
				->map(function ($person) {
					$name = isset($person->name) ? $person->name : '';
					$number = isset($person->number) ? $person->number : '';
					return trim("{$name} {$number}", " ");
				})
				->implode('; ');

			// Una renta se cobra en varias partes (check-in, consumos, checkout):
			// se listan todos sus comprobantes y se suma lo cobrado. Antes solo
			// salía uno y el total no cuadraba con la caja.
			$rent_receipts = collect($rent_documents->get($row->id, []))
				->concat($rent_sale_notes->get($row->id, []))
				->sortBy('date_of_issue')
				->values();

			$document_number = $rent_receipts->map(function ($receipt) {
				return $receipt->series.'-'.$receipt->number;
			})->implode(', ');
			$document_date = optional($rent_receipts->last())->date_of_issue ?? "";
			$total = $rent_receipts->isEmpty() ? "" : $rent_receipts->sum('total');

            return [
                'id' => $row->id,
                'customer' => optional($row->customer)->description,
                'document_number' => $document_number,
                'document_date' => $document_date,
                'total' => $total,
                'input_date' => $row->input_date,
                'input_time' => $row->input_time,
				'output_date' => $row->output_date,
                'output_time' => $row->output_time,
                'duration' => $row->duration,
                'quantity_persons' => $row->quantity_persons,
                'category' => optional(optional($row->room)->category)->description,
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

}
