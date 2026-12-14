<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\CoreFacturalo\Facturalo;
use App\Models\Tenant\Document;
use App\Services\Crud\DocumentNoteService;
use App\Services\Crud\DocumentUpdateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;

/**
 * Comprobantes (factura y boleta): editar antes de enviarlos y emitir notas de
 * crédito o débito sobre los aceptados. Emitir, listar y enviar ya existen en
 * /api/documents (Tenant\Api\DocumentController).
 */
class DocumentEditController extends CrudController
{
    /**
     * PUT|PATCH /api/documents/{id}
     *
     * Reemplazo completo con el mismo cuerpo que POST /api/documents. Solo en
     * estado Registrado (01). No envía a SUNAT: el comprobante sigue en 01.
     */
    public function update(Request $request, $id, DocumentUpdateService $service)
    {
        /** @var Document $document */
        $document = $this->findScoped(Document::class, $id);

        if ($denial = $service->editDenial($document, $request->user())) {
            return $this->fail($denial[1], $denial[0]);
        }

        if (Facturalo::validateCertificate()) {
            return $this->fail('No se encontró el certificado digital de la empresa: no se puede firmar el comprobante.', 409);
        }

        try {
            $fact = $service->updateFromApi($document, $request->all());
        } catch (\DomainException $e) {
            return $this->fail($e->getMessage(), 422);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->documentData($fact->getDocument()->fresh()), 'Comprobante actualizado.');
    }

    /**
     * POST /api/documents/{id}/credit-note
     */
    public function creditNote(Request $request, $id, DocumentNoteService $service)
    {
        return $this->issueNote($request, $id, 'credit', $service);
    }

    /**
     * POST /api/documents/{id}/debit-note
     */
    public function debitNote(Request $request, $id, DocumentNoteService $service)
    {
        return $this->issueNote($request, $id, 'debit', $service);
    }

    /**
     * GET /api/documents/{id}/notes — notas emitidas y saldo para una nueva NC.
     */
    public function notes($id, DocumentNoteService $service)
    {
        /** @var Document $document */
        $document = $this->findScoped(Document::class, $id, ['items']);

        return $this->ok($service->summary($document));
    }

    private function issueNote(Request $request, $id, string $kind, DocumentNoteService $service): JsonResponse
    {
        /** @var Document $document */
        $document = $this->findScoped(Document::class, $id, ['items', 'invoice']);

        if ($message = $service->noteDenial($document)) {
            return $this->fail($message, 409);
        }

        if (Facturalo::validateCertificate()) {
            return $this->fail('No se encontró el certificado digital de la empresa: no se puede firmar la nota.', 409);
        }

        try {
            $fact = $service->issue($document, $kind, $request->all());
        } catch (\DomainException $e) {
            return $this->fail($e->getMessage(), 422);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        $note = $fact->getDocument()->fresh(['note', 'state_type']);
        $response = $fact->getResponse();

        $data = array_merge($this->documentData($note), [
            'affected_document' => [
                'id' => $document->id,
                'number' => $document->number_full,
                'external_id' => $document->external_id,
            ],
            'note_type' => $kind === 'credit' ? $note->note->note_credit_type_id : $note->note->note_debit_type_id,
            'response' => !empty($response['sent']) ? Arr::except($response, 'sent') : [],
        ]);
        $data['links']['cdr'] = !empty($response['sent']) ? $note->download_external_cdr : '';

        $label = $kind === 'credit' ? 'Nota de crédito' : 'Nota de débito';

        return $this->created($data, "{$label} {$note->number_full} registrada.");
    }

    private function documentData(Document $document): array
    {
        return [
            'id' => $document->id,
            'number' => $document->number_full,
            'document_type_id' => $document->document_type_id,
            'state_type_id' => $document->state_type_id,
            'state_type_description' => optional($document->state_type)->description,
            'external_id' => $document->external_id,
            'filename' => $document->filename,
            'hash' => $document->hash,
            'date_of_issue' => optional($document->date_of_issue)->format('Y-m-d'),
            'currency_type_id' => $document->currency_type_id,
            'total' => round((float) $document->total, 2),
            'links' => [
                'xml' => $document->download_external_xml,
                'pdf' => $document->download_external_pdf,
            ],
        ];
    }
}
