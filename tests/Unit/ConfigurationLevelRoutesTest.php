<?php

namespace Tests\Unit;

use App\Support\ConfigurationLevelRoutes;
use PHPUnit\Framework\TestCase;

class ConfigurationLevelRoutesTest extends TestCase
{
    public function test_it_maps_reseller_configuration_checkboxes_to_tenant_routes(): void
    {
        $this->assertSame('configuration_general', ConfigurationLevelRoutes::groupForPath(['list-banks']));
        $this->assertSame('configuration_sunat', ConfigurationLevelRoutes::groupForPath(['list-units']));
        $this->assertSame('configuration_income_expenses', ConfigurationLevelRoutes::groupForPath(['list-incomes']));
        $this->assertSame('configuration_pdf_templates', ConfigurationLevelRoutes::groupForPath(['configurations', 'pdf_templates']));
        $this->assertSame('configuration_pdf_templates', ConfigurationLevelRoutes::groupForPath(['configurations', 'pdf_templates', 'ticket']));
        $this->assertSame('configuration_advance', ConfigurationLevelRoutes::groupForPath(['advanced']));
        $this->assertSame('configuration_company', ConfigurationLevelRoutes::groupForPath(['companies', 'create']));
        $this->assertNull(ConfigurationLevelRoutes::groupForPath(['documents', 'create']));
        $this->assertNull(ConfigurationLevelRoutes::groupForPath(['incentives']));
    }
}
