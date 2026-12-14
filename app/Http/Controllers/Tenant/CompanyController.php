<?php
namespace App\Http\Controllers\Tenant;

use App\Models\Tenant\Company;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\SoapType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\CompanyRequest;
use App\Http\Requests\Tenant\CompanyEnvironmentRequest;
use App\Services\Crud\CompanySunatConfigService;
use Illuminate\Support\Facades\Schema;
use App\Http\Resources\Tenant\CompanyResource;
use Illuminate\Http\Request;
use App\Http\Requests\Tenant\CompanyPseRequest;
use App\Http\Requests\Tenant\CompanyWhatsAppApiRequest;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use Illuminate\Support\Facades\Storage;
use Modules\Finance\Helpers\UploadFileHelper;

/**
 * Class CompanyController
 *
 * @package App\Http\Controllers\Tenant
 * @mixin  Controller
 */
class CompanyController extends Controller
{
    /**
     * Campos que se guardan desde su propia ficha (entorno, certificado, PSE).
     * El formulario general reenvía la copia cargada al abrir la página, así que
     * si los aceptara podría pisar lo recién guardado en esas fichas.
     */
    private const DEDICATED_FIELDS = [
        'soap_type_id',
        'soap_send_id',
        'soap_username',
        'soap_password',
        'soap_url',
        'soap_sunat_username',
        'soap_sunat_password',
        'api_sunat_id',
        'api_sunat_secret',
        'sire_client_id',
        'sire_client_secret',
        'sire_username',
        'sire_password',
        'sunat_sol_username',
        'sunat_sol_password',
        'sunat_client_id',
        'sunat_client_secret',
        'certificate',
        'send_document_to_pse',
        'pse_provider_id',
        'user_pse',
        'password_pse',
        'url_signature_pse',
        'url_send_cdr_pse',
        'client_id_pse',
        'url_login_pse',
    ];

    public function create()
    {
        return view('tenant.companies.form');
    }

    public function tables()
    {
        $soap_sends = config('tables.system.soap_sends');
        $soap_types = SoapType::all();

        $models = [
            Document::class,
            SaleNote::class,
            Dispatch::class
        ];

        $message = [
            'tiene documentos que fueron creados en demo, por favor borrarlos para evitar conflictos en producción'
        ];

        $verifyDocumentsInDemo =  [
            'success' => false,
        ];

        $types = [];

        foreach ($models as $index => $model) {
            $count = $model::where('soap_type_id', '01')->count();
            if ($count > 0) {
                if ($model === Document::class) {
                   $type = 'Factura/Boleta o Nota de Crédito o Nota de Débito';
                } else if ($model === SaleNote::class) {
                   $type = 'Nota de Venta';
                } else if ($model === Dispatch::class) {
                   $type = 'Guía de Remisión';
                }

                array_unshift($message, $type);
                $types[] = ['description' => $type, 'count' => $count];

                $verifyDocumentsInDemo['success'] = true;
            } 
        }

        $verifyDocumentsInDemo['types'] = $types;
        $verifyDocumentsInDemo['message'] = implode(', ', $message);

        return compact('soap_types', 'soap_sends', 'verifyDocumentsInDemo');
    }

    public function getPseProviders()
    {
        // Solo los proveedores activos (compartido con /api/company/pse-providers)
        return response()->json(app(CompanySunatConfigService::class)->pseProviders());
    }

    public function record()
    {
        $company = Company::active();
        $record = new CompanyResource($company);

        return $record;
    }

    public function store(CompanyRequest $request)
    {
        $id = $request->input('id');
        $company = Company::find($id);
        $company->fill($request->except(array_merge([
            'smtp_host',
            'smtp_port',
            'smtp_user',
            'smtp_password',
            'smtp_encryption',
        ], self::DEDICATED_FIELDS)));
        $company->save();

        $smtpData = $request->only([
            'smtp_host',
            'smtp_port',
            'smtp_user',
            'smtp_password',
            'smtp_encryption',
        ]);

        $configuration = Configuration::first();
        if (!$configuration) {
            $configuration = new Configuration();
        }
        $configuration->fill($smtpData);
        $configuration->save();

        return [
            'success' => true,
            'message' => 'Empresa actualizada'
        ];
    }

    /**
     * Entorno del sistema: tipo y canal de envío, credenciales OSE y
     * credenciales SUNAT unificadas (usadas por envío SUNAT, guías y SIRE).
     */
    public function storeEnvironment(CompanyEnvironmentRequest $request)
    {
        if (!Schema::connection('tenant')->hasColumn('companies', 'sunat_sol_username')) {
            return [
                'success' => false,
                'message' => 'Faltan migraciones del sistema para las credenciales SUNAT unificadas. Contacte a soporte.',
            ];
        }

        $service = app(CompanySunatConfigService::class);
        $company = Company::active();
        // Sin permiso de entorno, tipo, canal y usuarios/claves quedan bloqueados (igual que en la vista)
        $locked = $service->isLocked();

        // Lógica compartida con la API (/api/company/sunat-config)
        $service->saveEnvironment($company, $request->all(), $locked, 'web');

        return [
            'success' => true,
            'message' => 'Entorno del sistema actualizado',
            'data' => [
                'soap_type_id' => $company->soap_type_id,
                'soap_send_id' => $company->soap_send_id,
                'send_document_to_pse' => (bool) $company->send_document_to_pse,
            ],
        ];
    }

    public function uploadFile(Request $request)
    {
        if ($request->hasFile('file')) {

            $company = Company::active();

            $type = $request->input('type');

            $file = $request->file('file');

            if (!$file->isValid() || empty($file->getPathname()) || !is_file($file->getPathname())) {
                return [
                    'success' => false,
                    'message' => __('app.actions.upload.error'),
                ];
            }

            $ext = $file->getClientOriginalExtension();
            // Nombre único: el mismo archivo (logo_RUC.png) quedaba en caché y, en Windows,
            // no se podía reemplazar mientras el facturador lo estaba mostrando.
            $baseName = $type . '_' . $company->number;
            if (in_array($type, ['logo', 'logo_dark'], true)) {
                $baseName .= '_' . time();
            }
            $name = $baseName . '.' . $ext;


            if (($type === 'logo')) {
                $v = request()->validate(['file' => 'required|mimes:jpeg,png,jpg,gif,svg,webp|max:2048']);

                UploadFileHelper::checkIfValidFile($name, $file->getPathName(), true);

                $absolutePath = $file->getPathname();
                $mime = mime_content_type($absolutePath) ?: '';
                $isSvg = str_contains($mime, 'svg') || strtolower($ext) === 'svg';

                if ($isSvg) {
                    // SVG: se guarda tal cual (sin compresión).
                    $stream = fopen($file->getPathname(), 'r');
                    Storage::put('public/uploads/logos/' . $name, $stream);
                    if (is_resource($stream)) fclose($stream);
                } else {
                    // Optimizar raster para que el base64 del PDF no infle el documento.
                    $maxWidth = 300;
                    $targetBytes = 100 * 1024; // ~100KB

                    $optimized = UploadFileHelper::optimizeRasterImageToTargetJpg(
                        $absolutePath,
                        $maxWidth,
                        $targetBytes,
                        60,
                        10
                    );

                    if (!$optimized) {
                        // Fallback: compresión más agresiva si el optimizador falla.
                        $image = \Intervention\Image\ImageManagerStatic::make($absolutePath);
                        $image->resize($maxWidth, null, function ($constraint) {
                            $constraint->aspectRatio();
                            $constraint->upsize();
                        });
                        if (UploadFileHelper::imageSupportsTransparency($absolutePath)) {
                            $optimizedBytes = (string) $image->encode('png');
                            $optimizedExt = 'png';
                        } else {
                            $optimizedBytes = (string) $image->encode('jpg', 25);
                            $optimizedExt = 'jpg';
                        }
                    } else {
                        $optimizedBytes = (string) $optimized['bytes'];
                        $optimizedExt = $optimized['extension'] ?? 'jpg';
                    }

                    $name = $baseName . '.' . $optimizedExt;
                    Storage::put('public/uploads/logos/' . $name, $optimizedBytes);
                }
            }

            if (($type === 'logo_dark')) {
                $v = request()->validate(['file' => 'required|mimes:jpeg,png,jpg,gif,svg,webp|max:2048']);
                UploadFileHelper::checkIfValidFile($name, $file->getPathName(), true);
                $absolutePath = $file->getPathname();
                $mime = mime_content_type($absolutePath) ?: '';
                $isSvg = str_contains($mime, 'svg') || strtolower($ext) === 'svg';

                if ($isSvg) {
                    $stream = fopen($file->getPathname(), 'r');
                    Storage::put('public/uploads/logos/' . $name, $stream);
                    if (is_resource($stream)) fclose($stream);
                } else {
                    $maxWidth = 300;
                    $targetBytes = 100 * 1024; // ~100KB

                    $optimized = UploadFileHelper::optimizeRasterImageToTargetJpg(
                        $absolutePath,
                        $maxWidth,
                        $targetBytes,
                        60,
                        10
                    );

                    if (!$optimized) {
                        $image = \Intervention\Image\ImageManagerStatic::make($absolutePath);
                        $image->resize($maxWidth, null, function ($constraint) {
                            $constraint->aspectRatio();
                            $constraint->upsize();
                        });
                        if (UploadFileHelper::imageSupportsTransparency($absolutePath)) {
                            $optimizedBytes = (string) $image->encode('png');
                            $optimizedExt = 'png';
                        } else {
                            $optimizedBytes = (string) $image->encode('jpg', 25);
                            $optimizedExt = 'jpg';
                        }
                    } else {
                        $optimizedBytes = (string) $optimized['bytes'];
                        $optimizedExt = $optimized['extension'] ?? 'jpg';
                    }

                    $name = $baseName . '.' . $optimizedExt;
                    Storage::put('public/uploads/logos/' . $name, $optimizedBytes);
                }
            }

            // if (($type === 'logo_store')) {
            //     request()->validate(['file' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:2048']);
            //     $file->storeAs(($type === 'logo_store') ? 'public/uploads/logos' : 'certificates', $name);
            // }

            if (($type === 'favicon')) {
                request()->validate(['file' => 'required|image|mimes:png,webp|max:1024']);
                $filename = time() . '.' . $ext;
                $name = 'storage/uploads/favicons/' . $filename;

                UploadFileHelper::checkIfValidFile($name, $file->getPathName(), true, 'png,webp', ['image/png', 'image/webp']);

                $stream = fopen($file->getPathname(), 'r');
                Storage::put('public/uploads/favicons/'.$filename, $stream);
                if (is_resource($stream)) fclose($stream);
            }

            if (($type === 'img_firm')) {
                request()->validate(['file' => 'required|image|mimes:jpeg,png,jpg,gif,svg,webp|max:2048']);
                UploadFileHelper::checkIfValidFile($name, $file->getPathName(), true);
                $stream = fopen($file->getPathname(), 'r');
                Storage::put('public/uploads/firms/'.$name, $stream);
                if (is_resource($stream)) fclose($stream);
            }

            // $file->storeAs(($type === 'img_firm') ? 'public/uploads/firms' : 'certificates', $name);

            if (in_array($type, ['logo', 'logo_dark'], true)) {
                $previous = $company->$type;
                $previousFile = is_string($previous) ? basename($previous) : '';
                if ($previousFile !== '' && $previousFile !== $name) {
                    Storage::delete('public/uploads/logos/' . $previousFile);
                }
            }

            $company->$type = $name;

            $company->save();

            if ($type === 'logo') {
                $establishment = \App\Models\Tenant\Establishment::withOut(['country', 'department', 'province', 'district'])
                    ->where('code', '0000')
                    ->first();

                if ($establishment) {
                    $logoActual = $establishment->getRawOriginal('logo');
                    $logoPropio = $logoActual && !str_contains(basename((string) $logoActual), 'establishment_0000_');

                    if (!$logoPropio) {
                        $sourcePath = 'public/uploads/logos/' . $name;

                        if (Storage::exists($sourcePath)) {
                            if ($logoActual) {
                                $oldCopy = basename((string) $logoActual);
                                Storage::delete('public/uploads/logos/' . $oldCopy);
                            }

                            $newName = 'establishment_0000_' . time() . '_' . $name;

                            Storage::copy($sourcePath, 'public/uploads/logos/' . $newName);

                            $establishment->logo = 'storage/uploads/logos/' . $newName;
                            $establishment->save();
                        }
                    }
                }
            }

            return [
                'success' => true,
                'message' => __('app.actions.upload.success'),
                'name' => $name,
                'type' => $type
            ];
        }
        return [
            'success' => false,
            'message' => __('app.actions.upload.error'),
        ];
    }


    /**
     * Registrar datos de configuracion para enviar xml/cdr a PSE
     *
     * @param  Request $request
     * @return array
     */
    public function storeSendPse(CompanyPseRequest $request)
    {
        $company = Company::firstOrFail();
        // Lógica compartida con la API (/api/company/pse-config)
        app(CompanySunatConfigService::class)->savePse($company, $request->all(), 'web');

        return [
            'success' => true,
            'message' => 'Datos guardados correctamente'
        ];
    }


    /**
     * Obtener datos de configuracion de PSE
     *
     * @param  Request $request
     * @return array
     */
    public function recordSendPse()
    {

        $company = Company::firstOrFail();

        return [
            'send_document_to_pse' => $company->send_document_to_pse,
            'pse_provider_id' => $company->pse_provider_id,
            'url_signature_pse' => $company->url_signature_pse,
            'url_send_cdr_pse' => $company->url_send_cdr_pse,
            'client_id_pse' => $company->client_id_pse,
            'url_login_pse' => $company->url_login_pse,
            'user_pse' => $company->user_pse,
            'password_pse' => $company->password_pse,
        ];

    }


    /**
     * Registrar datos de configuracion para WhatsApp Api
     *
     * @param  CompanyWhatsAppApiRequest $request
     * @return array
     */
    public function storeWhatsAppApi(CompanyWhatsAppApiRequest $request)
    {
        $company = Company::active();
        $company->ws_api_token = $request->ws_api_token;
        $company->ws_api_phone_number_id = $request->ws_api_phone_number_id;
        $company->save();

        return [
            'success' => true,
            'message' => 'Datos guardados correctamente'
        ];
    }


    /**
     *
     * Obtener datos de configuracion de WhatsApp Api
     *
     * @param  Request $request
     * @return array
     */
    public function recordWhatsAppApi()
    {
        $company = Company::selectDataWhatsAppApi()->firstOrFail();

        return [
            'ws_api_token' => $company->ws_api_token,
            'ws_api_phone_number_id' => $company->ws_api_phone_number_id,
        ];
    }

    /**
     * Eliminar logo (modo claro o modo oscuro)
     *
     * @param Request $request
     * @return array
     */
    public function deleteLogo(Request $request)
    {
        $request->validate([
            'type' => 'required|in:logo,logo_dark,favicon'
        ]);

        $company = Company::active();
        $type = $request->input('type');
        
        if (!$company->$type) {
            return [
                'success' => false,
                'message' => 'No hay logo para eliminar'
            ];
        }

        $currentLogo = $company->$type;
        
        try {
            // Para logos: public/uploads/logos/, para favicon: public/uploads/favicons/
            $baseDir = ($type === 'favicon') ? 'public/uploads/favicons/' : 'public/uploads/logos/';
            $filePath = $baseDir . basename($currentLogo);

            // Eliminar el archivo físico si existe
            if (Storage::exists($filePath)) {
                Storage::delete($filePath);
            }

            // Limpiar el campo en la base de datos
            $company->$type = null;
            $company->save();

            $logoName = match ($type) {
                'logo' => 'Logo (modo claro)',
                'logo_dark' => 'Logo (modo oscuro)',
                'favicon' => 'Favicon (ícono web)',
            };

            return [
                'success' => true,
                'message' => $logoName . ' eliminado correctamente',
                'type' => $type
            ];

        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => 'Error al eliminar el logo: ' . $e->getMessage()
            ];
        }
    }


}
