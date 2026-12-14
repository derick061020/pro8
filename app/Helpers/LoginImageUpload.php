<?php

namespace App\Helpers;

use DOMDocument;
use DOMXPath;
use Illuminate\Validation\ValidationException;
use Modules\Finance\Helpers\UploadFileHelper;

class LoginImageUpload
{
    public static function validate(string $filename, string $path): void
    {
        $isSvg = strtolower(pathinfo($filename, PATHINFO_EXTENSION)) === 'svg';

        // GD solo procesa imágenes raster; los SVG se validan como XML.
        UploadFileHelper::checkIfValidFile(
            $filename,
            $path,
            !$isSvg,
            null,
            array_merge(UploadFileHelper::getGeneralAllowedFileTypes(), ['image/svg+xml'])
        );

        if (!$isSvg) {
            return;
        }

        $previous = libxml_use_internal_errors(true);
        try {
            $document = new DOMDocument();
            $valid = $document->loadXML(file_get_contents($path), LIBXML_NONET);
            $root = $document->documentElement;

            if (!$valid || !$root || $root->localName !== 'svg'
                || $root->namespaceURI !== 'http://www.w3.org/2000/svg'
                || $document->doctype) {
                self::invalidSvg();
            }

            // Permitir gráficos y animaciones CSS sin scripts ni contenido ejecutable.
            $xpath = new DOMXPath($document);
            foreach ($xpath->query('//*') as $element) {
                if ($element->namespaceURI !== 'http://www.w3.org/2000/svg'
                    || in_array(strtolower($element->localName), [
                        'script', 'foreignobject', 'animate', 'animatetransform',
                        'animatemotion', 'animatecolor', 'set', 'discard',
                    ], true)) {
                    self::invalidSvg();
                }

                foreach ($element->attributes as $attribute) {
                    if (stripos($attribute->localName, 'on') === 0
                        || ($attribute->localName === 'href'
                            && !preg_match('/^#/', trim($attribute->value)))) {
                        self::invalidSvg();
                    }
                }
            }

            // Evitar hojas de estilo externas, importaciones y recursos remotos.
            foreach ($xpath->query('//processing-instruction()') as $instruction) {
                self::invalidSvg();
            }
            $xml = $document->saveXML();
            if (preg_match('/@import/i', $xml)) {
                self::invalidSvg();
            }
            preg_match_all('/url\(([^)]*)\)/i', $xml, $urls);
            foreach ($urls[1] as $url) {
                $url = trim($url, " \t\n\r\0\x0B\"'");
                if (strpos($url, '#') !== 0 && !self::isEmbeddedFont($url)) {
                    self::invalidSvg();
                }
            }
        } finally {
            libxml_clear_errors();
            libxml_use_internal_errors($previous);
        }
    }

    private static function isEmbeddedFont(string $url): bool
    {
        if (!preg_match('~^data:font/(woff2?);base64,([a-zA-Z0-9+/=]+)$~D', $url, $matches)) {
            return false;
        }

        $bytes = base64_decode($matches[2], true);
        $signature = $matches[1] === 'woff2' ? 'wOF2' : 'wOFF';

        return $bytes !== false && strlen($bytes) >= 44 && substr($bytes, 0, 4) === $signature;
    }

    private static function invalidSvg(): void
    {
        throw ValidationException::withMessages([
            'image' => 'El SVG debe ser válido, sin scripts, animaciones SMIL ni recursos externos. Se permiten animaciones CSS y fuentes WOFF/WOFF2 incrustadas.',
        ]);
    }
}
