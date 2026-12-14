<?php

namespace App\Http\Resources\Tenant;

use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\Tenant\Configuration;
use App\Services\Tenant\SunatCredentials;


/**
 * Class CompanyResource
 *
 * @package App\Http\Resources\Tenant
 * @mixin JsonResource
 */
class CompanyResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request
     * @return array
     */
    public function toArray($request)
    {
        $configuration = Configuration::first();
        $sunat = SunatCredentials::fromCompany($this->resource);
        $uses_ose = SunatCredentials::usesOse($this->resource);

        return [
            'id' => $this->id,
            'number' => $this->number,
            'name' => $this->name,
            'trade_name' => $this->trade_name,
            'soap_send_id' => $this->soap_send_id,
            'soap_type_id' => $this->soap_type_id,
            'soap_username' => $uses_ose ? $this->soap_username : null,
            'soap_url' => $this->soap_url,
            // Credenciales SUNAT vigentes: la vista las muestra y permite ocultarlas.
            'sunat_sol_username' => $sunat->username(),
            'sunat_sol_password' => $sunat->password(),
            'has_sunat_sol_password' => !empty($sunat->password()),
            'sunat_client_id' => $sunat->clientId(),
            'sunat_client_secret' => $sunat->clientSecret(),
            'has_sunat_client_secret' => !empty($sunat->clientSecret()),
            // Credenciales del proveedor OSE (solo si envía por OSE)
            'ose_username' => $uses_ose ? $this->soap_username : null,
            'has_ose_password' => $uses_ose && !empty($this->soap_password),
            'certificate' => $this->certificate,
            'certificate_due' => $this->certificate_due,
            'logo' => $this->logo,
            'logo_dark' => $this->logo_dark,
            'detraction_account' => $this->detraction_account,
            'logo_store' => $this->logo_store,
            'operation_amazonia' => (bool) $this->operation_amazonia,
            'config_system_env' => (bool) $configuration->config_system_env,
            'img_firm' => $this->img_firm,
            'favicon' => $this->favicon,
            'cod_digemid' => $this->cod_digemid,
            'is_pharmacy' => $configuration->isPharmacy(),
            'integrated_query_client_id' => $this->integrated_query_client_id,
            'integrated_query_client_secret' => $this->integrated_query_client_secret,
            'send_document_to_pse' => $this->send_document_to_pse,
            'url_send_cdr_pse' => $this->url_send_cdr_pse,
            'url_signature_pse' => $this->url_signature_pse,
            'client_id_pse' => $this->client_id_pse,
            'app_logo' => $this->app_logo,
            'title_web' => $this->title_web,
            'smtp_host' => $configuration->smtp_host,
            'smtp_port' => $configuration->smtp_port,
            'smtp_user' => $configuration->smtp_user,
            'smtp_password' => $configuration->smtp_password,
            'smtp_encryption' => $configuration->smtp_encryption,
            'pse_provider_id' => $this->pse_provider_id,
            'qr_api_enable_ws' => $configuration->qr_api_enable,
            'qr_api_url_ws' => $configuration->qr_api_url,
            'qr_api_key_ws' => $configuration->qr_api_apiKey,
            'mtc_code' => $this->mtc_code
        ];
    }
}
