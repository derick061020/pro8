<?php

namespace App\CoreFacturalo\Requests\Web\Validation;

use App\CoreFacturalo\Requests\Api\Validation\Functions as ApiFunctions;
use App\Models\Tenant\Document;
use Exception;

class DocumentValidation
{
    public static function validation($inputs) {
        $series = Functions::findSeries($inputs);
        $inputs['series'] = $series->number;
        unset($inputs['series_id']);

        $inputs = self::externalAffectedDocument($inputs);

        // Serie F solo modifica facturas y serie B solo boletas (notas de crédito/débito).
        ApiFunctions::validateNoteSeriesAffectedDocument($inputs);

        Functions::DNI($inputs);
        Functions::identityDocumentTypeInvoice($inputs);

        return $inputs;
    }

    /**
     * Nota de un comprobante emitido en otro sistema: sin affected_document_id, el
     * comprobante afectado llega en data_affected_document (tipo, serie y número),
     * que es lo que el XML informa en BillingReference.
     *
     * @param array $inputs
     * @return array
     * @throws Exception
     */
    private static function externalAffectedDocument($inputs)
    {
        if (!in_array($inputs['document_type_id'] ?? null, ['07', '08'], true)
            || !empty($inputs['affected_document_id'])) {
            return $inputs;
        }

        $data = $inputs['data_affected_document'] ?? null;

        if (empty($data)) {
            throw new Exception('Debe ingresar el comprobante afectado por la nota.');
        }

        $document_type_id = (string) data_get($data, 'document_type_id');
        $series = strtoupper(trim((string) data_get($data, 'series')));
        $number = trim((string) data_get($data, 'number'));

        if (!in_array($document_type_id, ['01', '03'], true)) {
            throw new Exception('El comprobante afectado debe ser una factura o una boleta de venta.');
        }

        // serie electrónica (F001/B001) o de contingencia (numérica de 4 dígitos)
        $prefix = ($document_type_id === '01') ? 'F' : 'B';

        if (!preg_match('/^(' . $prefix . '[A-Z0-9]{3}|\d{4})$/', $series)) {
            throw new Exception("La serie {$series} del comprobante afectado no es válida: debe tener 4 caracteres y empezar con {$prefix} (o ser numérica de contingencia).");
        }

        if (!preg_match('/^\d{1,8}$/', $number) || (int) $number <= 0) {
            throw new Exception('El número del comprobante afectado debe ser un entero de hasta 8 dígitos.');
        }

        $number = (int) $number;

        // si el comprobante existe en el sistema, la nota se emite desde el listado
        $internal = Document::where('document_type_id', $document_type_id)
            ->where('series', $series)
            ->where('number', $number)
            ->exists();

        if ($internal) {
            throw new Exception("El comprobante {$series}-{$number} fue emitido en este sistema: genere la nota desde el listado de comprobantes (opción Nota).");
        }

        // fecha de emisión del comprobante: opcional, solo informativa
        $date_of_issue = data_get($data, 'date_of_issue');

        if ($date_of_issue) {
            $date = \DateTime::createFromFormat('Y-m-d', $date_of_issue);

            if (!$date || $date->format('Y-m-d') !== $date_of_issue) {
                throw new Exception('La fecha de emisión del comprobante afectado no es válida.');
            }

            if (!empty($inputs['date_of_issue']) && $date_of_issue > $inputs['date_of_issue']) {
                throw new Exception('La fecha de emisión del comprobante afectado no puede ser posterior a la de la nota.');
            }
        }

        $inputs['affected_document_id'] = null;
        $inputs['data_affected_document'] = array_filter([
            'document_type_id' => $document_type_id,
            'series' => $series,
            'number' => $number,
            'date_of_issue' => $date_of_issue ?: null,
        ], fn ($value) => !is_null($value));

        return $inputs;
    }
}
