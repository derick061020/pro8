<?php

namespace Tests\Feature\Inventory;

use App\CoreFacturalo\Facturalo;
use App\Http\Controllers\Tenant\Api\SaleNoteController as ApiSaleNoteController;
use App\Http\Controllers\Tenant\PurchaseController;
use App\Http\Controllers\Tenant\SaleNoteController;
use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\SaleNoteItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Modules\Restaurant\Models\Supply;

/**
 * Pendientes de la re-auditoría del ledger (baja rechazada, edición de CPE desde NV, duplicar NV,
 * API de NV, Mozo "Por consumo", insumos en compras, guía 04 con pack).
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Inventory/StockAuditFixesTest.php
 */
class StockAuditFixesTest extends TenantTestCase
{
    use LedgerHelpers;

    // ---------------------------------------------------------------- comunicación de baja

    /** Lo que hace Facturalo::statusSummary al consultar el ticket de una comunicación de baja */
    protected function answerVoided(Document $document, int $status_code): void
    {
        $facturalo = new Facturalo();
        $facturalo->setDocument((object) ['documents' => collect([(object) ['document' => Document::find($document->id)]])]);
        $facturalo->updateStateDocumentsByVoidedStatus($status_code);
    }

    public function test_voided_communication_rejected_keeps_the_sale(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $boleta->update(['state_type_id' => '05']);
        $boleta->refresh()->update(['state_type_id' => '13']);

        $this->answerVoided($boleta, 99);

        $this->assertSame('05', Document::find($boleta->id)->state_type_id, 'la baja rechazada no anula');
        $this->assertSame(7.0, $this->stock($item->id), 'la venta sigue vigente');
        $this->assertLedgerInSync($item->id);
    }

    public function test_voided_communication_accepted_or_pending(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $boleta->update(['state_type_id' => '13']);

        // En proceso (98): sigue por anular
        $this->answerVoided($boleta, 98);
        $this->assertSame('13', Document::find($boleta->id)->state_type_id);
        $this->assertSame(7.0, $this->stock($item->id));

        $this->answerVoided($boleta, 0);
        $this->assertSame('11', Document::find($boleta->id)->state_type_id);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- editar CPE desde NV

    public function test_editing_cpe_from_sale_note_keeps_origin_and_does_not_discount_again(): void
    {
        $item = $this->makeItem(10);
        $sale_note = $this->makeSaleNote($item, 4);
        $boleta = $this->makeBoletaFrom($item, 4, ['sale_note_id' => $sale_note->id]);
        $this->assertSame(6.0, $this->stock($item->id));

        // Facturalo::update: DocumentUpdateInput trae sale_note_id/sale_notes_relateds en null
        $inputs = Facturalo::keepDocumentOrigin(['sale_note_id' => null, 'sale_notes_relateds' => null, 'observation' => 'editado']);
        $document = Document::find($boleta->id);
        $document->fill($inputs);
        $document->save();
        foreach ($document->items as $line) {
            $line->delete();
        }
        $document->items()->create($this->lineFields($item, 4));

        $this->assertSame($sale_note->id, (int) Document::find($boleta->id)->sale_note_id);
        $this->assertSame(6.0, $this->stock($item->id), 'el stock lo sigue moviendo la NV');
        $this->assertLedgerInSync($item->id);
    }

    public function test_keep_document_origin_respects_sent_values(): void
    {
        $this->assertSame(['sale_note_id' => 5], Facturalo::keepDocumentOrigin(['sale_note_id' => 5, 'sale_notes_relateds' => []]));
        $this->assertSame(['total' => 1], Facturalo::keepDocumentOrigin(['total' => 1]));
    }

    // ---------------------------------------------------------------- duplicar NV

    public function test_duplicate_sale_note_from_order_note_discounts_stock(): void
    {
        $item = $this->makeItem(10);
        $order_note = $this->makeOrderNote($item, 3);
        $sale_note = $this->makeSaleNote($item, 3, $order_note->id);
        $this->assertSame(7.0, $this->stock($item->id));

        $result = app(SaleNoteController::class)->duplicate(new Request(['id' => $sale_note->id]));

        $copy = SaleNote::find($result['data']['id']);
        $this->assertNull($copy->order_note_id);
        $this->assertSame(4.0, $this->stock($item->id), 'la copia es una venta nueva');

        $this->assertTrue(app(SaleNoteController::class)->anulate($copy->id)['success']);
        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- API de NV

    public function test_api_sale_note_line_id_never_takes_a_line_of_another_sale_note(): void
    {
        $item = $this->makeItem(10);
        $other = $this->makeSaleNote($item, 1);
        $other_line = $other->items()->first();

        // force_create_if_not_exist ponía en 'id' el id del producto; aquí coincide con una línea ajena
        $sale_note = $this->makeSaleNote($item, 1);
        $sale_note->items()->first()->delete();
        $row = $this->lineFields($item, 2);
        $row['id'] = $other_line->id;
        app(ApiSaleNoteController::class)->syncItems($sale_note, [$row]);

        $this->assertSame($other->id, (int) SaleNoteItem::find($other_line->id)->sale_note_id, 'la línea de la otra NV sigue en su NV');
        $this->assertSame(7.0, $this->stock($item->id), '1 de la otra NV + 2 de esta');
        $this->assertLedgerInSync($item->id);
    }

    public function test_api_sale_note_edit_moves_stock_of_changed_and_removed_lines(): void
    {
        $a = $this->makeItem(10);
        $b = $this->makeItem(10);
        $sale_note = $this->makeSaleNote($a, 2);
        $sale_note->items()->create($this->lineFields($b, 3));
        $this->assertSame(7.0, $this->stock($b->id));

        // Edición por API: A pasa a 5 y se quita B (antes: cantidad sin mover stock y B seguía)
        $row = $this->lineFields($a, 5);
        $row['id'] = $sale_note->items()->where('item_id', $a->id)->value('id');
        app(ApiSaleNoteController::class)->syncItems($sale_note, [$row]);

        $this->assertSame(5.0, $this->stock($a->id));
        $this->assertSame(10.0, $this->stock($b->id));
        $this->assertSame(1, $sale_note->items()->count());
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($b->id);
    }

    public function test_api_sale_note_cannot_edit_a_voided_sale_note(): void
    {
        $item = $this->makeItem(10);
        $sale_note = $this->makeSaleNote($item, 4);
        app(SaleNoteController::class)->anulate($sale_note->id);

        $result = app(ApiSaleNoteController::class)->store(new Request(['id' => $sale_note->id]));

        $this->assertFalse($result['success']);
        $this->assertSame('11', SaleNote::find($sale_note->id)->state_type_id);
        $this->assertSame(10.0, $this->stock($item->id));
    }

    // ---------------------------------------------------------------- Mozo "Por consumo"

    /** Línea "Por consumo" de Mozo: id del primer producto, cantidad 1, y los productos en productosFusionados */
    protected function porConsumoItemJson($principal, array $merged): array
    {
        $json = $this->itemJson($principal);
        $json['esFusionado'] = true;
        $json['productosFusionados'] = array_map(function ($row) {
            return ['id' => $row[0]->id, 'quantity' => $row[1]];
        }, $merged);

        return $json;
    }

    public function test_por_consumo_cpe_discounts_full_quantity_of_main_product(): void
    {
        $a = $this->makeItem(10);
        $b = $this->makeItem(10);
        $merged = $this->porConsumoItemJson($a, [[$a, 3], [$b, 2]]);

        $boleta = $this->makeBoletaFrom($a, 1, ['data_json' => ['items' => [[
            'codigo_interno' => $a->internal_id,
            'esFusionado' => true,
            'productosFusionados' => $merged['productosFusionados'],
        ]]]]);

        $this->assertSame(7.0, $this->stock($a->id), 'el principal descuenta 3, no 1');
        $this->assertSame(8.0, $this->stock($b->id));

        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(10.0, $this->stock($b->id));
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($b->id);
    }

    public function test_por_consumo_sale_note_discounts_full_quantity_of_main_product(): void
    {
        $a = $this->makeItem(10);
        $b = $this->makeItem(10);

        $sale_note = $this->makeSaleNote($a, 1);
        $sale_note->items()->first()->delete();
        $line = $this->lineFields($a, 1);
        $line['item'] = $this->porConsumoItemJson($a, [[$a, 4], [$b, 1]]);
        $sale_note->items()->create($line);

        $this->assertSame(6.0, $this->stock($a->id));
        $this->assertSame(9.0, $this->stock($b->id));

        $this->assertTrue(app(SaleNoteController::class)->anulate($sale_note->id)['success']);
        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(10.0, $this->stock($b->id));
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($b->id);
    }

    // ---------------------------------------------------------------- insumos del restaurante en compras

    protected function purchaseWithSupply(Supply $supply, float $quantity)
    {
        $purchase = $this->makePurchase($this->makeItem(0), 1);
        $method = new \ReflectionMethod(PurchaseController::class, 'processSupplies');
        $method->setAccessible(true);
        $method->invoke(app(PurchaseController::class), $purchase, [['supply_id' => $supply->id, 'quantity' => $quantity, 'cost' => 1]]);

        return $purchase;
    }

    protected function makeSupply(): Supply
    {
        return Supply::create(['name' => 'TEST insumo', 'cost' => 1, 'unit_type_id' => 'KGM', 'waste_percentage' => 10, 'stock' => 0, 'minimum_stock' => 0]);
    }

    public function test_voiding_and_deleting_purchase_reverts_supplies_once(): void
    {
        $supply = $this->makeSupply();
        $purchase = $this->purchaseWithSupply($supply, 10);
        $this->assertEqualsWithDelta(9.0, (float) $supply->fresh()->stock, 0.0001, '10 con 10% de merma');

        $this->assertTrue(app(PurchaseController::class)->anular($purchase->id)['success']);
        $this->assertEqualsWithDelta(0.0, (float) $supply->fresh()->stock, 0.0001);

        $this->assertTrue(app(PurchaseController::class)->delete($purchase->id)['success']);
        $this->assertEqualsWithDelta(0.0, (float) $supply->fresh()->stock, 0.0001, 'eliminar la compra anulada no resta otra vez');
    }

    public function test_deleting_purchase_reverts_supplies(): void
    {
        $supply = $this->makeSupply();
        $purchase = $this->purchaseWithSupply($supply, 10);

        $this->assertTrue(app(PurchaseController::class)->delete($purchase->id)['success']);
        $this->assertEqualsWithDelta(0.0, (float) $supply->fresh()->stock, 0.0001);
        $this->assertSame(0, DB::connection('tenant')->table('purchase_supplies')->where('purchase_id', $purchase->id)->count());
    }

    // ---------------------------------------------------------------- guía 04 con pack

    public function test_dispatch_04_with_set_transfers_components(): void
    {
        $w2 = $this->secondWarehouse();
        DB::connection('tenant')->table('cat_transfer_reason_types')->where('id', '04')->update(['discount_stock' => 1]);
        $a = $this->makeItem(10);
        $set = $this->makeSet([[$a, 2]]);

        $dispatch = $this->makeDispatch($a, 1, [
            'transfer_reason_type_id' => '04',
            'delivery' => ['establishment_id' => $w2->establishment_id, 'address' => 'TEST'],
        ]);
        $dispatch->items()->get()->each->delete();
        $json = $this->itemJson($set);
        $json['is_set'] = true;
        $dispatch->items()->create(['item_id' => $set->id, 'item' => $json, 'quantity' => 3]);

        // La línea borrada (A x1) ya no cuenta: solo los 3 packs x 2
        $this->assertSame(4.0, $this->stock($a->id), 'origen');
        $this->assertSame(6.0, $this->stock($a->id, $w2->id), 'destino');
        $this->assertSame(0.0, $this->stock($set->id, $w2->id), 'el pack no se traslada');

        $dispatch->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(0.0, $this->stock($a->id, $w2->id));
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($a->id, 'almacén destino', $w2->id);
    }

    public function test_editing_dispatch_04_does_not_transfer_twice(): void
    {
        $w2 = $this->secondWarehouse();
        DB::connection('tenant')->table('cat_transfer_reason_types')->where('id', '04')->update(['discount_stock' => 1]);
        $item = $this->makeItem(10);

        $dispatch = $this->makeDispatch($item, 3, [
            'transfer_reason_type_id' => '04',
            'delivery' => ['establishment_id' => $w2->establishment_id, 'address' => 'TEST'],
        ]);

        // Edición de la guía vigente (Facturalo::update): borra y recrea las líneas
        $dispatch->items()->get()->each->delete();
        $this->assertSame(10.0, $this->stock($item->id));
        $dispatch->items()->create(['item_id' => $item->id, 'item' => $this->itemJson($item), 'quantity' => 4]);

        $this->assertSame(6.0, $this->stock($item->id));
        $this->assertSame(4.0, $this->stock($item->id, $w2->id));

        $dispatch->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertSame(0.0, $this->stock($item->id, $w2->id));
        $this->assertLedgerInSync($item->id);
        $this->assertLedgerInSync($item->id, 'almacén destino', $w2->id);
    }
}
