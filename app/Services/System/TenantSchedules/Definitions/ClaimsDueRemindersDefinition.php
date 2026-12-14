<?php

namespace App\Services\System\TenantSchedules\Definitions;

use App\Services\System\TenantSchedules\DailyScheduleDefinition;
use Modules\ClaimsBook\Models\Tenant\Claim;

/**
 * Aviso diario de reclamos por vencer o vencidos: solo en empresas con reclamos abiertos.
 */
class ClaimsDueRemindersDefinition extends DailyScheduleDefinition
{
    public function command(): string
    {
        return 'claims:due-reminders';
    }

    public function module(): string
    {
        return 'claims_book';
    }

    protected function time(): string
    {
        return '08:00';
    }

    public function watchedModels(): array
    {
        return [Claim::class];
    }

    public function isNeeded(): bool
    {
        return $this->tableExists(Claim::class)
            && Claim::query()->where('is_closed', false)->whereNotNull('due_date')->exists();
    }
}
