<?php
namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Company;
use App\Services\Crud\CompanySunatConfigService;
use Exception;
use Illuminate\Http\Request;
use App\Models\Tenant\Configuration;


class CertificateController extends Controller
{
    public function record()
    {
        $company = Company::active();
        $configuration = Configuration::first();

        return [
            'certificate' => $company->certificate,
            'config_system_env' => (bool)$configuration->config_system_env
        ];
    }

    public function uploadFile(Request $request)
    {
        if ($request->hasFile('file')) {
            try {
                $company = Company::active();
                $password = $request->input('password');
                $file = $request->file('file');
                $pfx = file_get_contents($file);
                // Lógica compartida con la API (POST /api/company/certificate)
                app(CompanySunatConfigService::class)->storeCertificate($company, $pfx, $password, 'web');

                return [
                    'success' => true,
                    'message' =>  __('app.actions.upload.success'),
                ];
            } catch (Exception $e) {
                return [
                    'success' => false,
                    'message' =>  $e->getMessage()
                ];
            }
        }
        return [
            'success' => false,
            'message' =>  __('app.actions.upload.error'),
        ];
    }

    public function destroy()
    {
        $company = Company::active();
        app(CompanySunatConfigService::class)->deleteCertificate($company, 'web');

        return [
            'success' => true,
            'message' => 'Cliente eliminado con éxito'
        ];
    }
}
