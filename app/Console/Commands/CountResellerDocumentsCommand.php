<?php

namespace App\Console\Commands;

use App\Support\ResellerLimits;
use Illuminate\Console\Command;

/**
 * Recuenta los documentos tributarios del mes en todas las empresas.
 *
 * Los eventos de emisión llevan el contador al día en Redis; esto lo corrige si el
 * cache se vació o hubo documentos insertados sin pasar por Eloquent.
 */
class CountResellerDocumentsCommand extends Command
{
    protected $signature = 'reseller:documents-count';

    protected $description = 'Recuenta los documentos tributarios del mes para el límite del reseller';

    public function handle()
    {
        // sin límite no hay nada que vigilar; se evita entrar a cada base
        if (ResellerLimits::maxMonthlyDocuments() <= 0) {
            $this->info('LIMITE_DOCUMENTOS_MENSUAL sin configurar, no se cuenta');
            return 0;
        }

        ResellerLimits::countMonthlyDocuments();
        $summary = ResellerLimits::monthlyDocumentsSummary();

        $this->info(sprintf(
            '[%s] mes %s: %d documentos, límite: %d, excedido: %s',
            now()->toDateTimeString(),
            $summary['month'],
            $summary['used'],
            $summary['limit'],
            $summary['exceeded'] ? 'sí' : 'no'
        ));

        return 0;
    }
}
