<?php

namespace Tests\Feature\Api\Crud;

use App\Http\Middleware\VerifyCsrfToken;
use App\Models\Tenant\Company;
use App\Models\Tenant\Document;
use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Modules\LevelAccess\Models\ModuleLevel;
use Modules\Sire\Helpers\SireService;

/**
 * SIRE por API (/api/sire/{type}/...) y el web sire/{type}/... que comparte
 * SireService. SUNAT se simula con el MockHandler de Guzzle: ninguna petición
 * sale a la red y se revisa cada URL que se habría llamado.
 */
class SireApiTest extends CrudApiTestCase
{
    /** @var MockHandler */
    private $sunat;

    /** @var array historial de peticiones a SUNAT */
    private $calls = [];

    protected function setUp(): void
    {
        parent::setUp();

        // El token se cachea: cada test empieza sin token
        Cache::setDefaultDriver('array');
        Cache::flush();

        $this->sunat = new MockHandler();
        $stack = HandlerStack::create($this->sunat);
        $stack->push(Middleware::history($this->calls));
        $this->app->instance(SireService::class, new SireService(new Client(['handler' => $stack])));

        $this->setCredentials();
    }

    private function setCredentials(): void
    {
        $values = [];
        foreach ([
            ['sunat_client_id', 'sunat_client_secret', 'sunat_sol_username', 'sunat_sol_password'],
            ['sire_client_id', 'sire_client_secret', 'sire_username', 'sire_password'],
        ] as $columns) {
            foreach ($columns as $column) {
                if (Schema::connection('tenant')->hasColumn('companies', $column)) {
                    $values[$column] = 'TEST-' . strtoupper($column) . '-123456';
                }
            }
        }
        $values = array_merge($values, ['soap_send_id' => '02']);

        Company::query()->orderBy('id')->firstOrFail()->forceFill($values)->saveQuietly();
    }

    private function token(): Response
    {
        return new Response(200, [], json_encode(['access_token' => 'TOKEN-PRUEBA', 'expires_in' => 3600]));
    }

    private function sunatJson(array $body, int $status = 200): Response
    {
        return new Response($status, ['Content-Type' => 'application/json'], json_encode($body));
    }

    private function ticketResponse(string $status, ?string $filename = 'propuesta.zip'): Response
    {
        $record = ['numTicket' => '20260100000001', 'codEstadoProceso' => $status, 'desEstadoProceso' => $status === '06' ? 'Terminado' : 'En proceso'];
        if ($filename) {
            $record['archivoReporte'] = [['nomArchivoReporte' => $filename]];
        }

        return $this->sunatJson(['registros' => [$record]]);
    }

    /**
     * ZIP de la propuesta con una cabecera y las filas dadas (columnas SIRE).
     */
    private function proposalZip(array $lines): Response
    {
        $path = tempnam(sys_get_temp_dir(), 'sire_test_');
        $zip = new \ZipArchive();
        $zip->open($path, \ZipArchive::OVERWRITE);
        $zip->addFromString('propuesta.txt', "CABECERA\n" . implode("\n", $lines) . "\n");
        $zip->close();
        $content = file_get_contents($path);
        unlink($path);

        return new Response(200, ['Content-Type' => 'application/zip'], $content);
    }

    /** Línea RVIE: 4 fecha, 6 tipo, 7 serie, 8 número, 11 cliente, 25 total */
    private function saleLine(string $date, string $type, string $series, $number, $total, string $customer = '20100000001'): string
    {
        $values = array_fill(0, 30, '');
        $values[0] = '20000000001';
        $values[3] = 'CAR' . $series . $number;
        $values[4] = $date;
        $values[6] = $type;
        $values[7] = $series;
        $values[8] = (string) $number;
        $values[10] = '6';
        $values[11] = $customer;
        $values[12] = 'CLIENTE PRUEBA';
        $values[25] = (string) $total;

        return implode('|', $values);
    }

    /** Línea RCE: 4 fecha, 6 tipo, 7 serie, 9 número, 12 proveedor, 24 total */
    private function purchaseLine(string $date, string $type, string $series, $number, $total, string $supplier): string
    {
        $values = array_fill(0, 30, '');
        $values[4] = $date;
        $values[6] = $type;
        $values[7] = $series;
        $values[9] = (string) $number;
        $values[11] = '6';
        $values[12] = $supplier;
        $values[13] = 'PROVEEDOR PRUEBA';
        $values[24] = (string) $total;

        return implode('|', $values);
    }

    private function urls(): array
    {
        return array_map(function ($call) {
            return $call['request']->getMethod() . ' ' . (string) $call['request']->getUri();
        }, $this->calls);
    }

    // ------------------------------------------------------------------ periodos y ticket

    public function test_lista_los_periodos_del_registro_de_ventas()
    {
        $this->sunat->append($this->token(), $this->sunatJson([
            ['numEjercicio' => '2026', 'desEstado' => 'Activo', 'lisPeriodos' => [
                ['perTributario' => '202610', 'codEstado' => '01', 'desEstado' => 'Pendiente'],
            ]],
        ]));

        $this->api('GET', 'sire/sale/periods')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.year', '2026')
            ->assertJsonPath('data.0.periods.0.period', '202610')
            ->assertJsonPath('data.0.periods.0.status', 'Pendiente');

        $urls = $this->urls();
        $this->assertStringContainsString('oauth2/token', $urls[0]);
        $this->assertStringContainsString('omisos/140000/periodos', $urls[1]);
        $this->assertSame('Bearer TOKEN-PRUEBA', $this->calls[1]['request']->getHeaderLine('Authorization'));
    }

    public function test_el_token_se_reutiliza_entre_peticiones()
    {
        $this->sunat->append($this->token(), $this->sunatJson([]), $this->sunatJson([]));

        $this->api('GET', 'sire/purchase/periods')->assertOk();
        $this->api('GET', 'sire/purchase/periods')->assertOk();

        $this->assertCount(3, $this->calls, 'Un solo pedido de token para dos consultas');
        $this->assertStringContainsString('omisos/080000/periodos', $this->urls()[1]);
    }

    public function test_pide_el_ticket_de_la_propuesta_de_compras()
    {
        $this->sunat->append($this->token(), $this->sunatJson(['numTicket' => '20260300000077']));

        $this->api('POST', 'sire/purchase/periods/202610/ticket')
            ->assertOk()
            ->assertJsonPath('data.ticket', '20260300000077')
            ->assertJsonPath('data.period', '202610')
            ->assertJsonPath('data.type', 'purchase');

        $this->assertStringContainsString('libros/rce/propuesta/web/propuesta/202610/exportacioncomprobantepropuesta', $this->urls()[1]);
    }

    public function test_periodo_o_tipo_invalido()
    {
        $this->api('POST', 'sire/sale/periods/2026-10/ticket')->assertStatus(422)->assertJsonPath('success', false);
        $this->api('POST', 'sire/sale/periods/202613/ticket')->assertStatus(422);
        $this->api('GET', 'sire/sale/tickets/123')->assertStatus(422)->assertJsonStructure(['message' => ['period']]);
        $this->api('GET', 'sire/otros/periods')->assertStatus(404);
        $this->api('POST', 'sire/purchase/periods/202610/accept')->assertStatus(404);

        $this->assertCount(0, $this->calls, 'Nada llega a SUNAT');
    }

    public function test_estado_del_ticket_en_proceso_y_comparacion_antes_de_terminar()
    {
        $this->sunat->append($this->token(), $this->ticketResponse('02', null), $this->ticketResponse('02', null));

        $this->api('GET', 'sire/sale/tickets/20260100000001', ['period' => '202610'])
            ->assertOk()
            ->assertJsonPath('data.status_code', '02')
            ->assertJsonPath('data.finished', false)
            ->assertJsonPath('data.filename', null);

        $this->api('GET', 'sire/sale/tickets/20260100000001/comparison', ['period' => '202610'])
            ->assertStatus(409)
            ->assertJsonPath('status_code', '02');

        $this->assertStringContainsString('consultaestadotickets?perIni=202610&perFin=202610&page=1&perPage=20&numTicket=20260100000001', $this->urls()[1]);
    }

    public function test_ticket_sin_registros_es_404()
    {
        $this->sunat->append($this->token(), $this->sunatJson(['registros' => []]));

        $this->api('GET', 'sire/sale/tickets/999', ['period' => '202610'])
            ->assertStatus(404)
            ->assertJsonMissing(['sunat_error']);
    }

    // ------------------------------------------------------------------ comparación

    public function test_compara_la_propuesta_de_ventas_con_los_comprobantes()
    {
        $documents = Document::query()->setEagerLoads([])
            ->where('document_type_id', '01')->where('total', '>', 0)
            ->orderBy('id', 'desc')->take(2)->get();
        if ($documents->count() < 2) {
            $this->markTestSkipped('El tenant necesita 2 facturas');
        }
        [$same, $different] = [$documents[0], $documents[1]];
        $period = $same->date_of_issue->format('Ym');

        $this->sunat->append($this->token(), $this->ticketResponse('06'), $this->proposalZip([
            $this->saleLine($same->date_of_issue->format('d/m/Y'), '01', $same->series, $same->number, $same->total),
            $this->saleLine($different->date_of_issue->format('d/m/Y'), '01', $different->series, $different->number, $different->total + 10),
            $this->saleLine('01/10/2026', '01', 'FZZ9', 99999999, 50),
        ]));

        $response = $this->api('GET', "sire/sale/tickets/20260100000001/comparison", ['period' => $period])
            ->assertOk()
            ->assertJsonPath('data.period', $period)
            ->assertJsonPath('data.summary.sunat_count', 3)
            ->assertJsonPath('data.summary.match', 1)
            ->assertJsonPath('data.summary.total_mismatch', 1)
            ->assertJsonPath('data.summary.not_in_system', 1)
            ->assertJsonPath('data.rows.0.status', 'match')
            ->assertJsonPath('data.rows.0.system.id', $same->id)
            ->assertJsonPath('data.rows.1.status', 'total_mismatch')
            ->assertJsonPath('data.rows.1.system.id', $different->id)
            ->assertJsonPath('data.rows.2.status', 'not_in_system')
            ->assertJsonPath('data.rows.2.system', null);

        $this->assertEquals(round($different->total + 10, 2), $response->json('data.rows.1.differences.total.sunat'));
        $this->assertNotContains($same->id, array_column($response->json('data.only_in_system'), 'id'));

        $download = $this->urls()[2];
        $this->assertStringContainsString('archivoreporte?nomArchivoReporte=propuesta.zip&codTipoArchivoReporte=01&codLibro=140000', $download);
        $this->assertStringContainsString("perTributario={$period}&codProceso=10&numTicket=20260100000001", $download);
    }

    public function test_compara_compras_por_serie_numero_y_proveedor()
    {
        $purchase = $this->newPurchase(236.5);
        $supplier = data_get($purchase->supplier, 'number');
        $this->assertNotEmpty($supplier);
        $date = $purchase->date_of_issue->format('d/m/Y');

        $this->sunat->append($this->token(), $this->ticketResponse('06'), $this->proposalZip([
            $this->purchaseLine($date, $purchase->document_type_id, $purchase->series, $purchase->number, $purchase->total, $supplier),
            // Misma serie y número de otro proveedor: no es la compra del sistema
            $this->purchaseLine($date, $purchase->document_type_id, $purchase->series, $purchase->number, $purchase->total, '20999999999'),
        ]));

        $this->api('GET', 'sire/purchase/tickets/20260100000001/comparison', ['period' => $purchase->date_of_issue->format('Ym')])
            ->assertOk()
            ->assertJsonPath('data.rows.0.status', 'match')
            ->assertJsonPath('data.rows.0.system.id', $purchase->id)
            ->assertJsonPath('data.rows.0.sunat.party_number', $supplier)
            ->assertJsonPath('data.rows.1.status', 'not_in_system');

        $this->assertStringNotContainsString('codLibro', $this->urls()[2]);
    }

    // ------------------------------------------------------------------ aceptar y errores

    public function test_acepta_la_propuesta_de_ventas()
    {
        $this->sunat->append($this->token(), $this->sunatJson(['numTicket' => '20260100000099']));

        $this->api('POST', 'sire/sale/periods/202610/accept')
            ->assertOk()
            ->assertJsonPath('data.period', '202610')
            ->assertJsonPath('data.sunat.numTicket', '20260100000099');

        $this->assertSame('POST', $this->calls[1]['request']->getMethod());
        $this->assertStringContainsString('libros/rvie/propuesta/web/propuesta/202610/aceptapropuesta', $this->urls()[1]);
    }

    public function test_credenciales_rechazadas_por_sunat_es_422()
    {
        $this->sunat->append($this->sunatJson(['error' => 'invalid_grant', 'error_description' => 'Usuario o clave incorrecto'], 400));

        $this->api('GET', 'sire/sale/periods')
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('sunat_code', 400)
            ->assertJsonPath('sunat_error.error', 'invalid_grant');
    }

    public function test_error_de_sunat_es_502_con_su_detalle()
    {
        $this->sunat->append($this->token(), $this->sunatJson(['cod' => '500', 'msg' => 'Servicio no disponible'], 500));

        $response = $this->api('POST', 'sire/sale/periods/202610/ticket')
            ->assertStatus(502)
            ->assertJsonPath('sunat_code', 500)
            ->assertJsonPath('sunat_error.msg', 'Servicio no disponible');

        $this->assertStringContainsString('Servicio no disponible', $response->json('message'));
    }

    public function test_token_vencido_se_renueva_una_vez()
    {
        $this->sunat->append($this->token(), $this->sunatJson([], 401), $this->token(), $this->sunatJson([]));

        $this->api('GET', 'sire/sale/periods')->assertOk();

        $this->assertCount(4, $this->calls);
    }

    public function test_sin_credenciales_es_422_sin_llamar_a_sunat()
    {
        $columns = array_filter(
            ['sunat_client_id', 'sunat_client_secret', 'api_sunat_id', 'api_sunat_secret', 'sire_client_id', 'sire_client_secret'],
            function ($column) {
                return Schema::connection('tenant')->hasColumn('companies', $column);
            }
        );
        Company::query()->orderBy('id')->firstOrFail()->forceFill(array_fill_keys($columns, null))->saveQuietly();

        $this->api('GET', 'sire/sale/periods')->assertStatus(422)->assertJsonPath('success', false);
        $this->assertCount(0, $this->calls);
    }

    public function test_vendedor_necesita_el_nivel_account_summary()
    {
        $this->api('GET', 'sire/sale/periods', [], $this->user)->assertStatus(403);

        $level = ModuleLevel::where('value', 'account_summary')->first();
        if (!$level) {
            $this->markTestSkipped('No existe el nivel account_summary');
        }
        $this->user->levels()->attach($level->id);

        $this->sunat->append($this->token(), $this->sunatJson([]));
        $this->api('GET', 'sire/sale/periods', [], $this->user)->assertOk();
    }

    // ------------------------------------------------------------------ panel web

    public function test_el_web_conserva_el_formato_intercalado()
    {
        $document = Document::query()->setEagerLoads([])->where('document_type_id', '01')->orderBy('id', 'desc')->first();
        if (!$document) {
            $this->markTestSkipped('El tenant necesita una factura');
        }

        $this->sunat->append($this->token(), $this->ticketResponse('06'), $this->proposalZip([
            $this->saleLine($document->date_of_issue->format('d/m/Y'), '01', $document->series, $document->number, '118.00'),
        ]));

        $this->withoutMiddleware(VerifyCsrfToken::class)
            ->actingAs($this->admin)
            ->postJson('/sire/sale/query', ['period' => $document->date_of_issue->format('Ym'), 'page' => 1, 'ticket' => '20260100000001'])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status_code', '06')
            ->assertJsonPath('data.documents.0.service', 'SUNAT')
            ->assertJsonPath('data.documents.0.total', '118.00')
            ->assertJsonPath('data.documents.1.service', 'PRO-5')
            ->assertJsonPath('data.documents.1.serie', $document->series)
            ->assertJsonPath('data.documents.1.date', $document->date_of_issue->format('Y/m/d'));
    }
}
