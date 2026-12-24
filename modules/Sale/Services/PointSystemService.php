<?php

namespace Modules\Sale\Services;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Document;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\PointMovement;
use App\Models\Tenant\SaleNote;
use Exception;
use Illuminate\Database\Eloquent\Model;

/**
 * Reglas del sistema de puntos: acumulación, descuento por puntos (canje), reversiones y kardex.
 *
 * - Los puntos ganados se redondean SIEMPRE hacia abajo (floor); no es configurable.
 * - El descuento por puntos viaja en cada fila como un descuento "00" (afecta la base imponible)
 *   marcado con from_points, y los puntos de la fila en item.points_redeemed. Los puntos se
 *   canjean sobre el total con la conversión de configuración y el frontend los reparte entre las
 *   filas habilitadas. El backend recalcula los montos y no confía en lo que manda el frontend.
 * - Todo cambio de saldo deja un PointMovement y actualiza persons.accumulated_points en la misma
 *   transacción, con el cliente bloqueado (lockForUpdate).
 */
class PointSystemService
{
    /**
     * Afectaciones onerosas: las gratuitas no admiten descuento.
     */
    public const DISCOUNTABLE_AFFECTATIONS = ['10', '20', '30', '40'];

    /**
     * Tipos de nota de crédito que no devuelven nada (03 corrección por error en la descripción,
     * 13 ajuste de montos y/o fechas de pago): no revierten puntos.
     */
    public const CREDIT_NOTE_TYPES_WITHOUT_POINTS = ['03', '13'];

    /**
     * Puntos ganados por una venta: floor((total / monto por punto) * puntos).
     */
    public static function earnedPoints($total, $point_system_data): float
    {
        $data = (object) $point_system_data;
        $sale_amount = (float) ($data->point_system_sale_amount ?? 0);
        $quantity = (float) ($data->quantity_of_points ?? 0);

        if ($sale_amount <= 0 || $quantity <= 0 || $total <= 0) {
            return 0;
        }

        // el round evita que 2.9999999 por error de coma flotante termine en 2
        return (float) floor(round(($total / $sale_amount) * $quantity, 6));
    }

    /**
     * Puntos que gana una venta registrada (el total se lleva a soles).
     *
     * @param Document|SaleNote $sale
     */
    public static function earnedPointsForSale(Model $sale): float
    {
        // Hotel con "puntos solo por la estadía" (Junior, 23/12): las ventas no acumulan; en las
        // del hotel solo se muestra lo que da la estadía (DNI y nunca factura).
        if (self::pointsOnlyCheckin()) {
            if (!self::isHotelSale($sale)) {
                return 0;
            }
            if (($sale->document_type_id ?? null) === '01' || (string) data_get($sale, 'customer.identity_document_type_id') !== '1') {
                return 0;
            }
        }

        return self::earnedPoints(self::totalInPen($sale), $sale->point_system_data);
    }

    /** ¿Los puntos se ganan solo por la estadía del hotel? (Configuración → Hotel) */
    public static function pointsOnlyCheckin(): bool
    {
        if (!class_exists(\Modules\Hotel\Http\Controllers\HotelSettingsController::class)) {
            return false;
        }
        try {
            return (bool) (\Modules\Hotel\Http\Controllers\HotelSettingsController::current()['points_only_checkin'] ?? false);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Soles que vale un punto: una sola conversión, la de configuración.
     */
    public static function pointValue(Configuration $configuration): float
    {
        $points = (float) $configuration->points_discount_points;

        return $points > 0 ? (float) $configuration->points_discount_amount / $points : 0;
    }

    public static function isRedemptionEnabled(Configuration $configuration): bool
    {
        return (bool) $configuration->enabled_point_system
            && (float) $configuration->points_discount_points > 0
            && (float) $configuration->points_discount_amount > 0;
    }

    /**
     * Snapshot de la configuración que se guarda en point_system_data.
     */
    public static function configurationSnapshot(Configuration $configuration): array
    {
        return [
            'point_system_sale_amount' => $configuration->point_system_sale_amount,
            'quantity_of_points' => $configuration->quantity_of_points,
        ];
    }

    /**
     * Campos point_system y point_system_data de una nota de venta nueva (web, POS o API), o []
     * si el sistema de puntos está deshabilitado.
     */
    public static function saleNoteData(array $inputs, Configuration $configuration): array
    {
        if (!$configuration->enabled_point_system) {
            return [];
        }

        $point_system_data = self::configurationSnapshot($configuration);

        $redemption = self::buildRedemption($inputs, $configuration);
        if ($redemption) {
            $point_system_data['redemption'] = $redemption;
        }

        return [
            'point_system' => $configuration->enabled_point_system,
            'point_system_data' => $point_system_data,
        ];
    }

    /**
     * Valida el descuento por puntos que viene en las filas y devuelve el canje calculado por el
     * backend, o null si la venta no canjea puntos. Al editar, $current es la venta guardada: los
     * puntos que ya canjeó siguen disponibles para ella.
     *
     * @throws Exception con un mensaje para el usuario si el canje no es válido
     */
    public static function buildRedemption(array $inputs, Configuration $configuration, ?Model $current = null, bool $check_balance = true): ?array
    {
        $rows = collect($inputs['items'] ?? [])->filter(function ($row) {
            return (float) ($row['item']['points_redeemed'] ?? 0) > 0;
        });

        if ($rows->isEmpty()) {
            return null;
        }

        if (!self::isRedemptionEnabled($configuration)) {
            throw new Exception('El descuento por puntos no está habilitado en la configuración.');
        }

        $customer = Person::find($inputs['customer_id'] ?? null);
        if (!$customer || $customer->isVariousClients()) {
            throw new Exception('El descuento por puntos requiere un cliente identificado.');
        }

        $exchange_rate = (float) ($inputs['exchange_rate_sale'] ?? 1) ?: 1;
        $is_pen = ($inputs['currency_type_id'] ?? 'PEN') === 'PEN';
        $items = Item::whereIn('id', $rows->pluck('item_id')->filter()->unique())->get()->keyBy('id');

        $total_points = 0;
        $total_amount = 0;
        $detail = [];

        foreach ($rows as $row) {
            $item = $items->get($row['item_id'] ?? null);
            $description = $item ? $item->description : ($row['item']['description'] ?? 'producto');

            // todos los productos admiten descuento por puntos (no hay check por producto)
            if (!$item) {
                throw new Exception("El producto {$description} no existe y no admite descuento por puntos.");
            }

            if (!in_array($row['affectation_igv_type_id'] ?? null, self::DISCOUNTABLE_AFFECTATIONS, true)) {
                throw new Exception("El producto {$description} es gratuito y no admite descuento por puntos.");
            }

            $points = (float) $row['item']['points_redeemed'];
            if ($points != floor($points)) {
                throw new Exception('Los puntos a canjear deben ser enteros.');
            }

            $amount_pen = round($points * self::pointValue($configuration), 2);
            $amount = $is_pen ? $amount_pen : round($amount_pen / $exchange_rate, 2);

            // el descuento aplicado a la fila tiene que ser el que corresponde a sus puntos
            $applied = self::appliedPointsDiscount($row);
            if (abs($applied - $amount) > 0.05) {
                throw new Exception("El descuento por puntos de {$description} no coincide con los puntos canjeados.");
            }

            // nunca el 100%: una línea onerosa en 0 no se puede emitir (y la caja no tendría qué cobrar)
            if ((float) ($row['total'] ?? 0) < 0.01) {
                throw new Exception("El descuento por puntos de {$description} no puede cubrir el 100% de su valor.");
            }

            $total_points += $points;
            $total_amount += $amount_pen;
            $detail[] = [
                'item_id' => $item->id,
                'points' => $points,
                'amount' => $amount_pen,
            ];
        }

        if ($total_points < (float) $configuration->points_discount_minimum) {
            throw new Exception("Se necesitan al menos {$configuration->points_discount_minimum} puntos para canjear.");
        }

        $available = (float) $customer->accumulated_points;
        if ($current) {
            [, $redeemed] = self::ownNet($current, $customer->id);
            $available -= $redeemed;
        }

        if ($check_balance && $total_points > $available) {
            throw new Exception("El cliente solo tiene {$available} puntos disponibles.");
        }

        // tope: % del total de la venta antes del descuento por puntos (en soles)
        $total = (float) ($inputs['total'] ?? 0);
        $total_pen = $is_pen ? $total : $total * $exchange_rate;
        $max_percent = (float) $configuration->points_discount_max_percent;
        $max_amount = round(($total_pen + $total_amount) * $max_percent / 100, 2);
        if ($max_percent < 100 && $total_amount > $max_amount + 0.01) {
            throw new Exception("El descuento por puntos no puede superar el {$max_percent}% del total de la venta.");
        }

        return [
            'points' => $total_points,
            'amount' => round($total_amount, 2),
            'items' => $detail,
        ];
    }

    /**
     * Descuento por puntos de una fila, con IGV, en la moneda del documento.
     */
    private static function appliedPointsDiscount(array $row): float
    {
        $factor = ($row['affectation_igv_type_id'] ?? null) === '10'
            ? 1 + ((float) ($row['percentage_igv'] ?? 18)) / 100
            : 1;

        return round(collect($row['discounts'] ?? [])->sum(function ($discount) use ($factor) {
            if (empty($discount['from_points'])) {
                return 0;
            }

            $net = $discount['amount_without_rounded'] ?? $discount['amount'] ?? 0;

            return (float) $net * $factor;
        }), 2);
    }

    // ---------------------------------------------------------------- movimientos

    /**
     * Registra los puntos de una venta recién creada: canje de productos por puntos, descuento
     * por puntos y acumulación. Si el saldo no alcanza, lanza una excepción y la venta no se
     * guarda (corre dentro de la transacción de la venta).
     *
     * @param Document|SaleNote $sale
     */
    public static function registerSale(Model $sale, float $exchanged_points, bool $accrue = true): void
    {
        $customer = self::lockCustomer($sale->customer_id);
        if (!$customer) {
            return;
        }

        $data = $sale->point_system_data;
        $redemption = $data->redemption ?? null;

        $to_redeem = $exchanged_points + (float) ($redemption->points ?? 0);
        if ($to_redeem > 0 && (float) $customer->accumulated_points + 0.001 < $to_redeem) {
            throw new Exception('El cliente no tiene puntos suficientes para este canje.');
        }

        if ($exchanged_points > 0) {
            self::move($customer, PointMovement::TYPE_REDEMPTION, -$exchanged_points, $sale, [
                'reason' => 'Canje de productos por puntos',
            ]);
        }

        if ($redemption && (float) $redemption->points > 0) {
            self::move($customer, PointMovement::TYPE_REDEMPTION, -(float) $redemption->points, $sale, [
                'amount' => $redemption->amount,
                'reason' => 'Descuento por puntos',
            ]);
        }

        if ((float) $customer->accumulated_points < 0) {
            throw new Exception('El cliente no tiene puntos suficientes para este canje.');
        }

        // las ventas del hotel no acumulan: los puntos se dan al dar salida por toda la estadía
        if ($accrue && !self::isHotelSale($sale)) {
            $earned = self::earnedPointsForSale($sale);
            if ($earned > 0) {
                self::move($customer, PointMovement::TYPE_ACCRUAL, $earned, $sale, [
                    'reason' => 'Puntos por la venta',
                ]);
            }
        }
    }

    /**
     * Anulación, rechazo o eliminación: deja en cero lo acumulado y devuelve lo canjeado por la
     * venta. Idempotente: si ya no queda nada por revertir, no hace nada.
     *
     * @param Document|SaleNote $sale
     */
    public static function reverseSale(Model $sale, string $action = 'Anulación'): void
    {
        [$earned, $redeemed] = self::netBySale($sale);

        if (abs($earned) < 0.001 && abs($redeemed) < 0.001) {
            return;
        }

        $customer = self::lockCustomer($sale->customer_id);
        if (!$customer) {
            return;
        }

        $reason = $action . ' de ' . self::saleNumber($sale);

        if (abs($earned) >= 0.001) {
            self::move($customer, PointMovement::TYPE_ACCRUAL_REVERSAL, -$earned, $sale, ['reason' => $reason]);
        }

        if (abs($redeemed) >= 0.001) {
            self::move($customer, PointMovement::TYPE_REDEMPTION_REVERSAL, -$redeemed, $sale, ['reason' => $reason]);
        }
    }

    /**
     * Venta editada: recalcula el canje con los datos nuevos, lo guarda en point_system_data y
     * ajusta el kardex. Se llama con los items ya guardados. Sin $strict (corrección de un
     * comprobante rechazado) no se exige saldo: el canje ya se emitió.
     *
     * @param Document|SaleNote $sale
     */
    public static function resyncEditedSale(Model $sale, array $inputs, bool $strict = true): void
    {
        if (!$sale->isPointSystem()) {
            return;
        }

        // se conserva la conversión con que se registró la venta
        $data = json_decode(json_encode($sale->point_system_data ?? []), true) ?: [];
        unset($data['redemption']);

        if (!self::isFromSaleNote($sale)) {
            $redemption = self::buildRedemption($inputs, Configuration::first(), $sale, $strict);
            if ($redemption) {
                $data['redemption'] = $redemption;
            }
        }

        $sale->point_system_data = $data;
        $sale->save();

        self::syncSale($sale, $strict);
    }

    /**
     * Deja el kardex de la venta como corresponde a lo que tiene guardado: registra solo la
     * diferencia con lo que ya registró. Si cambió el cliente, al anterior se le revierte todo.
     * Una venta anulada o rechazada queda en cero.
     *
     * Con $strict, si el saldo del cliente no alcanza para el canje se lanza una excepción; sin
     * él (comprobante que SUNAT acepta después de un rechazo) se registra igual, porque la venta
     * ya está emitida con ese descuento.
     *
     * @param Document|SaleNote $sale
     */
    public static function syncSale(Model $sale, bool $strict = true): void
    {
        $active = $sale->isPointSystem() && !$sale->isVoidedOrRejected();
        $customer = $active ? self::lockCustomer($sale->customer_id) : null;
        $reason = ($active ? 'Actualización de ' : 'Anulación de ') . self::saleNumber($sale);

        $other_people = PointMovement::where('source_type', get_class($sale))
            ->where('source_id', $sale->id)
            ->when($customer, function ($query) use ($customer) {
                $query->where('person_id', '!=', $customer->id);
            })
            ->distinct()
            ->pluck('person_id');

        foreach ($other_people as $person_id) {
            [$earned, $redeemed] = self::ownNet($sale, $person_id);
            $previous = Person::lockForUpdate()->find($person_id);
            if (!$previous) {
                continue;
            }

            if (abs($earned) >= 0.001) {
                self::move($previous, PointMovement::TYPE_ACCRUAL_REVERSAL, -$earned, $sale, ['reason' => $reason]);
            }
            if (abs($redeemed) >= 0.001) {
                self::move($previous, PointMovement::TYPE_REDEMPTION_REVERSAL, -$redeemed, $sale, ['reason' => $reason]);
            }
        }

        if (!$customer) {
            return;
        }

        [$earned, $redeemed] = self::ownNet($sale, $customer->id);

        $redemption = $sale->point_system_data->redemption ?? null;
        $target_redeemed = -(self::exchangedPointsOf($sale) + (float) ($redemption->points ?? 0));
        $target_earned = (self::isFromSaleNote($sale) || self::isHotelSale($sale)) ? 0 : self::earnedPointsForSale($sale);

        $redeemed_diff = round($target_redeemed - $redeemed, 2);
        if ($redeemed_diff <= -0.01) {
            self::move($customer, PointMovement::TYPE_REDEMPTION, $redeemed_diff, $sale, [
                'amount' => $redemption->amount ?? null,
                'reason' => $reason,
            ]);
        } elseif ($redeemed_diff >= 0.01) {
            self::move($customer, PointMovement::TYPE_REDEMPTION_REVERSAL, $redeemed_diff, $sale, ['reason' => $reason]);
        }

        if ($strict && (float) $customer->accumulated_points < 0) {
            throw new Exception('El cliente no tiene puntos suficientes para este canje.');
        }

        $earned_diff = round($target_earned - $earned, 2);
        if ($earned_diff >= 0.01) {
            self::move($customer, PointMovement::TYPE_ACCRUAL, $earned_diff, $sale, ['reason' => $reason]);
        } elseif ($earned_diff <= -0.01) {
            self::move($customer, PointMovement::TYPE_ACCRUAL_REVERSAL, $earned_diff, $sale, ['reason' => $reason]);
        }
    }

    /**
     * Nota de crédito: revierte la parte proporcional al monto de las notas vigentes sobre el
     * comprobante (acumulada, con floor para lo acumulado), sin pasar de lo que aún queda vigente.
     * Al ser acumulada, varias NC parciales que suman el total revierten todo, y volver a llamarla
     * no revierte dos veces. Si el comprobante salió de notas de venta, los puntos se revierten en
     * ellas, que son las que los registraron. Las NC de tipo 03 y 13 no revierten.
     */
    public static function reverseByCreditNote(Document $credit_note, Document $affected): void
    {
        if ((float) $affected->total <= 0 || $credit_note->isVoidedOrRejected() || !self::creditNoteReturnsPoints($credit_note)) {
            return;
        }

        $ratio = min(1, self::creditNotesTotal($affected) / (float) $affected->total);
        $reason = 'Nota de crédito ' . self::saleNumber($credit_note) . ' a ' . self::saleNumber($affected);

        $owners = self::isFromSaleNote($affected) ? self::saleNotesOf($affected) : collect([$affected]);

        foreach ($owners as $owner) {
            if (!$owner->isPointSystem()) {
                continue;
            }

            [$earned, $redeemed] = self::netBySale($owner);
            if ($earned <= 0 && $redeemed >= 0) {
                continue;
            }

            // proporción sobre lo que registró la venta, menos lo que ya revirtieron sus NC; el
            // tope es lo que aún queda vigente
            [$own_earned, $own_redeemed] = self::ownNet($owner);
            $earned_back = min($earned, (float) floor(round($own_earned * $ratio, 6)) - ($own_earned - $earned));
            $redeemed_back = max($redeemed, round($own_redeemed * $ratio, 2) - ($own_redeemed - $redeemed));

            $customer = self::lockCustomer($owner->customer_id);
            if (!$customer) {
                continue;
            }

            $extra = $owner instanceof SaleNote
                ? ['affected_sale_note_id' => $owner->id, 'reason' => $reason . ' (' . self::saleNumber($owner) . ')']
                : ['affected_document_id' => $owner->id, 'reason' => $reason];

            if ($earned_back >= 0.01) {
                self::move($customer, PointMovement::TYPE_ACCRUAL_REVERSAL, -$earned_back, $credit_note, $extra);
            }

            if ($redeemed_back <= -0.01) {
                self::move($customer, PointMovement::TYPE_REDEMPTION_REVERSAL, -$redeemed_back, $credit_note, $extra);
            }
        }
    }

    /**
     * Nota de crédito rechazada, anulada o eliminada: devuelve lo que revirtió. Si la venta que
     * afectaba ya está anulada, lo devuelto se vuelve a dejar en cero.
     */
    public static function undoCreditNote(Document $credit_note, string $action = 'Anulación'): void
    {
        $rows = PointMovement::where('source_type', Document::class)
            ->where('source_id', $credit_note->id)
            ->get();

        if ($rows->isEmpty()) {
            return;
        }

        $reason = $action . ' de la nota de crédito ' . self::saleNumber($credit_note);

        $groups = $rows->groupBy(function ($row) {
            return implode('|', [$row->person_id, $row->type, $row->affected_document_id, $row->affected_sale_note_id]);
        });

        foreach ($groups as $group) {
            $first = $group->first();
            $points = round($group->sum('points'), 2);
            if (abs($points) < 0.001) {
                continue;
            }

            $customer = Person::lockForUpdate()->find($first->person_id);
            if (!$customer) {
                continue;
            }

            self::move($customer, $first->type, -$points, $credit_note, [
                'affected_document_id' => $first->affected_document_id,
                'affected_sale_note_id' => $first->affected_sale_note_id,
                'reason' => $reason,
            ]);
        }

        $owners = Document::whereIn('id', $rows->pluck('affected_document_id')->filter()->unique())->get()
            ->concat(SaleNote::whereIn('id', $rows->pluck('affected_sale_note_id')->filter()->unique())->get());

        foreach ($owners as $owner) {
            if ($owner->isVoidedOrRejected()) {
                self::reverseSale($owner);
            }
        }
    }

    private static function creditNoteReturnsPoints(Document $credit_note): bool
    {
        $type = optional($credit_note->note()->first())->note_credit_type_id;

        return !in_array($type, self::CREDIT_NOTE_TYPES_WITHOUT_POINTS);
    }

    /**
     * Suma de las notas de crédito vigentes que devuelven puntos sobre un comprobante.
     */
    private static function creditNotesTotal(Document $affected): float
    {
        return (float) Document::where('document_type_id', '07')
            ->whereNotIn('state_type_id', Document::VOIDED_REJECTED_IDS)
            ->whereHas('note', function ($query) use ($affected) {
                $query->where('affected_document_id', $affected->id)
                    ->where(function ($query) {
                        $query->whereNull('note_credit_type_id')
                            ->orWhereNotIn('note_credit_type_id', self::CREDIT_NOTE_TYPES_WITHOUT_POINTS);
                    });
            })
            ->sum('total');
    }

    /**
     * Comprobante generado desde una o varias notas de venta: los puntos se registraron en ellas.
     */
    /**
     * Comprobante o nota de venta de una estadía del hotel: sus puntos se acumulan una sola vez al
     * dar salida (Modules\Hotel\Services\HotelPoints), así no se duplican con NV → factura.
     */
    public static function isHotelSale(Model $sale): bool
    {
        return !empty($sale->hotel_rent_id);
    }

    public static function isFromSaleNote(Model $sale): bool
    {
        return $sale instanceof Document
            && ($sale->sale_note_id || !empty($sale->sale_notes_relateds));
    }

    /**
     * Notas de venta de las que salió un comprobante.
     */
    private static function saleNotesOf(Document $document)
    {
        $ids = collect($document->sale_notes_relateds ?? [])
            ->map(function ($row) {
                $row = (array) $row;

                return $row['id'] ?? null;
            })
            ->push($document->sale_note_id)
            ->filter()
            ->unique();

        return SaleNote::whereIn('id', $ids)->get();
    }

    /**
     * Puntos de los productos canjeados por puntos, según los items guardados.
     */
    private static function exchangedPointsOf(Model $sale): float
    {
        if (self::isFromSaleNote($sale)) {
            return 0;
        }

        // un valor negativo no puede regalar puntos
        return (float) $sale->items()->get()->sum(function ($row) {
            return max(0, (float) ($row->item->used_points_for_exchange ?? 0));
        });
    }

    /**
     * Ajuste manual del saldo (positivo o negativo) con motivo obligatorio.
     */
    public static function adjust(int $person_id, float $points, string $reason): PointMovement
    {
        $customer = self::lockCustomer($person_id);
        if (!$customer) {
            throw new Exception('Cliente no válido para el sistema de puntos.');
        }

        if ((float) $customer->accumulated_points + $points < 0) {
            throw new Exception("El ajuste deja el saldo en negativo; el cliente tiene {$customer->accumulated_points} puntos.");
        }

        return self::move($customer, PointMovement::TYPE_MANUAL_ADJUSTMENT, $points, null, ['reason' => $reason]);
    }

    /**
     * Resumen de puntos de un cliente para su ficha: acumulado y canjeado netos (descontando
     * reversiones), cuántas ventas los generaron y el saldo vigente con su equivalencia en soles.
     * Los ajustes manuales y el saldo inicial solo cuentan en el saldo.
     */
    public static function customerSummary(Person $customer, Configuration $configuration): array
    {
        $rows = PointMovement::where('person_id', $customer->id)
            ->get(['type', 'points', 'source_type', 'source_id', 'affected_document_id', 'affected_sale_note_id']);

        // las reversiones por nota de crédito se agrupan con la venta que afectan
        $sales = $rows->groupBy(function ($row) {
            if ($row->affected_document_id) {
                return Document::class . ':' . $row->affected_document_id;
            }
            if ($row->affected_sale_note_id) {
                return SaleNote::class . ':' . $row->affected_sale_note_id;
            }

            return $row->source_type . ':' . $row->source_id;
        })->map(function ($sale_rows) {
            return self::sumByKind($sale_rows);
        });

        [$earned, $redeemed] = self::sumByKind($rows);
        $point_value = self::pointValue($configuration);
        $balance = (float) $customer->accumulated_points;

        return [
            'enabled' => (bool) $configuration->enabled_point_system,
            'earned' => $earned,
            'earned_sales' => $sales->filter(function ($net) {
                return $net[0] >= 0.001;
            })->count(),
            'redeemed' => round(abs($redeemed), 2),
            'redeemed_amount' => round(abs($redeemed) * $point_value, 2),
            'redeemed_sales' => $sales->filter(function ($net) {
                return $net[1] <= -0.001;
            })->count(),
            'balance' => $balance,
            'balance_amount' => round($balance * $point_value, 2),
        ];
    }

    public static function lockCustomer($person_id): ?Person
    {
        $customer = Person::lockForUpdate()->find($person_id);

        if (!$customer || $customer->isVariousClients()) {
            return null;
        }

        return $customer;
    }

    public static function move(Person $customer, string $type, float $points, ?Model $source, array $extra = []): PointMovement
    {
        $customer->accumulated_points = round((float) $customer->accumulated_points + $points, 2);
        $customer->save();

        return PointMovement::create(array_merge([
            'person_id' => $customer->id,
            'type' => $type,
            'points' => $points,
            'balance' => $customer->accumulated_points,
            'source_type' => $source ? get_class($source) : null,
            'source_id' => $source ? $source->id : null,
            'user_id' => auth()->id(),
            'establishment_id' => $source->establishment_id ?? optional(auth()->user())->establishment_id,
        ], $extra));
    }

    /**
     * Saldo vigente de una venta: [acumulado neto, canjeado neto (negativo)], incluyendo lo que
     * revirtieron sus notas de crédito.
     */
    private static function netBySale(Model $sale): array
    {
        $rows = PointMovement::where(function ($query) use ($sale) {
            $query->where('source_type', get_class($sale))->where('source_id', $sale->id);
            if ($sale instanceof Document) {
                $query->orWhere('affected_document_id', $sale->id);
            } else {
                $query->orWhere('affected_sale_note_id', $sale->id);
            }
        })->get(['type', 'points']);

        return self::sumByKind($rows);
    }

    /**
     * Lo que registró la propia venta (sin sus notas de crédito): [acumulado, canjeado (negativo)].
     */
    private static function ownNet(Model $sale, ?int $person_id = null): array
    {
        $rows = PointMovement::where('source_type', get_class($sale))
            ->where('source_id', $sale->id)
            ->when($person_id, function ($query) use ($person_id) {
                $query->where('person_id', $person_id);
            })
            ->get(['type', 'points']);

        return self::sumByKind($rows);
    }

    private static function sumByKind($rows): array
    {
        $earned = $rows->whereIn('type', [PointMovement::TYPE_ACCRUAL, PointMovement::TYPE_ACCRUAL_REVERSAL])->sum('points');
        $redeemed = $rows->whereIn('type', [PointMovement::TYPE_REDEMPTION, PointMovement::TYPE_REDEMPTION_REVERSAL])->sum('points');

        return [round($earned, 2), round($redeemed, 2)];
    }

    private static function totalInPen(Model $sale): float
    {
        $total = (float) $sale->total;

        if (($sale->currency_type_id ?? 'PEN') !== 'PEN') {
            $total *= (float) ($sale->exchange_rate_sale ?: 1);
        }

        return $total;
    }

    private static function saleNumber(Model $sale): string
    {
        return trim(($sale->series ?? '') . '-' . ($sale->number ?? ''), '-');
    }
}
