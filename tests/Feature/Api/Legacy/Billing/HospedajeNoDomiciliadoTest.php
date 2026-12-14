<?php

namespace Tests\Feature\Api\Legacy\Billing;

use App\Models\Tenant\Catalogs\AttributeType;
use Illuminate\Support\Facades\DB;

/**
 * Exportación de servicios de hospedaje a no domiciliados (operación 0202):
 * las fechas del catálogo 55 van en cac:UsabilityPeriod (si no, SUNAT rechaza con 3065).
 * La obligatoriedad de 4000-4009 se valida en el formulario (helpers/itemAttributes.js).
 */
class HospedajeNoDomiciliadoTest extends LegacyBillingTestCase
{
    private function payload(array $datos_adicionales): array
    {
        $item = $this->newItem(10);

        $payload = $this->documentPayload($item, 2, 100, '01', null, null, [
            'codigo_tipo_operacion' => '0202',
            'codigo_condicion_de_pago' => '02',
            'cuotas' => [['fecha' => date('Y-m-d', strtotime('+30 days')), 'codigo_tipo_moneda' => 'PEN', 'monto' => 200, 'codigo_metodo_de_pago' => '09']],
            'totales' => [
                'total_exportacion' => 200,
                'total_operaciones_gravadas' => 0,
                'total_igv' => 0,
                'total_impuestos' => 0,
                'total_valor' => 200,
                'total_venta' => 200,
            ],
        ]);

        $payload['items'][0] = array_merge($payload['items'][0], [
            'valor_unitario' => 100,
            'precio_unitario' => 100,
            'codigo_tipo_afectacion_igv' => '40',
            'total_base_igv' => 200,
            'porcentaje_igv' => 18,
            'total_igv' => 0,
            'total_impuestos' => 0,
            'total_valor_item' => 200,
            'total_item' => 200,
            'datos_adicionales' => $datos_adicionales,
        ]);

        return $payload;
    }

    private function datosHospedaje(array $except = []): array
    {
        $rows = [
            '4000' => 'USA', '4001' => 'USA', '4002' => '01/11/2026', '4003' => '2026-11-10',
            '4004' => '2026-11-12', '4005' => '2', '4007' => 'JOHN DOE', '4008' => '7', '4009' => 'X1234567',
        ];
        $out = [];
        foreach ($rows as $code => $value) {
            $code = (string) $code;
            if (!in_array($code, $except, true)) {
                $out[] = ['codigo' => $code, 'descripcion' => "Atributo {$code}", 'valor' => $value];
            }
        }

        return $out;
    }

    public function test_con_atributos_completos_emite_y_las_fechas_van_en_usability_period()
    {
        $document = $this->emitDocument($this->payload($this->datosHospedaje()));

        $attributes = collect($document->items->first()->attributes)->keyBy('attribute_type_id');
        $this->assertSame('2026-11-01', $attributes['4002']->start_date);
        $this->assertSame('2026-11-10', $attributes['4003']->start_date);
        $this->assertSame('2026-11-12', $attributes['4004']->end_date);
        $this->assertNull($attributes['4004']->start_date);
        $this->assertEquals(2, $attributes['4005']->duration);

        $xml = view('xml.invoice', ['document' => $document->fresh(), 'company' => \App\Models\Tenant\Company::active(), 'establishment' => $document->establishment, 'customer' => $document->customer, 'invoice' => $document->invoice])->render();
        $this->assertStringContainsString('<cbc:StartDate>2026-11-10</cbc:StartDate>', $xml);
        $this->assertStringContainsString('<cbc:EndDate>2026-11-12</cbc:EndDate>', $xml);
        $this->assertStringContainsString('<cbc:DurationMeasure unitCode="DAY">2</cbc:DurationMeasure>', $xml);
        // Guía SUNAT: en fechas y días no va cbc:Value; en el resto sí.
        $this->assertStringNotContainsString('<cbc:Value>2026-11-10</cbc:Value>', $xml);
        $this->assertStringContainsString('<cbc:Value>X1234567</cbc:Value>', $xml);
    }

    public function test_tablas_del_item_informan_atributos_obligatorios_y_si_estan_activos()
    {
        DB::connection('tenant')->table('cat_attribute_types')->where('id', '4000')->update(['active' => false]);

        $response = $this->actingAs($this->user)->getJson('/documents/item/tables')->assertOk();
        $required = collect($response->json('operation_required_attributes.0202'))->keyBy('id');

        $this->assertSame(['4000', '4001', '4002', '4003', '4004', '4005', '4007', '4008', '4009'], array_map('strval', $required->keys()->all()));
        $this->assertFalse($required['4000']['active']);
        $this->assertSame('date', $required['4003']['input']);
        $this->assertSame('number', $required['4005']['input']);

        $this->withoutMiddleware(\App\Http\Middleware\VerifyCsrfToken::class)
            ->actingAs($this->user)->postJson('/documents/item/required-attributes/activate', ['operation_type_id' => '0202'])
            ->assertOk()->assertJsonPath('success', true);
        $this->assertTrue((bool) AttributeType::find('4000')->active);
    }
}
