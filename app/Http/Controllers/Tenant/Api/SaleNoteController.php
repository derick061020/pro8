<?php

namespace App\Http\Controllers\Tenant\Api;

use App\CoreFacturalo\Helpers\Xml\GlobalDiscountProration;
use App\Http\Controllers\Tenant\EmailController;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Establishment as EstablishmentModel;
use App\Models\Tenant\Person as PersonModel;
use Exception;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;
use Mpdf\Mpdf;
use Carbon\Carbon;
use Mpdf\HTMLParserMode;
use App\Models\Tenant\Item;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Models\Tenant\Series;
use App\Services\SeriesResolver;
use App\Models\Tenant\Company;

// use App\Models\Tenant\Warehouse;
use Mpdf\Config\FontVariables;
use App\CoreFacturalo\Template;
use App\Models\Tenant\SaleNote;
use App\CoreFacturalo\Facturalo;
use App\Models\Tenant\StateType;
use App\Models\Tenant\Document;
use Modules\Item\Models\ItemLot;
use Mpdf\Config\ConfigVariables;
use App\Mail\Tenant\SaleNoteEmail;
use Illuminate\Support\Facades\DB;
use App\Models\Tenant\SaleNoteItem;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Mail;
use App\Http\Requests\Tenant\SaleNoteRequest;
use App\Http\Resources\Tenant\SaleNoteCollection;
use App\CoreFacturalo\Helpers\Number\NumberLetter;
use App\CoreFacturalo\Helpers\Storage\StorageDocument;
use App\CoreFacturalo\Requests\Inputs\Common\PersonInput;
use App\CoreFacturalo\Requests\Inputs\Common\EstablishmentInput;
use Illuminate\Support\Arr;
use Modules\Sale\Services\PointSystemService;


class SaleNoteController extends Controller
{
    use StorageDocument;
    use \App\Traits\ValidatesApiDocumentReferences;

    protected $sale_note;

    protected $company;

    public function lists(Request $request)
    {

        $record = SaleNote::where(function ($q) use ($request) {
            $q->where('series', 'like', "%{$request->input}%")
                ->orWhere('number', 'like', "%{$request->input}%");
        })
            ->latest()
            ->take(config('tenant.items_per_page'))
            ->get();

        $records = new SaleNoteCollection($record);

        return $records;
    }

    /**
     * Devuelve una nota de venta por su id.
     *
     * whereTypeUser() evita que un vendedor pueda leer notas de otro usuario
     * pasando ids ajenos; para los demás perfiles no restringe nada.
     */
    public function record($id)
    {
        $record = SaleNote::whereTypeUser()->find($id);

        if (!$record) {
            return response()->json([
                'success' => false,
                'message' => 'No se encontró la nota de venta solicitada.',
            ], 404);
        }

        // Se conserva el envoltorio "data" que agregaba JsonResource para no cambiar
        // la forma de la respuesta.
        return response()->json([
            'data' => $record->getApiResourceFind(),
        ]);
    }

    public function store(Request $request)
    {
        $request['establishment_id'] = $request['establishment_id'] ? $request['establishment_id'] : auth()->user()->establishment_id;
        $force_create_if_not_exist = isset($request['force_create_if_not_exist']) ? (bool)$request['force_create_if_not_exist'] : false;
        $request['force_create_if_not_exist'] = $force_create_if_not_exist;

        // ids inexistentes → 422 (antes 500 por la llave foránea). Con
        // force_create_if_not_exist el cliente y los productos se crean al vuelo.
        if (!$force_create_if_not_exist) {
            $this->validateApiDocumentReferences($request, ['customer_id'], true, [
                'customer_id' => ['required', 'integer', 'exists:tenant.persons,id'],
                'series_id' => ['nullable', 'integer', 'exists:tenant.series,id'],
            ]);
        }

        // Acciones de impresión directa (mismo contrato que el flujo de documentos):
        // wrapper "acciones" en español; campos nuevos en inglés.
        $acciones = (array) $request->input('acciones', []);
        $actions = [
            'format_pdf'       => $acciones['formato_pdf'] ?? 'a4',
            'auto_print'       => (bool) ($acciones['auto_print'] ?? false),
            'name_printer'     => $acciones['name_printer'] ?? null,
            'client_public_ip' => $acciones['client_public_ip'] ?? null,
        ];
        $print_result = ['auto_printed' => false, 'print_order_id' => null, 'reason' => null];

        // Editar una NV anulada la reactivaba (mergeData pone 01) sin volver a descontar
        if ($request->input('id') && SaleNote::where('id', $request->input('id'))->where('state_type_id', '11')->exists()) {
            return [
                'success' => false,
                'message' => 'La nota de venta está anulada, no se puede editar.',
            ];
        }

        $data = [];
        if ($request['force_create_if_not_exist']) {
            // Se saca de tenant, para que pueda guardar el item correctamente.
            self::ExtraLog(__FILE__ . "::" . __LINE__ . "   " . __FUNCTION__ . "  \n Entra por crear " . __FUNCTION__ . " \n" . var_export($request->all(), true) . "\n\n\n\n");
            $data = $this->mergeData($request);
        }

        DB::connection('tenant')->transaction(function () use ($request, $data, $actions, &$print_result) {
            if (!$request['force_create_if_not_exist']) {
                $data = $this->mergeData($request);
            }
            $this->sale_note = SaleNote::updateOrCreate(
                ['id' => $request->input('id')],
                $data
            );

            // Uno por uno, para que el libro de caja se entere: el borrado por
            // consulta dejaba los cobros viejos sumando junto a los nuevos.
            $old_payments = $this->sale_note->payments()->get();

            foreach ($old_payments as $old_payment) {
                app(\App\Services\Tenant\CashLedger::class)->assertNotInClosedCash(get_class($old_payment), $old_payment->id, 'editar');
            }

            foreach ($old_payments as $old_payment) {
                $old_payment->cashDocumentPayments()->delete();
                $old_payment->delete();
            }

            $this->syncItems($this->sale_note, $data['items']);

            // al editar, los puntos se recalculan con el total, el cliente y el canje nuevos
            if ($request->input('id')) {
                PointSystemService::resyncEditedSale($this->sale_note->fresh(), $data);
            }
            //pagos
            /*foreach ($data['payments'] as $row) {
                $this->sale_note->payments()->create($row);
            }*/
            if(key_exists('payments', $data)) {
                $payments = new \App\Http\Controllers\Tenant\SaleNoteController;
                $payments->savePayments($this->sale_note, $data['payments']);
            }

            $this->setFilename();
            // El formato lo decide el cliente desde el payload (default a4).
            $this->createPdf($this->sale_note, $actions['format_pdf'], $this->sale_note->filename);
            // Impresión directa: reutiliza el PDF recién generado, sin regenerar.
            $print_result = $this->generatePrintOrder($actions);
        });

        return [
            'success' => true,
            'data' => [
                'id' => $this->sale_note->id,
                'number' => $this->sale_note->number_full,
                'external_id' => $this->sale_note->external_id,
                'filename' => $this->sale_note->filename,
                'print_ticket' => $this->sale_note->getUrlPrintPdf('ticket'),
            ],
            // Resultado de la impresión automática server-side. Si auto_printed=true,
            // el cliente NO debe ejecutar su flujo de descarga+base64+POST.
            'print' => $print_result,
            'links' => [
                'pdf' => url('')."/downloads/salenote/sale_note/{$this->sale_note->external_id}"
            ],
            'data_ws' => [
                'message_text' => "Su comprobante de pago electrónico {$this->sale_note->number_full} ha sido generado correctamente, puede revisarlo en el siguiente enlace: ".url('')."/print/document/{$this->sale_note->external_id}/ticket"."",
                "pdf_a4_filename" => url('')."/api/document-file/salenote/{$this->sale_note->external_id}/a4",
                "pdf_ticket_filename" => url('')."/api/document-file/salenote/{$this->sale_note->external_id}/ticket",
                "full_filename" => $this->sale_note->filename.".pdf",
                "customer_telephone" => optional($this->sale_note->person)->telephone
            ]
        ];
    }

    /**
     * Líneas de la NV. Igual que la web: al editar se borran una a una (el evento revierte su
     * stock) y se crean de nuevo (el evento descuenta). Antes firstOrNew(['id' => $row['id']])
     * actualizaba la línea sin mover stock, no quitaba las líneas retiradas y, con
     * force_create_if_not_exist (id = id del producto), podía tomar la línea de otra NV.
     */
    public function syncItems(SaleNote $sale_note, array $items): void
    {
        $sale_note->items()->get()->each->delete();

        foreach ($items as $row) {
            unset($row['id']);
            $sale_note_item = new SaleNoteItem();

            if (isset($row['item']['lots'])) {
                $row['item']['lots'] = isset($row['lots']) ? $row['lots'] : $row['item']['lots'];
            }

            $this->setIdLoteSelectedToItem($row);
            $sale_note_item->fill($row);
            $sale_note_item->sale_note_id = $sale_note->id;
            $sale_note_item->save();

            if (isset($row['lots'])) {
                foreach ($row['lots'] as $lot) {
                    $record_lot = ItemLot::findOrFail($lot['id']);
                    $record_lot->has_sale = true;
                    $record_lot->update();
                }
            }
        }
    }

    public function mergeData($inputs)
    {
        $this->company = Company::active();
        // self::ExtraLog(__FILE__."::".__LINE__."  \n Campos ".__FUNCTION__." \n". json_encode($inputs) ."\n\n\n\n");

        $type_period = $inputs['type_period'];
        $quantity_period = $inputs['quantity_period'];
        $force_create_if_not_exist = isset($inputs['force_create_if_not_exist']) ? (bool)$inputs['force_create_if_not_exist'] : false;
        $d_of_issue = new Carbon($inputs['date_of_issue']);
        $automatic_date_of_issue = null;

        if ($type_period && $quantity_period > 0) {
            $add_period_date = ($type_period == 'month') ? $d_of_issue->addMonths($quantity_period) : $d_of_issue->addYears($quantity_period);
            $automatic_date_of_issue = $add_period_date->format('Y-m-d');
        }
        if ($force_create_if_not_exist === true) {
            // busca la persona por id
            $person = PersonModel::find($inputs['customer_id']);
            $client_data = $inputs['datos_del_cliente_o_receptor'];
            $client_number = isset($client_data['numero_documento']) ? $client_data['numero_documento'] : null;
            // compara el numero con el id del cliente, Si es diferente, deberia crear el cliente
            if ($person !== null && $client_number !== $person->number) {
                $person = null;
            }
            if ($person === null) {
                $person = PersonModel::where('number', $client_number)->first();
            }
            if ($person === null && !empty($client_number)) {
                $data_person = [
                    'number' => $client_number,
                    'identity_document_type_id' => $client_data['codigo_tipo_documento_identidad'] ?? '6',
                    'name' => $client_data['apellidos_y_nombres_o_razon_social'] ?? '',
                    'country_id' => $client_data['codigo_pais'] ?? 'PE',
                    'district_id' => $client_data['ubigeo'] ?? '',
                    'address' => $client_data['direccion'] ?? '',
                    'email' => $client_data['correo_electronico'] ?? '',
                    'telephone' => $client_data['telefono'] ?? '',
                ];
                $person = new PersonModel($data_person);
                $person->push();
            }
            $inputs['customer_id'] = $person->id;
            $items = $inputs['items'];
            self::ExtraLog(__FILE__ . "::" . __LINE__ . "   " . __FUNCTION__ . "  \n Buscando Items " . var_export($items, true) . "\n\n\n\n");

            foreach ($items as $key => $item) {
                if(key_exists('full_item', $item)) {
                    $item_in = $item['full_item'];
                    self::ExtraLog('Item Antes \n\n\n\n\n' . var_export($item_in, true) . "\n<<<<<<<<<<<<<<<<<<<<<<<<");
                    unset(
                        $item_in['item_id'],
                        $item_in['internal_id'],
                        $item_in['id'],
                        $item_in['barcode'],
                        $item_in['tags'],
                        $item_in['unit_type'],
                        $item_in['item_type'],
                        $item_in['currency_type'],
                        $item_in['warehouses'],
                        $item_in['item_unit_types']
                    );
                    foreach ($item_in as $k => $v) {
                        if (empty($v)) {
                            unset($item_in[$k]);
                        }
                    }
                    self::ExtraLog('Item Despues \n\n\n\n\n' . var_export($item_in, true) . "\n<<<<<<<<<<<<<<<<<<<<<<<<");
                    $identicalItem = Item::where($item_in)->first();
                    if ($identicalItem === null) {
                        $identicalItem = new Item($item_in);
                        $identicalItem->stock = 1;
                        $identicalItem->stock_min = 1;
                        $identicalItem->push();

                    }
                } else {
                    $item_in = $item;
                    $item_in['sale_unit_price'] = $item_in['unit_price'];
                    $item_in['sale_affectation_igv_type_id'] = $item_in['affectation_igv_type_id'];
                    $item_in['purchase_affectation_igv_type_id'] = $item_in['affectation_igv_type_id'];
                   // $item_in['is_set'] = isset($item_in['is_set']) ? (bool)$item_in['is_set'] : false;
                    $identicalItem = Item::query()
                        ->where('internal_id', $item_in['internal_id'])->first();
                    if ($identicalItem === null) {
                        $identicalItem = new Item($item_in);
                        $identicalItem->stock = 1;
                        $identicalItem->stock_min = 1;
                        $identicalItem->push();
                    }
                }

                $items[$key]['id'] = $identicalItem->id;
                $items[$key]['attributes'] = $identicalItem->attributes;
                $items[$key]['item_id'] = $identicalItem->id;
                $items[$key]['barcode'] = $identicalItem->barcode;
                $items[$key]['item']['barcode'] = $identicalItem->barcode;
                $items[$key]['item']['id'] = $identicalItem->id;
                $items[$key]['item']['item_id'] = $identicalItem->id;
                $items[$key]['item']['is_set'] = $identicalItem->is_set;
                $items[$key]['item']['unit_type_id'] = $identicalItem->unit_type_id;
                $items[$key]['item']['description'] = $identicalItem->description;
            }

            $inputs['items'] = $items;

            if (!isset($inputs['establishment_id']) || empty($inputs['establishment_id'])) {
                $inputs['establishment_id'] = $inputs['establishment_id'] ?: auth()->user()->establishment_id;
            }
        }

        $data_series = $this->getDataSeries($inputs['series_id'], $inputs['id'], $inputs['number']);
        $customer = PersonInput::set($inputs['customer_id']);

        $values = [
            'automatic_date_of_issue' => $automatic_date_of_issue,
            'user_id' => auth()->id(),
            'external_id' => Str::uuid()->toString(),
            'customer' => $customer,
            'establishment' => EstablishmentInput::set($inputs['establishment_id']),
            'soap_type_id' => $this->company->soap_type_id,
            'state_type_id' => '01',
            'series' => $data_series['series'],
            'number' => $data_series['number']
        ];

        if ($inputs['id']) {
            // al editar se conserva el snapshot guardado; el canje lo recalcula resyncEditedSale
            $inputs->offsetUnset('point_system');
            $inputs->offsetUnset('point_system_data');
        } else {
            $values = array_merge($values, PointSystemService::saleNoteData($inputs->all(), Configuration::getDataPointSystem()));
        }

        $inputs->merge($values);

        return $inputs->all();
    }

    private function getDataSeries($series_id, $id, $number)
    {
        $series_row = Series::find($series_id);
        $series = $series_row->number;

        // Misma regla que los comprobantes: una serie asignada a una máquina
        // VendeYa se numera en la máquina — el flujo online no puede usarla.
        if (
            !app()->bound('sync.batch.bypass')
            && $series_row->series_device_group_id
            && class_exists(\Modules\Sync\Models\OfflineMachine::class)
            && \Modules\Sync\Models\OfflineMachine::tableExists()
            && \Modules\Sync\Models\OfflineMachine::where('series_device_group_id', $series_row->series_device_group_id)->exists()
        ) {
            throw new \Exception(
                "La serie {$series} está asignada a una máquina VendeYa (conexión offline): " .
                'usa otra serie o libérala desde el panel de Conexión Offline.'
            );
        }

        // Canal offline (VendeYa): la serie es dedicada de la máquina y el
        // número ya se imprimió en el ticket — se respeta tal cual. El flujo
        // online mantiene su asignación automática (último + 1).
        $forced_offline_number = !$id && $number && app()->bound('sync.batch.bypass');

        if (!$id && !$forced_offline_number) {
            $sale_note = SaleNote::select('number')->where('soap_type_id', $this->company->soap_type_id)
                ->where('series', $series)
                ->orderBy('number', 'desc')
                ->first();

            $number = ($sale_note) ? $sale_note->number + 1 : 1;
        }

        return [
            'series' => $series,
            'number' => $number,
        ];
    }

    /**
     * //TODO Falta colocar lotes en la app, esta funcion es para que se parezca a la web.
     * Asignar lote a item (regularizar propiedad en json item)
     *
     * @param  array $row
     * @return void
     */
    private function setIdLoteSelectedToItem(&$row)
    {
        if(isset($row['IdLoteSelected']))
        {
            $row['item']['IdLoteSelected'] = $row['IdLoteSelected'];
        }
        else
        {
            $row['item']['IdLoteSelected'] = isset($row['item']['IdLoteSelected']) ? $row['item']['IdLoteSelected'] : null;
        }
    }

    private function setFilename()
    {
        $name = [$this->sale_note->series, $this->sale_note->number, date('Ymd')];
        // $name = [$this->sale_note->prefix, $this->sale_note->id, date('Ymd')];
        $this->sale_note->filename = join('-', $name);
        $this->sale_note->unique_filename = $this->sale_note->filename; //campo único para evitar duplicados
        $this->sale_note->save();
    }

    /**
     * Antes creaba una orden de impresión para BuhoPrinter vía Redis
     * (acciones.auto_print). Ya no: imprime siempre el BuhoPrinter del equipo que
     * emite. Se mantiene la respuesta `print`: auto_printed = false le dice al
     * cliente que imprima él.
     *
     * @param  array $actions
     * @return array{auto_printed: bool, print_order_id: int|null, reason: string|null}
     */
    private function generatePrintOrder($actions)
    {
        return [
            'auto_printed'   => false,
            'print_order_id' => null,
            'reason'         => empty($actions['auto_print']) ? 'disabled' : 'direct_print',
        ];
    }

    public function toPrint($external_id, $format)
    {
        $sale_note = SaleNote::where('external_id', $external_id)->first();

        if (!$sale_note) {
            throw new Exception("El código {$external_id} es inválido, no se encontro la nota de venta relacionada");
        }

        $this->reloadPDF($sale_note, $format, $sale_note->filename);
        $temp = tempnam(sys_get_temp_dir(), 'sale_note');

        file_put_contents($temp, $this->getGeneratedPdf($sale_note->filename, 'sale_note'));

        $headers = [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$sale_note->filename.'.pdf'.'"'
        ];

        return response()->file($temp, $headers);
    }

    private function reloadPDF($sale_note, $format, $filename)
    {
        $this->createPdf($sale_note, $format, $filename);
    }

    public function createPdf($sale_note = null, $format_pdf = null, $filename = null, $output = 'pdf')
    {
        $template = new Template();
        $pdf = new Mpdf();

        $this->company = ($this->company != null) ? $this->company : Company::active();
        $this->document = ($sale_note != null) ? $sale_note : $this->sale_note;

        // Misma regla que la ruta web (Tenant\SaleNoteController@createPdf) y
        // Facturalo: se respeta la plantilla configurada en el establecimiento
        // (ticket o A4 según el formato) y solo si no hay se usa la del .env.
        $establishment = EstablishmentModel::find($this->document->establishment_id);
        $establishment_template = in_array($format_pdf, ['ticket', 'ticket_58', 'ticket_80'])
            ? optional($establishment)->template_ticket_pdf
            : optional($establishment)->template_pdf;
        $base_template = !empty($establishment_template)
            ? $establishment_template
            : config('tenant.pdf_template');

        $html = $template->pdf($base_template, 'sale_note', $this->company, $this->document, $format_pdf);

        if (($format_pdf === 'ticket') or ($format_pdf === 'ticket_58')) {
            $width = ($format_pdf === 'ticket_58') ? 56 : 78;
            if (config('tenant.enabled_template_ticket_80')) {
                $width = 76;
            }

            $company_logo = ($this->company->logo) ? 40 : 0;
            $company_name = (strlen($this->company->name) / 20) * 10;
            $company_address = (strlen($this->document->establishment->address) / 30) * 10;
            $company_number = $this->document->establishment->telephone != '' ? '10' : '0';
            $customer_name = strlen($this->document->customer->name) > '25' ? '10' : '0';
            $customer_address = (strlen($this->document->customer->address) / 200) * 10;
            $p_order = $this->document->purchase_order != '' ? '10' : '0';

            $total_exportation = $this->document->total_exportation != '' ? '10' : '0';
            $total_free = $this->document->total_free != '' ? '10' : '0';
            $total_unaffected = $this->document->total_unaffected != '' ? '10' : '0';
            $total_exonerated = $this->document->total_exonerated != '' ? '10' : '0';
            $total_taxed = $this->document->total_taxed != '' ? '10' : '0';
            $quantity_rows = count($this->document->items);
            $payments = $this->document->payments()->count() * 2;

            $extra_by_item_description = 0;
            $discount_global = 0;
            foreach ($this->document->items as $it) {
                if (strlen($it->item->description) > 100) {
                    $extra_by_item_description += 24;
                }
                if ($it->discounts) {
                    $discount_global = $discount_global + 1;
                }
            }
            $legends = $this->document->legends != '' ? '10' : '0';

            $pdf = new Mpdf([
                'mode' => 'utf-8',
                'format' => [
                    $width,
                    40 +
                    (($quantity_rows * 8) + $extra_by_item_description) +
                    ($discount_global * 3) +
                    $company_logo +
                    $payments +
                    $company_name +
                    $company_address +
                    $company_number +
                    $customer_name +
                    $customer_address +
                    $p_order +
                    $legends +
                    $total_exportation +
                    $total_free +
                    $total_unaffected +
                    $total_exonerated +
                    $total_taxed],
                'margin_top' => 0,
                'margin_right' => 2,
                'margin_bottom' => 0,
                'margin_left' => 2
            ]);
        } elseif ($format_pdf === 'a5') {
            $company_name = (strlen($this->company->name) / 20) * 10;
            $company_address = (strlen($this->document->establishment->address) / 30) * 10;
            $company_number = $this->document->establishment->telephone != '' ? '10' : '0';
            $customer_name = strlen($this->document->customer->name) > '25' ? '10' : '0';
            $customer_address = (strlen($this->document->customer->address) / 200) * 10;
            $p_order = $this->document->purchase_order != '' ? '10' : '0';

            $total_exportation = $this->document->total_exportation != '' ? '10' : '0';
            $total_free = $this->document->total_free != '' ? '10' : '0';
            $total_unaffected = $this->document->total_unaffected != '' ? '10' : '0';
            $total_exonerated = $this->document->total_exonerated != '' ? '10' : '0';
            $total_taxed = $this->document->total_taxed != '' ? '10' : '0';
            $quantity_rows = count($this->document->items);
            $discount_global = 0;
            foreach ($this->document->items as $it) {
                if ($it->discounts) {
                    $discount_global = $discount_global + 1;
                }
            }
            $legends = $this->document->legends != '' ? '10' : '0';

            $alto = ($quantity_rows * 8) +
                ($discount_global * 3) +
                $company_name +
                $company_address +
                $company_number +
                $customer_name +
                $customer_address +
                $p_order +
                $legends +
                $total_exportation +
                $total_free +
                $total_unaffected +
                $total_exonerated +
                $total_taxed;
            $diferencia = 148 - (float)$alto;

            $pdf = new Mpdf([
                'mode' => 'utf-8',
                'format' => [
                    210,
                    $diferencia + $alto
                ],
                'margin_top' => 2,
                'margin_right' => 5,
                'margin_bottom' => 0,
                'margin_left' => 5
            ]);
        } else {
            $pdf_font_regular = config('tenant.pdf_name_regular');
            $pdf_font_bold = config('tenant.pdf_name_bold');

            if ($pdf_font_regular != false) {
                $defaultConfig = (new ConfigVariables())->getDefaults();
                $fontDirs = $defaultConfig['fontDir'];

                $defaultFontConfig = (new FontVariables())->getDefaults();
                $fontData = $defaultFontConfig['fontdata'];

                $pdf = new Mpdf([
                    'fontDir' => array_merge($fontDirs, [
                        app_path('CoreFacturalo' . DIRECTORY_SEPARATOR . 'Templates' .
                            DIRECTORY_SEPARATOR . 'pdf' .
                            DIRECTORY_SEPARATOR . $base_template .
                            DIRECTORY_SEPARATOR . 'font')
                    ]),
                    'fontdata' => $fontData + [
                            'custom_bold' => [
                                'R' => $pdf_font_bold . '.ttf',
                            ],
                            'custom_regular' => [
                                'R' => $pdf_font_regular . '.ttf',
                            ],
                        ]
                ]);
            }
        }

        $path_css = app_path('CoreFacturalo' . DIRECTORY_SEPARATOR . 'Templates' .
            DIRECTORY_SEPARATOR . 'pdf' .
            DIRECTORY_SEPARATOR . $base_template .
            DIRECTORY_SEPARATOR . 'style.css');

        // La plantilla del establecimiento puede no traer style.css: se usa el
        // de default, igual que en Facturalo.
        if (!file_exists($path_css)) {
            $path_css = app_path('CoreFacturalo' . DIRECTORY_SEPARATOR . 'Templates' .
                DIRECTORY_SEPARATOR . 'pdf' .
                DIRECTORY_SEPARATOR . 'default' .
                DIRECTORY_SEPARATOR . 'style.css');
        }

        $stylesheet = file_get_contents($path_css);


        // retornar html del pdf para impresion directa
        if ($output === 'html') {
            $path_html = app_path('CoreFacturalo' . DIRECTORY_SEPARATOR . 'Templates' . DIRECTORY_SEPARATOR . 'pdf' . DIRECTORY_SEPARATOR . 'ticket_html.css');
            $ticket_html = file_get_contents($path_html);
            $pdf->WriteHTML($ticket_html, HTMLParserMode::HEADER_CSS);
            $pdf->WriteHTML($html, HTMLParserMode::HTML_BODY);

            return "<style>" . $ticket_html . $stylesheet . "</style>" . $html;
        }


        $pdf->WriteHTML($stylesheet, HTMLParserMode::HEADER_CSS);
        $pdf->WriteHTML($html, HTMLParserMode::HTML_BODY);

        if (config('tenant.pdf_template_footer')) {
            $html_footer = $template->pdfFooter($base_template, $this->document);
            $pdf->SetHTMLFooter($html_footer);
        }

        $this->uploadFile($this->document->filename, $pdf->output('', 'S'), 'sale_note');
    }

    public function uploadFile($filename, $file_content, $file_type)
    {
        $this->uploadStorage($filename, $file_content, $file_type);
    }

    public function series()
    {
        return app(SeriesResolver::class)->applyContext(
            Series::where('establishment_id', auth()->user()->establishment_id)
            ->where('document_type_id', '80')
        )->get()
            ->transform(function ($row) {
                return $row->getApiRowResource();
            });
    }

    public function email(Request $request)
    {
        $company = Company::active();
        $record = SaleNote::find($request->input('id'));
        $customer_email = $request->input('email');

        $email = $customer_email;
        $mailable = new SaleNoteEmail($company, $record);
        $id = $request->id;
        $sendIt = EmailController::SendMail($email, $mailable, $id, 2);
        /*
        Configuration::setConfigSmtpMail();
        $array_email = explode(',', $customer_email);
        if (count($array_email) > 1) {
            foreach ($array_email as $email_to) {
                $email_to = trim($email_to);
                if(!empty($email_to)) {
                    Mail::to($email_to)->send(new SaleNoteEmail($company, $record));
                }
            }
        } else {
            Mail::to($customer_email)->send(new SaleNoteEmail($company, $record));
        }
        */

        return [
            'success' => true,
            'message' => 'Email enviado correctamente.'
        ];
    }

    public function generateCPE(Request $request, $saleNoteId)
    {
        /**
         * codigo_tipo_documento => 01 = Factura || 03 = Factura
         * serie_documento
         * numero_documento
         * fecha_de_emision
         * hora_de_emision
         * fecha_de_vencimiento
         * codigo_condicion_de_pago
         **/
        $user = auth()->guard('api')->user();
        $saleNote = SaleNote::where('id', $saleNoteId)->first();
        if (!$saleNote) {
            return response()->json([
                'success' => false,
                'message' => 'La nota de venta asociada no existe.'
            ], 500);
        }

        // Una NV anulada o ya convertida en un comprobante vigente no se vuelve a convertir:
        // antes se copiaba su estado (11) y salía un comprobante "Anulado", o un segundo CPE.
        if ($saleNote->state_type_id === '11') {
            return [
                'success' => false,
                'message' => 'La nota de venta está anulada, no se puede convertir en comprobante.',
            ];
        }

        $converted = Document::query()
            ->where(function ($query) use ($saleNote) {
                $query->where('sale_note_id', $saleNote->id)
                    ->when($saleNote->document_id, fn ($q) => $q->orWhere('id', $saleNote->document_id));
            })
            ->whereNotIn('state_type_id', Document::VOIDED_REJECTED_IDS)
            ->first();

        if ($converted) {
            return [
                'success' => false,
                'message' => "La nota de venta ya se convirtió en {$converted->number_full}.",
            ];
        }
        $saleNote->items = $saleNote->items
            ->each(function ($item) {
                $itemBD = Item::without(['item_type', 'unit_type', 'currency_type', 'warehouses', 'item_unit_types', 'tags'])
                    ->findOrFail($item->item_id);

                $itemToArray = json_decode(json_encode($item->item), true);
                $itemToArray['internal_id'] = $itemBD->internal_id ?? '';
                $itemToArray['item_code'] = $itemBD->item_code ?? '';
                $itemToArray['item_code_gs1'] = $itemBD->item_code_gs1 ?? '';
                $itemToArray['IdLoteSelected'] = null;
                // Las plantillas del comprobante leen item->lots; la copia guardada en
                // la NV no siempre lo trae y el PDF reventaba con 500.
                $itemToArray['lots'] = $itemToArray['lots'] ?? [];

                $item->item = $itemToArray;
                return (object)$item;
            });
        $saleNote = $saleNote->toArray();

        $data = [
            'type' => 'invoice',
            'group_id' => '01',
            'user_id' => $user->id,
            // uuid propio: antes reutilizaba el de la NV y el comprobante y la nota compartían external_id
            'external_id' => (string) Str::uuid(),
            'establishment_id' => $saleNote['establishment_id'],
            'establishment' => $saleNote['establishment'],
            "soap_type_id" => $saleNote['soap_type_id'],
            // El comprobante nace registrado; no hereda el estado de la NV
            "state_type_id" => '01',
            "ubl_version" => "2.1",
            "filename" => "",
            "document_type_id" => $request->codigo_tipo_documento,
            "series" => $request->serie_documento,
            "number" => $request->numero_documento,
            "date_of_issue" => $request->fecha_de_emision,
            "time_of_issue" => $request->hora_de_emision,
            "customer_id" => $saleNote['customer_id'],
            "seller_id" => null,
            "customer" => $saleNote['customer'],
            "currency_type_id" => $saleNote['currency_type_id'],
            "purchase_order" => $saleNote['purchase_order'],
            "quotation_id" => $saleNote['quotation_id'],
            "order_note_id" => $saleNote['order_note_id'],
            "exchange_rate_sale" => $saleNote['exchange_rate_sale'],
            "total_prepayment" => $saleNote['total_prepayment'],
            "total_discount" => $saleNote['total_discount'],
            "total_charge" => $saleNote['total_charge'],
            "total_exportation" => $saleNote['total_exportation'],
            "total_free" => $saleNote['total_free'],
            "total_taxed" => $saleNote['total_taxed'],
            "total_unaffected" => $saleNote['total_unaffected'],
            "total_exonerated" => $saleNote['total_exonerated'],
            "total_igv" => $saleNote['total_igv'],
            "total_base_isc" => $saleNote['total_base_isc'],
            "total_isc" => $saleNote['total_isc'],
            "total_base_other_taxes" => $saleNote['total_base_other_taxes'],
            "total_other_taxes" => $saleNote['total_other_taxes'],
            "total_plastic_bag_taxes" => 0,
            "total_taxes" => $saleNote['total_taxes'],
            "total_value" => $saleNote['total_value'],
            "total" => $saleNote['total'],
            // TaxInclusiveAmount del XML: sin esto salia vacio (no pasa por DocumentInput)
            "subtotal" => ((float) ($saleNote['subtotal'] ?? 0) > 0) ? $saleNote['subtotal'] : $saleNote['total'],
            "has_prepayment" => 0,
            "affectation_type_prepayment" => null,
            "was_deducted_prepayment" => 0,
            "pending_amount_prepayment" => 0,
            "items" => $saleNote['items'],
            "charges" => $saleNote['charges'],
            "discounts" => $saleNote['discounts'],
            "prepayments" => $saleNote['prepayments'],
            "guides" => $saleNote['guides'],
            "related" => $saleNote['related'],
            "perception" => $saleNote['perception'],
            "detraction" => $saleNote['detraction'],
            "invoice" => [
                'operation_type_id' => "0101",
                'date_of_due' => $request->fecha_de_vencimiento,
            ],
            "hotel" => [],
            "transport" => [],
            "plate_number" => $saleNote['plate_number'],
            "legends" => [
                ['code' => 1000, 'value' => NumberLetter::convertToLetter($saleNote['total'])]
            ],
            "actions" => [
                "send_email" => false,
                "send_xml_signed" => false,
                "format_pdf" => "a4",
            ],
            "payments" => [],
            "send_server" => 0,
            "payment_method_type_id" => $saleNote['payment_method_type_id'],
            "reference_data" => $saleNote['reference_data'],
            "fee" => [],
            'sale_note_id' => $saleNoteId,
            'payment_condition_id' => $request->codigo_condicion_de_pago,
        ];


        // Descuento 00 en la cabecera de la NV (SUNAT 3277): se reparte en las lineas
        $data = GlobalDiscountProration::forInputs($data);

        $dataToRequest = new Request($data);

        $fact = DB::connection('tenant')->transaction(function () use ($dataToRequest) {
            $facturalo = new Facturalo();
            $facturalo->save($dataToRequest->all());
            $facturalo->createXmlUnsigned();
            $facturalo->signXmlUnsigned();
            $facturalo->updateHash();
            $facturalo->updateQr();
            $facturalo->createPdf();
            $facturalo->sendEmail();
            $facturalo->senderXmlSignedBill();

            return $facturalo;
        });

        $document = $fact->getDocument();
        $response = $fact->getResponse();

        return [
            'success' => true,
            'data' => [
                'number' => $document->number_full,
                'filename' => $document->filename,
                'external_id' => $document->external_id,
                'state_type_id' => $document->state_type_id,
                'state_type_description' => $this->getStateTypeDescription($document->state_type_id),
                'number_to_letter' => $document->number_to_letter,
                'hash' => $document->hash,
                'qr' => $document->qr,
            ],
            'links' => [
                'xml' => $document->download_external_xml,
                'pdf' => $document->download_external_pdf,
                'cdr' => ($response['sent']) ? $document->download_external_cdr : '',
            ],
            'response' => ($response['sent']) ? Arr::except($response, 'sent') : [],
        ];
    }

    private function getStateTypeDescription($id)
    {
        return StateType::find($id)->description;
    }
}
