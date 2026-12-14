<?php

namespace Modules\Sire\Helpers;

use App\Models\Tenant\Company;
use App\Models\Tenant\Document;
use App\Models\Tenant\Person;
use App\Models\Tenant\Purchase;
use App\Services\Tenant\SunatCredentials;
use GuzzleHttp\Client;
use GuzzleHttp\ClientInterface;
use GuzzleHttp\Exception\GuzzleException;
use Hyn\Tenancy\Environment;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

/**
 * Cliente de la API SIRE de SUNAT (Registro de Ventas RVIE y de Compras RCE).
 *
 * Lo usan el panel web (Modules\Sire\Http\Controllers\SireController) y la API
 * (App\Http\Controllers\Tenant\Api\Crud\SireController).
 *
 * Cada llamada devuelve ['success' => bool, 'code' => int HTTP, ...]: con
 * success=false trae 'message' y, si SUNAT respondió, 'error' con su cuerpo.
 * Los errores HTTP de SUNAT no lanzan excepción (http_errors=false).
 *
 * Flujo de la propuesta:
 *  1. getPeriods($type)             → periodos (ejercicios y meses) del libro
 *  2. getTicket($type, $period)     → SUNAT genera la propuesta y da un ticket
 *  3. ticketStatus($ticket, ...)    → estado del proceso (06 = terminado) y archivo
 *  4. compareProposal(...)          → descarga el archivo y lo cruza con el sistema
 *  5. sendAccept($period)           → acepta la propuesta (solo ventas, RVIE)
 */
class SireService
{
    public const TYPE_SALE = 'sale';
    public const TYPE_PURCHASE = 'purchase';
    public const TYPES = [self::TYPE_SALE, self::TYPE_PURCHASE];

    /** Código de libro SIRE */
    public const BOOK_SALE = '140000';
    public const BOOK_PURCHASE = '080000';

    /** codEstadoProceso del ticket: proceso terminado, archivo disponible */
    public const STATUS_FINISHED = '06';

    /*
     * URLs Services
     */
    // scope
    public static $SCOPE = 'https://api-sire.sunat.gob.pe';
    // 5.1
    public static $TOKEN = 'https://api-seguridad.sunat.gob.pe/v1/clientessol/CLIENT_ID/oauth2/token/';
    // 5.2 Sale | codLibro = 140000
    // 5.33 Purchase | codLibro  = 080000
    public static $PERIODS = 'https://api-sire.sunat.gob.pe/v1/contribuyente/migeigv/libros/rvierce/padron/web/omisos/COD_LIBRO/periodos';
    // 5.18 Sale     | type = rvie | suffix = exportapropuesta?codTipoArchivo=0
    // 5.34 Purchase | type = rce  | suffix = exportacioncomprobantepropuesta?codTipoArchivo=0&codOrigenEnvio=1
    public static $PROPOSAL = 'https://api-sire.sunat.gob.pe/v1/contribuyente/migeigv/libros/TYPE/propuesta/web/propuesta/PERIOD/SUFFIX';
    // 5.16 Sale
    // 5.31 Purchase
    public static $QUERY = 'https://api-sire.sunat.gob.pe/v1/contribuyente/migeigv/libros/rvierce/gestionprocesosmasivos/web/masivo/consultaestadotickets?perIni=PERIOD&perFin=PERIOD&page=NUM_PAGE&perPage=20&numTicket=NUM_TICKET';
    // 5.17 Sale | suffix = &codLibro=140000
    // 5.32 Purchase | suffix = null
    public static $DOWNLOAD = 'https://api-sire.sunat.gob.pe/v1/contribuyente/migeigv/libros/rvierce/gestionprocesosmasivos/web/masivo/archivoreporte?nomArchivoReporte=FILENAME&codTipoArchivoReporte=01SUFFIX';
    // 5.8 Sale
    public static $ACCEPT = 'https://api-sire.sunat.gob.pe/v1/contribuyente/migeigv/libros/rvie/propuesta/web/propuesta/PERIOD/aceptapropuesta';

    /** @var ClientInterface */
    private $client;

    public function __construct(?ClientInterface $client = null)
    {
        $this->client = $client ?: new Client(['timeout' => 60, 'connect_timeout' => 15]);
    }

    private function getCompany()
    {
        return Company::first();
    }

    // ------------------------------------------------------------------ token

    /**
     * Token OAuth de SUNAT. Se cachea por tenant y credenciales hasta poco antes
     * de que venza; $force pide uno nuevo.
     */
    public function getToken($force = false)
    {
        $credentials = SunatCredentials::fromCompany($this->getCompany());

        if (!$credentials->clientId() || !$credentials->clientSecret() || !$credentials->username() || !$credentials->password()) {
            return [
                'success' => false,
                'code' => 422,
                'message' => 'SIRE. Faltan las credenciales SUNAT de la empresa (usuario y clave SOL, Client ID y Client Secret).',
            ];
        }

        $key = $this->tokenCacheKey($credentials);

        if (!$force && ($token = Cache::get($key))) {
            return ['success' => true, 'token' => $token];
        }

        $queryToken = $this->queryToken($credentials);

        if (!$queryToken['success']) {
            return $queryToken;
        }

        $expires = (int) ($queryToken['expires_in'] ?? 3600);
        if ($expires > 120) {
            Cache::put($key, $queryToken['access_token'], now()->addSeconds($expires - 60));
        }

        return ['success' => true, 'token' => $queryToken['access_token']];
    }

    private function tokenCacheKey(SunatCredentials $credentials): string
    {
        $tenant = app(Environment::class)->tenant();

        return 'sire_token:' . ($tenant ? $tenant->uuid : 'system') . ':'
            . md5($credentials->clientId() . '|' . $credentials->username() . '|' . $credentials->password());
    }

    private function queryToken(SunatCredentials $credentials)
    {
        $client_id = $credentials->clientId();
        $url = str_replace('CLIENT_ID', $client_id, self::$TOKEN);

        $response = $this->send('POST', $url, [
            'form_params' => [
                'grant_type' => 'password',
                'scope' => self::$SCOPE,
                'client_id' => $client_id,
                'client_secret' => $credentials->clientSecret(),
                'username' => $credentials->username(),
                'password' => $credentials->password(),
            ],
        ]);

        if (!$response['success']) {
            if (in_array($response['code'], [400, 401, 403], true)) {
                $response['sunat_code'] = $response['code'];
                $response['code'] = 422;
                $response['message'] = 'SIRE. SUNAT rechazó las credenciales de la empresa (usuario/clave SOL o Client ID/Secret).';
            }

            return $response;
        }

        $data = $response['data'];

        if (empty($data['access_token'])) {
            return [
                'success' => false,
                'code' => 502,
                'message' => 'SIRE. SUNAT no devolvió el token de acceso.',
                'error' => $data,
            ];
        }

        return [
            'success' => true,
            'code' => 200,
            'access_token' => $data['access_token'],
            'expires_in' => $data['expires_in'] ?? null,
        ];
    }

    // ------------------------------------------------------------------ HTTP

    /**
     * Petición sin autenticar. Devuelve ['success', 'code', 'data' | 'message'/'error'].
     * $raw = true deja el cuerpo sin decodificar en 'body'.
     */
    private function send(string $method, string $url, array $options = [], bool $raw = false): array
    {
        try {
            $response = $this->client->request($method, $url, array_merge([
                'verify' => false,
                'http_errors' => false,
            ], $options));
        } catch (GuzzleException $e) {
            return [
                'success' => false,
                'code' => 504,
                'message' => 'SIRE. No se pudo conectar con SUNAT: ' . $e->getMessage(),
            ];
        }

        $statusCode = $response->getStatusCode();
        $body = (string) $response->getBody();

        if ($statusCode < 200 || $statusCode >= 300) {
            $error = json_decode($body, true);

            return [
                'success' => false,
                'code' => $statusCode,
                'message' => 'SIRE. SUNAT respondió con error ' . $statusCode . $this->sunatMessage($error),
                'error' => $error !== null ? $error : $body,
            ];
        }

        if ($raw) {
            return ['success' => true, 'code' => $statusCode, 'body' => $body];
        }

        return ['success' => true, 'code' => $statusCode, 'data' => json_decode($body, true)];
    }

    /**
     * Petición con el token; si SUNAT responde 401 se renueva una vez.
     */
    private function authorized(string $method, string $url, bool $raw = false): array
    {
        $token = $this->getToken();
        if (!$token['success']) {
            return $token;
        }

        $response = $this->send($method, $url, ['headers' => ['Authorization' => 'Bearer ' . $token['token']]], $raw);

        if (!$response['success'] && $response['code'] === 401) {
            $token = $this->getToken(true);
            if (!$token['success']) {
                return $token;
            }
            $response = $this->send($method, $url, ['headers' => ['Authorization' => 'Bearer ' . $token['token']]], $raw);
        }

        return $response;
    }

    private function sunatMessage($error): string
    {
        if (!is_array($error)) {
            return '.';
        }

        $messages = [];
        foreach ((array) ($error['errors'] ?? []) as $item) {
            if (is_array($item) && !empty($item['msg'])) {
                $messages[] = $item['msg'];
            }
        }
        foreach (['msg', 'message', 'error_description'] as $key) {
            if (!empty($error[$key]) && is_string($error[$key])) {
                $messages[] = $error[$key];
            }
        }

        return $messages ? ': ' . implode(' | ', array_unique($messages)) : '.';
    }

    private function bookCode(string $type): string
    {
        return $type === self::TYPE_PURCHASE ? self::BOOK_PURCHASE : self::BOOK_SALE;
    }

    // ------------------------------------------------------------------ servicios SIRE

    public function getPeriods($type)
    {
        $url = str_replace('COD_LIBRO', $this->bookCode($type), self::$PERIODS);

        return $this->authorized('GET', $url);
    }

    /**
     * Pide a SUNAT exportar la propuesta del periodo (AAAAMM). data.numTicket
     * es el ticket a consultar.
     */
    public function getTicket($type, $period)
    {
        if ($type === self::TYPE_PURCHASE) {
            $suffix = 'exportacioncomprobantepropuesta?codTipoArchivo=0&codOrigenEnvio=1';
            $url = str_replace(['TYPE', 'PERIOD', 'SUFFIX'], ['rce', $period, $suffix], self::$PROPOSAL);
        } else {
            $suffix = 'exportapropuesta?codTipoArchivo=0';
            $url = str_replace(['TYPE', 'PERIOD', 'SUFFIX'], ['rvie', $period, $suffix], self::$PROPOSAL);
        }

        return $this->authorized('GET', $url);
    }

    /**
     * Estado del ticket: data = [status_code, status_description, filename, record].
     */
    public function ticketStatus($ticket, $period, $page = 1)
    {
        $url = str_replace(['NUM_PAGE', 'PERIOD', 'NUM_TICKET'], [(int) ($page ?: 1), $period, $ticket], self::$QUERY);

        $response = $this->authorized('GET', $url);
        if (!$response['success']) {
            return $response;
        }

        $records = $this->validateAndGetValue($response['data'], 'registros');
        if (empty($records)) {
            return [
                'success' => false,
                'code' => 404,
                'message' => 'SIRE. No hay registros en esta página',
            ];
        }

        $record = $records[0];

        return [
            'success' => true,
            'code' => 200,
            'data' => [
                'status_code' => $record['codEstadoProceso'] ?? null,
                'status_description' => $record['desEstadoProceso'] ?? null,
                'filename' => $record['archivoReporte'][0]['nomArchivoReporte'] ?? null,
                'record' => $record,
            ],
        ];
    }

    /**
     * Panel web: estado del ticket y, si terminó, la lista intercalada
     * SUNAT / sistema que pinta resources/js/views/tenant/sire/index.vue.
     */
    public function queryTicket($page, $period, $ticket, $type)
    {
        $status = $this->ticketStatus($ticket, $period, $page);
        if (!$status['success']) {
            return $status;
        }

        $status_code = $status['data']['status_code'];
        $filename = $status['data']['filename'];

        $documents = null;
        if ($status_code == self::STATUS_FINISHED && $filename != null) {
            $documents = $this->queryFile($filename, $type, $period, $ticket);
        }

        return [
            'success' => true,
            'code' => 200,
            'data' => [
                'status_code' => $status_code,
                'filename' => $filename,
                'documents' => $documents,
            ],
        ];
    }

    function validateAndGetValue($object, $key)
    {
        return isset($object[$key]) ? $object[$key] : null;
    }

    /**
     * Formato del panel web: por cada fila de SUNAT, la fila 'SUNAT' seguida de
     * la del comprobante del sistema ('PRO-5') si existe.
     *
     * @return Collection|array Collection o el arreglo de error
     */
    public function queryFile($filename, $type, $period, $ticket)
    {
        $comparison = $this->compareProposal($filename, $type, $period, $ticket);
        if (!$comparison['success']) {
            return $comparison;
        }

        $dataCollection = new Collection();
        foreach ($comparison['data']['rows'] as $row) {
            $sunat = $row['sunat'];
            $dataCollection->push([
                'service' => 'SUNAT',
                'date' => $sunat['date_of_issue'],
                'document_type' => $sunat['document_type_id'],
                'serie' => $sunat['series'],
                'number' => $sunat['number'],
                'total' => $sunat['total_raw'],
            ]);

            if ($system = $row['system']) {
                $dataCollection->push([
                    'service' => 'PRO-5',
                    'date' => date($type === self::TYPE_SALE ? 'Y/m/d' : 'd/m/Y', strtotime($system['date_of_issue'])),
                    'document_type' => $system['document_type_id'],
                    'serie' => $system['series'],
                    'number' => $system['number'],
                    'total' => $system['total'],
                ]);
            }
        }

        return $dataCollection;
    }

    /**
     * Descarga la propuesta del ticket terminado y la cruza con los comprobantes
     * (ventas) o compras del sistema.
     *
     * data.rows: [{status, sunat, system, differences}] con status
     *   'match'          coincide el total
     *   'total_mismatch' existe en el sistema con otro total
     *   'not_in_system'  está en SUNAT y no en el sistema
     * data.only_in_system: comprobantes del periodo que la propuesta no trae
     * data.summary: conteos y totales.
     */
    public function compareProposal($filename, $type, $period, $ticket)
    {
        $file = $this->downloadProposal($filename, $type, $period, $ticket);
        if (!$file['success']) {
            return $file;
        }

        $sunatRows = $file['data'];
        $systemRows = $type === self::TYPE_PURCHASE ? $this->systemPurchases($sunatRows) : $this->systemDocuments($sunatRows);

        $used = [];
        $rows = [];
        $summary = [
            'sunat_count' => count($sunatRows),
            'match' => 0,
            'total_mismatch' => 0,
            'not_in_system' => 0,
            'only_in_system' => 0,
            'sunat_total' => 0.0,
            'system_total' => 0.0,
        ];

        foreach ($sunatRows as $sunat) {
            $system = $this->findSystemRow($systemRows, $sunat, $type);
            $differences = [];

            if (!$system) {
                $status = 'not_in_system';
            } else {
                $used[$system['id']] = true;
                $summary['system_total'] += $system['total'];

                if (round($sunat['total'], 2) !== round($system['total'], 2)) {
                    $differences['total'] = ['sunat' => $sunat['total'], 'system' => $system['total']];
                }
                if ($sunat['date_of_issue_iso'] && $sunat['date_of_issue_iso'] !== $system['date_of_issue']) {
                    $differences['date_of_issue'] = ['sunat' => $sunat['date_of_issue_iso'], 'system' => $system['date_of_issue']];
                }

                $status = isset($differences['total']) ? 'total_mismatch' : 'match';
            }

            $summary[$status]++;
            $summary['sunat_total'] += $sunat['total'];
            $rows[] = ['status' => $status, 'sunat' => $sunat, 'system' => $system, 'differences' => $differences];
        }

        $onlyInSystem = $this->systemOnlyRows($type, $period, $used);
        $summary['only_in_system'] = count($onlyInSystem);
        $summary['sunat_total'] = round($summary['sunat_total'], 2);
        $summary['system_total'] = round($summary['system_total'], 2);

        return [
            'success' => true,
            'code' => 200,
            'data' => [
                'rows' => $rows,
                'only_in_system' => $onlyInSystem,
                'summary' => $summary,
            ],
        ];
    }

    /**
     * Descarga el ZIP de la propuesta y devuelve sus filas (sin cabecera).
     */
    public function downloadProposal($filename, $type, $period, $ticket)
    {
        $suffix = ($type === self::TYPE_SALE ? '&codLibro=' . self::BOOK_SALE : '')
            . '&perTributario=' . $period . '&codProceso=10&numTicket=' . $ticket;
        $url = str_replace(['FILENAME', 'SUFFIX'], [rawurlencode($filename), $suffix], self::$DOWNLOAD);

        $response = $this->authorized('GET', $url, true);
        if (!$response['success']) {
            return $response;
        }

        $temp = tempnam(sys_get_temp_dir(), 'sire_');
        file_put_contents($temp, $response['body']);

        try {
            $zip = new \ZipArchive();
            if ($zip->open($temp) !== true) {
                return ['success' => false, 'code' => 502, 'message' => 'Error al abrir el archivo ZIP'];
            }

            $content = $zip->numFiles > 0 ? $zip->getFromIndex(0) : false;
            $zip->close();
        } finally {
            @unlink($temp);
        }

        if ($content === false) {
            return ['success' => false, 'code' => 502, 'message' => 'El archivo no existe o se guardó incorrectamente'];
        }

        $lines = preg_split('/\r\n|\n|\r/', $content);
        array_shift($lines); // cabecera

        $rows = [];
        foreach ($lines as $line) {
            if (trim($line) === '') {
                continue;
            }
            $rows[] = $this->parseLine(explode('|', $line), $type);
        }

        return ['success' => true, 'code' => 200, 'data' => $rows];
    }

    /**
     * Fila de la propuesta. Columnas (desde 0):
     *  RVIE: 3 CAR, 4 fecha, 6 tipo, 7 serie, 8 número, 10-12 cliente, 25 total
     *  RCE:  3 CAR, 4 fecha, 6 tipo, 7 serie, 9 número, 11-13 proveedor, 24 total
     */
    private function parseLine(array $values, string $type): array
    {
        $purchase = $type === self::TYPE_PURCHASE;
        $value = function (int $index) use ($values) {
            return isset($values[$index]) ? trim($values[$index]) : null;
        };

        $date = $value(4);
        $total = $value($purchase ? 24 : 25);

        return [
            'car' => $value(3),
            'date_of_issue' => $date,
            'date_of_issue_iso' => $this->isoDate($date),
            'document_type_id' => $value(6),
            'series' => $value(7),
            'number' => (int) $value($purchase ? 9 : 8),
            'party_identity_document_type_id' => $value($purchase ? 11 : 10),
            'party_number' => $value($purchase ? 12 : 11),
            'party_name' => $value($purchase ? 13 : 12),
            'total' => (float) $total,
            'total_raw' => $total,
        ];
    }

    /** dd/mm/aaaa o aaaa/mm/dd → aaaa-mm-dd */
    private function isoDate(?string $date): ?string
    {
        if (!$date) {
            return null;
        }
        if (preg_match('#^(\d{2})/(\d{2})/(\d{4})$#', $date, $m)) {
            return "{$m[3]}-{$m[2]}-{$m[1]}";
        }
        if (preg_match('#^(\d{4})[/-](\d{2})[/-](\d{2})$#', $date, $m)) {
            return "{$m[1]}-{$m[2]}-{$m[3]}";
        }

        return null;
    }

    // ------------------------------------------------------------------ cruce con el sistema

    /** Comprobantes del sistema con las series de la propuesta, en una consulta */
    private function systemDocuments(array $sunatRows): Collection
    {
        $series = array_values(array_unique(array_filter(array_column($sunatRows, 'series'))));
        if (!$series) {
            return collect();
        }

        return Document::query()
            ->setEagerLoads([])
            ->whereIn('series', $series)
            ->whereIn('number', array_values(array_unique(array_column($sunatRows, 'number'))))
            ->get(['id', 'external_id', 'document_type_id', 'series', 'number', 'date_of_issue', 'total', 'currency_type_id', 'state_type_id', 'customer'])
            ->map(function ($document) {
                return $this->systemRow($document, data_get($document->customer, 'number'), data_get($document->customer, 'name'));
            });
    }

    private function systemPurchases(array $sunatRows): Collection
    {
        $series = array_values(array_unique(array_filter(array_column($sunatRows, 'series'))));
        if (!$series) {
            return collect();
        }

        return Purchase::query()
            ->setEagerLoads([])
            ->whereIn('series', $series)
            ->whereIn('number', array_values(array_unique(array_column($sunatRows, 'number'))))
            ->get(['id', 'external_id', 'document_type_id', 'series', 'number', 'date_of_issue', 'total', 'currency_type_id', 'state_type_id', 'supplier_id', 'supplier'])
            ->pipe(function ($purchases) {
                return $this->purchaseRows($purchases);
            });
    }

    /**
     * Filas de compras con el RUC del proveedor: del JSON "supplier" o, si no
     * lo trae, de la persona supplier_id (una consulta para todas).
     */
    private function purchaseRows(Collection $purchases): Collection
    {
        $ids = $purchases->filter(function ($purchase) {
            return !data_get($purchase->supplier, 'number') && $purchase->supplier_id;
        })->pluck('supplier_id')->unique()->values();

        $persons = $ids->isEmpty() ? collect() : Person::query()->setEagerLoads([])
            ->whereIn('id', $ids)->get(['id', 'number', 'name'])->keyBy('id');

        return $purchases->map(function ($purchase) use ($persons) {
            $person = $persons->get($purchase->supplier_id);

            return $this->systemRow(
                $purchase,
                data_get($purchase->supplier, 'number') ?: optional($person)->number,
                data_get($purchase->supplier, 'name') ?: optional($person)->name
            );
        });
    }

    private function systemRow($record, $partyNumber, $partyName): array
    {
        return [
            'id' => $record->id,
            'external_id' => $record->external_id,
            'document_type_id' => $record->document_type_id,
            'series' => $record->series,
            'number' => (int) $record->number,
            'date_of_issue' => $record->date_of_issue->format('Y-m-d'),
            'party_number' => $partyNumber,
            'party_name' => $partyName,
            'currency_type_id' => $record->currency_type_id,
            'state_type_id' => $record->state_type_id,
            'total' => (float) $record->total,
        ];
    }

    /**
     * Busca la fila del sistema con la misma serie y número; prefiere la del
     * mismo tipo de comprobante y, en compras, la del mismo proveedor (dos
     * proveedores pueden tener la misma serie y número).
     */
    private function findSystemRow(Collection $systemRows, array $sunat, string $type): ?array
    {
        $candidates = $systemRows->filter(function ($row) use ($sunat) {
            return strtoupper($row['series']) === strtoupper((string) $sunat['series']) && $row['number'] === $sunat['number'];
        });

        $sameType = $candidates->where('document_type_id', $sunat['document_type_id']);
        if ($sameType->isNotEmpty()) {
            $candidates = $sameType;
        }

        if ($type === self::TYPE_PURCHASE && $sunat['party_number']) {
            $sameParty = $candidates->where('party_number', $sunat['party_number']);
            if ($sameParty->isNotEmpty()) {
                $candidates = $sameParty;
            } elseif ($candidates->isNotEmpty()) {
                return null;
            }
        }

        return $candidates->first();
    }

    /**
     * Comprobantes del periodo en el sistema que la propuesta no trae.
     * Ventas: facturas, boletas y notas (01, 03, 07, 08) no rechazadas ni por
     * anular. Compras: todas las del periodo salvo anuladas.
     */
    private function systemOnlyRows(string $type, $period, array $used): array
    {
        if (!preg_match('/^(\d{4})(\d{2})$/', (string) $period, $m)) {
            return [];
        }

        $start = "{$m[1]}-{$m[2]}-01";
        $end = date('Y-m-t', strtotime($start));

        if ($type === self::TYPE_PURCHASE) {
            $query = Purchase::query()->setEagerLoads([])
                ->whereBetween('date_of_issue', [$start, $end])
                ->whereNotIn('state_type_id', ['11']);
            $columns = ['id', 'external_id', 'document_type_id', 'series', 'number', 'date_of_issue', 'total', 'currency_type_id', 'state_type_id', 'supplier_id', 'supplier'];
            $party = 'supplier';
        } else {
            $query = Document::query()->setEagerLoads([])
                ->whereBetween('date_of_issue', [$start, $end])
                ->whereIn('document_type_id', ['01', '03', '07', '08'])
                ->whereNotIn('state_type_id', ['09', '11']);
            $columns = ['id', 'external_id', 'document_type_id', 'series', 'number', 'date_of_issue', 'total', 'currency_type_id', 'state_type_id', 'customer'];
            $party = 'customer';
        }

        if ($used) {
            $query->whereNotIn('id', array_keys($used));
        }

        $records = $query->orderBy('date_of_issue')->orderBy('series')->orderBy('number')->get($columns);

        if ($type === self::TYPE_PURCHASE) {
            return $this->purchaseRows($records)->values()->all();
        }

        return $records
            ->map(function ($record) use ($party) {
                return $this->systemRow($record, data_get($record->{$party}, 'number'), data_get($record->{$party}, 'name'));
            })
            ->values()
            ->all();
    }

    /**
     * Acepta la propuesta del Registro de Ventas del periodo (RVIE).
     */
    public function sendAccept($period)
    {
        $url = str_replace('PERIOD', $period, self::$ACCEPT);

        return $this->authorized('POST', $url);
    }
}
