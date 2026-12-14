<?php
namespace App\CoreFacturalo\Helpers\Xml;

class XmlFormat
{
    public static function format($xml, $formatOutput = TRUE, $declaration = TRUE)
    {
        $sxe = ($xml instanceof \SimpleXMLElement) ? $xml : simplexml_load_string($xml);
        $domElement = dom_import_simplexml($sxe);
        $domDocument = $domElement->ownerDocument;
        $domDocument->preserveWhiteSpace = false;
        $domDocument->formatOutput = (bool)$formatOutput;
        $domDocument->loadXML($sxe->asXML(), LIBXML_NOBLANKS);

        return (bool)$declaration ? $domDocument->saveXML() : $domDocument->saveXML($domDocument->documentElement);
    }

    /**
     * Texto listo para ir crudo ({!! !!}) dentro de <![CDATA[...]]>.
     * Dentro de CDATA cualquier simbolo es valido (", /, &, <, '...); solo se
     * quitan los caracteres de control que XML prohibe y se parte "]]>",
     * que cerraria el CDATA antes de tiempo.
     */
    public static function cdata($text)
    {
        $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', (string) $text);

        return str_replace(']]>', ']]]]><![CDATA[>', $text);
    }
}