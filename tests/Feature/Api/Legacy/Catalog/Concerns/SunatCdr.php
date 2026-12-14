<?php

namespace Tests\Feature\Api\Legacy\Catalog\Concerns;

use App\CoreFacturalo\WS\Zip\ZipFly;

/**
 * CDR (ApplicationResponse) comprimido como lo devuelve SUNAT, para el
 * WsClient falso de SunatSoapFakes.
 */
class SunatCdr
{
    public static function zip(string $reference, string $code = '0', string $description = 'Aceptado en pruebas'): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'
            . '<ar:ApplicationResponse xmlns:ar="urn:oasis:names:specification:ubl:schema:xsd:ApplicationResponse-2"'
            . ' xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"'
            . ' xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">'
            . '<cbc:ID>' . time() . '</cbc:ID>'
            . '<cac:DocumentResponse><cac:Response>'
            . '<cbc:ReferenceID>' . htmlspecialchars($reference) . '</cbc:ReferenceID>'
            . '<cbc:ResponseCode>' . $code . '</cbc:ResponseCode>'
            . '<cbc:Description>' . htmlspecialchars($description) . '</cbc:Description>'
            . '</cac:Response></cac:DocumentResponse>'
            . '</ar:ApplicationResponse>';

        return (new ZipFly())->compress('R-' . $reference . '.xml', $xml);
    }
}
