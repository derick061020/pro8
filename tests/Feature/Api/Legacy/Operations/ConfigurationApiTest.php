<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\PriceLabel;
use Hyn\Tenancy\Contracts\CurrentHostname;
use Modules\MobileApp\Models\AppConfiguration;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * Configuración y empresa en la API anterior: configuración de la app
 * (registro, guardar, parámetros iniciales), configuración web, permisos de un
 * usuario, IGV vigente por establecimiento, multiusuario y etiquetas de precio.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Operations/ConfigurationApiTest.php
 */
class ConfigurationApiTest extends CrudApiTestCase
{
    use LegacyOperationsFixtures;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpLegacyFixtures();
        $this->beginSystemTransaction();
    }

    protected function tearDown(): void
    {
        $this->tearDownLegacyFixtures();
        parent::tearDown();
    }

    public function test_configuracion_de_la_app_leer_guardar_y_parametros_iniciales()
    {
        $record = AppConfiguration::firstOrFail();

        $this->api('GET', 'app-configurations/record')->assertOk()
            ->assertJsonPath('data.id', $record->id)
            ->assertJsonPath('data.print_format_pdf', $record->print_format_pdf);

        $format = $record->print_format_pdf === 'a4' ? 'ticket' : 'a4';
        $this->api('POST', 'app-configurations', ['show_image_item' => false, 'print_format_pdf' => $format, 'direct_print' => true])
            ->assertOk()->assertJsonPath('success', true)->assertJsonPath('data.print_format_pdf', $format);
        $record = $record->fresh();
        $this->assertSame($format, $record->print_format_pdf);
        $this->assertFalse((bool) $record->show_image_item);
        $this->assertTrue((bool) $record->direct_print);

        $this->api('POST', 'app-configurations', ['print_format_pdf' => 'a4'])->assertStatus(422);

        $settings = $this->api('GET', 'app-configurations/initial-settings', [], $this->user)->assertOk()->json();
        $this->assertSame($record->theme_color, $settings['style_settings']['theme_color']);
        $this->assertArrayHasKey('permissions', $settings);
        $this->assertArrayHasKey('pos_document_types', $settings['generals']);
        $this->assertArrayHasKey('user_data', $settings['generals']);
        $this->assertArrayHasKey('multi_user_enabled', $settings);
    }

    public function test_configuracion_web_y_etiquetas_de_precio()
    {
        $configuration = Configuration::first();
        $configuration->forceFill(['enable_consigned' => true])->save();
        $this->api('GET', 'configuration-web')->assertOk()->assertExactJson(['success' => true, 'data' => ['enable_consigned' => true]]);

        $configuration->forceFill(['enable_consigned' => false])->save();
        $this->api('GET', 'configuration-web')->assertOk()->assertJsonPath('data.enable_consigned', false);

        $active = PriceLabel::create(['position' => 90, 'label' => 'TEST MAYORISTA', 'is_active' => true]);
        $inactive = PriceLabel::create(['position' => 91, 'label' => 'TEST INACTIVA', 'is_active' => false]);
        $labels = collect($this->api('GET', 'price-labels/active')->assertOk()->assertJsonPath('success', true)->json('data'));
        $this->assertContains($active->label, $labels->pluck('label')->all());
        $this->assertNotContains($inactive->label, $labels->pluck('label')->all());
    }

    public function test_permisos_web_de_un_usuario()
    {
        $this->user->forceFill(['create_payment' => true, 'delete_payment' => false, 'edit_purchase' => true])->save();

        $response = $this->api('GET', "user-permissions/{$this->user->id}")->assertOk()
            ->assertJsonPath('payments.create_payment', true)
            ->assertJsonPath('payments.delete_payment', false)
            ->assertJsonPath('purchases.edit_purchase', true);
        $this->assertIsArray($response->json('modules'));
        $this->assertArrayHasKey('permission_edit_cpe', $response->json('other_permissions'));

        $this->assertApiRejected($this->api('GET', 'user-permissions/999999999'));
    }

    public function test_igv_vigente_por_establecimiento_y_fecha()
    {
        [$establishment] = $this->shiftedEstablishment();
        $start = config('tenant.igv_31556_start');
        $end = config('tenant.igv_31556_end');
        $percentage = config('tenant.igv_31556_percentage');

        $establishment->forceFill(['has_igv_31556' => false])->save();
        $this->assertEquals(0.18, $this->api('POST', 'store/get_igv', ['establishment_id' => $establishment->id, 'date' => $start])->assertOk()->json());

        $establishment->forceFill(['has_igv_31556' => true])->save();
        $this->assertEquals($percentage, $this->api('POST', 'store/get_igv', ['establishment_id' => $establishment->id, 'date' => $start])->assertOk()->json());
        $this->assertEquals($percentage, $this->api('POST', 'store/get_igv', ['establishment_id' => $establishment->id, 'date' => $end])->assertOk()->json());
        $after = date('Y-m-d', strtotime($end . ' +1 day'));
        $this->assertEquals(0.18, $this->api('POST', 'store/get_igv', ['establishment_id' => $establishment->id, 'date' => $after])->assertOk()->json());

        // Establecimiento inexistente: tasa general
        $this->assertEquals(0.18, $this->api('POST', 'store/get_igv', ['establishment_id' => 999999999, 'date' => $start])->assertOk()->json());
        $this->assertInstanceOf(Establishment::class, $establishment);
    }

    public function test_multiusuario_lista_la_empresa_actual_y_valida_el_cambio()
    {
        $fqdn = app(CurrentHostname::class)->fqdn;

        $records = collect($this->api('GET', 'multi-users/records')->assertOk()->json());
        $current = $records->firstWhere('fqdn', $fqdn);
        $this->assertNotNull($current, 'multi-users/records no incluye la empresa actual');
        $this->assertNull($current['id']);

        $this->api('POST', 'multi-users/change-client', [])->assertStatus(422)
            ->assertJsonStructure(['message' => ['fqdn', 'multi_user_id', 'is_destination']]);
        $this->assertApiRejected($this->api('POST', 'multi-users/change-client', ['fqdn' => $fqdn, 'multi_user_id' => 999999999, 'is_destination' => true]));

        // No se ejecuta el cambio real: conecta la base de otra empresa en mitad del test
        $this->markTestIncomplete('BUG (conocido): multi-users/change-client entrega el api_token de un usuario de otra empresa sin verificar que el multi_user pertenezca al usuario autenticado (MultiUserController::changeClient). No se prueba el cambio real porque cambia la conexión tenant.');
    }
}
