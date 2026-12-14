<?php

namespace App\Support;

/**
 * Submódulos de Configuración del reseller → rutas del tenant.
 * Si el reseller apaga la casilla, estas pantallas no deben verse ni abrirse.
 */
class ConfigurationLevelRoutes
{
    public const GENERAL = [
        'list-banks',
        'list-bank-accounts',
        'list-currencies',
        'list-cards',
        'list-platforms',
    ];

    public const SUNAT = [
        'list-attributes',
        'list-detractions',
        'list-units',
        'list-item-affectations',
        'list-operation-types',
        'list-payments',
        'list-transfer-reason-types',
    ];

    public const INCOME_EXPENSES = [
        'list-payment-methods',
        'list-incomes',
        'list-vouchers-type',
    ];

    public const PDF_SECONDS = [
        'pdf_templates',
        'pdf_ticket_templates',
        'pdf_preprinted_templates',
        'pdf_guide_templates',
    ];

    /**
     * @param  array<int, string>  $path  Segmentos de la URL (explode de request path)
     */
    public static function groupForPath(array $path): ?string
    {
        $first = $path[0] ?? '';
        $second = $path[1] ?? null;

        $single = [
            'list-banks' => 'configuration_general',
            'list-bank-accounts' => 'configuration_general',
            'list-currencies' => 'configuration_general',
            'list-cards' => 'configuration_general',
            'list-platforms' => 'configuration_general',
            'list-attributes' => 'configuration_sunat',
            'list-detractions' => 'configuration_sunat',
            'list-units' => 'configuration_sunat',
            'list-item-affectations' => 'configuration_sunat',
            'list-operation-types' => 'configuration_sunat',
            'list-payments' => 'configuration_sunat',
            'list-transfer-reason-types' => 'configuration_sunat',
            'list-payment-methods' => 'configuration_income_expenses',
            'list-incomes' => 'configuration_income_expenses',
            'list-vouchers-type' => 'configuration_income_expenses',
            'advanced' => 'configuration_advance',
            'login-page' => 'configuration_visual',
            'list-settings' => 'configuration_global',
            'bussiness_turns' => 'configuration_company',
        ];

        if ($second === null && isset($single[$first])) {
            return $single[$first];
        }

        if ($first === 'companies' && $second === 'create') {
            return 'configuration_company';
        }

        if ($first === 'configurations') {
            if (in_array($second, self::PDF_SECONDS, true) || ($second === 'pdf_templates' && isset($path[2]))) {
                return 'configuration_pdf_templates';
            }

            if ($second === 'sale-notes') {
                return 'configuration_advance';
            }
        }

        return null;
    }
}
