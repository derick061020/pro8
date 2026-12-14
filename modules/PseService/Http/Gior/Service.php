<?php

namespace Modules\PseService\Http\Gior;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use App\CoreFacturalo\WS\Response\BillResult;
use Modules\PseService\Http\Gior\Endpoints;
use Modules\PseService\Http\Gior\Errors;
use App\Models\Tenant\Company;
use GuzzleHttp\Client;
use GuzzleHttp\Exception\ClientException;
use Exception;
use Illuminate\Support\Facades\Log;


/**
 * Class Service.
 */
final class Service
{
    /**
     * Segundos de margen para renovar el token antes de que venza.
     */
    private const TOKEN_EXPIRY_MARGIN = 60;

    /**
     * Tope, en segundos, del tiempo que se conserva un token.
     */
    private const TOKEN_MAX_TTL = 3600;

    private $company;

    public function __construct(Company $company = null)
    {
        $this->company = $company;
    }

    private function company()
    {
        return $this->company ?: Company::first();
    }

    private function client()
    {
        return app(Client::class);
    }

    /**
     * Opciones comunes de las llamadas al PSE. Sin tiempo máximo, un PSE que
     * no responde deja la emisión (y su transacción) esperando sin límite.
     */
    private function options(array $options)
    {
        return array_merge([
            'verify' => false,
            'connect_timeout' => 10,
            'timeout' => (float) config('tenant.pse_timeout', 30),
        ], $options);
    }

    /**
     * La clave incluye proveedor, ambiente y credenciales: un token nunca se
     * comparte entre empresas, y cambiar las credenciales lo invalida.
     */
    private function tokenCacheKey()
    {
        $company = $this->company();

        return 'pse_token:'.sha1(join('|', [
            $company->number,
            $company->pse_provider_id,
            $company->soap_type_id,
            $company->user_pse,
            $company->password_pse,
        ]));
    }

    /**
     * Llamada autenticada al PSE. Si rechaza un token guardado (401), pide uno
     * nuevo y reintenta una sola vez.
     */
    private function requestWithToken($method, $url, array $options = [])
    {
        $send = function ($token) use ($method, $url, $options) {
            $options['headers'] = array_merge($options['headers'] ?? [], [
                'Authorization' => 'Bearer ' . $token['token'],
                'Content-Type' => 'application/json',
            ]);

            return $this->client()->request($method, $url, $this->options($options));
        };

        try {
            return $send($this->getToken());
        } catch (ClientException $e) {
            if ($e->getResponse()->getStatusCode() !== 401) {
                throw $e;
            }

            return $send($this->getToken(true));
        }
    }

    /*
     * se consulta el api o el cache dependiendo del caso
     * se puede forzar un nuevo token en caso de que haga falta con el parametro force
     * si hay errores se devuelve lo que haya retornado el api con mensajes de su documentacion
     */
    public function getToken($force = false)
    {
        $key = $this->tokenCacheKey();

        // Cada emisión hace varias llamadas al PSE: pedir un token nuevo en
        // cada una sumaba tres llamadas externas por comprobante.
        if (!$force && ($cached = Cache::get($key))) {
            return [
                'success' => true,
                'token' => $cached
            ];
        }

        $queryToken = $this->queryToken();
        if (!$queryToken['success']) {
            throw new Exception("PSE - token. Code: {$queryToken['code']}; Description:  {$queryToken['error']}");
        }
        $token = $queryToken['token'];
        $this->updateToken($key, $token, $queryToken['expira_en']);

        return [
            'success' => true,
            'token' => $token
        ];
    }

    private function queryToken()
    {
        $company = $this->company();
        $endpoints = $this->getEndpointsByProvider($company->pse_provider_id, $company->soap_type_id);
        $url = $endpoints['token'];
        $passwordField = $company->pse_provider_id == 5 ? 'password' : 'contraseña';
        $body = [   
            'usuario' => $company->user_pse,
            $passwordField => $company->password_pse,
        ];

        $response = $this->client()->request('POST', $url, $this->options([
            'headers' => [
                'Content-Type' => 'application/json',
                'Accept' => 'application/json',
            ],
            'body' => json_encode($body),
        ]));
        $bodyContents = $response->getBody()->getContents();
        $statusCode = $response->getStatusCode();
        $data = json_decode($bodyContents, true);

        if($statusCode !== 200) {
            return [
                'success' => false,
                'code' => $statusCode,
                'error' => Errors::getMessage($statusCode)
            ];
        }

        if($statusCode === 200) {
            if (!isset($data['token_acceso'])) {
                Log::warning('El campo "token_acceso" no está presente en la respuesta.', ['data' => $data]);
            }
            return [
                'success' => true,
                'code' => $statusCode,
                'token' => $data['token_acceso'],
                'expira_en' => $data['expira_en'] ?? null,
            ];
        }
    }

    private function updateToken($key, $token, $expire)
    {
        $ttl = min((int) $expire - self::TOKEN_EXPIRY_MARGIN, self::TOKEN_MAX_TTL);

        // Sin vigencia informada (o demasiado corta) no se guarda.
        if (empty($token) || $ttl <= 0) {
            Cache::forget($key);
            return;
        }

        Cache::put($key, $token, now()->addSeconds($ttl));
    }

    public function sendXml($xmlUnsigned, $filename)
    {
        $company = $this->company();
        $endpoints = $this->getEndpointsByProvider($company->pse_provider_id, $company->soap_type_id);
        $url = $endpoints['generate'];
        $body = [
            'tipo_integracion' => 0, //xml
            'nombre_archivo' => $filename,
            'contenido_archivo' => base64_encode($xmlUnsigned)
        ];

        $response = $this->requestWithToken('POST', $url, [
            'body' => json_encode($body),
        ]);

        $statusCode = $response->getStatusCode();
        $data = json_decode($response->getBody(), true);

        if($statusCode !== 200) {
            // dd($body);
        // dd($response->object());
            $error = Errors::getMessage($statusCode);
            $errors = $this->validateObject($data, 'errores');
            // retorna error pero permite almacenar la data del documento
            // y continuar para ser enviado en otro momento
            return [
                'success' => false,
                'message' => $error . ' | Detalles: '.json_encode($errors),
                'code' => $data['estado'],
            ];
        }

        if($statusCode == 200) {
            if($statusCode == $data['estado']) {
                return [
                    'success' => true,
                    'code' => $data['estado'],
                    'xml_signed' => $data['xml'],
                    'hash' => $data['codigo_hash'],
                    'message' => $data['mensaje'],
                ];
            }
        }
    }

    public function sendXmlSigned($filename, $xmlSigned, $hasSummary = false)
    {
        $company = $this->company();
        $endpoints = $this->getEndpointsByProvider($company->pse_provider_id, $company->soap_type_id);
        $url = $endpoints['send'];
        $body = [
            'nombre_xml_firmado' => $filename,
            'contenido_xml_firmado' => base64_encode($xmlSigned)
        ];

        $response = $this->requestWithToken('POST', $url, [
            'body' => json_encode($body),
        ]);

        $statusCode = $response->getStatusCode();
        $data = json_decode($response->getBody(), true);

        if($statusCode !== 200) {
            $error = Errors::getMessage($statusCode);
            $errors = $this->validateObject($data, 'errores');
            return [
                'success' => false,
                'code' => $data['estado'],
                'message' => $error,
                'errors' => $errors,
            ];
        }

        if($statusCode == 200) {
            if($statusCode == $data['estado']) {
                $mensaje = $this->validateObject($data, 'mensaje');
                $rechazado = $this->validateObject($data, 'rechazado');
                $errors = $this->validateObject($data, 'errores');

                if($hasSummary) {
                    $ticket = $this->validateObject($data, 'ticket');
                    return [
                        'success' => true,
                        'code' => $data['estado'],
                        'ticket' => $ticket,
                        'message' => $mensaje,
                        'rejected' => $rechazado,
                        'errors' => $errors,
                    ];
                }
                // tomar en cuenta tipos de documento
                // ticket para envios que requieren 2 pasos
                $observaciones = $this->validateObject($data, 'observaciones');
                $cdr = $this->validateObject($data, 'cdr');
                return [
                    'success' => true,
                    'code' => $data['estado'],
                    'message' => $mensaje,
                    'observations' => $observaciones,
                    'cdr' => $cdr,
                    'rejected' => $rechazado,
                    'errors' => $errors,
                ];
            }
        }
    }

    /*
     * valida key en el array de respuesta
     */
    private function validateObject($response, $key)
    {
        return isset($response[$key]) ? $response[$key] : null;
    }

    public function getCdrResponse($cdr_b64)
    {
        $cdr_xml = base64_decode($cdr_b64);

        $dom = new \DOMDocument();
        $dom->loadXML($cdr_xml);
        $xpath = new \DOMXPath($dom);
        $xpath->registerNamespace('x', $dom->documentElement->namespaceURI);

        $responseCodeNode = $xpath->query('/x:ApplicationResponse/cac:DocumentResponse/cac:Response/cbc:ResponseCode')->item(0);
        $responseCode = $responseCodeNode ? $responseCodeNode->nodeValue : null;

        $descriptionNode = $xpath->query('/x:ApplicationResponse/cac:DocumentResponse/cac:Response/cbc:Description')->item(0);
        $description = $descriptionNode ? $descriptionNode->nodeValue : null;

        $nodes = $xpath->query('/x:ApplicationResponse/cbc:Note');
        $notes = [];
        if ($nodes->length > 0) {
            foreach ($nodes as $node) {
                $notes[] = $node->nodeValue;
            }
        }

        $response = [
            'code' => $responseCode,
            'description' => 'PSE - '.$description,
            'notes' => $notes,
        ];

        // Retornar el array
        return $response;
    }

    public function querySummary($filename)
    {
        try {
            $company = $this->company();
            $endpoints = $this->getEndpointsByProvider($company->pse_provider_id, $company->soap_type_id);
            $url = $endpoints['query'];

            $response = $this->requestWithToken('GET', $url.'/'.$filename);

            $statusCode = $response->getStatusCode();
            $data = json_decode($response->getBody(), true);
            // dd($data);

            if($statusCode !== 200) {
                // dd($body);
                // dd($response->object());
                // $error = Errors::getMessage($response->status());
                $errors = $this->validateObject($data, 'errores');
                return [
                    'success' => false,
                    'message' => "Code ". $data['code'] . ' | Detalles: '.json_encode($errors),
                    'code' => $statusCode,
                ];
            }

            if($statusCode == 200) {
                if($data['estado'] == $statusCode) {
                    $mensaje = $this->validateObject($data, 'mensaje');
                    $rechazado = $this->validateObject($data, 'rechazado');
                    $errors = $this->validateObject($data, 'errores');
                    $observaciones = $this->validateObject($data, 'observaciones');
                    $cdr = $this->validateObject($data, 'cdr');
                    return [
                        'success' => true,
                        'code' => $data['estado'],
                        'message' => $mensaje,
                        'observations' => $observaciones,
                        'cdr' => $cdr,
                        'rejected' => $rechazado,
                        'errors' => $errors,
                    ];
                }
            }

        } catch (\GuzzleHttp\Exception\ClientException $e) {
            
            $response = $e->getResponse();
            $data = json_decode($response->getBody(), true);
            $rechazado = $this->validateObject($data, 'rechazado');

            return [
                'success' => true,
                'message' => 'Error en consulta: ' . json_encode($data),
                'code' => $response->getStatusCode(),
                'rejected' => $rechazado,
                'cdr' => null,
            ];
        } catch (\Exception $e) {

            return [
                'success' => false,
                'message' => 'Excepción: ' . $e->getMessage(),
                'code' => 500,
            ];
        }
    }
    public function getEndpointsByProvider($providerId, $soapTypeId)
    {
        switch ($providerId) {
            case 2: // Gior
                return [
                    'token'    => $soapTypeId == 2 ? Endpoints::GIOR_TOKEN : Endpoints::GIOR_BETA_TOKEN,
                    'generate' => $soapTypeId == 2 ? Endpoints::GIOR_GENERATE : Endpoints::GIOR_BETA_GENERATE,
                    'send'     => $soapTypeId == 2 ? Endpoints::GIOR_SEND : Endpoints::GIOR_BETA_SEND,
                    'query'    => $soapTypeId == 2 ? Endpoints::GIOR_QUERY : Endpoints::GIOR_BETA_QUERY,
                ];
            case 3: // QPSE
                return [
                    'token'    => $soapTypeId == 2 ? Endpoints::QPSE_TOKEN : Endpoints::QPSE_BETA_TOKEN,
                    'generate' => $soapTypeId == 2 ? Endpoints::QPSE_GENERATE : Endpoints::QPSE_BETA_GENERATE,
                    'send'     => $soapTypeId == 2 ? Endpoints::QPSE_SEND : Endpoints::QPSE_BETA_SEND,
                    'query'    => $soapTypeId == 2 ? Endpoints::QPSE_QUERY : Endpoints::QPSE_BETA_QUERY,
                ];
            case 5: // Validapse
                return [
                    'token'    => $soapTypeId == 2 ? Endpoints::VALIDAPSE_TOKEN : Endpoints::VALIDAPSE_BETA_TOKEN,
                    'generate' => $soapTypeId == 2 ? Endpoints::VALIDAPSE_GENERATE : Endpoints::VALIDAPSE_BETA_GENERATE,
                    'send'     => $soapTypeId == 2 ? Endpoints::VALIDAPSE_SEND : Endpoints::VALIDAPSE_BETA_SEND,
                    'query'    => $soapTypeId == 2 ? Endpoints::VALIDAPSE_QUERY : Endpoints::VALIDAPSE_BETA_QUERY,
                ];
            default: // Gior
                return [
                    'token'    => $soapTypeId == 2 ? Endpoints::GIOR_TOKEN : Endpoints::GIOR_BETA_TOKEN,
                    'generate' => $soapTypeId == 2 ? Endpoints::GIOR_GENERATE : Endpoints::GIOR_BETA_GENERATE,
                    'send'     => $soapTypeId == 2 ? Endpoints::GIOR_SEND : Endpoints::GIOR_BETA_SEND,
                    'query'    => $soapTypeId == 2 ? Endpoints::GIOR_QUERY : Endpoints::GIOR_BETA_QUERY,
                ];
        }
    }

}