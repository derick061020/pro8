<?php

namespace Tests\Feature\Permissions;

use App\Http\Controllers\System\ClientController;
use App\Models\Tenant\User;
use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * Permiso "Visual" (configuration_visual): botón Configuración → Visual → Login.
 *
 * Corre contra un tenant real dentro de una transacción que se revierte:
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Permissions
 */
class ConfigurationVisualPermissionTest extends TestCase
{
    /** @var string */
    private $previousConnection;

    protected function setUp(): void
    {
        parent::setUp();

        if ($systemDb = env('TEST_SYSTEM_DATABASE')) {
            config(['database.connections.system.database' => $systemDb]);
            DB::purge('system');
        }

        $uuid = env('TEST_TENANT_UUID');
        $website = $uuid ? Website::where('uuid', $uuid)->first() : Website::orderBy('id')->first();
        if (!$website) {
            $this->markTestSkipped('No hay tenants disponibles para pruebas');
        }
        app(Environment::class)->tenant($website);

        DB::connection('tenant')->beginTransaction();

        // Las migraciones de tenant usan la conexión por defecto.
        $this->previousConnection = DB::getDefaultConnection();
        DB::setDefaultConnection('tenant');
    }

    protected function tearDown(): void
    {
        DB::setDefaultConnection($this->previousConnection);
        DB::connection('tenant')->rollBack();
        parent::tearDown();
    }

    /** La migración de 2021 no debe dejar permisos con user_id = 0 en un tenant sin usuarios. */
    public function test_migracion_2021_no_crea_permisos_sin_usuario(): void
    {
        $migration = $this->loadClassMigration(
            '2021_10_05_171912_add_configuration_module_to_user.php',
            'AddConfigurationModuleToUser'
        );
        $levelId = $this->tenantLevelId('configuration_visual');
        DB::table('module_level_user')->where('user_id', 0)->delete();

        $result = $migration->DbModuleLeveUser(0, $levelId, true);

        $this->assertNull($result);
        $this->assertSame(0, DB::table('module_level_user')->where('user_id', 0)->count());
    }

    /** Con el módulo Configuración marcado en el panel, el admin recibe el nivel oculto Visual. */
    public function test_alta_de_cliente_otorga_visual_al_admin(): void
    {
        $controller = new ClientController();
        $systemConfigurationId = (int) DB::connection('system')->table('modules')
            ->where('value', 'configuration')->value('id');
        $systemVisualId = (int) DB::connection('system')->table('module_levels')
            ->where('value', 'configuration_visual')->value('id');
        $this->assertGreaterThan(0, $systemConfigurationId);
        $this->assertGreaterThan(0, $systemVisualId);

        // Sin casillas marcadas: la casilla Visual no existe en el panel.
        $levelIds = $this->callPrivate($controller, 'withDefaultConfigurationLevels', [[$systemConfigurationId], []]);
        $this->assertContains($systemVisualId, $levelIds);

        $rows = $this->callPrivate($controller, 'mapSystemLevelsToTenantUserRows', [77777, $levelIds]);
        $this->assertContains(
            ['module_level_id' => $this->tenantLevelId('configuration_visual'), 'user_id' => 77777],
            $rows
        );
    }

    /** Sin el módulo Configuración no se otorga Visual. */
    public function test_sin_modulo_configuracion_no_otorga_visual(): void
    {
        $controller = new ClientController();
        $systemVisualId = (int) DB::connection('system')->table('module_levels')
            ->where('value', 'configuration_visual')->value('id');

        $levelIds = $this->callPrivate($controller, 'withDefaultConfigurationLevels', [[], []]);

        $this->assertNotContains($systemVisualId, $levelIds);
    }

    /** La migración de reparación da Visual a admins con Configuración y limpia las filas en 0. */
    public function test_migracion_de_reparacion(): void
    {
        $configurationId = DB::table('modules')->where('value', 'configuration')->value('id');
        $visualId = $this->tenantLevelId('configuration_visual');

        $admin = $this->makeUser('admin');
        $adminWithoutModule = $this->makeUser('admin');
        $seller = $this->makeUser('seller');

        DB::table('module_user')->insert([
            ['module_id' => $configurationId, 'user_id' => $admin->id],
            ['module_id' => $configurationId, 'user_id' => $seller->id],
        ]);
        DB::table('module_level_user')->insert([
            ['module_level_id' => $visualId, 'user_id' => 0],
        ]);
        DB::table('module_user')->insert([
            ['module_id' => $configurationId, 'user_id' => 0],
        ]);

        $migration = require database_path('migrations/tenant/2026_11_06_120000_grant_configuration_visual_to_admins.php');
        $migration->up();
        // Idempotente: correrla otra vez no duplica.
        $migration->up();

        $this->assertSame(1, $this->visualCount($admin->id, $visualId));
        $this->assertSame(0, $this->visualCount($adminWithoutModule->id, $visualId));
        $this->assertSame(0, $this->visualCount($seller->id, $visualId));
        $this->assertSame(0, DB::table('module_level_user')->where('user_id', 0)->count());
        $this->assertSame(0, DB::table('module_user')->where('user_id', 0)->count());

        $this->assertNotNull($admin->fresh()->levels->firstWhere('value', 'configuration_visual'));
    }

    // ---------------------------------------------------------------- helpers

    private function tenantLevelId(string $value): int
    {
        $id = (int) DB::table('module_levels')->where('value', $value)->value('id');
        $this->assertGreaterThan(0, $id, "No existe el nivel {$value} en el tenant");

        return $id;
    }

    private function visualCount(int $userId, int $visualId): int
    {
        return DB::table('module_level_user')
            ->where('user_id', $userId)
            ->where('module_level_id', $visualId)
            ->count();
    }

    private function makeUser(string $type): User
    {
        $base = User::whereNotNull('establishment_id')->orderBy('id')->firstOrFail();

        $user = new User();
        $user->forceFill([
            'name' => 'TEST PERMISOS '.Str::random(4),
            'email' => 'test-'.Str::random(8).'@example.test',
            'password' => bcrypt(Str::random(12)),
            'api_token' => Str::random(50),
            'establishment_id' => $base->establishment_id,
            'type' => $type,
        ])->save();

        return $user->fresh();
    }

    private function loadClassMigration(string $file, string $class)
    {
        if (!class_exists($class, false)) {
            require_once database_path('migrations/tenant/'.$file);
        }

        return new $class();
    }

    private function callPrivate($object, string $method, array $args)
    {
        $reflection = new \ReflectionMethod($object, $method);
        $reflection->setAccessible(true);

        return $reflection->invokeArgs($object, $args);
    }
}
