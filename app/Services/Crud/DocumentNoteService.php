<?php

namespace App\Services\Crud;

use App\CoreFacturalo\Facturalo;
use App\CoreFacturalo\Requests\Api\Validation\Functions as ApiFunctions;
use App\CoreFacturalo\Requests\Inputs\DocumentInput;
use App\Models\Tenant\Catalogs\NoteCreditType;
use App\Models\Tenant\Catalogs\NoteDebitType;
use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentItem;
use App\Models\Tenant\Series;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Modules\Inventory\Models\Warehouse;

/**
 * Notas de crédito y débito sobre un comprobante del sistema desde la API
 * (POST /api/documents/{id}/credit-note y /debit-note).
 *
 * Arma los datos como el formulario web de notas (documents/note.vue: copia
 * cabecera, cliente y líneas del comprobante afectado) y emite con la misma
 * secuencia que POST /api/documents (DocumentInput + Facturalo save, XML,
 * firma, PDF y envío según la configuración). El kardex hace el resto: la NC
 * que devuelve mercadería reingresa al almacén de la línea original; las NC
 * de descuento/ajuste (03, 04, 05, 09, 13) y las ND no mueven stock.
 *
 * Reglas (las del listado web, DocumentCollection::btn_note): solo facturas y
 * boletas aceptadas (05), nunca sobre otra nota, y no si ya tiene una NC de
 * anulación (01) aceptada. Además la API valida el saldo: lo acreditado no
 * supera el total del comprobante ni lo devuelto la cantidad vendida.
 *
 * Lanza \DomainException (422) con el mensaje para el integrador.
 */
class DocumentNoteService
{
    /** NC que solo pueden ser por el total del comprobante */
    public const CREDIT_FULL_ONLY = ['01', '02', '06'];

    /**
     * NC que la API no emite: van con importes en cero (03 corrección de
     * descripción) o con cuotas nuevas (13 ajuste de montos/fechas de pago).
     */
    public const CREDIT_UNSUPPORTED = ['03', '13'];

    /** ND por penalidad: requiere el servicio de penalidad e importes inafectos */
    public const DEBIT_UNSUPPORTED = ['13'];

    /** NC que no devuelven mercadería (Document::isCreditNoteWithoutStock) */
    public const CREDIT_WITHOUT_STOCK = ['03', '04', '05', '09', '13'];

    /** Afectaciones onerosas que admiten líneas parciales: gravado, exonerado, inafecto, exportación */
    private const PARTIAL_AFFECTATIONS = ['10', '20', '30', '40'];

    /** Estados de una nota que ya no cuentan para el saldo */
    private const NOTE_DISCARDED_STATES = ['09', '11'];

    // ------------------------------------------------------------------ reglas

    /**
     * Motivo por el que no se puede emitir una nota sobre $document, o null.
     */
    public function noteDenial(Document $document): ?string
    {
        if (in_array($document->document_type_id, ['07', '08'], true)) {
            return 'No se puede emitir una nota sobre otra nota de crédito o débito.';
        }

        if (!in_array($document->document_type_id, ['01', '03'], true) || !in_array($document->group_id, ['01', '02'], true)) {
            return 'Solo se emiten notas sobre facturas y boletas.';
        }

        switch ((string) $document->state_type_id) {
            case '05':
                break;
            case '01':
                return 'El comprobante aún no fue enviado a SUNAT (estado Registrado): no admite notas. Si tiene errores, edítalo; si está bien, envíalo y espera que sea aceptado.';
            case '03':
                return 'El comprobante fue enviado a SUNAT y espera su respuesta: emite la nota cuando esté aceptado.';
            case '07':
                return 'El comprobante fue aceptado con observaciones: no admite notas desde la API.';
            case '09':
                return 'El comprobante fue rechazado por SUNAT y no admite notas: emite un comprobante nuevo.';
            case '11':
            case '13':
                return 'El comprobante está anulado o en proceso de anulación: no admite notas.';
            default:
                return 'Solo se emiten notas sobre comprobantes aceptados por SUNAT.';
        }

        $voided_by = $this->notesOf($document)->first(function ($row) {
            return $row['document_type_id'] === '07' && $row['note_type'] === '01' && $row['state_type_id'] === '05';
        });

        if ($voided_by) {
            return "El comprobante ya fue anulado con la nota de crédito {$voided_by['number']}: no admite más notas.";
        }

        // El formulario web reparte los descuentos, cargos y anticipos en las
        // líneas (SUNAT no admite AllowanceCharge en notas): eso no se replica aquí.
        if ($this->hasAdjustments($document)) {
            return 'El comprobante tiene descuentos, cargos o anticipos: emite la nota desde el sistema web, que reparte esos importes en las líneas.';
        }

        return null;
    }

    private function hasAdjustments(Document $document): bool
    {
        if (round((float) $document->total_discount, 2) > 0 || round((float) $document->total_charge, 2) > 0
            || round((float) $document->total_prepayment, 2) > 0 || !empty((array) $document->discounts)
            || !empty((array) $document->charges) || !empty((array) $document->prepayments)) {
            return true;
        }

        foreach ($document->items as $line) {
            if (round((float) $line->total_discount, 2) > 0 || round((float) $line->total_charge, 2) > 0
                || !empty((array) $line->discounts) || !empty((array) $line->charges)) {
                return true;
            }
        }

        return false;
    }

    // ------------------------------------------------------------------ consultas

    /**
     * Notas emitidas sobre el comprobante (las más antiguas primero).
     */
    public function notesOf(Document $document): Collection
    {
        return Document::query()
            ->whereHas('note', fn ($query) => $query->where('affected_document_id', $document->id))
            ->with(['note', 'items', 'state_type'])
            ->orderBy('id')
            ->get()
            ->map(function (Document $note) {
                $type = $note->document_type_id === '07' ? $note->note->note_credit_type_id : $note->note->note_debit_type_id;
                $type_model = $note->document_type_id === '07' ? $note->note->note_credit_type : $note->note->note_debit_type;

                return [
                    'id' => $note->id,
                    'number' => $note->number_full,
                    'document_type_id' => $note->document_type_id,
                    'note_type' => (string) $type,
                    'note_type_description' => optional($type_model)->description,
                    'description' => $note->note->note_description,
                    'date_of_issue' => optional($note->date_of_issue)->format('Y-m-d'),
                    'total' => round((float) $note->total, 2),
                    'state_type_id' => $note->state_type_id,
                    'state_type_description' => optional($note->state_type)->description,
                    'counts_for_balance' => !in_array($note->state_type_id, self::NOTE_DISCARDED_STATES, true),
                    'items' => $note->items->map(fn ($line) => [
                        'item_id' => (int) $line->item_id,
                        'quantity' => (float) $line->quantity,
                        'total' => round((float) $line->total, 2),
                    ])->all(),
                ];
            })
            ->values();
    }

    /**
     * Resumen para GET /api/documents/{id}/notes: notas, totales y saldo.
     */
    public function summary(Document $document): array
    {
        $notes = $this->notesOf($document);
        $credit_total = $this->creditedTotal($notes);
        $debit_total = round($notes->where('document_type_id', '08')->where('counts_for_balance', true)->sum('total'), 2);
        $returned = $this->returnedQuantities($notes);
        $denial = $this->noteDenial($document);

        return [
            'document' => [
                'id' => $document->id,
                'number' => $document->number_full,
                'document_type_id' => $document->document_type_id,
                'state_type_id' => $document->state_type_id,
                'currency_type_id' => $document->currency_type_id,
                'total' => round((float) $document->total, 2),
            ],
            'can_issue_notes' => $denial === null,
            'reason' => $denial,
            'credit_notes_total' => $credit_total,
            'debit_notes_total' => $debit_total,
            'available_for_credit_note' => max(0, round((float) $document->total - $credit_total, 2)),
            'items' => $document->items->map(function (DocumentItem $line) use (&$returned) {
                $item_id = (int) $line->item_id;
                $quantity = (float) $line->quantity;
                $used = min($quantity, $returned[$item_id] ?? 0);
                $returned[$item_id] = ($returned[$item_id] ?? 0) - $used;

                return [
                    'line_id' => $line->id,
                    'item_id' => $item_id,
                    'description' => optional($line->item)->description,
                    'quantity' => $quantity,
                    'returned_quantity' => round($used, 4),
                    'available_quantity' => round($quantity - $used, 4),
                    'unit_price' => (float) $line->unit_price,
                    'total' => round((float) $line->total, 2),
                ];
            })->values()->all(),
            'notes' => $notes->map(fn ($row) => array_diff_key($row, ['items' => true]))->all(),
        ];
    }

    private function creditedTotal(Collection $notes): float
    {
        return round($notes->where('document_type_id', '07')->where('counts_for_balance', true)->sum('total'), 2);
    }

    /**
     * Cantidades ya devueltas por producto (NC vigentes que devuelven mercadería).
     *
     * @return array [item_id => cantidad]
     */
    private function returnedQuantities(Collection $notes): array
    {
        $returned = [];

        foreach ($notes as $note) {
            if ($note['document_type_id'] !== '07' || !$note['counts_for_balance']
                || in_array($note['note_type'], self::CREDIT_WITHOUT_STOCK, true)) {
                continue;
            }
            foreach ($note['items'] as $line) {
                $returned[$line['item_id']] = ($returned[$line['item_id']] ?? 0) + $line['quantity'];
            }
        }

        return $returned;
    }

    // ------------------------------------------------------------------ emisión

    /**
     * Emite la nota. $kind: 'credit' (07) o 'debit' (08).
     *
     * @throws \DomainException|\Throwable
     */
    public function issue(Document $document, string $kind, array $body): Facturalo
    {
        $data = $this->noteData($document, $kind, $body);

        $fact = new Facturalo();

        // Misma secuencia que Tenant\Api\DocumentController@store
        $service_pse_xml = DB::connection('tenant')->transaction(function () use ($fact, $data) {
            $fact->save($data);
            $fact->createXmlUnsigned();
            $service_pse_xml = $fact->servicePseSendXml();
            $fact->signXmlUnsigned($service_pse_xml['xml_signed']);
            $fact->updateHash($service_pse_xml['hash']);
            $fact->updateQr();

            return $service_pse_xml;
        });

        $fact->afterCommit(function () use ($fact) {
            $fact->createPdf();
        });
        $fact->senderXmlSignedBillAfterCommit($service_pse_xml['code']);
        $fact->afterCommit(function () use ($fact) {
            $fact->sendEmail();
        });

        return $fact;
    }

    /**
     * Datos de la nota en el formato que el formulario web envía a DocumentInput.
     *
     * @throws \DomainException
     */
    public function noteData(Document $document, string $kind, array $body): array
    {
        $document_type_id = $kind === 'credit' ? '07' : '08';
        $this->validateBody($document, $kind, $body);

        $note_type = (string) $body['note_type'];
        $series = $this->resolveSeries($document, $document_type_id, $body['series'] ?? null);
        $requested = $body['items'] ?? null;

        if ($kind === 'credit') {
            if (in_array($note_type, self::CREDIT_UNSUPPORTED, true)) {
                throw new \DomainException("La nota de crédito tipo {$note_type} no se emite por la API (requiere importes en cero o cuotas nuevas): emítela desde el sistema web.");
            }
            if (in_array($note_type, self::CREDIT_FULL_ONLY, true) && !empty($requested)) {
                throw new \DomainException("La nota de crédito tipo {$note_type} es por el total del comprobante: no envíes items.");
            }
        } elseif (in_array($note_type, self::DEBIT_UNSUPPORTED, true)) {
            throw new \DomainException("La nota de débito tipo {$note_type} (penalidades) no se emite por la API: emítela desde el sistema web.");
        }

        $lines = empty($requested)
            ? $this->fullLines($document)
            : $this->partialLines($document, $requested, $kind);

        $totals = empty($requested) ? $this->documentTotals($document) : $this->linesTotals($lines);

        if ($totals['total'] <= 0) {
            throw new \DomainException('El total de la nota debe ser mayor a cero.');
        }

        if ($kind === 'credit') {
            $this->assertCreditBalance($document, $note_type, $lines, $totals['total'], empty($requested));
        }

        $date_of_issue = $body['date_of_issue'] ?? date('Y-m-d');

        $inputs = array_merge($totals, [
            'establishment_id' => $document->establishment_id,
            'document_type_id' => $document_type_id,
            'series' => $series->number,
            'number' => '#',
            'date_of_issue' => $date_of_issue,
            'time_of_issue' => date('H:i:s'),
            'customer_id' => $document->customer_id,
            'currency_type_id' => $document->currency_type_id,
            'exchange_rate_sale' => $document->exchange_rate_sale ?: 1,
            'purchase_order' => null,
            'operation_type_id' => optional($document->invoice)->operation_type_id,
            'items' => $lines,
            'affected_document_id' => $document->id,
            'note_credit_or_debit_type_id' => $note_type,
            'note_description' => $body['description'],
            'actions' => [
                'send_xml_signed' => filter_var(data_get($body, 'actions.send_xml_signed', true), FILTER_VALIDATE_BOOLEAN),
                'send_email' => filter_var(data_get($body, 'actions.send_email', false), FILTER_VALIDATE_BOOLEAN),
                'format_pdf' => data_get($body, 'actions.format_pdf', 'a4'),
            ],
            'hotel' => [],
            'fee' => [],
            'payments' => [],
            'source_module' => 'API',
        ]);

        try {
            ApiFunctions::validateNoteSeriesAffectedDocument($inputs);
            ApiFunctions::validatePenaltyDebitNote($inputs);
            ApiFunctions::validateDateOfIssue($inputs);

            return DocumentInput::set($inputs);
        } catch (\Exception $e) {
            if (get_class($e) !== \Exception::class) {
                throw $e;
            }
            throw new \DomainException($e->getMessage(), 0, $e);
        }
    }

    /**
     * @throws \DomainException
     */
    private function validateBody(Document $document, string $kind, array $body): void
    {
        $catalog = $kind === 'credit' ? NoteCreditType::class : NoteDebitType::class;
        $label = $kind === 'credit' ? 'crédito (catálogo 09)' : 'débito (catálogo 10)';

        $validator = Validator::make($body, [
            'note_type' => ['required', 'string'],
            'description' => ['required', 'string', 'max:500'],
            'series' => ['nullable', 'string', 'size:4'],
            'date_of_issue' => ['nullable', 'date_format:Y-m-d', 'before_or_equal:' . date('Y-m-d'),
                'after_or_equal:' . $document->date_of_issue->format('Y-m-d')],
            'items' => ['nullable', 'array', 'min:1'],
            'items.*.line_id' => ['nullable', 'integer'],
            'items.*.item_id' => ['nullable', 'integer'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
            'items.*.unit_price' => ['nullable', 'numeric', 'gt:0'],
            'actions' => ['nullable', 'array'],
            'actions.format_pdf' => ['nullable', 'in:a4,a5,ticket,ticket_58,ticket_50'],
        ], [
            'description.required' => 'Indica el motivo o sustento de la nota (description).',
            'date_of_issue.after_or_equal' => 'La fecha de la nota no puede ser anterior a la del comprobante (' . $document->date_of_issue->format('Y-m-d') . ').',
            'date_of_issue.before_or_equal' => 'La fecha de la nota no puede ser futura.',
        ]);

        if ($validator->fails()) {
            throw new \DomainException($validator->errors()->first());
        }

        $active = $catalog::query()->where('id', (string) $body['note_type'])->where('active', true)->exists();
        if (!$active) {
            throw new \DomainException("El tipo de nota de {$label} {$body['note_type']} no existe o no está activo.");
        }
    }

    /**
     * Serie de la nota: la indicada o la primera del establecimiento del
     * comprobante; F… para facturas y B… para boletas (como el formulario web).
     *
     * @throws \DomainException
     */
    private function resolveSeries(Document $document, string $document_type_id, ?string $number): Series
    {
        $prefix = $document->document_type_id === '01' ? 'F' : 'B';
        $label = $document_type_id === '07' ? 'nota de crédito' : 'nota de débito';

        $query = Series::query()
            ->where('establishment_id', $document->establishment_id)
            ->where('document_type_id', $document_type_id)
            ->where('number', 'like', $prefix . '%')
            ->orderBy('id');

        if ($number === null || $number === '') {
            $series = $query->first();
            if (!$series) {
                throw new \DomainException("El establecimiento del comprobante no tiene una serie de {$label} que empiece con {$prefix}.");
            }

            return $series;
        }

        $series = (clone $query)->where('number', strtoupper($number))->first();
        if (!$series) {
            throw new \DomainException("La serie {$number} no es una serie de {$label} del establecimiento del comprobante que empiece con {$prefix} ("
                . ($document->document_type_id === '01' ? 'las notas de una factura usan series F' : 'las notas de una boleta usan series B') . ').');
        }

        return $series;
    }

    /**
     * Todas las líneas del comprobante tal como se emitieron (nota total).
     */
    private function fullLines(Document $document): array
    {
        return $document->items->map(fn (DocumentItem $line) => $this->lineRow($document, $line))->values()->all();
    }

    /**
     * Línea de la nota desde una línea del comprobante: mismo formato que
     * envía el formulario web (document.items).
     */
    private function lineRow(Document $document, DocumentItem $line, array $override = []): array
    {
        $raw = fn ($key) => json_decode((string) $line->getRawOriginal($key), true);
        $item = $raw('item') ?: [];
        $warehouse_id = $line->warehouse_id ?: optional(Warehouse::forEstablishment($document->establishment_id))->id;

        return array_merge([
            'item_id' => $line->item_id,
            'item' => $item,
            'IdLoteSelected' => $item['IdLoteSelected'] ?? null,
            'quantity' => (float) $line->quantity,
            'unit_value' => (float) $line->unit_value,
            'price_type_id' => $line->price_type_id,
            'unit_price' => (float) $line->unit_price,
            'affectation_igv_type_id' => $line->affectation_igv_type_id,
            'total_base_igv' => (float) $line->total_base_igv,
            // Exonerado (2x), inafecto (3x) y exportacion (40) van con factor 0.00 (SUNAT 3101).
            'percentage_igv' => in_array(substr((string) $line->affectation_igv_type_id, 0, 1), ['2', '3', '4'], true) ? 0.0 : (float) $line->percentage_igv,
            'total_igv' => (float) $line->total_igv,
            'system_isc_type_id' => $line->system_isc_type_id,
            'total_base_isc' => (float) $line->total_base_isc,
            'percentage_isc' => (float) $line->percentage_isc,
            'total_isc' => (float) $line->total_isc,
            'total_base_other_taxes' => (float) $line->total_base_other_taxes,
            'percentage_other_taxes' => (float) $line->percentage_other_taxes,
            'total_other_taxes' => (float) $line->total_other_taxes,
            'total_plastic_bag_taxes' => (float) $line->total_plastic_bag_taxes,
            'total_taxes' => (float) $line->total_taxes,
            'total_value' => (float) $line->total_value,
            'total_charge' => 0,
            'total_discount' => 0,
            'total' => (float) $line->total,
            'attributes' => $raw('attributes') ?: [],
            'discounts' => [],
            'charges' => [],
            'warehouse_id' => $warehouse_id,
            'additional_information' => null,
            'name_product_pdf' => $line->name_product_pdf,
            'name_product_xml' => $line->name_product_xml,
        ], $override);
    }

    /**
     * Subconjunto de líneas con cantidad y precio (con IGV) recalculados.
     *
     * @throws \DomainException
     */
    private function partialLines(Document $document, array $requested, string $kind): array
    {
        $rows = [];

        foreach (array_values($requested) as $index => $request_row) {
            $position = $index + 1;
            $line = $this->findLine($document, $request_row, $position);

            if (!in_array($line->affectation_igv_type_id, self::PARTIAL_AFFECTATIONS, true)
                || (float) $line->total_isc > 0 || (float) $line->total_plastic_bag_taxes > 0 || (float) $line->total_other_taxes > 0) {
                throw new \DomainException("Ítem {$position}: la línea tiene operación gratuita, ISC, ICBPER u otros tributos; para esa línea emite la nota total (sin items) o desde el sistema web.");
            }

            $quantity = round((float) $request_row['quantity'], 4);
            $unit_price = isset($request_row['unit_price']) ? round((float) $request_row['unit_price'], 6) : (float) $line->unit_price;

            if ($kind === 'credit') {
                if ($quantity > (float) $line->quantity + 0.00001) {
                    throw new \DomainException("Ítem {$position}: la cantidad ({$quantity}) supera la vendida en la línea (" . (float) $line->quantity . ').');
                }
                if ($unit_price > (float) $line->unit_price + 0.000001) {
                    throw new \DomainException("Ítem {$position}: el precio unitario ({$unit_price}) supera el de la línea del comprobante (" . (float) $line->unit_price . ').');
                }
            }

            $item = json_decode((string) $line->getRawOriginal('item'), true) ?: [];
            if ((!empty($item['lots']) || !empty($item['IdLoteSelected'])) && abs($quantity - (float) $line->quantity) > 0.00001) {
                throw new \DomainException("Ítem {$position}: el producto se vendió con series o lotes; la nota debe llevar la cantidad completa de la línea o emitirse desde el sistema web.");
            }

            $percentage = (float) $line->percentage_igv;
            $total = round($quantity * $unit_price, 2);

            if ($line->affectation_igv_type_id === '10') {
                $total_value = round($total / (1 + $percentage / 100), 2);
                $igv = round($total - $total_value, 2);
                $unit_value = round($unit_price / (1 + $percentage / 100), 6);
            } else {
                $total_value = $total;
                $igv = 0;
                $unit_value = $unit_price;
            }

            $rows[] = $this->lineRow($document, $line, [
                'quantity' => $quantity,
                'unit_value' => $unit_value,
                'unit_price' => $unit_price,
                'total_base_igv' => $total_value,
                'total_igv' => $igv,
                'total_taxes' => $igv,
                'total_value' => $total_value,
                'total' => $total,
            ]);
        }

        return $rows;
    }

    /**
     * @throws \DomainException
     */
    private function findLine(Document $document, array $request_row, int $position): DocumentItem
    {
        if (!empty($request_row['line_id'])) {
            $line = $document->items->firstWhere('id', (int) $request_row['line_id']);
            if (!$line) {
                throw new \DomainException("Ítem {$position}: la línea {$request_row['line_id']} no pertenece al comprobante.");
            }

            return $line;
        }

        if (empty($request_row['item_id'])) {
            throw new \DomainException("Ítem {$position}: indica line_id (id de la línea del comprobante) o item_id.");
        }

        $lines = $document->items->where('item_id', (int) $request_row['item_id']);
        if ($lines->isEmpty()) {
            throw new \DomainException("Ítem {$position}: el producto {$request_row['item_id']} no está en el comprobante.");
        }
        if ($lines->count() > 1) {
            throw new \DomainException("Ítem {$position}: el producto {$request_row['item_id']} está en varias líneas del comprobante; indica line_id.");
        }

        return $lines->first();
    }

    /**
     * Totales de cabecera del comprobante (nota total, como el formulario web).
     */
    private function documentTotals(Document $document): array
    {
        $fields = ['total_exportation', 'total_free', 'total_taxed', 'total_unaffected', 'total_exonerated',
            'total_igv', 'total_igv_free', 'total_base_isc', 'total_isc', 'total_base_other_taxes', 'total_other_taxes',
            'total_plastic_bag_taxes', 'total_taxes', 'total_value', 'subtotal', 'total'];

        $totals = ['total_prepayment' => 0, 'total_charge' => 0, 'total_discount' => 0];
        foreach ($fields as $field) {
            $totals[$field] = round((float) $document->{$field}, 2);
        }
        if ($totals['subtotal'] <= 0) {
            $totals['subtotal'] = $totals['total'];
        }

        return $totals;
    }

    /**
     * Totales de cabecera para líneas parciales (solo afectaciones onerosas).
     */
    private function linesTotals(array $lines): array
    {
        $sum = fn ($affectation) => round(collect($lines)->where('affectation_igv_type_id', $affectation)->sum('total_value'), 2);
        $igv = round(collect($lines)->sum('total_igv'), 2);
        $total = round(collect($lines)->sum('total'), 2);

        return [
            'total_prepayment' => 0,
            'total_charge' => 0,
            'total_discount' => 0,
            'total_exportation' => $sum('40'),
            'total_free' => 0,
            'total_taxed' => $sum('10'),
            'total_unaffected' => $sum('30'),
            'total_exonerated' => $sum('20'),
            'total_igv' => $igv,
            'total_igv_free' => 0,
            'total_base_isc' => 0,
            'total_isc' => 0,
            'total_base_other_taxes' => 0,
            'total_other_taxes' => 0,
            'total_plastic_bag_taxes' => 0,
            'total_taxes' => $igv,
            'total_value' => round(collect($lines)->sum('total_value'), 2),
            'subtotal' => $total,
            'total' => $total,
        ];
    }

    /**
     * Saldo de la NC: lo acreditado (notas vigentes + esta) no supera el total
     * del comprobante, y lo devuelto no supera lo vendido de cada producto.
     *
     * @throws \DomainException
     */
    private function assertCreditBalance(Document $document, string $note_type, array $lines, float $total, bool $is_full): void
    {
        $notes = $this->notesOf($document);
        $credited = $this->creditedTotal($notes);
        $available = round((float) $document->total - $credited, 2);

        if (in_array($note_type, self::CREDIT_FULL_ONLY, true) && $credited > 0) {
            throw new \DomainException("La nota de crédito tipo {$note_type} es por el total del comprobante, pero ya tiene notas de crédito por {$credited}: emite una nota por ítem o por el saldo ({$available}).");
        }

        if (!in_array($note_type, self::CREDIT_WITHOUT_STOCK, true)) {
            $this->assertReturnableQuantities($document, $notes, $lines);
        }

        if ($total > $available + 0.009) {
            throw new \DomainException($is_full && $credited > 0
                ? "El comprobante ya tiene notas de crédito por {$credited}: una nota total superaría su saldo ({$available}). Envía items con lo que falta acreditar."
                : "El total de la nota ({$total}) supera el saldo disponible del comprobante ({$available}).");
        }
    }

    /**
     * Lo devuelto (notas vigentes que devuelven mercadería + esta) no supera
     * lo vendido de cada producto.
     *
     * @throws \DomainException
     */
    private function assertReturnableQuantities(Document $document, Collection $notes, array $lines): void
    {
        $returned = $this->returnedQuantities($notes);
        $sold = [];
        foreach ($document->items as $line) {
            $sold[(int) $line->item_id] = ($sold[(int) $line->item_id] ?? 0) + (float) $line->quantity;
        }
        $requested = [];
        foreach ($lines as $line) {
            $requested[(int) $line['item_id']] = ($requested[(int) $line['item_id']] ?? 0) + (float) $line['quantity'];
        }

        foreach ($requested as $item_id => $quantity) {
            $left = round(($sold[$item_id] ?? 0) - ($returned[$item_id] ?? 0), 4);
            if ($quantity > $left + 0.00001) {
                $description = optional(optional($document->items->firstWhere('item_id', $item_id))->item)->description;
                throw new \DomainException("La cantidad a devolver de \"{$description}\" ({$quantity}) supera lo que queda por devolver ({$left}).");
            }
        }
    }
}
