<?php

namespace App\Models\Tenant;


use Carbon\Carbon;

/**
 * Class DownloadTray
 *
 * @property int $id
 * @property int|null $user_id
 * @property string $module
 * @property string $format
 * @property string|null $path
 * @property string|null $file_name
 * @property string $status
 * @property Carbon|null $date_init
 * @property Carbon|null $date_end
 * @property string|null $payload_request
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property User|null $user
 * @package App\Models\Tenant
 */
class DownloadTray extends ModelTenant
{
    protected $table = 'download_tray';

    protected $fillable = [
        'user_id',
        'module',
        'format',
        'file_name',
        'status',
        'date_init',
        'date_end',
        'payload_request',
        'path',
        'type'
    ];

    protected $casts = [
        'user_id' => 'int'
    ];

    public const STATUS_IN_PROCESS = 'IN_PROCESS';
    public const STATUS_FINISHED = 'FINISHED';
    /** Los jobs marcan el fallo con ERROR o FAILED según cuál sea */
    public const FAILED_STATUSES = ['ERROR', 'FAILED'];

    /** Tipo de archivo según la carpeta donde lo guarda el job (JobReportTrait::getReportPath) */
    public const MIME_TYPES = [
        'pdf' => 'application/pdf',
        'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'zip' => 'application/zip',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Registros que puede ver el usuario: el administrador ve todos (o los de
     * $user_id si lo pide), cualquier otro solo los suyos.
     */
    public function scopeVisibleTo($query, User $user, $user_id = null)
    {
        if ($user->type !== 'admin') {
            return $query->where('user_id', $user->id);
        }

        if ($user_id) {
            $query->where('user_id', (int) $user_id);
        }

        return $query;
    }

    /**
     * Estado para mostrar al usuario. La columna guarda el valor en inglés que
     * usan los jobs (IN_PROCESS, FINISHED, ERROR, FAILED).
     */
    public function statusDescription(): string
    {
        if ($this->status === self::STATUS_IN_PROCESS) return 'En proceso';
        if ($this->status === self::STATUS_FINISHED) return 'Listo';
        if (in_array($this->status, self::FAILED_STATUSES, true)) return 'Error';

        return (string) $this->status;
    }

    /**
     * Color de la etiqueta del estado (tipos de el-tag).
     */
    public function statusTagType(): string
    {
        if ($this->status === self::STATUS_IN_PROCESS) return 'warning';
        if ($this->status === self::STATUS_FINISHED) return 'success';
        if (in_array($this->status, self::FAILED_STATUSES, true)) return 'danger';

        return 'info';
    }

    public function isVisibleTo(User $user): bool
    {
        return $user->type === 'admin' || (int) $this->user_id === (int) $user->id;
    }

    /**
     * Extensión real del archivo: la da la carpeta (download_tray_pdf, _xlsx,
     * _zip), no la columna format (algunos jobs la dejan desfasada).
     */
    public function fileExtension(): ?string
    {
        if ($this->path && preg_match('/^download_tray_([a-z]+)$/', $this->path, $match)) {
            return $match[1];
        }

        return $this->format ?: null;
    }

    /**
     * Ruta del archivo en el disco tenant, o null si el job aún no lo registró.
     */
    public function fileRelativePath(): ?string
    {
        if (!$this->file_name || !$this->path) {
            return null;
        }

        return $this->path . DIRECTORY_SEPARATOR . $this->file_name . '.' . $this->fileExtension();
    }

    public function fileExists(): bool
    {
        $path = $this->fileRelativePath();

        return $path !== null && \Illuminate\Support\Facades\Storage::disk('tenant')->exists($path);
    }

    public function mimeType(): string
    {
        return self::MIME_TYPES[$this->fileExtension()] ?? 'application/octet-stream';
    }

}
