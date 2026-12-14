<?php

namespace App\CoreFacturalo\Helpers\Storage;

use App\CoreFacturalo\WS\Reader\DomCdrReader;
use App\CoreFacturalo\WS\Zip\ZipFileDecompress;
use Illuminate\Support\Facades\Log;

/**
 * Verifica si el CDR de un comprobante vive en el sistema y fue aceptado por Sunat.
 * Se usa en los validadores: si Sunat responde que el CPE no existe pero tenemos
 * su constancia de recepción, no se debe cambiar el estado a registrado.
 */
trait CdrInSystem
{
    use StorageDocument;

    /**
     * El CDR existe, corresponde al comprobante (serie-número) y su código es de aceptación
     * (0 o >= 4000 con observaciones).
     *
     * @param  \App\Models\Tenant\Document $document
     * @return bool
     */
    public function hasAcceptedCdrInSystem($document)
    {
        if (empty($document->filename)) return false;
        if (!$this->existFileInStorage($document->filename, 'cdr')) return false;

        try {
            $zip_content = $this->getStorage($document->filename, 'cdr');

            $files = (new ZipFileDecompress())->decompress($zip_content, function ($filename) {
                return strtolower(pathinfo($filename, PATHINFO_EXTENSION)) === 'xml';
            });
            if (count($files) === 0) return false;

            $cdr = (new DomCdrReader())->getCdrResponse($files[0]['content']);

            return $this->cdrBelongsToDocument($cdr->getId(), $document) && $cdr->isAccepted();
        } catch (\Throwable $e) {
            Log::warning('No se pudo leer el CDR de '.$document->filename.': '.$e->getMessage());
            return false;
        }
    }

    /**
     * El ReferenceID del CDR (ej. F001-10409) debe coincidir con la serie y número del comprobante
     */
    private function cdrBelongsToDocument($reference_id, $document)
    {
        $parts = explode('-', (string) $reference_id);
        if (count($parts) !== 2) return false;

        return strtoupper($parts[0]) === strtoupper($document->series)
            && (int) $parts[1] === (int) $document->number;
    }
}
