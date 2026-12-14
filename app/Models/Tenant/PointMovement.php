<?php

namespace App\Models\Tenant;

/**
 * Kardex de puntos: un registro por cada cambio del saldo de puntos de un cliente.
 *
 * Es informativo; el saldo vigente sigue en persons.accumulated_points y se actualiza en la
 * misma transacción que el movimiento (ver Modules\Sale\Services\PointSystemService).
 */
class PointMovement extends ModelTenant
{
    public const TYPE_ACCRUAL = 'acumulacion';
    public const TYPE_REDEMPTION = 'canje';
    public const TYPE_ACCRUAL_REVERSAL = 'reversion_acumulacion';
    public const TYPE_REDEMPTION_REVERSAL = 'reversion_canje';
    public const TYPE_MANUAL_ADJUSTMENT = 'ajuste_manual';
    public const TYPE_INITIAL_BALANCE = 'saldo_inicial';

    protected $fillable = [
        'person_id',
        'type',
        'points',
        'balance',
        'amount',
        'source_type',
        'source_id',
        'affected_document_id',
        'affected_sale_note_id',
        'user_id',
        'establishment_id',
        'reason',
    ];

    protected $casts = [
        'points' => 'float',
        'balance' => 'float',
        'amount' => 'float',
    ];

    public function person()
    {
        return $this->belongsTo(Person::class);
    }

    public function source()
    {
        return $this->morphTo();
    }
}
