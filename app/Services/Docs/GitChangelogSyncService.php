<?php

namespace App\Services\Docs;

use App\Models\System\Configuration;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Symfony\Component\Process\Process;

class GitChangelogSyncService
{
    private string $stateFilePath;

    public function __construct(private NovedadesBuilder $builder)
    {
        $this->stateFilePath = storage_path('app/docs_last_synced_commit.json');
    }

    /**
     * Obtiene el estado actual de sincronización
     */
    public function getStatus(): array
    {
        $state = $this->loadState();
        $lastCommit = $state['last_commit'] ?? null;
        $lastDate = $state['last_date'] ?? null;

        $pendingCommits = $this->fetchCommitsSince($lastCommit, 50);

        return [
            'last_synced_commit' => $lastCommit,
            'last_synced_date' => $lastDate,
            'pending_count' => count($pendingCommits),
            'pending_commits' => array_slice($pendingCommits, 0, 10),
            'has_openai' => !empty($this->getOpenAiKey()),
            'openai_model' => $this->getOpenAiModel(),
        ];
    }

    /**
     * Ejecuta la sincronización
     *
     * @param string $mode 'rules' o 'ai'
     * @param int $limit Límite de commits a procesar
     * @param bool $dryRun Si es true, solo simula
     * @return array
     */
    public function sync(string $mode = 'rules', int $limit = 50, bool $dryRun = false): array
    {
        $state = $this->loadState();
        $lastCommit = $state['last_commit'] ?? null;

        $commits = $this->fetchCommitsSince($lastCommit, $limit);

        // Los días que ya están en los datos se cargaron antes (a mano o en otra sincronización):
        // solo se agregan commits de fechas posteriores para no duplicar cambios con otra redacción.
        $latestDate = $this->builder->changes(true)[0]['date'] ?? null;
        $pending = array_values(array_filter($commits, fn ($commit) => $latestDate === null || $commit['date'] > $latestDate));

        if (empty($pending)) {
            if (!$dryRun && !empty($commits)) {
                $this->saveState([
                    'last_commit' => $commits[0]['hash'],
                    'last_date' => Carbon::now()->toDateTimeString(),
                    'total_synced' => $state['total_synced'] ?? 0,
                ]);
            }

            return [
                'success' => true,
                'message' => 'No hay commits pendientes por sincronizar.',
                'processed_count' => 0,
                'entries' => [],
            ];
        }

        $entries = ($mode === 'ai' && !empty($this->getOpenAiKey()))
            ? $this->processWithAi($pending)
            : $this->processWithRules($pending);

        $added = 0;
        if (!$dryRun) {
            $added = $this->builder->append($entries);
            $this->builder->build();

            $this->saveState([
                'last_commit' => $commits[0]['hash'],
                'last_date' => Carbon::now()->toDateTimeString(),
                'total_synced' => ($state['total_synced'] ?? 0) + $added,
            ]);
        }

        return [
            'success' => true,
            'message' => 'Sincronización completada con éxito (' . count($pending) . ' commits procesados, ' . ($dryRun ? count($entries) : $added) . ' novedades agregadas).',
            'processed_count' => count($pending),
            'mode' => $mode,
            'entries' => $entries,
        ];
    }

    /**
     * Lee commits de git usando Symfony Process
     */
    public function fetchCommitsSince(?string $sinceHash = null, int $limit = 50): array
    {
        $range = 'HEAD';
        if (!empty($sinceHash)) {
            // Verificar si el commit existe en el historial local
            $checkProcess = new Process(['git', 'cat-file', '-e', $sinceHash], base_path());
            $checkProcess->run();
            if ($checkProcess->isSuccessful()) {
                $range = "{$sinceHash}..HEAD";
            }
        }

        $cmd = [
            'git',
            'log',
            '--no-merges',
            "-n{$limit}",
            '--date=short',
            '--pretty=format:%h|%ad|%s',
            $range,
        ];

        $process = new Process($cmd, base_path());
        $process->run();

        if (!$process->isSuccessful()) {
            return [];
        }

        $output = trim($process->getOutput());
        if ($output === '') {
            return [];
        }

        $lines = explode("\n", $output);
        $filtered = [];

        foreach ($lines as $line) {
            $parts = explode('|', $line, 3);
            if (count($parts) < 3) {
                continue;
            }

            $hash = trim($parts[0]);
            $date = trim($parts[1]);
            $subject = trim($parts[2]);

            if ($this->shouldIgnoreCommit($subject)) {
                continue;
            }

            $filtered[] = [
                'hash' => $hash,
                'date' => $date,
                'subject' => $subject,
            ];
        }

        return $filtered;
    }

    /**
     * Evalúa si el mensaje de commit debe ignorarse
     */
    public function shouldIgnoreCommit(string $subject): bool
    {
        $subjectLower = mb_strtolower($subject);

        $ignoreRegexes = [
            '/^merge\b/i',
            '/^(build|dist|bundle|compile|mix|vite)\b/i',
            '/assets? (build|compilados?|bundle)/i',
            '/fix.*(asset|css|style|lint)/i',
            '/^(chore|wip|test|bump)\b/i',
            '/^(docs|revert)\b/i',
            '/^edit\s+\S+\.\w+$/i',
            '/package(-lock)?\.json/i',
            '/vendor\//i',
            '/subida de cambios/i',
            '/cambios varios/i',
        ];

        foreach ($ignoreRegexes as $regex) {
            if (preg_match($regex, $subjectLower)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Procesamiento mediante reglas fijas: un cambio por commit, con tipo y módulo.
     */
    private function processWithRules(array $commits): array
    {
        $entries = [];
        foreach ($commits as $commit) {
            $entry = $this->entryFromCommit($commit['subject']);
            if ($entry !== null) {
                $entries[] = ['date' => $commit['date']] + $entry;
            }
        }

        return $entries;
    }

    /**
     * Convierte un commit convencional (feat(scope): texto) en un cambio de Novedades.
     */
    private function entryFromCommit(string $subject): ?array
    {
        $type = 'tweak';
        $scope = '';
        $desc = $subject;

        if (preg_match('/^(feat|fix|refactor|perf|style|docs)\s*(?:\((.*?)\))?!?:\s*(.*)$/i', $subject, $matches)) {
            $type = match (strtolower($matches[1])) {
                'feat' => 'new',
                'fix' => 'fix',
                default => 'tweak',
            };
            $scope = trim($matches[2] ?? '');
            $desc = trim($matches[3] ?? '');
        } elseif (preg_match('/^([a-z]+):\s*(.*)$/i', $subject, $matches)) {
            $desc = trim($matches[2]);
        }

        $desc = rtrim(trim($desc), '.');
        if ($desc === '') {
            return null;
        }

        return [
            'type' => $type,
            'module' => $this->builder->guessModule($desc, $scope),
            'text' => mb_strtoupper(mb_substr($desc, 0, 1)) . mb_substr($desc, 1),
        ];
    }

    /**
     * Procesa con OpenAI si está configurado: redacta cada cambio para el usuario final.
     */
    private function processWithAi(array $commits): array
    {
        $apiKey = $this->getOpenAiKey();
        $model = $this->getOpenAiModel() ?: 'gpt-4o-mini';

        if (empty($apiKey)) {
            return $this->processWithRules($commits);
        }

        $systemPrompt = "Eres un redactor técnico de producto para un sistema SaaS de Facturación Electrónica en Perú.\n"
            . "Transformas commits de Git en novedades claras para los usuarios finales.\n"
            . "Reglas estrictas:\n"
            . "1. Responde ÚNICAMENTE un arreglo JSON válido, sin bloques de código markdown.\n"
            . "2. Cada elemento es {\"date\": \"YYYY-MM-DD\", \"type\": \"new|tweak|fix\", \"text\": \"...\"}: new = función nueva, tweak = mejora, fix = corrección.\n"
            . "3. text es una sola frase corta (máximo 12 palabras), en español de Perú, sin punto final, sin emojis y tratando al usuario de tú.\n"
            . "4. Omite nombres de variables, rutas de código, refactors internos y cambios que el usuario no nota.\n"
            . "5. Une en un solo elemento los commits del mismo día que describen el mismo cambio.";

        $userPrompt = "Convierte estos commits en novedades:\n" . json_encode($commits, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

        try {
            $response = Http::withToken($apiKey)
                ->timeout(60)
                ->post('https://api.openai.com/v1/chat/completions', [
                    'model' => $model,
                    'messages' => [
                        ['role' => 'system', 'content' => $systemPrompt],
                        ['role' => 'user', 'content' => $userPrompt],
                    ],
                    'temperature' => 0.2,
                ]);

            if ($response->successful()) {
                $rawContent = trim($response->json('choices.0.message.content', ''));
                $rawContent = preg_replace('/^```(?:json)?\s*/i', '', $rawContent);
                $rawContent = preg_replace('/\s*```$/', '', $rawContent);
                $decoded = json_decode($rawContent, true);

                if (is_array($decoded) && !empty($decoded)) {
                    $entries = [];
                    foreach ($decoded as $item) {
                        if (!is_array($item) || empty($item['date']) || empty($item['text'])) {
                            continue;
                        }
                        $text = rtrim(trim((string) $item['text']), '.');
                        $entries[] = [
                            'date' => (string) $item['date'],
                            'type' => in_array($item['type'] ?? '', ['new', 'tweak', 'fix'], true) ? $item['type'] : 'tweak',
                            'module' => $this->builder->guessModule($text),
                            'text' => $text,
                        ];
                    }
                    if ($entries) {
                        return $entries;
                    }
                }
            }
        } catch (\Throwable $e) {
            // Fallback a reglas fijas si falla la IA
        }

        return $this->processWithRules($commits);
    }

    private function getOpenAiKey(): ?string
    {
        $config = Configuration::first();
        return $config->openai_api_key ?? config('services.openai.key') ?? env('OPENAI_API_KEY');
    }

    private function getOpenAiModel(): ?string
    {
        $config = Configuration::first();
        return $config->openai_model ?? 'gpt-4o-mini';
    }

    private function loadState(): array
    {
        if (File::exists($this->stateFilePath)) {
            $json = json_decode(File::get($this->stateFilePath), true);
            return is_array($json) ? $json : [];
        }
        return [];
    }

    private function saveState(array $state): void
    {
        File::put($this->stateFilePath, json_encode($state, JSON_PRETTY_PRINT));
    }
}
