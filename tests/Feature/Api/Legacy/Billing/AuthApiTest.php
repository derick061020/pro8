<?php

namespace Tests\Feature\Api\Legacy\Billing;

use App\Models\Tenant\User;

/**
 * Login de la app, cambio de establecimiento y series por establecimiento
 * (carpetas 0, 1 y 2 de la colección Postman).
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=512M vendor/bin/phpunit tests/Feature/Api/Legacy/Billing/AuthApiTest.php
 */
class AuthApiTest extends LegacyBillingTestCase
{
    public function test_login_devuelve_el_token_y_la_configuracion()
    {
        $user = $this->makeUser('seller');
        $user->password = bcrypt('clave-de-prueba');
        $user->save();

        $this->app['auth']->forgetGuards();
        $response = $this->withHeaders(['Accept' => 'application/json'])
            ->postJson('/api/login', ['email' => $user->email, 'password' => 'clave-de-prueba'])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('token', $user->api_token)
            ->assertJsonPath('email', $user->email)
            ->assertJsonPath('sellerId', $user->id)
            ->assertJsonPath('establishment_id', $user->establishment_id)
            ->assertJsonStructure(['api_level', 'ruc', 'company' => ['name', 'business_turn'], 'app_configuration', 'pdf_configuration' => ['bank_accounts']]);

        // El token sirve para la API
        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer ' . $response->json('token'), 'Accept' => 'application/json'])
            ->getJson('/api/document/series')->assertOk();
    }

    public function test_login_con_clave_incorrecta()
    {
        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Accept' => 'application/json'])
            ->postJson('/api/login', ['email' => $this->user->email, 'password' => 'otra-clave'])
            ->assertOk()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'No Autorizado')
            ->assertJsonMissing(['token' => $this->user->api_token]);
    }

    public function test_cambiar_el_establecimiento_del_usuario()
    {
        [$establishment] = $this->shiftedEstablishment();

        $this->api('POST', 'establishments/change-user', ['establishment_id' => $establishment->id], $this->user)
            ->assertOk()->assertJsonPath('success', true);
        $this->assertSame($establishment->id, (int) User::find($this->user->id)->establishment_id);

        $this->api('POST', 'establishments/change-user', ['establishment_id' => 999999999], $this->user)->assertStatus(422);
        $this->api('POST', 'establishments/change-user', [], $this->user)->assertStatus(422);
        $this->assertSame($establishment->id, (int) User::find($this->user->id)->establishment_id);
    }

    public function test_establecimientos_con_sus_series()
    {
        $response = $this->api('GET', 'establishments/series', [], $this->user)
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['establishments' => [['id', 'description', 'address', 'code', 'series']], 'default_document_types']]);

        $own = collect($response->json('data.establishments'))->firstWhere('id', $this->user->establishment_id);
        $this->assertNotNull($own);
        $numbers = collect($own['series'])->pluck('number')->all();
        $this->assertContains('FF01', $numbers);
        $this->assertContains('BB01', $numbers);
        $this->assertContains('NV01', $numbers);
        $this->assertEmpty(array_diff(collect($own['series'])->pluck('document_type_id')->unique()->all(), ['01', '03', '80', '09', '31']));
    }
}
