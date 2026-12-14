<?php

namespace Tests\Feature\Api\Legacy\Catalog\Concerns;

use App\CoreFacturalo\Facturalo;
use App\CoreFacturalo\WS\Client\WsClient;
use App\Models\Tenant\Company;
use App\Models\Tenant\ExchangeRate;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * SUNAT simulado por SOAP para los controladores API que emiten con
 * Facturalo (resúmenes, anulaciones, retenciones, percepciones y
 * liquidaciones de compra).
 *
 * Los controladores resuelven Facturalo desde el contenedor: aquí se enlaza
 * una subclase que reemplaza el WsClient (SoapClient real) por un doble que
 * responde sendSummary / getStatus / sendBill con un ticket o un CDR armado
 * en memoria. Cualquier otra operación SOAP hace fallar el test: nada sale
 * a la red.
 */
trait SunatSoapFakes
{
    /** @var object WsClient falso compartido por todas las instancias de Facturalo */
    protected $soap;

    /** @var array Ids máximos por tabla antes del test (para borrar los archivos emitidos) */
    private $emitted_before = [];

    /** Tablas con columna filename que estos tests pueden emitir */
    private $emitted_tables = ['summaries', 'voided', 'retentions', 'perceptions', 'purchase_settlements'];

    protected function fakeSunatSoap(): void
    {
        // Emitir arma el PDF (mPDF)
        $limit = ini_get('memory_limit');
        if ($limit !== '-1' && (int) $limit < 512 && preg_match('/^\d+M$/i', $limit)) {
            ini_set('memory_limit', '512M');
        }

        // Envío directo a SUNAT por SOAP (ni PSE ni OSE por REST): es el camino que simula el doble
        DB::connection('tenant')->table('companies')->update([
            'send_document_to_pse' => false,
            'soap_send_id' => '01',
            'soap_type_id' => '01',
        ]);

        if (!ExchangeRate::where('date', date('Y-m-d'))->where('sale', '>', 1)->exists()) {
            ExchangeRate::create(['date' => date('Y-m-d'), 'date_original' => date('Y-m-d'), 'sale' => 3.75,
                'sale_original' => 3.75, 'purchase' => 3.7, 'purchase_original' => 3.7]);
        }

        foreach ($this->emitted_tables as $table) {
            $this->emitted_before[$table] = (int) DB::connection('tenant')->table($table)->max('id');
        }

        $this->soap = $this->makeFakeWsClient();

        $soap = $this->soap;
        $this->app->bind(Facturalo::class, function () use ($soap) {
            return new class($soap) extends Facturalo {
                public function __construct($soap)
                {
                    parent::__construct();
                    $this->wsClient = $soap;
                }
            };
        });
    }

    /**
     * Borra XML, PDF y CDR de lo emitido: la base se revierte, los archivos no.
     */
    protected function cleanEmittedFiles(): void
    {
        foreach ($this->emitted_before as $table => $max_id) {
            DB::connection('tenant')->table($table)->where('id', '>', $max_id)->pluck('filename')->filter()
                ->each(fn ($filename) => Storage::disk('tenant')->delete([
                    "unsigned/{$filename}.xml", "signed/{$filename}.xml", "pdf/{$filename}.pdf",
                    "cdr/R-{$filename}.zip", "cdr/R-{$filename}.xml",
                ]));
        }
    }

    /**
     * Operaciones SOAP recibidas, en orden: [['method' => ..., 'fileName' => ..., 'ticket' => ...], ...]
     */
    protected function soapCalls(): array
    {
        return $this->soap->calls;
    }

    protected function soapMethods(): array
    {
        return array_column($this->soap->calls, 'method');
    }

    private function makeFakeWsClient()
    {
        return new class extends WsClient {
            public $calls = [];

            /** Código de respuesta del CDR que devuelven getStatus y sendBill */
            public $cdr_code = '0';

            public function __construct()
            {
                // sin SoapClient: no hay WSDL ni red
            }

            public function setCredentials($user, $password)
            {
            }

            public function setService($url)
            {
            }

            public function call($function, $arguments)
            {
                $parameters = $arguments['parameters'] ?? [];
                $file = isset($parameters['fileName']) ? basename($parameters['fileName'], '.zip') : null;
                $this->calls[] = ['method' => $function, 'fileName' => $file, 'ticket' => $parameters['ticket'] ?? null];

                switch ($function) {
                    case 'sendSummary':
                        return (object) ['ticket' => 'TEST-' . substr(md5($file . count($this->calls)), 0, 12)];
                    case 'getStatus':
                        return (object) ['status' => (object) [
                            'statusCode' => '0',
                            'content' => \Tests\Feature\Api\Legacy\Catalog\Concerns\SunatCdr::zip((string) $parameters['ticket'], $this->cdr_code),
                        ]];
                    case 'sendBill':
                        return (object) ['applicationResponse' => \Tests\Feature\Api\Legacy\Catalog\Concerns\SunatCdr::zip((string) $file, $this->cdr_code)];
                }

                throw new \LogicException("Operación SOAP no simulada en pruebas: {$function}");
            }
        };
    }
}
