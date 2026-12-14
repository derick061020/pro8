<?php

namespace App\Support\ErrorMonitor;

use Hyn\Tenancy\Environment;
use Sentry\Event;
use Sentry\EventHint;
use Sentry\Logs\Log;
use Sentry\Severity;
use Throwable;

/**
 * Etiqueta cada error antes de enviarlo a GlitchTip: producto, nivel (sistema o
 * tenant), severidad (p1-p4), módulo y tenant. Las reglas están en
 * config/error_monitor.php.
 *
 * Nunca debe romper el reporte: ante cualquier fallo propio envía el evento tal cual.
 */
class ErrorClassifier
{
    public const NIVEL_SISTEMA = 'sistema';
    public const NIVEL_TENANT_CODIGO = 'tenant-codigo';
    public const NIVEL_TENANT_CONFIG = 'tenant-config';

    /**
     * Callback `before_send` de Sentry. Devolver null descarta el evento.
     */
    public static function beforeSend(Event $event, ?EventHint $hint = null): ?Event
    {
        try {
            return (new self())->classify($event, $hint?->exception);
        } catch (Throwable) {
            return $event;
        }
    }

    /**
     * Callback `before_send_transaction` (Performance): producto, nivel y tenant
     * para poder filtrar las mediciones por tenant.
     */
    public static function beforeSendTransaction(Event $transaction, ?EventHint $hint = null): ?Event
    {
        try {
            $self = new self();
            $tenant = $self->currentTenant();

            $transaction->setTag('producto', (string) config('error_monitor.product', 'pro9'));
            $transaction->setTag('nivel', $tenant === null ? self::NIVEL_SISTEMA : 'tenant');

            if ($tenant !== null) {
                $transaction->setTag('tenant', $tenant['fqdn']);
            }

            // GlitchTip agrupa Performance solo por nombre de transacción (sin etiquetas):
            // se antepone la instalación para comparar sistemas ("fastura.app /documents").
            $server = (string) config('sentry.server_name', '');
            $name = (string) $transaction->getTransaction();

            if ($server !== '' && $name !== '' && !str_starts_with($name, $server.' ')) {
                $transaction->setTransaction($server.' '.$name);
            }
        } catch (Throwable) {
        }

        return $transaction;
    }

    /** Evita que un log escrito mientras se clasifica otro log vuelva a entrar aquí. */
    private static bool $classifyingLog = false;

    /**
     * Callback `before_send_log` (Logs): mismos datos como atributos del log.
     */
    public static function beforeSendLog(Log $log): ?Log
    {
        if (self::$classifyingLog) {
            return $log;
        }

        self::$classifyingLog = true;

        try {
            $tenant = (new self())->currentTenant();
            $server = (string) config('sentry.server_name', '');

            $log->setAttribute('producto', (string) config('error_monitor.product', 'pro9'));
            $log->setAttribute('nivel', $tenant === null ? self::NIVEL_SISTEMA : 'tenant');

            // GlitchTip arma sus filtros de Logs con estos dos atributos:
            // Service = la instalación (fastura.app...), Host = el tenant o la instalación.
            if ($server !== '') {
                $log->setAttribute('service.name', $server);
            }

            $host = $tenant !== null ? $tenant['fqdn'] : $server;

            if ($host !== '') {
                $log->setAttribute('host.name', $host);
            }

            if ($tenant !== null) {
                $log->setAttribute('tenant', $tenant['fqdn']);
            }
        } catch (Throwable) {
        } finally {
            self::$classifyingLog = false;
        }

        return $log;
    }

    public function classify(Event $event, ?Throwable $exception): ?Event
    {
        $config = config('error_monitor', []);

        if ($exception !== null && $this->isIgnored($exception, $config['ignore'] ?? [])) {
            return null;
        }

        $message = $this->messages($event, $exception);

        if ($this->matchesAny($message, $config['ignore']['messages'] ?? [])) {
            return null;
        }

        $tenant = $this->currentTenant();
        [$module, $areaSeverity] = $this->area($exception, $config['areas'] ?? []);

        $isConfigError = $tenant !== null && $this->matchesAny($message, $config['config_tenant_patterns'] ?? []);

        if ($this->matchesAny($message, $config['p1_patterns'] ?? [])) {
            $severity = 'p1';
        } elseif ($isConfigError) {
            $severity = $config['config_tenant_severity'] ?? 'p4';
        } elseif (($messageSeverity = $this->messageSeverity($message, $config['message_severity'] ?? [])) !== null) {
            $severity = $messageSeverity;
        } else {
            $severity = $areaSeverity ?? ($config['default_severity'] ?? 'p3');
        }

        $nivel = match (true) {
            $tenant === null => self::NIVEL_SISTEMA,
            $isConfigError => self::NIVEL_TENANT_CONFIG,
            default => self::NIVEL_TENANT_CODIGO,
        };

        $event->setTag('producto', (string) ($config['product'] ?? 'pro9'));
        $event->setTag('nivel', $nivel);
        $event->setTag('severidad', $severity);

        if ($module !== null) {
            $event->setTag('modulo', $module);
        }

        if ($tenant !== null) {
            $event->setTag('tenant', $tenant['fqdn']);
            $event->setTag('website_id', (string) $tenant['website_id']);
        }

        if ($userId = $this->userId()) {
            $event->setTag('usuario_id', (string) $userId);
        }

        if ($severity === 'p1') {
            $event->setLevel(Severity::fatal());
        }

        return $event;
    }

    private function isIgnored(Throwable $exception, array $rules): bool
    {
        foreach ($rules['exceptions'] ?? [] as $class) {
            if ($exception instanceof $class) {
                return true;
            }
        }

        $file = str_replace('\\', '/', $exception->getFile());

        foreach ($rules['files'] ?? [] as $name) {
            if (str_ends_with($file, '/'.$name)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Mensajes de la excepción y sus anteriores (una caída de BD suele venir envuelta).
     */
    private function messages(Event $event, ?Throwable $exception): string
    {
        $parts = [];

        for ($e = $exception, $depth = 0; $e !== null && $depth < 5; $e = $e->getPrevious(), $depth++) {
            $parts[] = get_class($e).': '.$e->getMessage();
        }

        if ($parts === []) {
            $parts[] = (string) $event->getMessage();
        }

        return implode("\n", $parts);
    }

    private function matchesAny(string $text, array $patterns): bool
    {
        foreach ($patterns as $pattern) {
            if (@preg_match($pattern, $text) === 1) {
                return true;
            }
        }

        return false;
    }

    /**
     * Severidad del primer patrón de mensaje que coincide (message_severity), o null.
     */
    private function messageSeverity(string $text, array $patterns): ?string
    {
        foreach ($patterns as $pattern => $severity) {
            if (@preg_match($pattern, $text) === 1) {
                return $severity;
            }
        }

        return null;
    }

    /**
     * Primer archivo propio (fuera de vendor) en la traza => [módulo, severidad].
     *
     * @return array{0: ?string, 1: ?string}
     */
    private function area(?Throwable $exception, array $areas): array
    {
        if ($exception === null) {
            return [null, null];
        }

        $base = rtrim(str_replace('\\', '/', base_path()), '/').'/';
        $files = array_merge([$exception->getFile()], array_column($exception->getTrace(), 'file'));

        foreach ($files as $file) {
            $file = str_replace('\\', '/', (string) $file);

            if (!str_starts_with($file, $base)) {
                continue;
            }

            $relative = substr($file, strlen($base));

            if (str_starts_with($relative, 'vendor/')) {
                continue;
            }

            foreach ($areas as $prefix => [$module, $severity]) {
                if (str_starts_with($relative, $prefix)) {
                    if ($module === null && $prefix === 'modules/') {
                        $module = explode('/', $relative)[1] ?? null;
                    }

                    return [$module, $severity];
                }
            }
        }

        return [null, null];
    }

    /**
     * Tenant activo según hyn (petición web, job o tenancy:run). Null = nivel sistema.
     *
     * @return array{fqdn: string, website_id: int|string}|null
     */
    private function currentTenant(): ?array
    {
        try {
            $environment = app(Environment::class);
            $website = $environment->tenant();
        } catch (Throwable) {
            return null;
        }

        if ($website === null) {
            return null;
        }

        try {
            $fqdn = $environment->hostname()?->fqdn;
        } catch (Throwable) {
            $fqdn = null;
        }

        if ($fqdn === null) {
            $fqdn = optional($website->hostnames()->first())->fqdn ?? (string) $website->uuid;
        }

        return ['fqdn' => $fqdn, 'website_id' => $website->id];
    }

    private function userId(): int|string|null
    {
        try {
            return auth()->id();
        } catch (Throwable) {
            return null;
        }
    }
}
