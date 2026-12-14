<?php

namespace Modules\Restaurant\Models;

use App\Models\Tenant\ModelTenant;

/**
 * Un envío de una orden a una impresora. Lo crea mozo al mandar (status 1) y lo
 * completa BuhoPrinter al reportar (2 o 3). También puede llegar primero el
 * reporte: los dos lados hacen upsert por attempt_uuid.
 */
class PrintOrderAttempt extends ModelTenant
{
    public const STATUS_SENT    = 1;
    public const STATUS_PRINTED = 2;
    public const STATUS_FAILED  = 3;

    protected $fillable = [
        'print_order_id',
        'attempt_uuid',
        'name_printer',
        'status',
        'error',
        'device_id',
        'platform',
        'user_id',
        'reported_at',
    ];

    protected $casts = [
        'status'      => 'integer',
        'user_id'     => 'integer',
        'reported_at' => 'datetime',
    ];

    public function printOrder()
    {
        return $this->belongsTo(PrintOrder::class);
    }

    public function toSummary(): array
    {
        return [
            'attempt_uuid' => $this->attempt_uuid,
            'name_printer' => $this->name_printer,
            'status'       => $this->status,
            'error'        => $this->error,
            'device_id'    => $this->device_id,
            'platform'     => $this->platform,
            'user_id'      => $this->user_id,
            'reported_at'  => optional($this->reported_at)->toIso8601String(),
            'created_at'   => optional($this->created_at)->toIso8601String(),
        ];
    }
}
