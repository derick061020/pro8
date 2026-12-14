<?php

namespace App\Services\Crud;

use App\Models\Tenant\Establishment;
use Exception;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Facades\Image;
use Modules\Finance\Helpers\UploadFileHelper;

/**
 * Logo del establecimiento: mismo proceso que Tenant\EstablishmentController@store
 * (validación del archivo, 450 px de ancho, fondo blanco para PNG, JPG al 70 %
 * en storage/uploads/logos).
 */
class EstablishmentLogoService
{
    public function replace(Establishment $establishment, UploadedFile $file): string
    {
        $basename = (string) time();
        $ext = strtolower($file->getClientOriginalExtension());

        UploadFileHelper::checkIfValidFile($basename . '.' . $ext, $file->getRealPath(), true);

        $image = Image::make($file->getRealPath());
        $image->orientate();
        $image->resize(450, null, function ($constraint) {
            $constraint->aspectRatio();
            $constraint->upsize();
        });

        if ($image->mime() === 'image/png') {
            $canvas = Image::canvas($image->width(), $image->height(), '#ffffff');
            $canvas->insert($image, 'top-left', 0, 0);
            $image = $canvas;
        }

        $output = $basename . '.jpg';
        Storage::put('public/uploads/logos/' . $output, (string) $image->encode('jpg', 70));

        $this->deleteFile($establishment->logo);

        $establishment->logo = 'storage/uploads/logos/' . $output;
        $establishment->save();

        return $establishment->logo;
    }

    public function remove(Establishment $establishment): void
    {
        if (!$establishment->logo) {
            return;
        }

        $this->deleteFile($establishment->logo);
        $establishment->logo = null;
        $establishment->save();
    }

    private function deleteFile($path): void
    {
        if (empty($path) || !is_string($path)) {
            return;
        }

        $basename = basename(str_replace('\\', '/', $path));
        if ($basename === '') {
            return;
        }

        try {
            $storage_path = 'public/uploads/logos/' . $basename;
            if (Storage::exists($storage_path)) {
                Storage::delete($storage_path);
            }
        } catch (Exception $e) {
            Log::warning('No se pudo borrar el logo del establecimiento', ['path' => $path, 'error' => $e->getMessage()]);
        }
    }
}
