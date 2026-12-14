<?php

namespace Modules\Inventory\Providers;

use Modules\Order\Models\OrderNote;
use App\Models\Tenant\Document;
use Illuminate\Support\ServiceProvider;
use Modules\Inventory\Traits\InventoryTrait;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\PurchaseSettlement;
use App\Models\Tenant\Note;
use App\Models\Tenant\VoidedDocument;
use Illuminate\Support\Facades\DB;
use Modules\Inventory\Models\InventoryTransfer;

class InventoryVoidedServiceProvider extends ServiceProvider
{
    use InventoryTrait;

    public function register()
    {
    }

    public function boot()
    {
        $this->voided();
        $this->voidedCreditNote();
        $this->voided_order_note();
        $this->voided_dispatch();
        $this->dispatch_reference_document();
        $this->voided_purchase_settlement();
        $this->verifyRelatedPrepaymentDocument();
    }

    private function voided()
    {
        //Revisar los tipos de documentos, ello varia el control de stock en las anulaciones.
        Document::updated(function ($document) {
            // if($document['document_type_id'] == '01' || $document['document_type_id'] == '03'){
            if(in_array($document['document_type_id'], ['01', '03', '08'], true))
            {
                if (!$document->wasChanged('state_type_id')) return;

                $was_voided = in_array((string) $document->getOriginal('state_type_id'), ['09', '11'], true);
                $is_voided = in_array($document['state_type_id'], [ '09', '11' ], true);

                // Rechazado (09) que luego queda vigente (05 al consultar el CDR, validación masiva,
                // baja rechazada...): vuelve a descontar lo que devolvió. Solo las líneas que siguen
                // existiendo: si se editó, las líneas nuevas ya descontaron al crearse
                if ($was_voided && !$is_voided) {
                    $this->reapplyStockMovements($document, $document->items()->pluck('id')->all());
                    // Las NC con devolución que la anulación había revertido vuelven a contar
                    foreach ($this->activeCreditNotesWithStock($document) as $credit_note) {
                        $this->reapplyStockMovements($credit_note, $credit_note->items()->pluck('id')->all());
                    }
                    return;
                }

                // Rechazado (09) y luego anulado (11) ya devolvio el stock.
                if ($was_voided) return;

                if($is_voided){

                    // Espejo del kardex del CPE: solo devuelve el stock que este CPE descontó
                    // (con guía que descontó, NV o pedido de origen no devuelve nada: lo hará el origen).
                    // Cubre sets, fusionados, modificadores, presentación y el almacén original.
                    $this->reverseStockMovements($document);

                    // NC con devolución vigentes de este CPE: su mercadería ya volvió. Sin revertirlas,
                    // la anulación del CPE devolvía lo mismo otra vez. Repetirlo (anular la NC después)
                    // no mueve nada: el espejo es idempotente
                    foreach ($this->activeCreditNotesWithStock($document) as $credit_note) {
                        $this->reverseStockMovements($credit_note);
                    }

                    foreach ($document['items'] as $detail) {
                        if (!$detail->item->is_set && $this->shouldRestoreStockOnDocumentVoid($detail->document)) {
                            $this->updateDataLots($detail);
                        }
                    }

                    $this->voidedWasDeductedPrepayment($document);

                }
            }
        });
    }

    /**
     * Indica si al anular el CPE debe reingresar stock físico.
     * - Sin guía / NV / pedido: sí
     * - Con guía que NO descontó: sí
     * - Con guía que SÍ descontó y aún no está anulada: sí (el descuento lo hizo la guía;
     *   al anular el CPE se devuelve una sola vez; la guía ya no debe volver a devolver)
     * - Con guía que SÍ descontó y ya está anulada: no (ya reingresó la guía)
     */
    private function shouldRestoreStockOnDocumentVoid(Document $document): bool
    {
        if ($document->sale_note_id || $document->order_note_id || $document->sale_notes_relateds) {
            return false;
        }

        if (!$document->dispatch_id) {
            return true;
        }

        $dispatch = $document->dispatch;
        if (!$dispatch) {
            return true;
        }

        $transferReason = $dispatch->transfer_reason_type;
        if (!$transferReason || !$transferReason->discount_stock) {
            return true;
        }

        // Guía descontó: solo reingresar si la guía todavía no fue anulada
        return !in_array($dispatch->state_type_id, ['09', '11'], true);
    }

    /**
     * El CPE no debe tocar inventario si su guía relacionada ya reingresó stock.
     */
    private function documentRelatedDispatchAlreadyRestoredStock(Document $document): bool
    {
        if (!$document->dispatch_id) {
            return false;
        }

        $dispatch = $document->dispatch;
        if (!$dispatch || !$dispatch->transfer_reason_type || !$dispatch->transfer_reason_type->discount_stock) {
            return false;
        }

        return in_array($dispatch->state_type_id, ['09', '11'], true);
    }


    /**
     *
     * Flujo para nota credito cuando se anula o rechaza
     *
     * @return void
     */
    public function voidedCreditNote()
    {
        Document::updated(function ($document) {

            // Solo al cambiar de estado: un save() posterior sobre una NC ya anulada volvía a descontar
            if (!$document->wasChanged('state_type_id')) return;

            // NC rechazada (09) que luego queda vigente: la mercadería volvió, se registra otra vez.
            // Si el CPE afectado está anulado, su anulación ya cuenta esta devolución
            if ($document->isCreditNote()
                && in_array((string) $document->getOriginal('state_type_id'), ['09', '11'], true)
                && !$document->isVoidedOrRejected()
                && !$document->isCreditNoteWithoutStock()) {
                $affected = optional($document->note)->affected_document;
                if (!$affected || !in_array($affected->state_type_id, ['09', '11'], true)) {
                    $this->reapplyStockMovements($document, $document->items()->pluck('id')->all());
                }
                return;
            }

            if($document->isCreditNote() && $document->isVoidedOrRejected())
            {
                // Solo al pasar a anulada o rechazada: cualquier update posterior
                // (total_canceled, envio...) volvia a descontar el stock.
                if (!$document->wasChanged('state_type_id') || in_array((string) $document->getOriginal('state_type_id'), ['09', '11'], true)) return;

                // nota de credito sin devolucion de mercaderia: no movio stock
                if($document->isCreditNoteWithoutStock()) return;

                // Espejo del ingreso de la NC (incluye sets)
                $this->reverseStockMovements($document);
            }
        });
    }



    /**
     * NC vigentes que afectan al CPE y devolvieron mercadería.
     *
     * @return \Illuminate\Support\Collection|Document[]
     */
    private function activeCreditNotesWithStock(Document $document)
    {
        return Document::query()
            ->where('document_type_id', '07')
            ->whereNotIn('state_type_id', ['09', '11'])
            ->whereHas('note', function ($query) use ($document) {
                $query->where('affected_document_id', $document->id);
            })
            ->get()
            ->reject(function (Document $credit_note) {
                return $credit_note->isCreditNoteWithoutStock();
            });
    }

    private function voidedWasDeductedPrepayment($document)
    {
        if (!$document->prepayments) return;

        $prepayments = collect($document->prepayments)->sortBy('number');

        DB::connection('tenant')->transaction(function () use ($prepayments) {
            foreach ($prepayments as $row) {
                $fullnumber = explode('-', $row->number, 2);
                if (count($fullnumber) !== 2) continue;

                $doc = Document::where([['series', $fullnumber[0]], ['number', $fullnumber[1]]])
                    ->lockForUpdate()
                    ->first();

                if (!$doc) continue;

                // El evento solo corre ante un cambio de estado. El tope protege
                // datos históricos con referencias repetidas contra una devolución doble.
                $doc->pending_amount_prepayment = min(
                    (float) $doc->total,
                    round((float) $doc->pending_amount_prepayment + (float) $row->total, 2)
                );
                $doc->was_deducted_prepayment = (float) $doc->pending_amount_prepayment <= 0;
                $doc->save();
            }
        });

    }

    /**
     *
     * Verificar documento relacionado a la nota de credito para liberar el monto del anticipo informado
     *
     * @return void
     */
    private function verifyRelatedPrepaymentDocument()
    {

        Note::created(function ($note) {

            //si es nc y tiene tipo de nc igual a "Anulación de la operación"
            if($note->document->document_type_id === '07' && ($note->note_credit_type_id === '01' || $note->note_credit_type_id === '06' ))
            {
                $affected_document = $note->affected_document;

                if($affected_document)
                {
                    //si el cpe relacionado tiene anticipos y el total de la nota es igual al del cpe afectado
                    if($affected_document->prepayments && $note->document->total == $affected_document->total)
                    {
                        foreach($affected_document->prepayments as $row)
                        {
                            $number_full = explode('-', $row->number);
                            $find_document = Document::whereFilterWithOutRelations()->where([['series', $number_full[0]],['number', $number_full[1]]])->first();

                            if($find_document)
                            {
                                $find_document->pending_amount_prepayment += $row->total;

                                if($find_document->pending_amount_prepayment <= $find_document->total)
                                {
                                    $find_document->was_deducted_prepayment = false;
                                    $find_document->save();
                                }
                            }
                        }
                    }

                }
            }

        });

    }





    private function voided_order_note(){

        OrderNote::updated(function ($order_note) {

            // Solo al cambiar de estado: cada update() sobre un pedido anulado volvía a sumar stock
            if (!$order_note->wasChanged('state_type_id')) return;

            $was_voided = in_array((string) $order_note->getOriginal('state_type_id'), ['09', '11'], true);
            $is_voided = in_array($order_note->state_type_id, ['09', '11'], true);

            // 09/11 -> vigente (desplegable de estado o edición): vuelve a descontar lo que devolvió
            // Solo las líneas vigentes: al editar un pedido anulado las borradas ya no cuentan
            if ($was_voided && !$is_voided) {
                $this->reapplyStockMovements($order_note, $order_note->items()->pluck('id')->all());
                return;
            }

            if ($was_voided) return;

            if($is_voided){
                // Espejo: mismo almacén y componentes del set que al crear el pedido
                $this->reverseStockMovements($order_note);
            }

        });

    }



    private function voided_dispatch()
    {
        Dispatch::updated(function ($dispatch) {

            if (!$dispatch->wasChanged('state_type_id')) {
                return;
            }

            if (!in_array($dispatch->state_type_id, ['09', '11'], true)) {
                return;
            }

            // 09 -> 11 ya devolvió el stock al rechazarse
            if (in_array((string) $dispatch->getOriginal('state_type_id'), ['09', '11'], true)) {
                return;
            }

            // dd($dispatch, $dispatch['state_type_id'],$dispatch->state_type_id);
            if($dispatch->transfer_reason_type == null) {
                $dispatch = Dispatch::where('id', $dispatch->id)->first();
            }
            if(isset($dispatch->transfer_reason_type->discount_stock) && $dispatch->transfer_reason_type->discount_stock){

                    // CPE generado desde esta guía ya anulado: el stock ya se reingresó al anular el CPE
                    if ($this->dispatchRelatedDocumentAlreadyRestoredStock($dispatch)) {
                        return;
                    }

                    // Motivo 04: revertir el traslado inventario (destino → origen)
                    if ($dispatch->transfer_reason_type_id === '04') {
                        $this->reverseInventoryTransferFromDispatch($dispatch);
                        return;
                    }

                    // Espejo: mismo almacén en que la guía descontó
                    $this->reverseStockMovements($dispatch);

                    // Solo liberar series/lotes si esta guía fue quien descontó (no si viene de factura/NV/pedido).
                    if ($this->dispatchAffectsStock($dispatch)) {
                        foreach ($dispatch->items as $detail) {
                            $this->updateDataLots($detail);
                        }
                    }
            }
        });
    }

    /**
     * Liquidación de compra (CPE 04): rechazada o anulada no ingresó mercadería (espejo del
     * ingreso); si vuelve a vigente, se registra otra vez.
     */
    private function voided_purchase_settlement()
    {
        PurchaseSettlement::updated(function ($settlement) {
            if (!$settlement->wasChanged('state_type_id')) return;

            $was_voided = in_array((string) $settlement->getOriginal('state_type_id'), ['09', '11'], true);
            $is_voided = in_array($settlement->state_type_id, ['09', '11'], true);

            if (!$was_voided && $is_voided) {
                $this->reverseStockMovements($settlement);
            } elseif ($was_voided && !$is_voided) {
                $this->reapplyStockMovements($settlement, $settlement->items()->pluck('id')->all());
            }
        });
    }

    /**
     * Guía que se asocia a un CPE después de emitirlo (CPE desde varias guías, "asignar
     * comprobante"): la guía descontó y el CPE, emitido sin dispatch_id, también. La salida
     * queda en el CPE y se revierte la de la guía (desde ahora la guía es informativa).
     * Si el CPE no descontó (vino de esta guía, de NV o de pedido) no se toca nada.
     */
    private function dispatch_reference_document()
    {
        Dispatch::updated(function ($dispatch) {
            if (!$dispatch->wasChanged('reference_document_id') || !$dispatch->reference_document_id) return;
            if ($dispatch->getOriginal('reference_document_id')) return;

            $document = Document::find($dispatch->reference_document_id);
            if (!$document || in_array($document->state_type_id, ['09', '11'], true)) return;

            $document_discounted = $document->inventory_kardex()->where('affects_stock', true)->sum('quantity') < 0;
            if (!$document_discounted) return;

            // El espejo solo cambia el stock en las filas que lo movieron
            $this->reverseStockMovements($dispatch);
        });
    }

    /**
     * Revierte el InventoryTransfer creado por la guía (motivo 04).
     */
    private function reverseInventoryTransferFromDispatch(Dispatch $dispatch): void
    {
        $transfer = InventoryTransfer::query()->where('dispatch_id', $dispatch->id)->first();
        if (!$transfer) {
            // Fallback: la guía descontó en el origen sin traslado registrado
            $this->reverseStockMovements($dispatch);
            foreach ($dispatch->items as $detail) {
                $this->updateDataLots($detail);
            }
            return;
        }

        foreach ($transfer->inventories as $inventory) {
            // Espejo de cada traslado (quita del destino y devuelve al origen, sin stock_control).
            // Es idempotente: una guía rechazada, editada y anulada solo revierte el traslado
            // vigente; antes revertía también el que ya había revertido el rechazo
            $this->reverseStockMovements($inventory);
        }

        foreach ($dispatch->items as $detail) {
            $this->updateDataLots($detail);
        }
    }

    /**
     * Evita doble reingreso: si el CPE ligado a la guía (documents.dispatch_id)
     * ya está anulado/rechazado, el stock ya se devolvió ahí.
     */
    private function dispatchRelatedDocumentAlreadyRestoredStock(Dispatch $dispatch): bool
    {
        // Con el ledger el CPE anulado solo devuelve lo que él descontó (affects_stock = 1), y si
        // venía de esta guía su kardex es informativo. Antes del ledger (affects_stock NULL) el CPE
        // anulado sí devolvía el stock de la guía: en ese caso la guía no debe devolverlo otra vez.
        return Document::where('dispatch_id', $dispatch->id)
            ->whereIn('state_type_id', ['09', '11'])
            ->whereHas('inventory_kardex', function ($query) {
                $query->where('quantity', '>', 0)->whereNull('affects_stock');
            })
            ->exists();
    }


}
