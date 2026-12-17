<?php

namespace App\Console\Commands;

use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Schema;
use Modules\Hotel\Services\HotelWhatsappNotifier;

/**
 * Recordatorios del hotel por WhatsApp en todas las empresas (Configuración → Hotel):
 * reserva del día siguiente y aviso de hora de salida. Lo que ya se envió queda en
 * hotel_whatsapp_logs y no se repite.
 */
class HotelWhatsappRemindersCommand extends Command
{
    protected $signature = 'hotel:whatsapp-reminders {--forzar : ignora la espera mínima entre ejecuciones}';

    protected $description = 'Hotel: recordatorios de reserva y de hora de salida por WhatsApp';

    private const MIN_INTERVAL = 240;

    public function handle()
    {
        // El cron dispara schedule:run varias veces por minuto (una por empresa):
        // solo trabaja la primera ejecución cada 4 minutos.
        $lock = fopen(storage_path('framework/hotel-whatsapp-reminders.lock'), 'c+');
        if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) {
            return 0;
        }
        $last = (int) trim((string) stream_get_contents($lock));
        if ($last && time() - $last < self::MIN_INTERVAL && !$this->option('forzar')) {
            flock($lock, LOCK_UN);

            return 0;
        }
        ftruncate($lock, 0);
        rewind($lock);
        fwrite($lock, (string) time());
        fflush($lock);

        $environment = app(Environment::class);
        foreach (Website::query()->orderBy('id')->get() as $website) {
            try {
                $environment->tenant($website);
                if (!Schema::connection('tenant')->hasTable('hotel_whatsapp_logs')
                    || !Schema::connection('tenant')->hasColumn('configurations', 'hotel_settings')) {
                    continue;
                }
                $notifier = new HotelWhatsappNotifier();
                $reservations = $notifier->reservationReminders();
                $checkouts = $notifier->checkoutReminders();
                $cleanings = $notifier->pendingCleanings();
                if ($reservations || $checkouts || $cleanings) {
                    $this->line('[' . now()->format('Y-m-d H:i') . "] {$website->uuid}: reservas {$reservations}, salidas {$checkouts}, limpiezas pendientes {$cleanings}");
                }
            } catch (\Throwable $e) {
                $this->line("  {$website->uuid}: ERROR " . $e->getMessage());
                report($e);
            }
        }

        flock($lock, LOCK_UN);
        fclose($lock);

        return 0;
    }
}
