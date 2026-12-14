<?php

namespace Tests\Feature\Api;

use App\Support\ApiVersion;
use Tests\TestCase;

/**
 * Control de versión de la API para las apps (App\Support\ApiVersion):
 * GET /api/version es público y toda respuesta api/* lleva X-Api-Level.
 */
class ApiVersionTest extends TestCase
{
    public function test_version_responde_sin_token()
    {
        $this->getJson('/api/version')
            ->assertOk()
            ->assertExactJson(['version' => ApiVersion::VERSION, 'api_level' => ApiVersion::LEVEL])
            ->assertHeader('X-Api-Level', (string) ApiVersion::LEVEL);
    }

    public function test_cabecera_presente_en_respuestas_de_error_de_la_api()
    {
        // Ruta protegida sin token: 401, pero igual informa el nivel
        $response = $this->getJson('/api/document/series');

        $this->assertContains($response->status(), [401, 403, 404]);
        $response->assertHeader('X-Api-Level', (string) ApiVersion::LEVEL);
    }
}
