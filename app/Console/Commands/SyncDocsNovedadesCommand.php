<?php

namespace App\Console\Commands;

use App\Services\Docs\GitChangelogSyncService;
use Illuminate\Console\Command;

class SyncDocsNovedadesCommand extends Command
{
    protected $signature = 'docs:sync-novedades 
                            {--ai : Utilizar IA (OpenAI) para redacción comercial amigable}
                            {--limit=50 : Cantidad máxima de commits a analizar}
                            {--dry-run : Simular la sincronización sin modificar archivos}
                            {--status : Ver el estado actual de sincronización}';

    protected $description = 'Sincroniza las novedades de la documentación a partir de los commits de Git';

    public function handle(GitChangelogSyncService $service): int
    {
        if ($this->option('status')) {
            $status = $service->getStatus();
            $this->info('=== Estado de Sincronización de Novedades ===');
            $this->line('Último commit sincronizado: ' . ($status['last_synced_commit'] ?: 'Ninguno'));
            $this->line('Fecha última sincronización: ' . ($status['last_synced_date'] ?: 'Nunca'));
            $this->line('Commits pendientes: ' . $status['pending_count']);
            $this->line('IA Disponible: ' . ($status['has_openai'] ? 'Sí (Modelo: ' . $status['openai_model'] . ')' : 'No'));

            if (!empty($status['pending_commits'])) {
                $this->newLine();
                $this->info('Próximos commits a procesar:');
                foreach ($status['pending_commits'] as $c) {
                    $this->line(" - [{$c['hash']}] {$c['date']}: {$c['subject']}");
                }
            }
            return 0;
        }

        $mode = $this->option('ai') ? 'ai' : 'rules';
        $limit = (int) $this->option('limit');
        $dryRun = (bool) $this->option('dry-run');

        $this->info("Iniciando sincronización (Modo: {$mode}, Límite: {$limit}, Dry-run: " . ($dryRun ? 'Sí' : 'No') . ")...");

        $result = $service->sync($mode, $limit, $dryRun);

        if (!$result['success']) {
            $this->error('Error en la sincronización: ' . ($result['message'] ?? 'Desconocido'));
            return 1;
        }

        $this->info($result['message']);

        if (!empty($result['entries'])) {
            $this->newLine();
            $this->line('Entradas generadas:');
            foreach ($result['entries'] as $entry) {
                $this->line(" • [{$entry['date']}] [{$entry['type']}] [{$entry['module']}] {$entry['text']}");
            }
        }

        return 0;
    }
}
