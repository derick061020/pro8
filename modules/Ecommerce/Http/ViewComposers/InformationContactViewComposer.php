<?php

namespace Modules\Ecommerce\Http\ViewComposers;

use App\Models\Tenant\ConfigurationEcommerce;
use App\Models\Tenant\Company;
use App\Models\Tenant\Establishment;



class InformationContactViewComposer
{
    // Valores de ejemplo que inserta la migración 2019_11_18_154307
    private const SAMPLE_EMAIL = 'admin@mail.com';
    private const SAMPLE_PHONE = '01 505-5555';

    public function compose($view)
    {
        $information = ConfigurationEcommerce::first();
        if ($information) {
            $this->applyCompanyContactFallback($information);
        }
        $view->information = $information;
        // Agregar información de la empresa (nombre) para usarla en vistas como el footer
        $view->company = Company::first();
    }

    /**
     * Si el email/teléfono de contacto es el de ejemplo o está vacío, muestra el del
     * establecimiento principal (solo en memoria, no se guarda).
     */
    private function applyCompanyContactFallback(ConfigurationEcommerce $information): void
    {
        $email = trim((string) $information->information_contact_email);
        $phone = trim((string) $information->information_contact_phone);
        $emailIsSample = $email === '' || strcasecmp($email, self::SAMPLE_EMAIL) === 0;
        $phoneIsSample = $phone === '' || $phone === self::SAMPLE_PHONE;

        if (!$emailIsSample && !$phoneIsSample) {
            return;
        }

        $contact = self::establishmentContact();
        if ($emailIsSample) {
            $information->information_contact_email = $contact['email'];
        }
        if ($phoneIsSample) {
            $information->information_contact_phone = $contact['telephone'];
        }
    }

    private static function establishmentContact(): array
    {
        // Una sola consulta por request (el composer corre en varias vistas del mismo layout)
        $attributes = request()->attributes;
        if (!$attributes->has('ecommerce_establishment_contact')) {
            $establishment = Establishment::where('code', '0000')->first() ?: Establishment::orderBy('id')->first();
            $clean = function ($value) {
                $value = trim((string) $value);
                // "-" es el valor de relleno usado en establecimientos sin dato
                return ($value === '' || $value === '-') ? null : $value;
            };
            $attributes->set('ecommerce_establishment_contact', [
                'email' => $establishment ? $clean($establishment->email) : null,
                'telephone' => $establishment ? $clean($establishment->telephone) : null,
            ]);
        }

        return $attributes->get('ecommerce_establishment_contact');
    }
}
