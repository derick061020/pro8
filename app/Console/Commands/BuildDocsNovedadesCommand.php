<?php

namespace App\Console\Commands;

use App\Services\Docs\NovedadesBuilder;
use Illuminate\Console\Command;

class BuildDocsNovedadesCommand extends Command
{
    protected $signature = 'docs:novedades-build';

    protected $description = 'Regenera las páginas de Novedades (portada, destacados, meses y módulos) desde resources/docs/novedades/_data';

    public function handle(NovedadesBuilder $builder): int
    {
        $result = $builder->build();

        $this->info("Novedades generadas: {$result['changes']} cambios, {$result['months']} meses y {$result['modules']} módulos.");

        return 0;
    }
}
