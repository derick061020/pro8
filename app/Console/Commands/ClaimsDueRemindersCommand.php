<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Modules\ClaimsBook\Jobs\SendClaimAssignedEmail;
use Modules\ClaimsBook\Models\Tenant\Claim;

/**
 * Avisa al responsable de cada reclamo abierto cuando está por vencer el plazo de
 * 15 días hábiles y cuando ya venció. Corre una vez al día por empresa (tenant_schedules).
 *
 * Para no repetir avisos: "por vencer" solo el día en que quedan exactamente N días hábiles
 * (claimsbook.due_reminder_days) y "vencido" el primer día de atraso y luego cada 7 días.
 */
class ClaimsDueRemindersCommand extends Command
{
    protected $signature = 'claims:due-reminders';

    protected $description = 'Avisa al responsable los reclamos por vencer y vencidos del libro de reclamaciones';

    public function handle()
    {
        $days = max(1, (int) config('claimsbook.due_reminder_days', 3));
        $sent = 0;

        Claim::query()
            ->where('is_closed', false)
            ->whereNotNull('due_date')
            ->whereNotNull('assigned_user_id')
            // Margen holgado: N días hábiles caben en 3N calendario aun con feriados
            ->whereDate('due_date', '<=', now()->addDays($days * 3 + 7))
            ->orderBy('id')
            ->chunk(200, function ($claims) use ($days, &$sent) {
                foreach ($claims as $claim) {
                    $reminder = static::reminderFor($claim, $days);
                    if ($reminder) {
                        dispatch(new SendClaimAssignedEmail($claim->id, $reminder));
                        $sent++;
                    }
                }
            });

        $this->info("Avisos de vencimiento de reclamos encolados: {$sent}");

        return self::SUCCESS;
    }

    public static function reminderFor(Claim $claim, int $days): ?string
    {
        $overdue = $claim->overdueDays();
        if ($overdue > 0) {
            return ($overdue === 1 || $overdue % 7 === 0) ? 'overdue' : null;
        }

        $remaining = $claim->getCollectionData()['remaining_business_days'];

        return $remaining === $days ? 'due_soon' : null;
    }
}
