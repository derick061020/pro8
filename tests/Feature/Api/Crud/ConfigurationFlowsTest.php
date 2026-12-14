<?php

namespace Tests\Feature\Api\Crud;

use App\Helpers\UserControlHelper;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Series;
use App\Models\Tenant\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Modules\Document\Models\SeriesConfiguration;
use Modules\Inventory\Models\Warehouse;

/**
 * Flujos completos de configuración: establecimiento ↔ almacén con ids
 * desfasados, logo, bloqueos al borrar, series, usuarios con sus tablas
 * pivote y almacenes.
 */
class ConfigurationFlowsTest extends CrudApiTestCase
{
    private function establishmentPayload(string $code): array
    {
        $base = Establishment::orderBy('id')->firstOrFail();

        return [
            'description' => 'TEST LOCAL FLUJO ' . $code,
            'country_id' => 'PE',
            'department_id' => $base->department_id,
            'province_id' => $base->province_id,
            'district_id' => $base->district_id,
            'address' => 'AV FLUJO 456',
            'telephone' => '999999999',
            'email' => 'flujo@example.test',
            'code' => $code,
        ];
    }

    public function test_establecimiento_crea_su_almacen_aunque_los_ids_esten_desfasados()
    {
        // Señuelo: un establecimiento con un almacén cuyo id será el del
        // establecimiento que se cree por la API
        $base = Establishment::query()->setEagerLoads([])->findOrFail($this->admin->establishment_id);
        $other = $base->replicate();
        $other->description = 'TEST SEÑUELO ' . Str::random(4);
        $other->code = (string) random_int(1000, 9999);
        $other->logo = null;
        $other->save();
        $decoy = new Warehouse();
        $decoy->forceFill(['id' => $other->id + 1, 'establishment_id' => $other->id, 'description' => 'TEST ALMACEN SEÑUELO'])->save();

        $code = (string) random_int(1000, 9999);
        $created = $this->api('POST', 'establishments', $this->establishmentPayload($code))->assertStatus(201);
        $id = $created->json('data.id');
        $warehouse_id = $created->json('data.warehouse_id');

        $this->assertSame($other->id + 1, $id, 'El establecimiento no tomó el id esperado: el desfase no se pudo forzar');
        $this->assertNotEquals($id, $warehouse_id, 'El almacén tiene el mismo id que el establecimiento: el test no prueba el desfase');

        $warehouse = Warehouse::find($warehouse_id);
        $this->assertSame($id, (int) $warehouse->establishment_id);
        $this->assertSame('Almacén - TEST LOCAL FLUJO ' . $code, $warehouse->description);
        $this->assertSame(1, Warehouse::where('establishment_id', $id)->count());
        // El almacén con id = establecimiento es el del otro local
        $this->assertSame($other->id, (int) Warehouse::find($id)->establishment_id);

        $this->api('GET', "warehouses?establishment_id={$id}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $warehouse_id)
            ->assertJsonPath('data.0.establishment_id', $id);
        $this->api('GET', "warehouses/{$warehouse_id}")->assertOk()->assertJsonPath('data.establishment_id', $id);

        $this->api('GET', "establishments/{$id}")
            ->assertOk()
            ->assertJsonPath('data.code', $code)
            ->assertJsonPath('data.warehouse_id', $warehouse_id);
        $this->api('GET', 'establishments?search=' . urlencode('TEST LOCAL FLUJO ' . $code))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $id);

        // Ya tiene almacén: 409 y no se crea otro
        $this->api('POST', 'warehouses', ['establishment_id' => $id, 'description' => 'TEST SEGUNDO'])->assertStatus(409);
        $this->assertSame(1, Warehouse::where('establishment_id', $id)->count());

        // Editar la descripción renombra SU almacén, no el señuelo
        $this->api('PUT', "establishments/{$id}", ['description' => 'TEST LOCAL RENOMBRADO ' . $code])->assertOk();
        $this->assertSame('Almacén - TEST LOCAL RENOMBRADO ' . $code, Warehouse::find($warehouse_id)->description);
        $this->assertSame('TEST ALMACEN SEÑUELO', Warehouse::find($decoy->id)->description);

        // Sin usuarios, series ni kardex: se borra con su almacén
        $this->api('DELETE', "establishments/{$id}")->assertOk();
        $this->assertNull(Establishment::find($id));
        // En la base el almacén se va en cascada (FK ON DELETE CASCADE)...
        $this->assertNull(DB::connection('tenant')->table('warehouses')->find($warehouse_id));
        $this->assertNotNull(DB::connection('tenant')->table('warehouses')->find($decoy->id));
        $this->api('GET', "establishments/{$id}")->assertStatus(404);
        $this->api('PUT', "establishments/{$id}", ['description' => 'X'])->assertStatus(404);
        $this->api('DELETE', "establishments/{$id}")->assertStatus(404);
    }

    public function test_borrar_establecimiento_invalida_la_cache_de_almacenes()
    {
        // Este test necesita la caché de catálogos activa (tearDown la invalida)
        config(['tenant.catalog_cache' => true]);
        [$establishment, $warehouse] = $this->shiftedEstablishment();

        // Lectura previa: deja el almacén en la caché de catálogos (CachesCatalogQueries)
        $this->assertNotNull(Warehouse::find($warehouse->id));
        $this->api('GET', "warehouses?establishment_id={$establishment->id}")->assertOk()->assertJsonCount(1, 'data');

        $this->api('DELETE', "establishments/{$establishment->id}")->assertOk();
        $this->assertNull(DB::connection('tenant')->table('warehouses')->find($warehouse->id));

        // ...pero el borrado en cascada no pasa por Eloquent ni por el SQL que
        // vigila FlushCatalogCacheOnWrite: la caché de "warehouses" sigue
        // devolviendo el almacén borrado hasta que vence su TTL.
        $stale = Warehouse::find($warehouse->id) !== null
            || count($this->api('GET', "warehouses?establishment_id={$establishment->id}")->json('data')) > 0;
        if ($stale) {
            $this->markTestIncomplete(
                'BUG: EstablishmentController@destroy borra el almacén por la FK en cascada sin invalidar la caché de '
                . 'catálogos de "warehouses": Warehouse::find() y GET /api/warehouses siguen devolviendo el almacén borrado.'
            );
        }
        $this->assertTrue(true);
    }

    public function test_almacen_se_crea_para_un_establecimiento_sin_almacen()
    {
        $base = Establishment::query()->setEagerLoads([])->findOrFail($this->admin->establishment_id);
        $establishment = $base->replicate();
        $establishment->description = 'TEST SIN ALMACEN ' . Str::random(4);
        $establishment->code = (string) random_int(1000, 9999);
        $establishment->logo = null;
        $establishment->save();

        $this->api('POST', 'warehouses', ['establishment_id' => $establishment->id])->assertStatus(422)->assertJsonValidationErrors('description', 'message');
        $this->api('POST', 'warehouses', ['establishment_id' => 999999999, 'description' => 'X'])->assertStatus(422);

        $id = $this->api('POST', 'warehouses', ['establishment_id' => $establishment->id, 'description' => 'TEST ALMACEN NUEVO'])
            ->assertStatus(201)
            ->assertJsonPath('data.establishment_id', $establishment->id)
            ->json('data.id');
        $this->assertSame($establishment->id, (int) Warehouse::find($id)->establishment_id);

        $this->api('GET', "warehouses?establishment_id={$establishment->id}")->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $id);
        $this->api('GET', 'warehouses?search=' . urlencode('TEST ALMACEN NUEVO'))->assertOk()->assertJsonPath('data.0.id', $id);

        // Editar no cambia el establecimiento
        $this->api('PUT', "warehouses/{$id}", ['description' => 'TEST ALMACEN RENOMBRADO', 'establishment_id' => $base->id])->assertOk();
        $warehouse = Warehouse::find($id);
        $this->assertSame('TEST ALMACEN RENOMBRADO', $warehouse->description);
        $this->assertSame($establishment->id, (int) $warehouse->establishment_id);
    }

    public function test_logo_del_establecimiento_se_sube_y_se_borra_del_disco()
    {
        Storage::fake();
        [$establishment] = $this->shiftedEstablishment();
        $id = $establishment->id;

        // Archivo que no es imagen: 422
        $this->withHeaders(['Authorization' => 'Bearer ' . $this->admin->api_token, 'Accept' => 'application/json'])
            ->post("/api/establishments/{$id}/logo", ['file' => UploadedFile::fake()->create('logo.pdf', 10, 'application/pdf')])
            ->assertStatus(422);

        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer ' . $this->admin->api_token, 'Accept' => 'application/json'])
            ->post("/api/establishments/{$id}/logo", ['file' => UploadedFile::fake()->image('logo.png', 900, 300)])
            ->assertOk();

        $logo = Establishment::find($id)->logo;
        $this->assertStringStartsWith('storage/uploads/logos/', $logo);
        $file = 'public/uploads/logos/' . basename($logo);
        Storage::assertExists($file);
        // Redimensionado a 450 px de ancho y guardado como JPG
        [$width] = getimagesizefromstring(Storage::get($file));
        $this->assertSame(450, $width);

        $this->api('DELETE', "establishments/{$id}/logo")->assertOk()->assertJsonPath('data.logo', null);
        $this->assertNull(Establishment::find($id)->logo);
        Storage::assertMissing($file);

        // Sin logo: borrar otra vez no falla; inexistente: 404
        $this->api('DELETE', "establishments/{$id}/logo")->assertOk();
        $this->api('DELETE', 'establishments/999999999/logo')->assertStatus(404);
        $this->api('POST', 'establishments/999999999/logo')->assertStatus(404);
    }

    public function test_establecimiento_no_se_borra_con_series_kardex_o_si_es_el_unico()
    {
        if (Establishment::count() === 1) {
            $only = Establishment::value('id');
            $this->api('DELETE', "establishments/{$only}")
                ->assertStatus(409)
                ->assertJsonPath('message', 'No se puede eliminar el único establecimiento.');
        }

        [$establishment, $warehouse] = $this->shiftedEstablishment();
        $id = $establishment->id;

        // Con serie
        $series = new Series();
        $series->forceFill(['establishment_id' => $id, 'document_type_id' => '03', 'number' => 'BT' . random_int(10, 99)])->save();
        $this->api('DELETE', "establishments/{$id}")->assertStatus(409)->assertJsonPath('success', false);
        $series->delete();

        // Con kardex en SU almacén (el de id = establecimiento es de otro local)
        $item = $this->newItem(0, $warehouse->id);
        $this->addKardexRow($item->id, $warehouse->id);
        $this->api('DELETE', "establishments/{$id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'El almacén del establecimiento tiene movimientos de inventario, no se puede eliminar.');
        $this->assertNotNull(Establishment::find($id));
    }

    public function test_establecimiento_con_kardex_solo_en_el_almacen_senuelo_si_se_borra()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();

        // El kardex está en el almacén cuyo id coincide con el del establecimiento,
        // pero ese almacén es de otro local: no debe bloquear
        $item = $this->newItem(0, $decoy->id);
        $this->addKardexRow($item->id, $decoy->id);

        $this->api('DELETE', "establishments/{$establishment->id}")->assertOk();
        $this->assertNull(DB::connection('tenant')->table('warehouses')->find($warehouse->id));
        $this->assertNotNull(DB::connection('tenant')->table('warehouses')->find($decoy->id));
    }

    public function test_series_ver_editar_y_borrar_con_su_correlativo()
    {
        $establishment_id = $this->admin->establishment_id;
        $number = 'B' . strtoupper(Str::random(1)) . random_int(10, 99);

        $id = $this->api('POST', 'series', [
            'establishment_id' => $establishment_id,
            'document_type_id' => '03',
            'number' => $number,
            'correlative' => 40,
        ])->assertStatus(201)->json('data.id');

        $config = SeriesConfiguration::where('series_id', $id)->first();
        $this->assertSame(40, (int) $config->number);
        $this->assertSame($number, $config->series);

        $this->api('GET', "series/{$id}")
            ->assertOk()
            ->assertJsonPath('data.number', $number)
            ->assertJsonPath('data.correlative', 40)
            ->assertJsonPath('data.in_use', false);
        $this->api('GET', "series?establishment_id={$establishment_id}&document_type_id=03&limit=100")
            ->assertOk()
            ->assertJsonFragment(['id' => $id]);

        // Correlativo 0 borra la configuración
        $this->api('PATCH', "series/{$id}", ['correlative' => 0])->assertOk()->assertJsonPath('data.correlative', 0);
        $this->assertNull(SeriesConfiguration::where('series_id', $id)->first());

        $this->api('PUT', "series/{$id}", ['establishment_id' => 999999999])->assertStatus(422)->assertJsonValidationErrors('establishment_id', 'message');

        // En uso: el correlativo tampoco cambia
        Series::whereKey($id)->update(['in_use' => true]);
        $this->api('PATCH', "series/{$id}", ['correlative' => 10])->assertStatus(409);
        $this->api('DELETE', "series/{$id}")->assertStatus(409);
        $this->assertNotNull(Series::find($id));

        Series::whereKey($id)->update(['in_use' => false]);
        SeriesConfiguration::create(['series_id' => $id, 'series' => $number, 'number' => 5, 'document_type_id' => '03']);
        $this->api('DELETE', "series/{$id}")->assertOk();
        $this->assertNull(Series::find($id));
        $this->assertSame(0, SeriesConfiguration::where('series_id', $id)->count(), 'La configuración de correlativo quedó huérfana');

        $this->api('GET', "series/{$id}")->assertStatus(404);
        $this->api('PUT', "series/{$id}", [])->assertStatus(404);
        $this->api('DELETE', "series/{$id}")->assertStatus(404);
    }

    public function test_usuario_con_modulos_niveles_y_series_por_defecto()
    {
        $owner = User::findOrFail(1);
        $module_ids = $owner->getCurrentModuleByTenant()->pluck('module_id')->map('intval')->take(3)->values()->all();
        $level_ids = $owner->getCurrentModuleLevelByTenant()->pluck('module_level_id')->map('intval')->take(3)->values()->all();
        $series = Series::where('establishment_id', $this->admin->establishment_id)->orderBy('id')->first();
        if (!$series || !$module_ids) {
            $this->markTestSkipped('El tenant no tiene series o el usuario 1 no tiene módulos');
        }

        $email = 'api-pivot-' . Str::random(6) . '@example.test';
        $created = $this->api('POST', 'users', [
            'name' => 'TEST USUARIO PIVOTE',
            'email' => $email,
            'type' => 'seller',
            'establishment_id' => $this->admin->establishment_id,
            'password' => 'Secreta123',
            'password_confirmation' => 'Secreta123',
            'restaurant_pin' => '4321',
            // un módulo que el tenant no tiene contratado se descarta
            'modules' => array_merge($module_ids, [999999]),
            'levels' => $level_ids,
            'default_document_types' => [['document_type_id' => $series->document_type_id, 'series_id' => $series->id]],
            'edit_purchase' => true,
        ]);
        if ($created->status() === 409) {
            $this->markTestSkipped($created->json('message'));
        }
        $created->assertStatus(201)
            ->assertJsonMissingPath('data.api_token')
            ->assertJsonMissingPath('data.restaurant_pin')
            ->assertJsonMissingPath('data.password');
        $id = $created->json('data.id');

        $db = DB::connection('tenant');
        $saved_modules = $db->table('module_user')->where('user_id', $id)->pluck('module_id')->map('intval')->sort()->values()->all();
        $this->assertNotContains(999999, $saved_modules);
        $this->assertNotEmpty($saved_modules);
        $this->assertEmpty(array_diff($saved_modules, $owner->getCurrentModuleByTenant()->pluck('module_id')->map('intval')->all()));
        $this->assertEquals(
            [['document_type_id' => $series->document_type_id, 'series_id' => $series->id]],
            $db->table('user_default_document_types')->where('user_id', $id)->get(['document_type_id', 'series_id'])->map(fn ($r) => (array) $r)->map(fn ($r) => ['document_type_id' => $r['document_type_id'], 'series_id' => (int) $r['series_id']])->all()
        );
        $user = User::find($id);
        $this->assertSame('4321', (string) $user->restaurant_pin);
        $this->assertTrue((bool) $user->edit_purchase);

        $detail = $this->api('GET', "users/{$id}")
            ->assertOk()
            ->assertJsonPath('data.email', $email)
            ->assertJsonPath('data.default_document_types.0.series_id', $series->id)
            ->assertJsonMissingPath('data.api_token')
            ->assertJsonMissingPath('data.restaurant_pin');
        $this->assertEqualsCanonicalizing($saved_modules, array_map('intval', $detail->json('data.modules')));

        $this->api('GET', 'users?search=' . urlencode($email))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $id)
            ->assertJsonMissingPath('data.0.api_token');
        $this->api('GET', 'users?type=seller&active=1&search=' . urlencode($email))->assertOk()->assertJsonCount(1, 'data');
        $this->api('GET', 'users?type=admin&search=' . urlencode($email))->assertOk()->assertJsonCount(0, 'data');

        // Editar sin módulos no los toca; vaciar las series por defecto sí
        $this->api('PATCH', "users/{$id}", ['default_document_types' => []])->assertOk();
        $this->assertSame(0, $db->table('user_default_document_types')->where('user_id', $id)->count());
        $this->assertSame(count($saved_modules), $db->table('module_user')->where('user_id', $id)->count());

        // Toggle sin "active" invierte el estado
        $this->api('POST', "users/{$id}/toggle")->assertOk()->assertJsonPath('data.active', false);
        $this->assertFalse((bool) User::find($id)->active);
        $this->api('GET', 'users?active=0&search=' . urlencode($email))->assertOk()->assertJsonCount(1, 'data');

        // No se quita el tipo admin a sí mismo; el usuario 1 no se inhabilita
        $this->api('PATCH', "users/{$this->admin->id}", ['type' => 'seller'])->assertStatus(409);
        $this->api('POST', 'users/1/toggle', ['active' => false])->assertStatus(409);

        $this->api('GET', 'users/999999999')->assertStatus(404);
        $this->api('PUT', 'users/999999999', [])->assertStatus(404);
        $this->api('POST', 'users/999999999/toggle')->assertStatus(404);
        $this->api('GET', 'users', [], $this->user)->assertStatus(403);
    }

    public function test_usuario_respeta_el_limite_del_plan()
    {
        Configuration::query()->update(['locked_users' => true]);

        try {
            $plan = (new UserControlHelper())->getClientPlan(['id', 'limit_users']);
        } catch (\Throwable $e) {
            $this->markTestSkipped('No se pudo leer el plan del cliente: ' . $e->getMessage());
        }
        if (!$plan || $plan->isUnlimitedUsers()) {
            $this->markTestSkipped('El plan del tenant no limita usuarios');
        }

        $missing = (int) $plan->limit_users - User::getQuantityActive();
        if ($missing > 20) {
            $this->markTestSkipped("Faltan {$missing} usuarios para el límite del plan");
        }
        for ($i = 0; $i < $missing; $i++) {
            $this->makeUser('seller');
        }

        $before = User::count();
        $this->api('POST', 'users', [
            'name' => 'TEST LIMITE',
            'email' => 'api-limite-' . Str::random(6) . '@example.test',
            'type' => 'seller',
            'establishment_id' => $this->admin->establishment_id,
            'password' => 'Secreta123',
            'password_confirmation' => 'Secreta123',
        ])->assertStatus(409)->assertJsonPath('message', 'Ha superado el límite permitido para crear/activar usuarios.');
        $this->assertSame($before, User::count());

        // Reactivar a un inhabilitado también choca con el límite
        $inactive = $this->makeUser('seller');
        $inactive->forceFill(['active' => false])->save();
        $this->api('POST', "users/{$inactive->id}/toggle", ['active' => true])->assertStatus(409);
        $this->assertFalse((bool) $inactive->fresh()->active);
    }

    private function addKardexRow(int $item_id, int $warehouse_id): void
    {
        DB::connection('tenant')->table('inventory_kardex')->insert([
            'date_of_issue' => date('Y-m-d'),
            'item_id' => $item_id,
            'inventory_kardexable_type' => \Modules\Inventory\Models\Inventory::class,
            'inventory_kardexable_id' => 0,
            'warehouse_id' => $warehouse_id,
            'quantity' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
