<?php

namespace App\Support;

use App\Models\System\Client;
use App\Models\System\Configuration;
use FilesystemIterator;
use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use Symfony\Component\Process\Process;

/**
 * Límites que el proveedor impone al reseller desde el .env.
 * El reseller no puede cambiarlos desde el panel.
 */
class ResellerLimits
{
    /**
     * Claves en Redis directo, no en Cache: CacheServiceProvider le pone el uuid del tenant
     * como prefijo al cache en cada petición web, así que lo que escribe el comando en consola
     * no lo vería el tenant. La conexión limits tiene el mismo prefijo en consola y en web,
     * y vive en su propia base para que cache:clear no la vacíe.
     */
    const STORAGE_KEY = 'reseller_limits:storage';

    const DOCUMENTS_KEY = 'reseller_limits:documents:';

    const OVERRIDES_KEY = 'reseller_limits:overrides';

    /**
     * Columna de configurations (fijada por API) => clave de config (.env) que reemplaza.
     * En la columna, null usa el .env y 0 es ilimitado.
     */
    const LIMIT_COLUMNS = [
        'limit_clients' => 'app.limite_reseller',
        'limit_documents_monthly' => 'app.limite_documentos_mensual',
        'limit_storage_gb' => 'app.limite_almacenamiento_gb',
    ];

    /**
     * Tablas de tenant que cuentan para el límite mensual de documentos tributarios:
     * facturas, boletas y notas (documents), guías remitente y transportista (dispatches),
     * retenciones, percepciones y liquidaciones de compra
     */
    const MONTHLY_DOCUMENT_TABLES = [
        'documents',
        'dispatches',
        'retentions',
        'perceptions',
        'purchase_settlements',
    ];

    const MONTHLY_DOCUMENTS_MESSAGE = 'SE SUPERÓ EL LÍMITE MENSUAL DE DOCUMENTOS, COMUNICARSE CON EL ADMINISTRADOR';

    /**
     * Valor fijado por API o, si no hay, el del .env.
     */
    protected static function limitValue(string $column, $default)
    {
        $value = self::overrides()[$column] ?? null;

        return $value ?? config(self::LIMIT_COLUMNS[$column], $default);
    }

    /**
     * Límites fijados por API. Se leen de Redis para no consultar la base del sistema
     * en cada petición del tenant; si Redis no los tiene se cargan de configurations.
     */
    public static function overrides(): array
    {
        $cached = self::redis()->get(self::OVERRIDES_KEY);
        if ($cached !== null) return json_decode($cached, true) ?: [];

        return self::refreshOverrides();
    }

    public static function refreshOverrides(): array
    {
        try {
            $row = Configuration::query()->first(array_keys(self::LIMIT_COLUMNS));
            $overrides = $row ? $row->only(array_keys(self::LIMIT_COLUMNS)) : [];
        } catch (\Throwable $e) {
            // sin la migración o sin base del sistema se sigue con el .env; se guarda vacío 5 min
            // para no repetir la consulta fallida ni el warning en cada petición del tenant
            Log::warning("reseller limits: {$e->getMessage()}");
            self::redis()->setex(self::OVERRIDES_KEY, 300, json_encode([]));
            return [];
        }

        self::redis()->set(self::OVERRIDES_KEY, json_encode($overrides));

        return $overrides;
    }

    /**
     * Guarda los límites recibidos por API; solo cambia las claves enviadas.
     */
    public static function updateOverrides(array $values): array
    {
        $configuration = Configuration::query()->firstOrFail();

        foreach ($values as $column => $value) {
            $configuration->{$column} = $value;
        }
        $configuration->save();

        $overrides = self::refreshOverrides();

        // al activar un límite el contador y la medición pueden estar viejos o vacíos,
        // porque los comandos no corren mientras el límite está en 0
        if (array_key_exists('limit_documents_monthly', $values) && self::maxMonthlyDocuments() > 0) {
            self::countMonthlyDocuments();
        }
        if (array_key_exists('limit_storage_gb', $values) && self::maxStorageBytes() > 0) {
            self::measureStorage();
        }

        return $overrides;
    }

    /**
     * Límites efectivos y uso, para la API del proveedor.
     */
    public static function summary(): array
    {
        $overrides = self::overrides();
        $source = fn ($column) => ($overrides[$column] ?? null) === null ? 'env' : 'api';

        return [
            'clientes' => [
                'limit' => self::maxClients(),
                'used' => self::totalClients(),
                'source' => $source('limit_clients'),
            ],
            'documentos_mensual' => self::monthlyDocumentsSummary() + ['source' => $source('limit_documents_monthly')],
            'almacenamiento' => self::storageSummary() + ['source' => $source('limit_storage_gb')],
        ];
    }

    /**
     * Máximo de empresas (tenants) de la instalación; 0 desactiva el límite.
     */
    public static function maxClients(): int
    {
        return (int) self::limitValue('limit_clients', 999);
    }

    /**
     * Total de empresas de la instalación. Sin el scope de subadministrador,
     * que solo devolvería las empresas asignadas a quien está logueado.
     */
    public static function totalClients(): int
    {
        return Client::withoutGlobalScope('reseller_subadmin_assigned_clients')->count();
    }

    public static function clientsLimitReached(): bool
    {
        $max = self::maxClients();

        return $max > 0 && self::totalClients() >= $max;
    }

    /**
     * Máximo de documentos tributarios por mes sumando todas las empresas; 0 desactiva el límite.
     */
    public static function maxMonthlyDocuments(): int
    {
        return (int) self::limitValue('limit_documents_monthly', 0);
    }

    /**
     * Un contador por mes calendario: el día 1 arranca una clave nueva en 0 y el límite se libera solo.
     */
    protected static function monthlyDocumentsKey(): string
    {
        return self::DOCUMENTS_KEY . now()->format('Y-m');
    }

    public static function monthlyDocumentsUsed(): int
    {
        return (int) self::redis()->get(self::monthlyDocumentsKey());
    }

    /**
     * Corre antes de insertar cada documento: sin límite configurado no toca Redis.
     */
    public static function monthlyDocumentsLimitReached(): bool
    {
        $max = self::maxMonthlyDocuments();

        return $max > 0 && self::monthlyDocumentsUsed() >= $max;
    }

    /**
     * INCR atómico: varias empresas emitiendo a la vez no pisan el conteo.
     */
    public static function incrementMonthlyDocuments(): void
    {
        if (self::maxMonthlyDocuments() <= 0) return;

        self::redis()->incr(self::monthlyDocumentsKey());
    }

    /**
     * Recuenta el mes en todas las bases de tenant y corrige el contador.
     * Cubre un cache vaciado o documentos creados por fuera de Eloquent.
     */
    public static function countMonthlyDocuments(): int
    {
        $start = now()->startOfMonth();
        $tenancy = app(Environment::class);
        $total = 0;

        foreach (Website::all() as $website) {
            try {
                $tenancy->tenant($website);

                foreach (self::MONTHLY_DOCUMENT_TABLES as $table) {
                    $total += DB::connection('tenant')->table($table)->where('created_at', '>=', $start)->count();
                }
            } catch (\Throwable $e) {
                // una base caída o sin migrar no debe frenar el conteo del resto
                Log::warning("reseller:documents-count {$website->uuid}: {$e->getMessage()}");
            }
        }

        // 40 días: la clave del mes pasado se borra sola
        self::redis()->setex(self::monthlyDocumentsKey(), 40 * 86400, $total);

        return $total;
    }

    /**
     * Resumen para el panel y la API del reseller.
     */
    public static function monthlyDocumentsSummary(): array
    {
        $max = self::maxMonthlyDocuments();
        $used = self::monthlyDocumentsUsed();

        return [
            'limit' => $max,
            'used' => $used,
            'month' => now()->format('Y-m'),
            'exceeded' => $max > 0 && $used >= $max,
        ];
    }

    /**
     * Límite de almacenamiento en bytes; 0 desactiva el límite.
     */
    public static function maxStorageBytes(): int
    {
        return (int) round((float) self::limitValue('limit_storage_gb', 0) * 1024 ** 3);
    }

    /**
     * Carpetas que cuentan para el límite: archivos de cada tenant (pdf, xml, cdr)
     * y public, donde quedan logos, imágenes de productos y adjuntos.
     */
    public static function storagePaths(): array
    {
        return array_values(array_filter([
            storage_path('app/tenancy/tenants'),
            storage_path('app/public'),
        ], 'is_dir'));
    }

    /**
     * Mide el disco y deja el resultado en cache para el middleware.
     * Es costoso: lo corre el comando programado y el panel de almacenamiento, nunca una petición del tenant.
     *
     * @return array{used:int, measured_at:string}
     */
    public static function measureStorage(): array
    {
        $usage = [
            'used' => self::directoriesSize(self::storagePaths()),
            'measured_at' => now()->toDateTimeString(),
        ];

        self::redis()->set(self::STORAGE_KEY, json_encode($usage));

        return $usage;
    }

    /**
     * Última medición guardada, null si aún no se midió.
     */
    public static function storageUsage(): ?array
    {
        $usage = self::redis()->get(self::STORAGE_KEY);

        return $usage ? json_decode($usage, true) : null;
    }

    /**
     * Corre en cada petición del tenant: sin límite configurado no toca Redis.
     */
    public static function storageLimitExceeded(): bool
    {
        $max = self::maxStorageBytes();
        if ($max <= 0) return false;

        $usage = self::storageUsage();

        return $usage !== null && $usage['used'] >= $max;
    }

    /**
     * Resumen para el panel y la API del reseller.
     */
    public static function storageSummary(?array $usage = null): array
    {
        $usage = $usage ?? self::storageUsage();
        $max = self::maxStorageBytes();
        $used = $usage['used'] ?? null;

        return [
            'limit' => $max,
            'used' => $used,
            'measured_at' => $usage['measured_at'] ?? null,
            'exceeded' => $max > 0 && $used !== null && $used >= $max,
        ];
    }

    protected static function redis()
    {
        // con un config:cache anterior al despliegue la conexión limits no existe: se usa
        // default para no romper cada petición; con config:cache al día se usa limits
        return Redis::connection(config('database.redis.limits') ? 'limits' : 'default');
    }

    /**
     * du recorre millones de archivos mucho más rápido que PHP; si no está disponible se recorre a mano.
     */
    protected static function directoriesSize(array $paths): int
    {
        if (empty($paths)) return 0;

        $process = new Process(array_merge(['du', '-sbc'], $paths));
        $process->setTimeout(600);
        $process->run();

        // con -c la última línea es "<bytes>\ttotal"; no se exige exit 0 porque du sale con 1
        // si un archivo se borra mientras mide (PDFs temporales), y el total igual es válido
        if (preg_match('/^(\d+)\s+total\s*$/m', $process->getOutput(), $match)) {
            return (int) $match[1];
        }

        $size = 0;
        foreach ($paths as $path) {
            $files = new RecursiveIteratorIterator(
                new RecursiveDirectoryIterator($path, FilesystemIterator::SKIP_DOTS)
            );
            foreach ($files as $file) {
                if ($file->isFile()) $size += $file->getSize();
            }
        }

        return $size;
    }
}
