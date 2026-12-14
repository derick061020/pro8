<?php

namespace App\Exports;

class VoidedDocumentMark
{
    public static function label($stateTypeId, $documentTypeId = null, $instanceType = null)
    {
        if ((string) $stateTypeId !== '11') {
            return '';
        }

        $feminine = in_array((string) $documentTypeId, ['03', '07', '08'], true)
            || $instanceType === 'sale_note';

        return $feminine ? 'anulada' : 'anulado';
    }

    public static function suffix($stateTypeId, $documentTypeId = null, $instanceType = null)
    {
        $label = self::label($stateTypeId, $documentTypeId, $instanceType);

        return $label === '' ? '' : ' (' . $label . ')';
    }
}
