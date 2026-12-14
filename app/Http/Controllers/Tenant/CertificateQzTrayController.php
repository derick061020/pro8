<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Modules\Store\Helpers\StorageHelper;

/**
 * Firma de impresión directa con QZ Tray.
 *
 * La ficha de configuración (subir, descargar y eliminar certificados) se
 * retiró. Se conservan estos dos endpoints porque public/js/sign-message.js
 * los consulta en cada impresión: si la empresa subió certificados propios se
 * siguen usando; si no, responden vacío y QZ usa el certificado por defecto.
 */
class CertificateQzTrayController extends Controller
{
    public function private()
    {
        return (new StorageHelper())->contentCertificaQzPrivate();
    }

    public function digital()
    {
        return (new StorageHelper())->contentCertificaQzDigital();
    }
}
