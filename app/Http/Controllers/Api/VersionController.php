<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\ApiVersion;

/**
 * GET /api/version: público y sin tenant, la app lo consulta antes del login
 * para saber si el servidor es compatible (ver App\Support\ApiVersion).
 */
class VersionController extends Controller
{
    public function __invoke()
    {
        return response()->json([
            'version' => ApiVersion::VERSION,
            'api_level' => ApiVersion::LEVEL,
        ]);
    }
}
