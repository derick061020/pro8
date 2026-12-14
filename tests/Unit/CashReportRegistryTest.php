<?php

namespace Tests\Unit;

use Modules\CashReport\Services\CashReportRegistry as Registry;
use Tests\TestCase;

/**
 * El catálogo de reportes de caja: cinco reportes, alias heredados y el
 * interruptor de visibilidad.
 */
class CashReportRegistryTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Sin tablas: el registro debe comportarse como si no hubiera
        // configuración (todo visible, valores iniciales fijos).
        config(['database.connections.tenant' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '']]);
    }

    public function test_hay_cinco_reportes_y_el_cierre_no_se_puede_ocultar()
    {
        $reports = Registry::reports();

        $this->assertSame(['cash_close', 'cash_movements', 'cash_operations', 'cash_credit', 'cash_products'], array_keys($reports));
        $this->assertFalse($reports['cash_close']['toggleable']);

        foreach ($reports as $type => $report) {
            foreach (array_keys($report['sections']) as $section) {
                $this->assertArrayHasKey($section, Registry::sections(), "$type ofrece una sección desconocida: $section");
            }
        }
    }

    /**
     * Cada botón antiguo abre el reporte nuevo que le corresponde.
     */
    public function test_los_alias_heredados_resuelven_al_reporte_correcto()
    {
        $cases = [
            ['cash_summary', ['paper' => 'ticket80', 'summary' => 1], 'cash_close', ['arqueo', 'methods']],
            ['cash_summary', ['paper' => 'ticket80'], 'cash_movements', ['methods', 'movements']],
            ['cash_summary', ['paper' => 'a4'], 'cash_movements', ['methods', 'concepts', 'movements', 'credit']],
            ['cash_summary', ['format' => 'excel'], 'cash_movements', ['methods', 'concepts', 'movements', 'credit']],
            ['cash_simple', [], 'cash_close', ['arqueo', 'methods', 'credit', 'products', 'categories']],
            ['summary_daily_operations', [], 'cash_operations', ['concepts', 'doc_types', 'credit', 'payables']],
            ['general_with_payments', [], 'cash_movements', ['methods', 'movements']],
            ['income_egress', [], 'cash_movements', ['concepts', 'movements']],
            ['payments_associated', ['format' => 'excel'], 'cash_movements', ['movements']],
            ['payments_associated', [], 'cash_movements', ['movements']],
            ['income_summary', [], 'cash_movements', ['doc_types', 'movements', 'credit']],
            ['products', [], 'cash_products', ['products', 'categories']],
            ['products_garage', [], 'cash_products', ['products', 'gallons', 'categories']],
            ['cash', [], 'cash_movements', ['methods', 'movements', 'credit']],
            ['cash', ['sections' => 'arqueo,methods,movements'], 'cash_movements', ['methods', 'movements']],
            ['cash', ['sections' => 'arqueo,methods,credit'], 'cash_close', ['arqueo', 'methods', 'credit']],
        ];

        foreach ($cases as [$alias, $options, $type, $sections]) {
            $resolved = Registry::resolve($alias, $options);

            $this->assertNotNull($resolved, "$alias no resuelve");
            $this->assertSame($type, $resolved['type'], "$alias -> tipo");
            $this->assertSame($alias, $resolved['requested_type']);
            $this->assertSame($sections, $resolved['defaults']['sections'], "$alias -> secciones");
        }

        $this->assertTrue(Registry::resolve('general_with_payments')['defaults']['sort_desc'] == 1);
        $this->assertSame('method', Registry::resolve('general_with_payments')['defaults']['group_by']);
        $this->assertTrue(Registry::resolve('income_egress')['defaults']['only_cash'] == 1);
        $this->assertTrue(Registry::resolve('products_garage')['defaults']['garage'] == 1);
        $this->assertNull(Registry::resolve('no_existe'));
    }

    public function test_las_secciones_por_defecto_respetan_papel_y_formato()
    {
        $movements = Registry::reports()['cash_movements'];

        $this->assertSame(['concepts', 'movements'], Registry::defaultSections($movements, 'a4', 'pdf'));
        // En ticket no cabe el cuadro concepto x canal.
        $this->assertSame(['movements'], Registry::defaultSections($movements, 'ticket80', 'pdf'));
        $this->assertSame(['movements'], Registry::lockedSections($movements));

        $products = Registry::reports()['cash_products'];
        $this->assertSame(['products', 'categories'], Registry::defaultSections($products, 'a4', 'pdf'));
    }

    public function test_sin_configuracion_todo_esta_visible_y_los_defaults_son_fijos()
    {
        $this->assertSame([], Registry::disabledTypes());
        $this->assertTrue(Registry::isEnabled('cash_products'));

        $catalog = Registry::catalog(true);
        $types = array_column($catalog[0]['reports'], 'type');
        $this->assertCount(5, $types);

        $close = collect($catalog[0]['reports'])->firstWhere('type', 'cash_close');
        $this->assertFalse($close['toggleable']);
        $this->assertTrue($close['enabled']);

        $movements = collect($catalog[0]['reports'])->firstWhere('type', 'cash_movements');
        $group_by = collect($movements['options'])->firstWhere('key', 'group_by');
        $this->assertSame('none', $group_by['default']);
    }

    public function test_section_list_filtra_lo_desconocido_y_conserva_el_orden_del_catalogo()
    {
        $this->assertSame(['arqueo', 'movements'], Registry::sectionList('movements, arqueo, inventada'));
        $this->assertSame([], Registry::sectionList(null));
        $this->assertSame(['credit'], Registry::sectionList(['credit']));
    }
}
