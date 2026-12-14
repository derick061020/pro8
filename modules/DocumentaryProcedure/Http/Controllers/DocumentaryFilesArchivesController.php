<?php

    namespace Modules\DocumentaryProcedure\Http\Controllers;

    use App\CoreFacturalo\Helpers\Storage\StoragePermission;
    use Illuminate\Routing\Controller;
    use Illuminate\Support\Facades\Storage;
    use Modules\DocumentaryProcedure\Models\DocumentaryFile;
    use Modules\DocumentaryProcedure\Models\DocumentaryFilesArchives;
    use Modules\DocumentaryProcedure\Models\DocumentaryGuidesNumber;

    class DocumentaryFilesArchivesController extends Controller {

        /**
         * @param \Modules\DocumentaryProcedure\Models\DocumentaryFilesArchives $id
         *
         * @return \Symfony\Component\HttpFoundation\StreamedResponse
         */
        public function download(DocumentaryFilesArchives $id) {
            $e = Storage::exists($id->getAttachedFile());
            if ($e) {
                return StoragePermission::download(config('filesystems.default'), $id->getAttachedFile(), $id->getPublicName());

            }
            abort(404);

        }

        /**
         * @param \Modules\DocumentaryProcedure\Models\DocumentaryFilesArchives $id
         *
         * @return \Illuminate\Http\JsonResponse
         * @throws \Exception
         */
        public function destroy(DocumentaryFilesArchives $id) {
            // El adjunto debe pertenecer a un expediente existente (directo o por su etapa)
            $documentary_file_id = (int)$id->documentary_file_id;
            if ($documentary_file_id === 0 && (int)$id->documentary_guides_number_id !== 0) {
                $documentary_file_id = (int)DocumentaryGuidesNumber::where('id', $id->documentary_guides_number_id)
                    ->value('doc_file_id');
            }
            if ($documentary_file_id === 0 || !DocumentaryFile::where('id', $documentary_file_id)->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'El archivo no pertenece a un expediente existente.',
                ], 404);
            }

            $file = $id->getAttachedFile();
            $data = [
                'success' => false,
                'file' => $file,
            ];
            $e = Storage::exists($file);
            if ($e) {
                Storage::delete($file);
                $id->delete();
                $data['success'] = true;
                $data['message'] = 'El registro se ha borrado';
            } else {
                if($id != null) {
                    $id->delete();
                }
                $data['success'] = true;
                $data['message'] = "El archivo no existe";
            }

            return json_encode($data);
        }

    }
