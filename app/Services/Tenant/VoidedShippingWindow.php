<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Document;
use Carbon\Carbon;

/**
 * Plazo de envío de la comunicación de baja (RA) configurado en
 * Configuración > Contable > "Restringir envío de comunicación de baja":
 * si está activo, un documento cuya fecha de emisión supere
 * shipping_time_days_voided días respecto a la fecha de la baja no se anula.
 *
 * Es la única regla para todos los canales que generan y envían una baja de
 * factura (web, API y Sync), para que ninguno la salte.
 */
class VoidedShippingWindow
{
    /**
     * @param  iterable  $documentIds  ids de los documentos a dar de baja
     * @param  mixed     $voidedDateOfIssue  fecha de emisión de la baja (hoy si es null)
     * @return string|null  mensaje de error, o null si todos están dentro del plazo
     */
    public static function check(iterable $documentIds, $voidedDateOfIssue = null): ?string
    {
        $configuration = Configuration::select('restrict_voided_send', 'shipping_time_days_voided')->firstOrFail();

        if (!$configuration->restrict_voided_send) {
            return null;
        }

        $date = $voidedDateOfIssue ? Carbon::parse($voidedDateOfIssue) : Carbon::now();
        $days = (int) $configuration->shipping_time_days_voided;

        foreach ($documentIds as $documentId) {
            $document = Document::whereFilterWithOutRelations()->select('date_of_issue')->findOrFail($documentId);

            if ($days - $document->getDiffInDaysDateOfIssue($date) < 0) {
                return "El documento excede los {$days} días válidos para ser anulado.";
            }
        }

        return null;
    }
}
