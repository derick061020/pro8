<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\Establishment;
use App\Models\Tenant\Series;
use App\Models\Tenant\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Modules\Inventory\Models\Warehouse;

/**
 * Recursos de configuración (solo administradores): establecimientos, series,
 * usuarios y almacenes.
 */
class ConfigurationCrudTest extends CrudApiTestCase
{
    public function test_un_vendedor_recibe_403_en_configuracion()
    {
        foreach (['establishments', 'series', 'users', 'warehouses', 'bank-accounts'] as $uri) {
            $this->api('GET', $uri, [], $this->user)
                ->assertStatus(403)
                ->assertJsonPath('success', false);

            $this->api('GET', $uri)->assertOk();
        }
    }

    public function test_establecimiento_crea_su_almacen_y_conserva_el_codigo()
    {
        $base = Establishment::orderBy('id')->firstOrFail();
        $code = (string) random_int(1000, 9999);

        $created = $this->api('POST', 'establishments', [
            'description' => 'TEST LOCAL ' . $code,
            'country_id' => 'PE',
            'department_id' => $base->department_id,
            'province_id' => $base->province_id,
            'district_id' => $base->district_id,
            'address' => 'AV TEST 123',
            'telephone' => '999999999',
            'email' => 'local@example.test',
            'code' => $code,
        ])->assertStatus(201);

        $id = $created->json('data.id');
        $this->assertNotNull($created->json('data.warehouse_id'));

        // Código repetido: 422 (regla del web)
        $this->api('POST', 'establishments', [
            'description' => 'TEST OTRO ' . $code,
            'department_id' => $base->department_id,
            'province_id' => $base->province_id,
            'district_id' => $base->district_id,
            'address' => 'X',
            'telephone' => '1',
            'code' => $code,
        ])->assertStatus(422)->assertJsonValidationErrors('code', 'message');

        // Edición parcial: el código no cambia y el almacén se renombra
        $this->api('PATCH', "establishments/{$id}", ['description' => 'TEST LOCAL EDITADO ' . $code, 'code' => '0000'])
            ->assertOk()
            ->assertJsonPath('data.code', $code)
            ->assertJsonPath('data.description', 'TEST LOCAL EDITADO ' . $code);
        $this->assertSame('Almacén - TEST LOCAL EDITADO ' . $code, Warehouse::where('establishment_id', $id)->value('description'));

        // Logo
        Storage::fake();
        $this->withHeaders(['Authorization' => 'Bearer ' . $this->admin->api_token, 'Accept' => 'application/json'])
            ->post("/api/establishments/{$id}/logo", ['file' => UploadedFile::fake()->image('logo.png', 600, 300)])
            ->assertOk();
        $this->assertNotNull(Establishment::find($id)->logo);
        $this->api('DELETE', "establishments/{$id}/logo")->assertOk()->assertJsonPath('data.logo', null);

        // Con un usuario asignado no se borra; sin él, sí
        $user = $this->makeUser('seller');
        $user->forceFill(['establishment_id' => $id])->save();
        $this->api('DELETE', "establishments/{$id}")->assertStatus(409);

        $user->forceFill(['establishment_id' => $base->id])->save();
        $this->api('DELETE', "establishments/{$id}")->assertOk();
        $this->assertNull(Establishment::find($id));
    }

    public function test_series_reglas_del_web()
    {
        $establishment_id = $this->admin->establishment_id;
        $number = 'F' . strtoupper(Str::random(1)) . random_int(10, 99);

        // Formato inválido para factura: 422
        $this->api('POST', 'series', ['establishment_id' => $establishment_id, 'document_type_id' => '01', 'number' => 'X001'])
            ->assertStatus(422);

        $created = $this->api('POST', 'series', [
            'establishment_id' => $establishment_id,
            'document_type_id' => '01',
            'number' => $number,
            'correlative' => 99,
        ])->assertStatus(201)->assertJsonPath('data.correlative', 99);
        $id = $created->json('data.id');

        // Duplicada: 409
        $this->api('POST', 'series', ['establishment_id' => $establishment_id, 'document_type_id' => '01', 'number' => $number])
            ->assertStatus(409);

        $this->api('GET', "series?establishment_id={$establishment_id}&document_type_id=01&limit=100")->assertOk();

        $this->api('PATCH', "series/{$id}", ['correlative' => 150])->assertOk()->assertJsonPath('data.correlative', 150);

        // En uso: no se cambia el número ni se borra
        Series::whereKey($id)->update(['in_use' => true]);
        $this->api('PATCH', "series/{$id}", ['number' => 'FZ99'])->assertStatus(409);
        $this->api('DELETE', "series/{$id}")->assertStatus(409);

        Series::whereKey($id)->update(['in_use' => false]);
        $this->api('DELETE', "series/{$id}")->assertOk();
    }

    public function test_usuarios_crear_editar_y_activar()
    {
        $email = 'api-' . Str::random(8) . '@example.test';

        $created = $this->api('POST', 'users', [
            'name' => 'TEST USUARIO API',
            'email' => $email,
            'type' => 'seller',
            'establishment_id' => $this->admin->establishment_id,
            'password' => 'Secreta123',
            'password_confirmation' => 'Secreta123',
        ]);

        // Si el plan del tenant llegó al límite de usuarios, 409 con el mensaje del web
        if ($created->status() === 409) {
            $this->markTestSkipped($created->json('message'));
        }

        $created->assertStatus(201)->assertJsonMissingPath('data.api_token');
        $id = $created->json('data.id');
        $this->assertNotEmpty(User::find($id)->api_token);

        // Email repetido y sin contraseña: 422
        $this->api('POST', 'users', ['name' => 'X', 'email' => $email, 'type' => 'seller', 'establishment_id' => $this->admin->establishment_id])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email', 'password'], 'message');

        $this->api('PATCH', "users/{$id}", ['names' => 'Juan', 'type' => 'admin'])
            ->assertOk()
            ->assertJsonPath('data.names', 'Juan')
            ->assertJsonPath('data.type', 'admin')
            ->assertJsonPath('data.email', $email);

        $this->api('POST', "users/{$id}/toggle", ['active' => false])->assertOk()->assertJsonPath('data.active', false);
        $this->assertStringContainsString(User::TEXT_INACTIVE_USER, User::find($id)->name);

        $this->api('POST', "users/{$id}/toggle", ['active' => true])->assertOk()->assertJsonPath('data.active', true);
        $this->assertSame('TEST USUARIO API', User::find($id)->name);

        // No se inhabilita a sí mismo
        $this->api('POST', "users/{$this->admin->id}/toggle", ['active' => false])->assertStatus(409);
    }

    public function test_almacenes_uno_por_establecimiento()
    {
        $warehouse = Warehouse::where('establishment_id', $this->admin->establishment_id)->firstOrFail();

        $this->api('POST', 'warehouses', ['description' => 'TEST OTRO ALMACEN'])->assertStatus(409);

        $this->api('PUT', "warehouses/{$warehouse->id}", ['description' => 'TEST ALMACEN EDITADO'])
            ->assertOk()
            ->assertJsonPath('data.description', 'TEST ALMACEN EDITADO')
            ->assertJsonPath('data.establishment_id', $this->admin->establishment_id);

        $this->api('GET', 'warehouses/999999999')->assertStatus(404);
        // No hay eliminar
        $this->api('DELETE', "warehouses/{$warehouse->id}")->assertStatus(404);
    }
}
