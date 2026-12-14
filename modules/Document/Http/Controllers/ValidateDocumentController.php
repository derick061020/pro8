<?php

namespace Modules\Document\Http\Controllers;

use App\Models\Tenant\Configuration;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Routing\Controller;
use App\Models\Tenant\Document;
use Modules\Document\Http\Resources\ValidateDocumentsCollection;
use App\Models\Tenant\Catalogs\DocumentType;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Series;
use App\Services\SeriesResolver;
use App\Models\Tenant\StateType;
use Modules\Document\Http\Requests\ValidateDocumentsRequest;
// use App\CoreFacturalo\Services\Extras\ValidateCpe2;
use App\Models\Tenant\Company;
use App\CoreFacturalo\Helpers\Storage\CdrInSystem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\CoreFacturalo\Helpers\Storage\StorageDocument;
use Modules\Document\Helpers\ConsultCdr;
use App\CoreFacturalo\Services\IntegratedQuery\{
    AuthApi,
    ValidateCpe,
};

class ValidateDocumentController extends Controller
{
    use StorageDocument;
    use CdrInSystem;

    protected $access_token;

    public function index()
    {
        return view('document::validate_documents.index');
    }


    public function records(ValidateDocumentsRequest $request)
    {


        $auth_api = (new AuthApi())->getToken();
        if(!$auth_api['success']) return $auth_api;
        $this->access_token = $auth_api['data']['access_token'];

        $records = $this->getRecords($request);
        $validate_documents = $this->validateDocuments($records);

        return new ValidateDocumentsCollection($validate_documents);

    }


    public function validateDocuments($records){

        $config = Configuration::first();
        if (empty($config)) {
            $config = new Configuration();
        }
        $records_paginate = $records->paginate($config->getNewValidatorPagination());
        $state_type_ids = StateType::pluck('id');

        // dd($this->access_token, $records_paginate->getCollection());

        // la empresa es la misma para todos los comprobantes: se consulta una sola vez
        $company = null;

        foreach ($records_paginate->getCollection() as $document)
        {
            if (!$company) $company = Company::first();

            $validate_cpe = new ValidateCpe(
                                $this->access_token,
                                $company->number,
                                $document->document_type_id,
                                $document->series,
                                $document->number,
                                $document->date_of_issue,
                                $document->total
                            );

            $response = $validate_cpe->search();

            // dd($response);

            if ($response['success']) {

                $document->message = $response['message'];
                $document->sunat_state_type_id = $response['data']['state_type_id'];
                $document->code = $response['data']['estadoCp'];
                $document->response = $response;

                //no existe en sunat: se verifica si el cdr está almacenado en el sistema
                $document->cdr_in_system = $state_type_ids->contains($document->sunat_state_type_id)
                    ? null
                    : $this->hasAcceptedCdrInSystem($document);

            } else{

                $document->message = $response['message'];
                $document->sunat_state_type_id = null;
                $document->code = '-2';  //custom code
                $document->response = $response;
                $document->cdr_in_system = null;

            }

        }

        return $records_paginate;
    }


    public function getRecords($request){


        $start_number = $request->start_number;
        $end_number = $request->end_number;
        $document_type_id = $request->document_type_id;
        $series = $request->series;

        if($end_number){

            $records = Document::where('document_type_id',$document_type_id)
                            ->where('series',$series)
                            ->whereBetween('number', [$start_number , $end_number])
                            ->latest();

        }else{

            $records = Document::where('document_type_id',$document_type_id)
                            ->where('series',$series)
                            ->where('number',$start_number)
                            ->latest();
        }

        return $records;

    }


    public function data_table()
    {

        $document_types = DocumentType::whereIn('id', ['01', '03','07', '08'])->get();
        $series = app(SeriesResolver::class)->applyContext(Series::whereIn('document_type_id', ['01', '03','07', '08']))->get();

        return compact('document_types','series');
    }


    public function regularize(ValidateDocumentsRequest $request)
    {

        $auth_api = (new AuthApi())->getToken();
        if(!$auth_api['success']) return $auth_api;
        $this->access_token = $auth_api['data']['access_token'];

        $records = $this->getRecords($request)->get();
        $state_types = StateType::get();
        $shipping_time_days = (int) Configuration::value('shipping_time_days');

        $data = DB::connection('tenant')->transaction(function() use($records, $state_types, $shipping_time_days){

            // la empresa es la misma para todos los comprobantes: se consulta una sola vez
            $company = null;

            foreach ($records as $document)
            {
                if (!$company) $company = Company::first();

                $validate_cpe = new ValidateCpe(
                                    $this->access_token,
                                    $company->number,
                                    $document->document_type_id,
                                    $document->series,
                                    $document->number,
                                    $document->date_of_issue,
                                    $document->total
                                );

                $response = $validate_cpe->search();

                // dd($response, $document);

                if ($response['success']) {

                    $sunat_state_type_id = $response['data']['state_type_id'];

                    if($document->state_type_id !== $sunat_state_type_id){

                        $state_type = $state_types->first(function($state) use($sunat_state_type_id){
                            return $state->id === $sunat_state_type_id;
                        });

                        if($state_type){

                            //cpe existe - actualizando estado
                            $results [] = $this->getResult($document, 'El estado del CPE fue actualizado', true, $sunat_state_type_id);

                            $document->update([
                                'state_type_id' => $state_type->id
                            ]);

                            // Si el comprobante quedó ACEPTADO, obtener y guardar su CDR
                            // para que exista el archivo (la validación por API de validez
                            // solo devuelve el estado, no la constancia).
                            if ($state_type->id === '05') {
                                $this->ensureCdrStored($document);
                            }

                        }elseif($this->hasAcceptedCdrInSystem($document)){
                            //cpe no existe en sunat pero el cdr vive en el sistema: no se cambia a registrado/rechazado
                            //para evitar reenviar un comprobante que ya tiene constancia de recepción
                            $results [] = $this->getResult($document, 'No existe en Sunat pero el CDR aceptado existe en el sistema - no se cambió el estado', false, $document->state_type_id);

                        }else{
                            //cpe no existe: si aún está dentro del plazo de envío (shipping_time_days) pasa a registrado (01)
                            //para poder reenviarlo, si el plazo caducó se cambia a rechazado (09)
                            $in_shipping_time = ($shipping_time_days - $document->getDiffInDaysDateOfIssue()) > 0;
                            $new_state_type_id = $in_shipping_time ? '01' : '09';

                            $description = $in_shipping_time
                                ? 'No existe en Sunat - dentro del plazo de envío, se cambió a Registrado'
                                : 'No existe en Sunat - plazo de envío caducado, se cambió a Rechazado';

                            $results [] = $this->getResult($document, $description, true, $new_state_type_id);

                            $document->update([
                                'state_type_id' => $new_state_type_id
                            ]);
                        }

                    }else{

                        $results [] = $this->getResult($document, 'Estado de sunat igual al del sistema', false, $sunat_state_type_id);
                    }


                } else{

                    //error en la busqueda
                    $results [] = $this->getResult($document, 'Error en la busqueda: '.$response['message'], false, $sunat_state_type_id);

                }
            }

            return $results;
        });

        return [
            'success' => true,
            'message' => 'Estados regularizados correctamente',
            'data' => $data
        ];

    }


    /**
     * Garantiza que el CDR de un comprobante ACEPTADO quede almacenado.
     *
     * La validación masiva usa la API de validez del CPE, que solo devuelve el
     * estado (aceptado/rechazado) y no la constancia. Por eso, al pasar a
     * ACEPTADO, se consulta el CDR real a SUNAT y se guarda:
     *  - Facturas/notas (01, 07, 08): getStatusCdr (CDR individual).
     *  - Boletas (03): SUNAT no emite CDR individual; su constancia es la del
     *    resumen diario y se resuelve al descargar (fallback en DownloadController).
     *
     * No interrumpe el proceso masivo si falla: solo lo registra en el log.
     *
     * @param  Document $document
     * @return void
     */
    private function ensureCdrStored(Document $document)
    {
        // Ya existe el archivo del CDR.
        if ($this->existFileInStorage($document->filename, 'cdr')) {
            return;
        }

        // Solo facturas y notas tienen CDR individual recuperable desde SUNAT.
        if (!in_array($document->document_type_id, ['01', '07', '08'], true)) {
            return;
        }

        try {
            (new ConsultCdr)->search($document);
        } catch (\Throwable $e) {
            Log::warning("Validación masiva: no se pudo obtener el CDR de {$document->filename}: ".$e->getMessage());
        }
    }

    private function getResult($document, $description, $updated, $sunat_state_type_id)
    {

        return [
            'number_full' => $document->number_full,
            'description' => $description,
            'updated' => $updated,
            'initial_state' => $document->state_type_id,
            'final_state' => $sunat_state_type_id,
        ];

    }


    // public function validateDocuments($records){

    //     $records_paginate = $records->paginate(config('tenant.items_per_page'));
    //     // $documents = $records_paginate->getCollection();

    //     // dd($records_paginate->getCollection());

    //     foreach ($records_paginate->getCollection() as $document)
    //     {
    //         // evitado el buble de consulta
    //         // reValidate:
    //         $validate_cpe = new ValidateCpe2();
    //         $response = $validate_cpe->search($document->company->number,
    //                                             $document->document_type_id,
    //                                             $document->series,
    //                                             $document->number,
    //                                             $document->date_of_issue,
    //                                             $document->total
    //                                         );
    //         if ($response['success']) {

    //             $response_code = $response['data']['comprobante_estado_codigo'];
    //             $response_description = $response['data']['comprobante_estado_descripcion'];

    //             $message = $document->number_full.'|Código: '.$response_code.'|Mensaje: '.$response_description;

    //             $document->message = $message;
    //             $document->state_type_sunat_description = $response_description;
    //             $document->code = $response_code;

    //         } //else {

    //             // goto reValidate;
    //         //}
    //     }

    //     return $records_paginate;
    // }

}
