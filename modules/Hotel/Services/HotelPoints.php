<?php

namespace Modules\Hotel\Services;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Person;
use App\Models\Tenant\PointMovement;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Hotel\Models\HotelRent;
use Modules\Hotel\Models\HotelRentChange;
use Modules\Hotel\Models\HotelRentItem;
use Modules\Sale\Services\PointSystemService;

/**
 * Puntos del cliente en el hotel (usa la configuración de Configuración → Avanzado → Extra →
 * Sistema por puntos):
 *
 *  - Se acumulan UNA vez, al dar salida, por el total de la estadía (habitación, extensiones y
 *    consumos). Las boletas/facturas/NV del hotel no acumulan por su cuenta
 *    (PointSystemService::isHotelSale), así no se duplican al pasar una NV a factura.
 *  - Se canjean al registrar el ingreso (Rent.vue) o en el checkout: el descuento baja el precio de la habitación (todavía sin
 *    facturar), así la deuda, el comprobante y los reportes salen con el monto ya descontado.
 */
class HotelPoints
{
    public static function configuration(): ?Configuration
    {
        return Configuration::first();
    }

    public static function enabled(?Configuration $configuration = null): bool
    {
        $configuration = $configuration ?: self::configuration();

        return $configuration && $configuration->enabled_point_system && self::hasColumns();
    }

    public static function hasColumns(): bool
    {
        static $has = null;
        if ($has === null) {
            $has = Schema::connection('tenant')->hasColumn('hotel_rents', 'points_earned');
        }

        return $has;
    }

    /** Total de la estadía: lo cargado a la habitación sin los pagos (misma suma que la deuda). */
    public static function stayTotal(HotelRent $rent): float
    {
        return (float) HotelRentItem::where('hotel_rent_id', $rent->id)
            ->where('type', '!=', 'PAY')
            ->get()
            ->sum(function ($row) {
                return (float) ($row->item->total ?? $row->total ?? 0);
            });
    }

    /**
     * ¿Esta estadía gana puntos? Con "puntos solo por la estadía" (Configuración → Hotel) solo
     * los clientes con DNI y nunca si la estadía se facturó con factura (Junior, 23/12).
     */
    public static function stayEarnsPoints(HotelRent $rent, ?Person $customer = null): bool
    {
        if (!PointSystemService::pointsOnlyCheckin()) {
            return true;
        }
        $customer = $customer ?: Person::find($rent->customer_id);
        if (!$customer || (string) $customer->identity_document_type_id !== '1') {
            return false;
        }
        $documentIds = HotelRentItem::where('hotel_rent_id', $rent->id)->whereNotNull('document_id')->pluck('document_id');

        return $documentIds->isEmpty()
            || !\App\Models\Tenant\Document::whereIn('id', $documentIds)->where('document_type_id', '01')->exists();
    }

    /** Resumen para la pantalla de checkout. */
    public static function summary(HotelRent $rent): array
    {
        $configuration = self::configuration();
        if (!self::enabled($configuration)) {
            return ['enabled' => false];
        }

        $customer = Person::find($rent->customer_id);
        $identified = $customer && !$customer->isVariousClients();
        $total = self::stayTotal($rent);

        return [
            'enabled'          => true,
            'identified'       => $identified,
            'balance'          => $identified ? (float) $customer->accumulated_points : 0,
            'point_value'      => PointSystemService::pointValue($configuration),
            'redemption'       => PointSystemService::isRedemptionEnabled($configuration),
            'minimum'          => (float) $configuration->points_discount_minimum,
            'max_percent'      => (float) $configuration->points_discount_max_percent,
            'points_redeemed'  => (float) $rent->points_redeemed,
            'points_discount'  => (float) $rent->points_discount,
            'points_earned'    => (float) $rent->points_earned,
            // lo que ganaría con el total actual (se registra al dar salida)
            'points_to_earn'   => self::stayEarnsPoints($rent, $customer)
                ? PointSystemService::earnedPoints($total, PointSystemService::configurationSnapshot($configuration))
                : 0,
            'finalized'        => $rent->status === 'FINALIZADO',
            // item de habitación al que se le aplicó el canje y su precio antes del descuento:
            // el checkout lo muestra en la boleta/factura como "Descuento por puntos"
            'discount_item_id' => (float) $rent->points_redeemed > 0 ? self::discountedItemId($rent) : null,
        ];
    }

    /** Id del item HAB que recibió el descuento del canje vigente. */
    public static function discountedItemId(HotelRent $rent): ?int
    {
        $change = HotelRentChange::where('hotel_rent_id', $rent->id)->where('change_type', 'POINTS')->latest('id')->first();
        $id = $change ? data_get($change->new_values, 'hotel_rent_item_id') : null;

        return $id ? (int) $id : null;
    }

    /**
     * Puntos de un cliente para el registro de ingreso (todavía no hay estadía): saldo y reglas
     * del canje, para mostrarlos y calcular el descuento antes de guardar.
     */
    public static function customerInfo($customerId): array
    {
        $configuration = self::configuration();
        if (!self::enabled($configuration)) {
            return ['enabled' => false];
        }

        $customer = $customerId ? Person::find($customerId) : null;
        $identified = $customer && !$customer->isVariousClients();

        return [
            'enabled'     => true,
            'identified'  => $identified,
            'balance'     => $identified ? (float) $customer->accumulated_points : 0,
            'point_value' => PointSystemService::pointValue($configuration),
            'redemption'  => PointSystemService::isRedemptionEnabled($configuration),
            'minimum'     => (float) $configuration->points_discount_minimum,
            'max_percent' => (float) $configuration->points_discount_max_percent,
        ];
    }

    /**
     * Acumula los puntos de la estadía (al dar salida). Idempotente: si ya se registraron, no
     * vuelve a sumar. Devuelve los puntos ganados.
     */
    public static function accrue(HotelRent $rent): float
    {
        $configuration = self::configuration();
        if (!self::enabled($configuration) || (float) $rent->points_earned > 0) {
            return (float) $rent->points_earned;
        }

        $already = PointMovement::where('source_type', HotelRent::class)
            ->where('source_id', $rent->id)
            ->where('type', PointMovement::TYPE_ACCRUAL)
            ->exists();
        if ($already) {
            return 0;
        }

        $customer = PointSystemService::lockCustomer($rent->customer_id);
        if (!$customer || !self::stayEarnsPoints($rent, $customer)) {
            return 0;
        }

        $earned = PointSystemService::earnedPoints(self::stayTotal($rent), PointSystemService::configurationSnapshot($configuration));
        if ($earned <= 0) {
            return 0;
        }

        PointSystemService::move($customer, PointMovement::TYPE_ACCRUAL, $earned, $rent, [
            'reason' => 'Puntos por estadía' . self::roomLabel($rent),
        ]);
        $rent->points_earned = $earned;
        $rent->save();

        return $earned;
    }

    /**
     * Canje de puntos como descuento de la estadía. Baja el precio de la habitación (la que aún
     * no tiene comprobante). Un solo canje por estadía; se puede quitar con undoRedeem.
     */
    public static function redeem(HotelRent $rent, float $points): array
    {
        $configuration = self::configuration();
        if (!self::enabled($configuration) || !PointSystemService::isRedemptionEnabled($configuration)) {
            throw new Exception('El canje de puntos no está habilitado en Configuración → Avanzado → Extra.');
        }
        if ($rent->status === 'FINALIZADO') {
            throw new Exception('La estadía ya terminó.');
        }
        if ((float) $rent->points_redeemed > 0) {
            throw new Exception('Esta estadía ya tiene un canje de puntos. Quítelo primero para hacer otro.');
        }
        if ($points <= 0 || $points != floor($points)) {
            throw new Exception('Los puntos a canjear deben ser un número entero mayor a cero.');
        }
        if ($points < (float) $configuration->points_discount_minimum) {
            throw new Exception("Se necesitan al menos {$configuration->points_discount_minimum} puntos para canjear.");
        }

        $customer = PointSystemService::lockCustomer($rent->customer_id);
        if (!$customer) {
            throw new Exception('El canje de puntos requiere un cliente identificado (no "Clientes varios").');
        }
        if ((float) $customer->accumulated_points + 0.001 < $points) {
            throw new Exception("El cliente solo tiene {$customer->accumulated_points} puntos.");
        }

        $amount = round($points * PointSystemService::pointValue($configuration), 2);
        $maxPercent = (float) $configuration->points_discount_max_percent;
        $total = self::stayTotal($rent);
        if ($maxPercent > 0 && $amount > round($total * $maxPercent / 100, 2) + 0.001) {
            $max = number_format($total * $maxPercent / 100, 2);
            throw new Exception("El descuento (S/ {$amount}) pasa el tope de {$maxPercent}% de la estadía (S/ {$max}).");
        }

        // habitación todavía sin comprobante, con monto suficiente para el descuento
        $roomItem = HotelRentItem::where('hotel_rent_id', $rent->id)
            ->where('type', 'HAB')
            ->whereNull('sale_note_id')
            ->whereNull('document_id')
            ->get()
            ->sortByDesc(function ($row) {
                return (float) ($row->item->total ?? 0);
            })
            ->first();
        if (!$roomItem) {
            throw new Exception('La habitación ya tiene comprobante. Canjee los puntos antes de emitir la boleta o factura.');
        }
        $itemTotal = (float) ($roomItem->item->total ?? 0);
        if ($itemTotal - $amount < 0.01) {
            throw new Exception('El descuento no puede cubrir todo el precio de la habitación.');
        }

        self::setItemTotal($roomItem, round($itemTotal - $amount, 2));

        PointSystemService::move($customer, PointMovement::TYPE_REDEMPTION, -$points, $rent, [
            'amount' => $amount,
            'reason' => 'Descuento por puntos en estadía' . self::roomLabel($rent),
        ]);

        $rent->points_redeemed = $points;
        $rent->points_discount = $amount;
        $rent->save();

        HotelRentChange::create([
            'hotel_rent_id'    => $rent->id,
            'change_type'      => 'POINTS',
            'old_values'       => ['total' => $itemTotal],
            'new_values'       => ['total' => round($itemTotal - $amount, 2), 'points' => $points, 'hotel_rent_item_id' => $roomItem->id],
            'notes'            => "Canje de {$points} puntos: descuento de S/ " . number_format($amount, 2),
            'price_difference' => -$amount,
            'user_id'          => auth()->id(),
        ]);

        return ['points' => $points, 'amount' => $amount];
    }

    /** Quita el canje: devuelve los puntos y el precio de la habitación. */
    public static function undoRedeem(HotelRent $rent): void
    {
        $points = (float) $rent->points_redeemed;
        $amount = (float) $rent->points_discount;
        if ($points <= 0) {
            throw new Exception('Esta estadía no tiene canje de puntos.');
        }
        if ($rent->status === 'FINALIZADO') {
            throw new Exception('La estadía ya terminó: el canje no se puede quitar.');
        }

        $change = HotelRentChange::where('hotel_rent_id', $rent->id)->where('change_type', 'POINTS')->latest('id')->first();
        $itemId = $change ? (data_get($change->new_values, 'hotel_rent_item_id')) : null;
        $roomItem = $itemId ? HotelRentItem::find($itemId) : null;
        if (!$roomItem) {
            // si borraron el historial: la habitación sin comprobante
            $roomItem = HotelRentItem::where('hotel_rent_id', $rent->id)->where('type', 'HAB')
                ->whereNull('sale_note_id')->whereNull('document_id')
                ->get()->sortByDesc(function ($row) {
                    return (float) ($row->item->total ?? 0);
                })->first();
        }
        if (!$roomItem || $roomItem->sale_note_id || $roomItem->document_id) {
            throw new Exception('La habitación ya tiene comprobante con el descuento: el canje no se puede quitar.');
        }

        self::setItemTotal($roomItem, round((float) ($roomItem->item->total ?? 0) + $amount, 2));

        $customer = Person::lockForUpdate()->find($rent->customer_id);
        if ($customer) {
            PointSystemService::move($customer, PointMovement::TYPE_REDEMPTION_REVERSAL, $points, $rent, [
                'amount' => $amount,
                'reason' => 'Se quitó el canje de puntos' . self::roomLabel($rent),
            ]);
        }

        $rent->points_redeemed = 0;
        $rent->points_discount = 0;
        $rent->save();

        HotelRentChange::create([
            'hotel_rent_id'    => $rent->id,
            'change_type'      => 'POINTS',
            'old_values'       => ['points' => $points],
            'new_values'       => ['points' => 0, 'hotel_rent_item_id' => $roomItem->id],
            'notes'            => "Se quitó el canje de {$points} puntos (S/ " . number_format($amount, 2) . ')',
            'price_difference' => $amount,
            'user_id'          => auth()->id(),
        ]);
    }

    /** Cambia el total del item (JSON `item`, que es lo que leen el checkout y el comprobante). */
    private static function setItemTotal(HotelRentItem $roomItem, float $newTotal): void
    {
        $json = json_decode(json_encode($roomItem->item), true) ?: [];
        $quantity = (float) ($json['quantity'] ?? $roomItem->quantity ?? 1) ?: 1;
        $unitPrice = round($newTotal / $quantity, 4);

        $json['total'] = $newTotal;
        $json['unit_price'] = $unitPrice;
        if (isset($json['item']) && is_array($json['item'])) {
            $json['item']['unit_price'] = $unitPrice;
            if (isset($json['item']['total'])) {
                $json['item']['total'] = $newTotal;
            }
        }

        $roomItem->item = $json;
        $roomItem->total = $newTotal;
        $roomItem->unit_price = $unitPrice;
        $roomItem->save();
    }

    private static function roomLabel(HotelRent $rent): string
    {
        $name = DB::connection('tenant')->table('hotel_rooms')->where('id', $rent->hotel_room_id)->value('name');

        return $name ? " (hab. {$name})" : '';
    }
}
