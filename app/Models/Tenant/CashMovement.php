<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Builder;

/**
 * Un movimiento del libro de caja.
 *
 * Cada fila es un hecho: tanto dinero, de esta naturaleza, entro o salio de
 * esta caja en este instante, por este pago. No se edita ni se borra; si el
 * comprobante que lo origino se anula, la fila pasa a status = voided.
 */
class CashMovement extends ModelTenant
{
    protected $table = 'cash_movements';

    const DIRECTION_INCOME = 'income';
    const DIRECTION_EGRESS = 'egress';

    /** Efectivo fisico: lo unico que se puede arquear contra un conteo. */
    const NATURE_CASH = 'cash';

    /** Tarjeta, transferencia, Yape: se cobro, pero no esta en el cajon. */
    const NATURE_OTHER = 'other';

    const STATUS_ACTIVE = 'active';
    const STATUS_VOIDED = 'voided';

    const CONCEPT_OPENING_BALANCE = 'saldo_inicial';
    const CONCEPT_CASH_SALE = 'venta_contado';
    const CONCEPT_CREDIT_COLLECTION = 'cobranza_credito';
    const CONCEPT_ADVANCE = 'adelanto';
    const CONCEPT_TECHNICAL_SERVICE = 'servicio_tecnico';
    const CONCEPT_FINANCE_INCOME = 'ingreso_finanzas';
    const CONCEPT_LOAN = 'prestamo';
    const CONCEPT_EXPENSE = 'gasto';
    const CONCEPT_PURCHASE = 'compra';
    const CONCEPT_LOAN_PAYMENT = 'pago_prestamo';
    /** Deposito de caja a banco, retiro de banco a caja o traslado entre cajas. */
    const CONCEPT_TRANSFER = 'traspaso';
    /** Dinero devuelto al cliente por una nota de credito. */
    const CONCEPT_REFUND = 'devolucion';
    /** Anulacion de algo cobrado en una caja ya cerrada: sale de la caja abierta. */
    const CONCEPT_REVERSAL = 'reverso_anulacion';

    /** Etiquetas para el reporte. Sin esto cada vista inventaba la suya. */
    const CONCEPT_LABELS = [
        self::CONCEPT_OPENING_BALANCE => 'Saldo inicial',
        self::CONCEPT_CASH_SALE => 'Venta al contado',
        self::CONCEPT_CREDIT_COLLECTION => 'Cobranza de crédito',
        self::CONCEPT_ADVANCE => 'Adelanto',
        self::CONCEPT_TECHNICAL_SERVICE => 'Servicio técnico',
        self::CONCEPT_FINANCE_INCOME => 'Ingreso',
        self::CONCEPT_LOAN => 'Préstamo bancario',
        self::CONCEPT_EXPENSE => 'Gasto',
        self::CONCEPT_PURCHASE => 'Compra',
        self::CONCEPT_LOAN_PAYMENT => 'Pago de préstamo',
        self::CONCEPT_TRANSFER => 'Traspaso entre cuentas',
        self::CONCEPT_REFUND => 'Devolución por nota de crédito',
        self::CONCEPT_REVERSAL => 'Anulación de una caja anterior',
    ];

    protected $fillable = [
        'cash_id',
        'occurred_at',
        'date_of_payment',
        'direction',
        'nature',
        'concept',
        'payment_method_type_id',
        'source_type',
        'source_id',
        'currency_type_id',
        'exchange_rate',
        // El del comprobante. exchange_rate es el del dia del cobro; la
        // diferencia entre ambos es la diferencia de cambio.
        'document_exchange_rate',
        'amount',
        'amount_pen',
        'status',
        'voided_at',
        'voided_reason',
        'user_id',
        'reference',
        'description',
        'document_type_description',
        'counterparty_name',
        'counterparty_number',
        'date_of_issue',
        'source_total',
        'is_prior_collection',
        'origin_cash_id',
        'destination_type',
        'destination_id',
        'destination_name',
        'destination_kind',
    ];

    protected $casts = [
        'occurred_at' => 'datetime',
        'date_of_payment' => 'date',
        'voided_at' => 'datetime',
        'date_of_issue' => 'date',
        'is_prior_collection' => 'bool',
        'amount' => 'float',
        'amount_pen' => 'float',
        'exchange_rate' => 'float',
    ];

    public function cash()
    {
        return $this->belongsTo(Cash::class);
    }

    public function source()
    {
        return $this->morphTo();
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function payment_method_type()
    {
        return $this->belongsTo(PaymentMethodType::class);
    }

    /**
     * @param  Builder $query
     * @return Builder
     */
    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    /**
     * Solo lo que entra o sale del cajon.
     *
     * @param  Builder $query
     * @return Builder
     */
    public function scopeCash($query)
    {
        return $query->where('nature', self::NATURE_CASH);
    }

    /**
     * Importe con signo: los egresos restan.
     *
     * @return float
     */
    public function getSignedAmountPenAttribute()
    {
        return $this->direction === self::DIRECTION_EGRESS
            ? -(float) $this->amount_pen
            : (float) $this->amount_pen;
    }

    /**
     * @return string
     */
    public function getConceptLabelAttribute()
    {
        $label = self::CONCEPT_LABELS[$this->concept] ?? $this->concept;

        // Cobrar hoy una venta de otro dia no es vender hoy. El reporte lo
        // separa, y la etiqueta lo dice tambien fila por fila.
        return $this->is_prior_collection ? $label.' (comprobante anterior)' : $label;
    }


    /**
     * Cobros de comprobantes que no se emitieron en esta caja.
     *
     * @param  Builder $query
     * @return Builder
     */
    public function scopePriorCollections($query)
    {
        return $query->where('is_prior_collection', true);
    }
}
