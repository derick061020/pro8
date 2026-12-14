<?php

namespace Tests\Feature\Api\Legacy\Catalog\Concerns;

use App\Models\Tenant\Company;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\Series;
use Illuminate\Support\Facades\Storage;
use Modules\ApiPeruDev\Helpers\ServiceDispatch;
use Modules\ApiPeruDev\Helpers\Zip;
use Modules\ApiPeruDev\Http\Controllers\ServiceDispatchController;

/**
 * Fixtures de las guías de remisión (API anterior): payloads de emisión,
 * SUNAT simulado (ServiceDispatch usa curl crudo, se reemplaza desde el
 * contenedor) y limpieza de los XML/PDF/CDR generados.
 */
trait DispatchFixtures
{
    /** @var string Series de prueba del establecimiento principal */
    protected $series_09;
    protected $series_31;

    /** @var int Última guía antes del test (para limpiar archivos) */
    protected $last_dispatch_id = 0;

    protected function prepareDispatchFixtures(): void
    {
        // Nada de PSE ni OSE: el envío va por el cliente GRE de SUNAT (simulado)
        $company = Company::first();
        $company->send_document_to_pse = false;
        $company->soap_send_id = '01';
        $company->save();

        DispatchFixturesCalls::reset();
        $this->last_dispatch_id = (int) Dispatch::max('id');
        $this->series_09 = $this->dispatchSeries('09', $this->admin->establishment_id);
        $this->series_31 = $this->dispatchSeries('31', $this->admin->establishment_id);

        $this->app->bind(ServiceDispatchController::class, function () {
            return new class extends ServiceDispatchController {
                public function getServiceInitial()
                {
                    return new class extends ServiceDispatch {
                        public function send($filename, $file_content)
                        {
                            DispatchFixturesCalls::record('send', $filename, $file_content);

                            return ['success' => true, 'data' => [
                                'numTicket' => 'TEST-TICKET-' . substr(md5($filename), 0, 8),
                                'fecRecepcion' => date('Y-m-d H:i:s'),
                            ]];
                        }

                        public function ticket($numTicket)
                        {
                            DispatchFixturesCalls::record('ticket', $numTicket);

                            return DispatchFixturesCalls::ticketResponse();
                        }
                    };
                }
            };
        });
    }

    protected function cleanDispatchFixtures(): void
    {
        // La base se revierte, los archivos no
        Dispatch::where('id', '>', $this->last_dispatch_id)->pluck('filename')->filter()
            ->each(fn ($filename) => Storage::disk('tenant')->delete([
                "unsigned/{$filename}.xml", "signed/{$filename}.xml", "pdf/{$filename}.pdf",
                "cdr/R-{$filename}.zip", "cdr/R-{$filename}.xml", "/cdr/R-{$filename}.xml",
            ]));
    }

    /**
     * Serie propia del test (09 → T###, 31 → V###): los números (y los nombres de
     * archivo) no chocan con XML/PDF de guías reales ni con restos de otras pruebas.
     */
    protected function dispatchSeries(string $document_type_id, int $establishment_id): string
    {
        $prefix = $document_type_id === '31' ? 'V' : 'T';
        $company_number = Company::first()->number;

        do {
            $number = $prefix . 'Z' . random_int(10, 99);
            $taken = Series::where('number', $number)->exists()
                || Storage::disk('tenant')->exists("signed/{$company_number}-{$document_type_id}-{$number}-1.xml");
        } while ($taken);

        Series::create(['establishment_id' => $establishment_id, 'document_type_id' => $document_type_id, 'number' => $number]);

        return $number;
    }

    /**
     * CDR aceptado (ResponseCode 0) como lo devuelve SUNAT: base64 de un ZIP con el XML.
     */
    protected function fakeCdr(string $filename, string $code = '0', string $description = 'La Guia ha sido aceptada'): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'
            . '<ApplicationResponse xmlns="urn:oasis:names:specification:ubl:schema:xsd:ApplicationResponse-2"'
            . ' xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"'
            . ' xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">'
            . '<cac:DocumentResponse><cac:Response><cbc:ReferenceID>' . $filename . '</cbc:ReferenceID>'
            . '<cbc:ResponseCode>' . $code . '</cbc:ResponseCode><cbc:Description>' . $description . '</cbc:Description>'
            . '</cac:Response><cac:DocumentReference><cbc:DocumentDescription>https://e-factura.sunat.gob.pe/test-qr</cbc:DocumentDescription>'
            . '</cac:DocumentReference></cac:DocumentResponse></ApplicationResponse>';

        return base64_encode((new Zip())->compress('R-' . $filename . '.xml', $xml));
    }

    protected function dispatchCustomer(): Person
    {
        return Person::where('type', 'customers')->where('identity_document_type_id', '6')->orderBy('id')->firstOrFail();
    }

    /**
     * Guía remitente (09) por venta (motivo 01, descuenta stock), transporte privado.
     */
    protected function dispatchPayload(Item $item, float $quantity, array $overrides = []): array
    {
        $customer = $this->dispatchCustomer();

        return array_merge([
            'serie_documento' => $this->series_09,
            'numero_documento' => '#',
            'fecha_de_emision' => date('Y-m-d'),
            'hora_de_emision' => date('H:i:s'),
            'codigo_tipo_documento' => '09',
            'datos_del_emisor' => ['codigo_del_domicilio_fiscal' => '0000'],
            'datos_del_cliente_o_receptor' => [
                'codigo_tipo_documento_identidad' => $customer->identity_document_type_id,
                'numero_documento' => $customer->number,
                'apellidos_y_nombres_o_razon_social' => $customer->name,
                'codigo_pais' => 'PE',
                'ubigeo' => '150101',
                'direccion' => 'Av. 2 de Mayo 123, Lima',
            ],
            'observaciones' => 'TEST GUIA API',
            'codigo_modo_transporte' => '02',
            'codigo_motivo_traslado' => '01',
            'descripcion_motivo_traslado' => 'Venta',
            'fecha_de_traslado' => date('Y-m-d'),
            'indicador_de_transbordo' => false,
            'codigo_de_puerto' => null,
            'unidad_peso_total' => 'KGM',
            'peso_total' => 12.5,
            'numero_de_bultos' => 2,
            'numero_de_contenedor' => null,
            'direccion_partida' => ['ubigeo' => '150101', 'direccion' => 'Av. Los Olivos 100, Lima', 'codigo_del_domicilio_fiscal' => '0000'],
            'direccion_llegada' => ['ubigeo' => '150101', 'direccion' => 'Av. 2 de Mayo 123, Lima', 'codigo_del_domicilio_fiscal' => '0000'],
            'chofer' => [
                'codigo_tipo_documento_identidad' => '1',
                'numero_documento' => '40000000',
                'nombres' => 'TEST CHOFER GUIA',
                'numero_licencia' => 'Q40000000',
                'telefono' => '987654321',
            ],
            'vehiculo' => ['numero_de_placa' => 'TST123', 'modelo' => 'HILUX', 'marca' => 'TOYOTA', 'certificado_habilitacion_vehicular' => null],
            'documento_relacionado' => [],
            'items' => [[
                'codigo_interno' => $item->internal_id,
                'descripcion' => $item->description,
                'codigo_tipo_item' => '01',
                'unidad_de_medida' => 'NIU',
                'cantidad' => $quantity,
            ]],
            'leyendas' => [],
            'acciones' => ['enviar_email' => false, 'enviar_xml_firmado' => false, 'formato_pdf' => 'a4'],
        ], $overrides);
    }

    /**
     * Guía transportista (31).
     */
    protected function carrierPayload(Item $item, float $quantity, array $overrides = []): array
    {
        $receiver = $this->dispatchCustomer();
        $sender = Person::where('type', 'suppliers')->orderBy('id')->first() ?: $receiver;

        return array_merge([
            'serie_documento' => $this->series_31,
            'numero_documento' => '#',
            'codigo_tipo_documento' => '31',
            'fecha_de_emision' => date('Y-m-d'),
            'hora_de_emision' => date('H:i:s'),
            'datos_del_emisor' => ['codigo_del_domicilio_fiscal' => '0000'],
            'observaciones' => 'TEST GUIA TRANSPORTISTA',
            'fecha_de_traslado' => date('Y-m-d'),
            'codigo_de_puerto' => null,
            'indicador_de_transbordo' => false,
            'unidad_peso_total' => 'KGM',
            'peso_total' => 250.5,
            'numero_de_bultos' => 10,
            'numero_de_contenedor' => null,
            'items' => [['codigo_interno' => $item->internal_id, 'cantidad' => $quantity]],
            'chofer' => [
                'codigo_tipo_documento_identidad' => '1',
                'numero_documento' => '45678912',
                'nombres' => 'TEST CHOFER TRANSPORTISTA',
                'numero_licencia' => 'Q45678912',
                'telefono' => '987654321',
            ],
            'vehiculo' => ['numero_de_placa' => 'TSC456', 'modelo' => 'NPR', 'marca' => 'ISUZU', 'certificado_habilitacion_vehicular' => '15M21028954E'],
            'remitente_id' => $sender->id,
            'datos_remitente' => [
                'codigo_tipo_documento_identidad' => $sender->identity_document_type_id,
                'descripcion_tipo_documento_identidad' => 'RUC',
                'numero_documento' => $sender->number,
                'apellidos_y_nombres_o_razon_social' => $sender->name,
            ],
            'destinatario_id' => $receiver->id,
            'datos_destinatario' => [
                'codigo_tipo_documento_identidad' => $receiver->identity_document_type_id,
                'descripcion_tipo_documento_identidad' => 'RUC',
                'numero_documento' => $receiver->number,
                'apellidos_y_nombres_o_razon_social' => $receiver->name,
            ],
            'direcciones_proveedores' => [
                'remitente' => ['ubigeo' => '150101', 'direccion' => 'AV. PRINCIPAL 123, LIMA'],
                'destinatario' => ['ubigeo' => '150101', 'direccion' => 'CALLE MERCADERES 456, LIMA'],
            ],
            'acciones' => ['enviar_email' => false, 'enviar_xml_firmado' => false, 'formato_pdf' => 'a4'],
        ], $overrides);
    }
}

/**
 * Registro de llamadas del SUNAT simulado (las clases anónimas no ven el trait).
 */
final class DispatchFixturesCalls
{
    public static $calls = [];

    public static $ticket = ['success' => true, 'data' => ['codRespuesta' => '98']];

    public static function record(string $method, ...$args): void
    {
        self::$calls[] = [$method, $args];
    }

    public static function ticketResponse(): array
    {
        return self::$ticket;
    }

    public static function reset(): void
    {
        self::$calls = [];
        self::$ticket = ['success' => true, 'data' => ['codRespuesta' => '98']];
    }
}
