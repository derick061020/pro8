<?php

namespace App\Services\Crud;

use App\CoreFacturalo\Facturalo;
use App\CoreFacturalo\Requests\Api\Transform\DocumentTransform;
use App\CoreFacturalo\Requests\Api\Validation\Functions as ApiFunctions;
use App\CoreFacturalo\Requests\Inputs\DocumentInput;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNotePayment;
use App\Models\Tenant\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Modules\Inventory\Models\Warehouse;
use Modules\Pos\Models\Tip;

/**
 * Edición de facturas y boletas, compartida por el web
 * (Tenant\DocumentController@update) y la API (PUT /api/documents/{id}).
 *
 *  - editDenial(): las reglas para poder editar (las mismas que muestran el
 *    botón "Editar" en el listado web): solo factura/boleta en estado
 *    Registrado (01), editable y con permiso (configuración "permitir editar
 *    CPE" + permiso del usuario, o ser quien lo emitió).
 *  - update(): la secuencia de la edición (Facturalo::update, XML, firma, hash,
 *    QR y PDF) con los cobros que vinieron de notas de venta marcados para que
 *    el libro de caja no los cuente otra vez.
 *  - updateFromApi(): arma los datos desde el mismo cuerpo (en español) que
 *    POST /api/documents. Es un reemplazo completo: cliente, ítems, totales,
 *    pagos y cuotas quedan como vienen; serie, número, external_id, quien lo
 *    emitió, establecimiento y origen (nota de venta, pedido, cotización...)
 *    se conservan.
 */
class DocumentUpdateService
{
    /** Estado en el que un comprobante se puede editar */
    public const EDITABLE_STATE = '01';

    /** Campos de origen que se conservan si el cuerpo no los trae */
    private const ORIGIN_FIELDS = [
        'sale_note_id', 'order_note_id', 'quotation_id', 'dispatch_id',
        'technical_service_id', 'hotel_rent_id', 'seller_id', 'source_module',
    ];

    /**
     * Editable según el listado web (DocumentCollection): un CPE Registrado
     * que viene de pedido o cotización se edita aunque is_editable sea 0.
     *
     * @param Document|\Illuminate\Http\Resources\Json\JsonResource $document
     *        el listado web pasa la fila envuelta en un recurso
     */
    public static function isEditable($document): bool
    {
        if ($document instanceof \Illuminate\Http\Resources\Json\JsonResource) {
            $document = $document->resource;
        }

        if ($document->is_editable) {
            return true;
        }

        if ($document->state_type_id !== self::EDITABLE_STATE) {
            return false;
        }

        return !is_null($document->order_note_id) || !is_null($document->quotation_id);
    }

    /**
     * Motivo por el que $user no puede editar el comprobante: [código HTTP,
     * mensaje], o null si puede.
     *
     * @return array|null
     */
    public function editDenial(Document $document, User $user): ?array
    {
        if (in_array($document->document_type_id, ['07', '08'], true)) {
            return [409, 'Las notas de crédito y débito no se editan. Si la nota tiene errores y aún no fue aceptada por SUNAT, anúlala y emite una nueva.'];
        }

        if (!in_array($document->document_type_id, ['01', '03'], true)) {
            return [409, 'Solo se pueden editar facturas y boletas.'];
        }

        if ($message = $this->stateDenial((string) $document->state_type_id)) {
            return [409, $message];
        }

        if (!self::isEditable($document)) {
            return [409, 'Este comprobante no admite edición.'];
        }

        // El vendedor solo ve (y edita) los suyos: user_id o seller_id. El
        // scope arma "user_id = ? OR seller_id = ?" sin paréntesis: se agrupa.
        $visible = Document::query()
            ->whereKey($document->getKey())
            ->where(function ($query) {
                $query->whereTypeUser();
            })
            ->exists();

        if (!$visible) {
            return [403, 'No tienes permiso para acceder a este comprobante.'];
        }

        $configuration = Configuration::query()->select('permission_to_edit_cpe')->first();
        $by_permission = $configuration && $configuration->permission_to_edit_cpe && $user->permission_edit_cpe;
        $is_owner = (int) $document->user_id === (int) $user->id;

        if (!$by_permission && !$is_owner) {
            return [403, 'No tienes permiso para editar este comprobante: solo lo edita quien lo emitió o un usuario con el permiso para editar comprobantes (y la opción habilitada en la configuración de la empresa).'];
        }

        return null;
    }

    /**
     * Mensaje para un estado que no admite edición, o null si es Registrado.
     */
    public function stateDenial(string $state_type_id): ?string
    {
        switch ($state_type_id) {
            case self::EDITABLE_STATE:
                return null;
            case '03':
                return 'El comprobante ya fue enviado a SUNAT y espera su respuesta: no se puede editar.';
            case '05':
                return 'El comprobante ya fue aceptado por SUNAT y no se puede editar: para corregirlo usa una nota de crédito o débito.';
            case '07':
                return 'El comprobante fue aceptado con observaciones por SUNAT y no se puede editar: para corregirlo usa una nota de crédito o débito.';
            case '09':
                return 'Un comprobante rechazado por SUNAT no se puede editar: emite uno nuevo.';
            case '11':
                return 'El comprobante está anulado y no se puede editar.';
            case '13':
                return 'El comprobante está en proceso de anulación y no se puede editar.';
            default:
                return 'Solo se pueden editar comprobantes en estado Registrado (aún no enviados a SUNAT).';
        }
    }

    /**
     * Edita el comprobante con datos ya armados (formato de DocumentUpdateInput
     * o DocumentInput) y regenera XML, firma, hash, QR y PDF.
     *
     * @throws \Throwable
     */
    public function update(array $data, $id): Facturalo
    {
        return DB::connection('tenant')->transaction(function () use ($data, $id) {
            // Un comprobante que salió de notas de venta: lo cobrado en ellas
            // sigue marcado al recrear los pagos, o el libro lo contaría otra vez.
            $sale_note_ids = SaleNote::where('document_id', $id)->pluck('id')
                ->merge(Document::whereKey($id)->whereNotNull('sale_note_id')->pluck('sale_note_id'))
                ->unique()->values();
            if ($sale_note_ids->isNotEmpty()) {
                $data['payments'] = self::transferSaleNotePayments([
                    'payments' => $data['payments'] ?? [],
                    'sale_notes_relateds' => $sale_note_ids->map(fn ($note_id) => ['id' => $note_id])->all(),
                ], false);
            }

            $facturalo = new Facturalo();
            $facturalo->update($data, $id);
            $facturalo->createXmlUnsigned();
            $service_pse_xml = $facturalo->servicePseSendXml();
            $facturalo->signXmlUnsigned($service_pse_xml['xml_signed']);
            $facturalo->updateHash($service_pse_xml['hash']);
            $facturalo->updateQr();
            $facturalo->createPdf();

            return $facturalo;
        });
    }

    /**
     * Edición desde la API con el cuerpo de POST /api/documents (reemplazo
     * completo). Lanza \DomainException con el mensaje para el integrador
     * cuando el cuerpo no es válido (422).
     *
     * @throws \DomainException|\Throwable
     */
    public function updateFromApi(Document $document, array $body): Facturalo
    {
        return $this->update($this->apiData($document, $body), $document->id);
    }

    /**
     * Datos de Facturalo::update desde el cuerpo de la API: DocumentTransform,
     * las validaciones de la API (Api\Validation\DocumentValidation, con el
     * establecimiento del comprobante y no el del usuario) y DocumentInput.
     *
     * @throws \DomainException
     */
    public function apiData(Document $document, array $body): array
    {
        $this->validateApiBody($document, $body);

        // Serie y número no cambian; '#' evita que DocumentInput lo tome por
        // un número nuevo repetido.
        $body['serie_documento'] = $document->series;
        $body['numero_documento'] = '#';
        if (empty($body['hora_de_emision'])) {
            $body['hora_de_emision'] = $document->time_of_issue;
        }

        try {
            $inputs = DocumentTransform::transform($body);

            // Api\Validation\DocumentValidation, salvo la serie (es la del
            // comprobante) y el establecimiento (el del comprobante: un admin
            // de otra sede no se lo cambia).
            $inputs['establishment_id'] = $document->establishment_id;
            $inputs['customer_id'] = ApiFunctions::person($inputs['customer'], 'customers');
            unset($inputs['customer']);

            // Las líneas descuentan del almacén del establecimiento del
            // comprobante (no del de quien edita).
            $warehouse = Warehouse::forEstablishment($document->establishment_id);
            foreach ($inputs['items'] as &$row) {
                $row['item_id'] = ApiFunctions::item($row);
                unset($row['internal_id'], $row['description'], $row['item_type_id'], $row['item_code'],
                    $row['item_code_gs1'], $row['unit_type_id'], $row['currency_type_id']);
                if (empty($row['warehouse_id']) && $warehouse) {
                    $row['warehouse_id'] = $warehouse->id;
                }
            }
            unset($row);

            ApiFunctions::DNI($inputs);
            ApiFunctions::identityDocumentTypeInvoice($inputs);
            ApiFunctions::validateDetraction($inputs);
            ApiFunctions::validateDateOfIssue($inputs);

            foreach (self::ORIGIN_FIELDS as $field) {
                if (empty($inputs[$field]) && !empty($document->{$field})) {
                    $inputs[$field] = $document->{$field};
                }
            }

            $data = DocumentInput::set($inputs);
        } catch (\DomainException $e) {
            throw $e;
        } catch (\Exception $e) {
            if (get_class($e) !== \Exception::class) {
                throw $e;
            }
            throw new \DomainException($e->getMessage(), 0, $e);
        }

        // Lo que identifica al comprobante no cambia al editarlo
        $data['series'] = $document->series;
        $data['number'] = $document->number;
        $data['filename'] = $document->filename;
        $data['external_id'] = $document->external_id;
        $data['user_id'] = $document->user_id;
        $data['establishment_id'] = $document->establishment_id;

        return $data;
    }

    /**
     * Lo mínimo para que DocumentTransform no falle y la edición no cambie el
     * tipo, la serie o el número.
     *
     * @throws \DomainException
     */
    private function validateApiBody(Document $document, array $body): void
    {
        $validator = Validator::make($body, [
            'codigo_tipo_documento' => ['required', 'in:' . $document->document_type_id],
            'codigo_tipo_operacion' => ['required', 'string'],
            'codigo_tipo_moneda' => ['required', 'string', 'size:3'],
            'fecha_de_emision' => ['required', 'date_format:Y-m-d'],
            'hora_de_emision' => ['nullable', 'date_format:H:i:s'],
            'serie_documento' => ['nullable', 'in:' . $document->series],
            'numero_documento' => ['nullable', 'in:#,' . $document->number],
            'datos_del_cliente_o_receptor' => ['required', 'array'],
            'datos_del_cliente_o_receptor.codigo_tipo_documento_identidad' => ['required'],
            'datos_del_cliente_o_receptor.numero_documento' => ['required'],
            'datos_del_cliente_o_receptor.apellidos_y_nombres_o_razon_social' => ['required'],
            'totales' => ['required', 'array'],
            'totales.total_venta' => ['required', 'numeric', 'min:0'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.descripcion' => ['required', 'string'],
            'items.*.unidad_de_medida' => ['required', 'string'],
            'items.*.cantidad' => ['required', 'numeric', 'gt:0'],
            'items.*.precio_unitario' => ['required', 'numeric', 'min:0'],
            'pagos' => ['sometimes', 'array'],
            'pagos.*.codigo_metodo_pago' => ['required'],
            'pagos.*.monto' => ['required', 'numeric'],
            'cuotas' => ['sometimes', 'array'],
        ], [
            'codigo_tipo_documento.in' => 'El tipo de comprobante no se puede cambiar al editar (es ' . $document->document_type_id . ').',
            'serie_documento.in' => 'La serie no se puede cambiar al editar (es ' . $document->series . ').',
            'numero_documento.in' => 'El número no se puede cambiar al editar (es ' . $document->number . ').',
        ]);

        if ($validator->fails()) {
            throw new \DomainException($validator->errors()->first());
        }

        // Reemplazo completo: sin "pagos" el comprobante quedaría sin sus cobros.
        if (!array_key_exists('pagos', $body) && $document->payments()->exists()) {
            throw new \DomainException('La edición reemplaza el comprobante completo: envía "pagos" con los cobros que debe tener (o "pagos": [] para dejarlo sin cobros).');
        }
    }

    /**
     * Pagos de un comprobante generado desde notas de venta ya cobradas.
     *
     * El formulario copia los pagos de la nota al comprobante. El mismo dinero
     * entraba dos veces a la caja: por la nota y por el comprobante. Lo ya
     * cobrado en las notas se marca from_sale_note -el comprobante queda pagado
     * y finanzas lo ve, pero el libro de caja no lo repite-; solo lo que exceda
     * es dinero nuevo.
     *
     * Al editar, los pagos del comprobante ya vienen sin la propina de la nota:
     * $deduct_tips = false para no descontarla otra vez.
     */
    public static function transferSaleNotePayments(array $data, $deduct_tips = true): array
    {
        $payments = $data['payments'] ?? [];

        $sale_note_ids = array_filter(array_merge(
            [$data['sale_note_id'] ?? null],
            array_map(fn ($note) => is_array($note) ? ($note['id'] ?? null) : null, $data['sale_notes_relateds'] ?? [])
        ));

        if (!$payments || !$sale_note_ids) {
            return $payments;
        }

        $already_paid = round((float) SaleNotePayment::whereIn('sale_note_id', $sale_note_ids)->sum('payment'), 2);

        // La propina cobrada en la nota va dentro de sus pagos, pero no es parte
        // del comprobante: se queda en la nota y no se copia.
        $tips = !$deduct_tips ? 0.0 : round((float) Tip::where('origin_type', SaleNote::class)
            ->whereIn('origin_id', $sale_note_ids)
            ->where('collected', true)
            ->sum('total'), 2);

        $result = [];

        foreach ($payments as $row) {
            $amount = round((float) ($row['payment'] ?? 0), 2);

            if ($already_paid <= 0 || $amount <= 0) {
                $result[] = $row;
                continue;
            }

            $transferred = min($amount, $already_paid);
            $already_paid = round($already_paid - $transferred, 2);

            // Conserva su destino para finanzas, que sigue el dinero en el
            // comprobante; la marca evita que el libro de caja lo cuente otra vez.
            $result[] = array_merge($row, ['payment' => $transferred, 'from_sale_note' => true]);

            if ($amount > $transferred) {
                $result[] = array_merge($row, ['payment' => round($amount - $transferred, 2)]);
            }
        }

        for ($i = count($result) - 1; $i >= 0 && $tips > 0; $i--) {
            if (empty($result[$i]['from_sale_note'])) {
                continue;
            }

            $cut = min($tips, (float) $result[$i]['payment']);
            $result[$i]['payment'] = round((float) $result[$i]['payment'] - $cut, 2);
            $tips = round($tips - $cut, 2);
        }

        return array_values(array_filter($result, fn ($row) => empty($row['from_sale_note']) || (float) $row['payment'] > 0));
    }
}
