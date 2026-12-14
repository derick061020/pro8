<?php

namespace App\Services\Docs;

use App\Models\System\Configuration;
use App\Models\Tenant\Configuration as TenantConfiguration;
use Hyn\Tenancy\Contracts\CurrentHostname;

class DocsBranding
{
    private ?array $resolved = null;

    public function resolve(): array
    {
        if ($this->resolved !== null) {
            return $this->resolved;
        }

        $name = config('app.name') ?: 'Documentación';
        $logo = null;
        $configuration = null;

        try {
            $configuration = Configuration::first();
            if ($configuration && $configuration->login && !empty($configuration->login->logo)) {
                $logo = $configuration->login->logo;
            }
        } catch (\Throwable $e) {
            $configuration = null;
        }

        if (!$logo && file_exists(public_path('theme/logo.svg'))) {
            $logo = asset('theme/logo.svg');
        }

        $enabled = $this->publicDocsEnabled($configuration);

        $this->resolved = [
            'name' => $name,
            'logo' => $logo,
            'enabled' => $enabled,
            'app_enabled' => $enabled && $this->tenantAllowsApp(),
        ];

        return $this->resolved;
    }

    public function isEnabled(): bool
    {
        return $this->resolve()['enabled'];
    }

    public function isAppEnabled(): bool
    {
        return $this->resolve()['app_enabled'];
    }

    public function isTenantHost(): bool
    {
        try {
            return app(CurrentHostname::class) !== null;
        } catch (\Throwable $e) {
            return false;
        }
    }

    private function publicDocsEnabled(?Configuration $configuration): bool
    {
        if (!$configuration) {
            return true;
        }

        if (!array_key_exists('enable_public_docs', $configuration->getAttributes())) {
            return true;
        }

        return (bool) $configuration->enable_public_docs;
    }

    private function tenantAllowsApp(): bool
    {
        if (!$this->isTenantHost()) {
            return true;
        }

        try {
            $configuration = TenantConfiguration::first();
            if (!$configuration) {
                return true;
            }
            if (!array_key_exists('enable_public_docs', $configuration->getAttributes())) {
                return true;
            }

            return (bool) $configuration->enable_public_docs;
        } catch (\Throwable $e) {
            return true;
        }
    }
}
