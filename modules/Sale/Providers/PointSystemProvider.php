<?php

namespace Modules\Sale\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Tenant\{
    Document,
    Note,
    SaleNote
};
use Modules\Sale\Services\PointSystemService;


/**
 * Engancha el sistema de puntos a las ventas. Las reglas y el kardex de puntos están en
 * PointSystemService.
 */
class PointSystemProvider extends ServiceProvider
{

    /**
     * Register services.
     *
     * @return void
     */
    public function register()
    {
    }

    /**
     * Bootstrap services.
     *
     * @return void
     */
    public function boot()
    {
        $this->setPointsToDocument();
        $this->setPointsToSaleNote();
        $this->setPointsToCreditNote();
    }


    /**
     *
     * Puntos de la nota de venta (desde cualquier origen, no solo el POS)
     *
     * @return void
     */
    private function setPointsToSaleNote()
    {
        // para registro
        SaleNote::created(function ($sale_note) {

            if($sale_note->isPointSystem())
            {
                PointSystemService::registerSale($sale_note, $this->getExchangedPointsFromRequest());
            }
        });


        // para anulaciones
        SaleNote::updated(function ($sale_note) {

            if(!$sale_note->isPointSystem()) return;

            if($sale_note->isVoidedOrRejected())
            {
                PointSystemService::reverseSale($sale_note);
            }
            elseif($this->leftVoidedOrRejected($sale_note))
            {
                PointSystemService::syncSale($sale_note, false);
            }
        });


        // para eliminaciones
        SaleNote::deleting(function ($sale_note) {

            PointSystemService::reverseSale($sale_note, 'Eliminación');
        });

    }


    /**
     *
     * Puntos de facturas y boletas
     *
     * @return void
     */
    private function setPointsToDocument()
    {

        // para registro del cpe
        Document::created(function ($document) {

            if($document->isDocumentTypeInvoice() && $document->isPointSystem())
            {
                // si viene de notas de venta, los puntos ya se registraron en ellas
                $from_sale_note = PointSystemService::isFromSaleNote($document);

                PointSystemService::registerSale(
                    $document,
                    $from_sale_note ? 0 : $this->getExchangedPointsFromRequest(),
                    !$from_sale_note
                );
            }

        });


        // para anulaciones o rechazo del cpe
        Document::updated(function ($document) {

            if($document->document_type_id === '07')
            {
                $this->updatedCreditNote($document);
                return;
            }

            if(!$document->isDocumentTypeInvoice() || !$document->isPointSystem()) return;

            if($document->isVoidedOrRejected())
            {
                PointSystemService::reverseSale($document);
            }
            elseif($this->leftVoidedOrRejected($document))
            {
                // rechazado que se corrigió y se reenvió: vuelve a registrar sus puntos
                PointSystemService::syncSale($document, false);
            }
        });


        // para eliminaciones del cpe o de la nota de crédito
        Document::deleting(function ($document) {

            if($document->document_type_id === '07')
            {
                PointSystemService::undoCreditNote($document, 'Eliminación');
            }
            elseif($document->isDocumentTypeInvoice())
            {
                PointSystemService::reverseSale($document, 'Eliminación');
            }
        });

    }


    /**
     *
     * Notas de crédito: revierten de forma proporcional los puntos del documento afectado
     *
     * @return void
     */
    private function setPointsToCreditNote()
    {
        Note::created(function ($note) {

            $credit_note = $note->document;
            $affected = $note->affected_document;

            if($credit_note && $affected && $credit_note->document_type_id === '07' && $affected->isDocumentTypeInvoice())
            {
                PointSystemService::reverseByCreditNote($credit_note, $affected);
            }
        });
    }


    /**
     *
     * Nota de crédito rechazada o anulada: devuelve lo que revirtió; si vuelve a quedar vigente,
     * revierte otra vez
     *
     * @param  Document $credit_note
     * @return void
     */
    private function updatedCreditNote($credit_note)
    {
        if($credit_note->isVoidedOrRejected())
        {
            PointSystemService::undoCreditNote($credit_note);
            return;
        }

        if(!$this->leftVoidedOrRejected($credit_note)) return;

        $affected = optional($credit_note->note()->first())->affected_document;

        if($affected && $affected->isDocumentTypeInvoice())
        {
            PointSystemService::reverseByCreditNote($credit_note, $affected);
        }
    }


    /**
     *
     * El update sacó a la venta de anulada/rechazada (p. ej. SUNAT acepta un rechazado reenviado)
     *
     * @param  Document|SaleNote $sale
     * @return bool
     */
    private function leftVoidedOrRejected($sale)
    {
        return $sale->wasChanged('state_type_id')
            && in_array($sale->getOriginal('state_type_id'), Document::VOIDED_REJECTED_IDS);
    }


    /**
     *
     * Puntos usados en productos canjeados por puntos (se leen del request: al crear la venta
     * todavía no existen sus items)
     *
     * @return float
     */
    private function getExchangedPointsFromRequest()
    {
        $items = request()->input('items');

        if(!is_array($items)) return 0;

        // un valor negativo no puede regalar puntos
        return (float) collect($items)->sum(function($row){
            return max(0, (float) ($row['item']['used_points_for_exchange'] ?? 0));
        });
    }

}
