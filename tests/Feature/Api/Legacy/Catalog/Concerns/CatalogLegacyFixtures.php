<?php

namespace Tests\Feature\Api\Legacy\Catalog\Concerns;

use App\Models\Tenant\Person;
use App\Models\Tenant\User;
use Illuminate\Support\Str;

/**
 * Fixtures de los tests de la API anterior de catálogo (personas, productos,
 * inventario). Se usa en clases que extienden CrudApiTestCase.
 */
trait CatalogLegacyFixtures
{
    /**
     * Petición multipart (form-data) con el token del usuario, como la envía la app.
     */
    protected function apiMultipart(string $uri, array $data, ?User $user = null)
    {
        $this->app['auth']->forgetGuards();

        $user = $user ?: $this->admin;

        return $this->withHeaders([
            'Authorization' => 'Bearer ' . $user->api_token,
            'Accept' => 'application/json',
        ])->post('/api/' . ltrim($uri, '/'), $data);
    }

    /**
     * Cliente o proveedor con un nombre único que se puede buscar.
     */
    protected function newPerson(string $type = 'customers', array $attributes = []): Person
    {
        return Person::create(array_merge([
            'type' => $type,
            'identity_document_type_id' => '6',
            'number' => '20' . random_int(100000000, 999999999),
            'name' => 'TEST PERSONA ' . Str::upper(Str::random(8)),
            'country_id' => 'PE',
            'address' => 'AV. PRUEBA 123',
            'enabled' => true,
        ], $attributes))->fresh();
    }

    /**
     * Mueve un usuario a otro establecimiento (la sesión del token lo lee de BD).
     */
    protected function moveUserTo(User $user, int $establishment_id): User
    {
        $user->forceFill(['establishment_id' => $establishment_id])->save();

        return $user->fresh();
    }

    /**
     * Ids de una colección de la respuesta.
     */
    protected function idsOf($rows): array
    {
        return collect($rows)->pluck('id')->map(fn ($id) => (int) $id)->all();
    }
}
