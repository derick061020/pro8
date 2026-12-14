<?php

namespace Modules\Restaurant\Models;

use App\Models\Tenant\ModelTenant;
use App\Models\Tenant\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

/**
 * Orden de impresión.
 *
 * Dos vías conviven mientras se migra:
 * - Redis (sin uuid): el backend publica la orden y BuhoPrinter la imprime.
 * - Directa (con uuid): mozo le manda el PDF a su BuhoPrinter local y aquí solo
 *   se registra el proceso. BuhoPrinter reporta cada intento.
 *
 * pdf_b64 no va en $hidden: GET /print-orders/pending (vía Redis) se lo entrega
 * al agente serializando el modelo. La vista usa toSummary(), que no lo lleva.
 */
class PrintOrder extends ModelTenant
{
    public const STATUS_PENDING   = 0; // vía Redis: esperando al agente
    public const STATUS_SENT      = 1; // vía directa: mandada al agente, sin reporte aún
    public const STATUS_PRINTED   = 2;
    public const STATUS_FAILED    = 3;
    public const STATUS_DISMISSED = 5; // alguien la dio por resuelta desde la vista

    /** Sin reporte del agente pasado este tiempo, la orden se muestra como perdida */
    public const LOST_AFTER_SECONDS = 90;

    /** El PDF se puede bajar para reintentar durante este tiempo */
    public const PDF_TTL_HOURS = 24;

    public const SOURCES = ['comanda', 'precuenta', 'documento'];

    protected $fillable = [
        'uuid',
        'attempt_uuid',
        'name_printer',
        'status',
        'source',
        'reference',
        'table_id',
        'document_id',
        'sale_note_id',
        'user_id',
        'device_id',
        'error',
        'last_attempt_at',
        'pdf_b64',
    ];

    protected $casts = [
        'status'          => 'integer',
        'table_id'        => 'integer',
        'document_id'     => 'integer',
        'sale_note_id'    => 'integer',
        'user_id'         => 'integer',
        'last_attempt_at' => 'datetime',
    ];

    public function attempts()
    {
        return $this->hasMany(PrintOrderAttempt::class)->orderBy('id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public static function lostThreshold(): Carbon
    {
        return Carbon::now()->subSeconds(self::LOST_AFTER_SECONDS);
    }

    public static function pdfThreshold(): Carbon
    {
        return Carbon::now()->subHours(self::PDF_TTL_HOURS);
    }

    public function scopeLost(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_SENT)
            ->where('last_attempt_at', '<', self::lostThreshold());
    }

    /**
     * Todas las columnas menos el PDF, más un indicador de si sigue disponible.
     * Para listar sin traer megas de base64.
     */
    public function scopeWithoutPdf(Builder $query): Builder
    {
        $table = $this->getTable();

        return $query->select(array_map(
            fn ($column) => "{$table}.{$column}",
            array_merge(['id', 'created_at', 'updated_at'], array_diff($this->fillable, ['pdf_b64']))
        ))->selectRaw("({$table}.pdf_b64 IS NOT NULL) as pdf_available");
    }

    /**
     * Estado para mostrar: «perdida» no se guarda, se calcula.
     */
    public function getStateAttribute(): string
    {
        switch ($this->status) {
            case self::STATUS_PENDING:
                return 'pending';
            case self::STATUS_SENT:
                $sentAt = $this->last_attempt_at ?? $this->created_at;
                return $sentAt && $sentAt->lt(self::lostThreshold()) ? 'lost' : 'sent';
            case self::STATUS_PRINTED:
                return 'printed';
            case self::STATUS_FAILED:
                return 'failed';
            case self::STATUS_DISMISSED:
                return 'dismissed';
        }

        return 'unknown';
    }

    /**
     * Si el PDF sigue guardado y dentro de las 24 h, para poder reintentar.
     */
    public function hasRetryablePdf(): bool
    {
        $available = array_key_exists('pdf_available', $this->attributes)
            ? (bool) $this->attributes['pdf_available']
            : !empty($this->attributes['pdf_b64'] ?? null);

        return $available
            && $this->created_at
            && $this->created_at->gt(self::pdfThreshold());
    }

    /**
     * Lo que ve la vista y lo que viaja por Centrifugo. Nunca lleva el PDF.
     */
    public function toSummary(): array
    {
        return [
            'id'              => $this->id,
            'uuid'            => $this->uuid,
            'name_printer'    => $this->name_printer,
            'status'          => $this->status,
            'state'           => $this->state,
            'source'          => $this->source,
            'reference'       => $this->reference,
            'table_id'        => $this->table_id,
            'document_id'     => $this->document_id,
            'sale_note_id'    => $this->sale_note_id,
            'user_id'         => $this->user_id,
            'user_name'       => $this->relationLoaded('user') ? optional($this->user)->name : null,
            'device_id'       => $this->device_id,
            'error'           => $this->error,
            'has_pdf'         => $this->hasRetryablePdf(),
            'attempts'        => $this->relationLoaded('attempts')
                ? $this->attempts->map->toSummary()->values()->all()
                : [],
            'last_attempt_at' => optional($this->last_attempt_at)->toIso8601String(),
            'created_at'      => optional($this->created_at)->toIso8601String(),
            'updated_at'      => optional($this->updated_at)->toIso8601String(),
        ];
    }
}
