<?php

namespace App\Console\Commands;

use App\Support\ResellerLimits;
use Illuminate\Console\Command;

/**
 * Mide el almacenamiento de toda la instalación para el límite del reseller.
 *
 * El middleware locked.tenant solo lee el resultado en cache; al borrar archivos
 * (desde el panel o directo en la carpeta) el bloqueo se levanta en la siguiente medición.
 */
class MeasureResellerStorageCommand extends Command
{
    protected $signature = 'reseller:storage-measure';

    protected $description = 'Mide el almacenamiento usado por las empresas para el límite del reseller';

    public function handle()
    {
        // sin límite no hay nada que vigilar; se evita recorrer el disco cada 10 min
        if (ResellerLimits::maxStorageBytes() <= 0) {
            $this->info('LIMITE_ALMACENAMIENTO_GB sin configurar, no se mide');
            return 0;
        }

        $summary = ResellerLimits::storageSummary(ResellerLimits::measureStorage());

        $this->info(sprintf(
            '[%s] usado: %s bytes, límite: %s, excedido: %s',
            $summary['measured_at'],
            $summary['used'],
            $summary['limit'] > 0 ? $summary['limit'] . ' bytes' : 'sin límite',
            $summary['exceeded'] ? 'sí' : 'no'
        ));

        return 0;
    }
}
