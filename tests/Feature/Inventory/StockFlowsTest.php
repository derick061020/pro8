<?php

namespace Tests\Feature\Inventory;

use App\Http\Controllers\Tenant\SaleNoteController;
use App\Imports\StockImport;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\PurchaseSettlement;
use App\Models\Tenant\SaleNoteItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Inventory\Http\Controllers\ReportKardexController;
use Modules\Inventory\Models\Devolution;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\InventoryConfiguration;
use Modules\Inventory\Services\StockMovementService;
use Modules\Order\Http\Controllers\OrderNoteController;
use Modules\Restaurant\Http\Controllers\OrderController as RestaurantOrderController;

/**
 * Flujos completos de inventario buscando descuadres entre item_warehouse.stock y el kardex.
 *
 * Cada test comprueba dos cosas:
 *  - el número de negocio esperado (lo que debería quedar en el almacén), y
 *  - el invariante stock = saldo del ledger = saldo del Reporte Kardex (assertLedgerInSync).
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Inventory/StockFlowsTest.php
 */
class StockFlowsTest extends TenantTestCase
{
    use LedgerHelpers;

    // ---------------------------------------------------------------- varios almacenes

    public function test_boleta_line_in_other_establishment_warehouse_moves_that_warehouse(): void
    {
        $w2 = $this->secondWarehouse();
        $item = $this->makeItem(10);
        $this->addStock($item, 10, $w2->id);

        $boleta = $this->makeBoletaFrom($item, 3, [], ['warehouse_id' => $w2->id]);
        $this->assertSame(10.0, $this->stock($item->id), 'el almacén del usuario no se toca');
        $this->assertSame(7.0, $this->stock($item->id, $w2->id), 'descuenta el almacén de la línea');

        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id, $w2->id), 'la anulación devuelve al mismo almacén');
        $this->assertLedgerInSync($item->id);
        $this->assertLedgerInSync($item->id, 'almacén 2', $w2->id);
    }

    public function test_sale_note_line_in_other_warehouse_and_annul(): void
    {
        $w2 = $this->secondWarehouse();
        $item = $this->makeItem(10);
        $this->addStock($item, 10, $w2->id);

        $sale_note = $this->makeSaleNote($item, 1);
        $sale_note->items()->first()->delete();
        $line = $this->lineFields($item, 4);
        $line['warehouse_id'] = $w2->id;
        $sale_note->items()->create($line);
        $this->assertSame(6.0, $this->stock($item->id, $w2->id));

        $this->assertTrue(app(SaleNoteController::class)->anulate($sale_note->id)['success']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertSame(10.0, $this->stock($item->id, $w2->id));
        $this->assertLedgerInSync($item->id);
        $this->assertLedgerInSync($item->id, 'almacén 2', $w2->id);
    }

    public function test_set_sold_from_other_warehouse_discounts_components_there(): void
    {
        $w2 = $this->secondWarehouse();
        $a = $this->makeItem(10);
        $this->addStock($a, 10, $w2->id);
        $set = $this->makeSet([[$a, 2]]);

        $boleta = $this->makeBoleta($a, 1);
        $boleta->items()->first()->delete();
        $line = $this->setLineFields($set, 1);
        $line['warehouse_id'] = $w2->id;
        $boleta->items()->create($line);

        $this->assertSame(10.0, $this->stock($a->id), 'el pack se vendió desde el almacén 2');
        $this->assertSame(8.0, $this->stock($a->id, $w2->id));
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($a->id, 'almacén 2', $w2->id);
    }

    public function test_set_in_order_note_and_sale_note_from_other_warehouse(): void
    {
        $w2 = $this->secondWarehouse();
        $a = $this->makeItem(10);
        $this->addStock($a, 10, $w2->id);
        $set = $this->makeSet([[$a, 2]]);

        $order_note = $this->makeOrderNote($a, 1);
        $order_note->items()->first()->delete();
        $line = $this->setLineFields($set, 1);
        $line['warehouse_id'] = $w2->id;
        $order_note->items()->create($line);

        $sale_note = $this->makeSaleNote($a, 1);
        $sale_note->items()->first()->delete();
        $sale_note->items()->create($line);

        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(6.0, $this->stock($a->id, $w2->id), 'pedido y NV descuentan el almacén de la línea');

        $order_note->refresh()->update(['state_type_id' => '11']);
        $this->assertTrue(app(SaleNoteController::class)->anulate($sale_note->id)['success']);
        $this->assertSame(10.0, $this->stock($a->id, $w2->id));
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($a->id, 'almacén 2', $w2->id);
    }

    public function test_transfer_between_warehouses_keeps_both_in_sync(): void
    {
        $w2 = $this->secondWarehouse();
        $item = $this->makeItem(10);

        $inventory = new Inventory();
        $inventory->type = 2;
        $inventory->description = 'Traslado';
        $inventory->item_id = $item->id;
        $inventory->warehouse_id = $this->warehouse->id;
        $inventory->warehouse_destination_id = $w2->id;
        $inventory->quantity = 4;
        $inventory->save();

        $this->assertSame(6.0, $this->stock($item->id));
        $this->assertSame(4.0, $this->stock($item->id, $w2->id));
        $this->assertLedgerInSync($item->id);
        $this->assertLedgerInSync($item->id, 'almacén destino', $w2->id);
    }

    public function test_purchase_into_other_warehouse_line_delete(): void
    {
        $w2 = $this->secondWarehouse();
        $item = $this->makeItem(0);

        $purchase = $this->makePurchase($item, 1);
        $purchase->items()->first()->delete();
        $line = $this->lineFields($item, 5, 5);
        $line['warehouse_id'] = $w2->id;
        $purchase->items()->create($line);
        $this->assertSame(5.0, $this->stock($item->id, $w2->id));

        $purchase->items()->first()->delete();
        $this->assertSame(0.0, $this->stock($item->id, $w2->id));
        $this->assertLedgerInSync($item->id);
        $this->assertLedgerInSync($item->id, 'almacén 2', $w2->id);
    }

    public function test_dispatch_04_transfer_between_establishments_and_void(): void
    {
        $w2 = $this->secondWarehouse();
        DB::connection('tenant')->table('cat_transfer_reason_types')->where('id', '04')->update(['discount_stock' => 1]);
        $item = $this->makeItem(10);

        $dispatch = $this->makeDispatch($item, 3, [
            'transfer_reason_type_id' => '04',
            'delivery' => ['establishment_id' => $w2->establishment_id, 'address' => 'TEST'],
        ]);
        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertSame(3.0, $this->stock($item->id, $w2->id));

        $dispatch->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertSame(0.0, $this->stock($item->id, $w2->id));
        $this->assertLedgerInSync($item->id);
        $this->assertLedgerInSync($item->id, 'almacén destino', $w2->id);
    }

    public function test_dispatch_04_rejected_edited_and_voided_restores_once(): void
    {
        $w2 = $this->secondWarehouse();
        DB::connection('tenant')->table('cat_transfer_reason_types')->where('id', '04')->update(['discount_stock' => 1]);
        $item = $this->makeItem(10);

        $dispatch = $this->makeDispatch($item, 3, [
            'transfer_reason_type_id' => '04',
            'delivery' => ['establishment_id' => $w2->establishment_id, 'address' => 'TEST'],
        ]);

        // SUNAT rechaza: el traslado vuelve
        $dispatch->refresh()->update(['state_type_id' => '09']);
        $this->assertSame(10.0, $this->stock($item->id));

        // Se corrige (Facturalo::update de guía: borra y recrea líneas) y vuelve a 01
        $dispatch->refresh()->update(['state_type_id' => '01']);
        $dispatch->items()->get()->each->delete();
        $dispatch->items()->create(['item_id' => $item->id, 'item' => $this->itemJson($item), 'quantity' => 3]);
        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertSame(3.0, $this->stock($item->id, $w2->id));

        // Se anula: debe revertir solo el traslado vigente (3), no también el ya revertido
        $dispatch->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id), 'origen');
        $this->assertSame(0.0, $this->stock($item->id, $w2->id), 'destino');
        $this->assertLedgerInSync($item->id);
        $this->assertLedgerInSync($item->id, 'almacén destino', $w2->id);
    }

    // ---------------------------------------------------------------- presentaciones

    public function test_presentation_sale_credit_note_and_void(): void
    {
        $item = $this->makeItem(100);

        $boleta = $this->makeBoleta($item, 1);
        $boleta->items()->first()->delete();
        $boleta->items()->create($this->presentationLine($item, 3, 12));
        $this->assertSame(64.0, $this->stock($item->id), '3 cajas x 12');

        $credit_note = $this->makeCreditNote($boleta, $item, 1, '07', $this->presentationLine($item, 1, 12));
        $this->assertSame(76.0, $this->stock($item->id), 'NC devuelve 1 caja x 12');

        $credit_note->items()->first()->delete();
        $this->assertSame(64.0, $this->stock($item->id));

        $boleta->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(100.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_presentation_purchase_and_line_delete(): void
    {
        $item = $this->makeItem(0);
        $purchase = $this->makePurchase($item, 1);
        $purchase->items()->first()->delete();

        $purchase->items()->create($this->presentationLine($item, 2, 6));
        $this->assertSame(12.0, $this->stock($item->id));

        $purchase->items()->first()->delete();
        $this->assertSame(0.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_order_note_edit_detects_presentation_change(): void
    {
        $item = $this->makeItem(100);
        $order_note = $this->makeOrderNote($item, 1);
        $order_note->items()->first()->delete();
        $line = $order_note->items()->create($this->presentationLine($item, 1, 12));
        $this->assertSame(88.0, $this->stock($item->id));

        $method = new \ReflectionMethod(OrderNoteController::class, 'orderNoteItemStockChanged');
        $method->setAccessible(true);
        $row = $this->presentationLine($item, 1, 6);

        // Misma cantidad y producto, otra presentación (caja x 6): el stock cambia de 12 a 6
        $this->assertTrue($method->invoke(app(OrderNoteController::class), $line, $row), 'cambio de presentación no detectado');
    }

    public function test_fractional_presentation_keeps_stock_equal_to_kardex(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 1);
        $boleta->items()->first()->delete();

        // 0.5 x 0.3333 = 0.16665 (5 decimales; las columnas guardan 4)
        foreach ([1, 2, 3] as $i) {
            $boleta->items()->create($this->presentationLine($item, 0.5, 0.3333));
        }
        $this->assertLedgerInSync($item->id, 'tras vender');

        $boleta->refresh()->update(['state_type_id' => '11']);
        $this->assertEqualsWithDelta(10.0, $this->stock($item->id), 0.00001);
        $this->assertLedgerInSync($item->id, 'tras anular');
    }

    public function test_quantity_with_more_than_four_decimals(): void
    {
        $item = $this->makeItem(10);

        // p. ej. API o balanza: 1.23455 (MySQL redondea la fila del kardex y el stock por separado)
        $this->makeBoleta($item, 1.23455);

        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- stock_control

    public function test_sale_rejected_by_stock_control_leaves_no_orphan_kardex(): void
    {
        InventoryConfiguration::query()->update(['stock_control' => 1]);
        $item = $this->makeItem(2);
        $rows = $this->kardexRows($item->id);

        try {
            // Sin transacción propia (cron, API, importación): la venta falla por falta de stock
            $this->makeBoleta($item, 5);
            $this->fail('stock_control debía rechazar la venta');
        } catch (\Exception $e) {
            $this->assertStringContainsString('no tiene suficiente stock', $e->getMessage());
        }

        $this->assertSame(2.0, $this->stock($item->id));
        $this->assertSame($rows, $this->kardexRows($item->id), 'quedó una fila de kardex sin movimiento de stock');
        $this->assertLedgerInSync($item->id);
    }

    public function test_reversals_are_never_blocked_by_stock_control(): void
    {
        InventoryConfiguration::query()->update(['stock_control' => 1]);
        $item = $this->makeItem(0);
        $purchase = $this->makePurchase($item, 5);
        $this->makeBoleta($item, 5);
        $this->assertSame(0.0, $this->stock($item->id));

        // Anular la compra con el stock ya vendido: el espejo no se bloquea
        app(StockMovementService::class)->reverse($purchase);

        $this->assertSame(-5.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- estados del CPE

    public function test_rejected_cpe_later_accepted_discounts_again(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        // Rechazada (09) por un error temporal y luego aceptada (05) al consultar el CDR / validación masiva
        $boleta->update(['state_type_id' => '09']);
        $this->assertSame(10.0, $this->stock($item->id));

        $boleta->refresh()->update(['state_type_id' => '05']);
        $this->assertSame(7.0, $this->stock($item->id), 'la venta quedó vigente: debe descontar otra vez');
        $this->assertLedgerInSync($item->id);
    }

    public function test_cpe_to_be_voided_then_voided_restores_once(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        foreach (['05', '13', '11'] as $state) {
            $boleta->refresh()->update(['state_type_id' => $state]);
        }
        $this->assertSame(10.0, $this->stock($item->id));

        $boleta->refresh()->forceFill(['total_canceled' => true])->save();
        $this->assertSame(10.0, $this->stock($item->id), 'un save posterior no vuelve a devolver');
        $this->assertLedgerInSync($item->id);
    }

    public function test_voided_cpe_rejected_by_sunat_goes_back_to_accepted(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        // Comunicación de baja: 05 -> 13 (por anular) -> SUNAT rechaza la baja -> vuelve a 05
        $boleta->update(['state_type_id' => '05']);
        $boleta->refresh()->update(['state_type_id' => '13']);
        $boleta->refresh()->update(['state_type_id' => '05']);

        $this->assertSame(7.0, $this->stock($item->id), 'la venta sigue vigente');
        $this->assertLedgerInSync($item->id);
    }

    public function test_rejected_credit_note_later_accepted_returns_again(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $credit_note = $this->makeCreditNote($boleta, $item, 3);
        $this->assertSame(10.0, $this->stock($item->id));

        $credit_note->update(['state_type_id' => '09']);
        $this->assertSame(7.0, $this->stock($item->id));

        $credit_note->refresh()->update(['state_type_id' => '05']);
        $this->assertSame(10.0, $this->stock($item->id), 'la NC quedó vigente: la mercadería volvió');
        $this->assertLedgerInSync($item->id);
    }

    public function test_debit_note_does_not_move_stock(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        // ND por intereses / penalidad: no sale mercadería
        $this->makeDebitNote($boleta, $item, 3);

        $this->assertSame(7.0, $this->stock($item->id), 'la ND no es una salida de mercadería');
        $this->assertLedgerInSync($item->id);
    }

    public function test_credit_note_and_void_of_same_cpe_restore_once(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $this->makeCreditNote($boleta, $item, 3);
        $this->assertSame(10.0, $this->stock($item->id));

        // Baja del CPE que ya tiene NC con devolución total
        $boleta->refresh()->update(['state_type_id' => '11']);

        $this->assertSame(10.0, $this->stock($item->id), 'la mercadería se devolvió una sola vez');
        $this->assertLedgerInSync($item->id);
    }

    public function test_same_item_in_two_lines_delete_one_reverses_only_that_line(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 2);
        $boleta->items()->create($this->lineFields($item, 3));
        $this->assertSame(5.0, $this->stock($item->id));

        $boleta->items()->orderBy('id')->first()->delete();
        $this->assertSame(7.0, $this->stock($item->id));

        $boleta->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_rejected_cpe_edited_while_rejected_then_accepted_discounts_once(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $boleta->update(['state_type_id' => '09']);
        $this->assertSame(10.0, $this->stock($item->id));

        // Edición real del rechazado (invoiceupdate reenvía 09): cambia las líneas, sigue en 09
        foreach ($boleta->refresh()->items as $line) {
            $line->delete();
        }
        $boleta->items()->create($this->lineFields($item, 2));
        $this->assertSame(8.0, $this->stock($item->id));

        // Aceptado: la línea borrada no vuelve a descontar, la nueva ya descontó
        $boleta->refresh()->update(['state_type_id' => '05']);
        $this->assertSame(8.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_voided_cpe_reactivated_counts_its_credit_note_again(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $this->makeCreditNote($boleta, $item, 1);
        $this->assertSame(8.0, $this->stock($item->id));

        $boleta->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id), 'anulado: ni la venta ni la NC cuentan');

        // Baja rechazada: el CPE vuelve a vigente con su NC
        $boleta->refresh()->update(['state_type_id' => '05']);
        $this->assertSame(8.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_credit_note_voided_after_its_cpe_does_not_move_again(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $credit_note = $this->makeCreditNote($boleta, $item, 3);

        $boleta->refresh()->update(['state_type_id' => '11']);
        $credit_note->refresh()->update(['state_type_id' => '11']);

        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_debit_note_line_delete_and_void_do_not_move_stock(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $debit_note = $this->makeDebitNote($boleta, $item, 3);
        $this->assertCount(0, $this->kardexOf($debit_note));

        $debit_note->items()->first()->delete();
        $debit_note->refresh()->update(['state_type_id' => '11']);

        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_delete_demo_documents_reverses_stock_before_removing_kardex(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $sale_note = $this->makeSaleNote($item, 2);
        $order_note = $this->makeOrderNote($item, 1);
        $this->makePurchase($item, 4);
        $this->assertSame(8.0, $this->stock($item->id));

        // Configuración > Eliminar documentos de prueba: borra el kardex de cada documento demo
        $controller = app(\App\Http\Controllers\Tenant\OptionController::class);
        $method = new \ReflectionMethod($controller, 'deleteInventoryKardex');
        $method->setAccessible(true);
        foreach ([$boleta, $sale_note, $order_note] as $record) {
            $method->invoke($controller, get_class($record), collect([$record]));
        }

        $this->assertSame(14.0, $this->stock($item->id), 'solo queda la compra');
        $this->assertCount(0, $this->kardexOf($boleta));
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- NV / pedido

    public function test_sale_note_edit_reusing_line_id(): void
    {
        $item = $this->makeItem(10);
        $sale_note = $this->makeSaleNote($item, 4);
        $line = $sale_note->items()->first();
        $line_id = $line->id;

        // SaleNoteController::storeWithData: borra las líneas y las recrea con firstOrNew(['id' => record_id])
        $line->delete();
        $new_line = SaleNoteItem::query()->firstOrNew(['id' => $line_id]);
        $new_line->fill($this->lineFields($item, 2));
        $new_line->sale_note_id = $sale_note->id;
        $new_line->save();
        $this->assertSame(8.0, $this->stock($item->id));

        $this->assertTrue(app(SaleNoteController::class)->anulate($sale_note->id)['success']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_order_note_to_sale_note_to_cpe_chain(): void
    {
        $item = $this->makeItem(10);
        $order_note = $this->makeOrderNote($item, 5);
        $sale_note = $this->makeSaleNote($item, 5, $order_note->id);
        $boleta = $this->makeBoletaFrom($item, 5, ['sale_note_id' => $sale_note->id, 'order_note_id' => $order_note->id]);
        $this->assertSame(5.0, $this->stock($item->id), 'solo descuenta el pedido');

        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(5.0, $this->stock($item->id));

        $this->assertTrue(app(SaleNoteController::class)->anulate($sale_note->id)['success']);
        $this->assertSame(5.0, $this->stock($item->id));

        $order_note->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_order_note_to_cpe_direct(): void
    {
        $item = $this->makeItem(10);
        $order_note = $this->makeOrderNote($item, 5);
        $boleta = $this->makeBoletaFrom($item, 5, ['order_note_id' => $order_note->id]);
        $this->assertSame(5.0, $this->stock($item->id));

        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(5.0, $this->stock($item->id), 'el CPE no devuelve lo que descontó el pedido');

        $order_note->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_order_note_set_line_delete_restores_components(): void
    {
        $a = $this->makeItem(10);
        $b = $this->makeItem(10);
        $set = $this->makeSet([[$a, 2], [$b, 1]]);

        $order_note = $this->makeOrderNote($a, 1);
        $order_note->items()->first()->delete();
        $order_note->items()->create($this->setLineFields($set, 3));
        $this->assertSame(4.0, $this->stock($a->id));
        $this->assertSame(7.0, $this->stock($b->id));

        $order_note->items()->first()->delete();
        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(10.0, $this->stock($b->id));
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($b->id);
    }

    // ---------------------------------------------------------------- guías

    /** Lo que hacen DocumentController::associateDispatchesToDocument y DispatchController::setDocumentId */
    protected function associateDispatch(Dispatch $dispatch, Document $document): void
    {
        $dispatch = Dispatch::findOrFail($dispatch->id);
        $dispatch->reference_document_id = $document->id;
        $dispatch->save();
    }

    public function test_dispatch_associated_to_existing_cpe_does_not_discount_twice(): void
    {
        $item = $this->makeItem(10);
        $dispatch = $this->makeDispatch($item, 3);
        $this->assertSame(7.0, $this->stock($item->id));

        // CPE desde varias guías (dispatches_relateds): se emite sin dispatch_id y descuenta;
        // luego se liga la guía al CPE
        $boleta = $this->makeBoleta($item, 3);
        $this->assertSame(4.0, $this->stock($item->id));
        $this->associateDispatch($dispatch, $boleta);

        $this->assertSame(7.0, $this->stock($item->id), 'la mercadería salió una vez (guía + CPE)');
        $this->assertLedgerInSync($item->id);

        // Anular la guía ya no devuelve nada; anular el CPE devuelve una vez
        $dispatch->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(7.0, $this->stock($item->id));
        $boleta->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_dispatch_associated_to_cpe_generated_from_it_keeps_discount(): void
    {
        $item = $this->makeItem(10);
        $dispatch = $this->makeDispatch($item, 3);

        // El CPE vino de la guía (informativo): la salida sigue siendo de la guía
        $boleta = $this->makeBoletaFrom($item, 3, ['dispatch_id' => $dispatch->id]);
        $this->associateDispatch($dispatch, $boleta);

        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_dispatch_with_set_discounts_components(): void
    {
        $a = $this->makeItem(10);
        $set = $this->makeSet([[$a, 2]]);

        $dispatch = $this->makeDispatch($a, 1);
        $dispatch->items()->get()->each->delete();
        $json = $this->itemJson($set);
        $json['is_set'] = true;
        $dispatch->items()->create(['item_id' => $set->id, 'item' => $json, 'quantity' => 3]);

        $this->assertSame(4.0, $this->stock($a->id), 'la guía del pack descuenta sus componentes');
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($set->id, 'pack');
    }

    public function test_dispatch_with_set_void_and_cpe_from_it(): void
    {
        $a = $this->makeItem(10);
        $b = $this->makeItem(10);
        $set = $this->makeSet([[$a, 2], [$b, 1]]);

        $dispatch = $this->makeDispatch($a, 1);
        $dispatch->items()->get()->each->delete();
        $json = $this->itemJson($set);
        $json['is_set'] = true;
        $dispatch->items()->create(['item_id' => $set->id, 'item' => $json, 'quantity' => 2]);
        $this->assertSame(6.0, $this->stock($a->id));
        $this->assertSame(8.0, $this->stock($b->id));

        // CPE desde la guía: informativo
        $boleta = $this->makeBoletaFrom($a, 1, ['dispatch_id' => $dispatch->id]);
        $boleta->items()->first()->delete();
        $boleta->items()->create($this->setLineFields($set, 2));
        $this->assertSame(6.0, $this->stock($a->id));

        $dispatch->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(10.0, $this->stock($b->id));
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($b->id);
    }

    public function test_dispatch_referencing_cpe_is_informative(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        $dispatch = $this->makeDispatch($item, 3, ['reference_document_id' => $boleta->id]);
        $this->assertSame(7.0, $this->stock($item->id), 'la guía del CPE no descuenta otra vez');

        $dispatch->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(7.0, $this->stock($item->id), 'anular la guía no devuelve la venta');
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- compras, liquidación, devolución

    public function test_purchase_edit_replace_line_and_void(): void
    {
        $item = $this->makeItem(10);
        $purchase = $this->makePurchase($item, 5);
        $this->assertSame(15.0, $this->stock($item->id));

        $purchase->items()->first()->delete();
        $purchase->items()->create($this->lineFields($item, 8, 5));
        $this->assertSame(18.0, $this->stock($item->id));

        app(StockMovementService::class)->reverse($purchase->fresh());
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    protected function makePurchaseSettlement($item, float $quantity): PurchaseSettlement
    {
        $supplier = $this->person('suppliers');
        $settlement = new PurchaseSettlement();
        $settlement->forceFill(array_merge($this->headerFields(), [
            'ubl_version' => '2.1',
            'operation_type_id' => '0101',
            'document_type_id' => '04',
            'series' => 'L999',
            'number' => random_int(100000, 999999),
            'supplier_id' => $supplier->id,
            'supplier' => ['id' => $supplier->id, 'name' => $supplier->name],
            'operation_data' => [],
        ]))->save();

        $line = $this->lineFields($item, $quantity, 5);
        unset($line['warehouse_id']);
        $settlement->items()->create($line);

        return $settlement->fresh();
    }

    public function test_purchase_settlement_line_delete_reverses_entry(): void
    {
        $item = $this->makeItem(10);
        $settlement = $this->makePurchaseSettlement($item, 6);
        $this->assertSame(16.0, $this->stock($item->id));

        $settlement->items()->first()->delete();
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_purchase_settlement_rejected_or_voided_reverses_entry(): void
    {
        $item = $this->makeItem(10);
        $settlement = $this->makePurchaseSettlement($item, 6);
        $this->assertSame(16.0, $this->stock($item->id));

        // La liquidación (04) es un CPE: SUNAT puede rechazarla o se puede dar de baja
        $settlement->update(['state_type_id' => '09']);

        $this->assertSame(10.0, $this->stock($item->id), 'la compra no existe: no ingresó mercadería');
        $this->assertLedgerInSync($item->id);
    }

    public function test_purchase_settlement_rejected_then_accepted_enters_again(): void
    {
        $item = $this->makeItem(10);
        $settlement = $this->makePurchaseSettlement($item, 6);

        $settlement->update(['state_type_id' => '09']);
        $settlement->refresh()->update(['state_type_id' => '05']);
        $this->assertSame(16.0, $this->stock($item->id));

        // Rechazo -> anulación no revierte dos veces
        $settlement->refresh()->update(['state_type_id' => '09']);
        $settlement->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_devolution_discounts_stock_and_report_matches(): void
    {
        $item = $this->makeItem(10);

        $devolution = new Devolution();
        $devolution->forceFill([
            'user_id' => $this->user->id,
            'external_id' => Str::uuid()->toString(),
            'establishment_id' => $this->user->establishment_id,
            'soap_type_id' => '01',
            'state_type_id' => '01',
            'prefix' => 'DV',
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'devolution_reason_id' => DB::connection('tenant')->table('devolution_reasons')->value('id') ?: 1,
            'observation' => 'TEST',
        ])->save();
        $devolution->items()->create(['item_id' => $item->id, 'item' => $this->itemJson($item), 'quantity' => 2]);

        $this->assertSame(8.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- inventario manual y otros escritores

    public function test_manual_movements_and_transactions(): void
    {
        $item = $this->makeItem(10);
        $create = function (?int $type, float $quantity, ?int $transaction = null) use ($item) {
            $inventory = new Inventory();
            $inventory->type = $type;
            $inventory->description = 'TEST';
            $inventory->item_id = $item->id;
            $inventory->warehouse_id = $this->warehouse->id;
            $inventory->quantity = $quantity;
            $inventory->inventory_transaction_id = $transaction;
            $inventory->save();
        };

        $create(1, 5);          // ingreso
        $create(3, 2);          // salida
        $create(null, 1, 28);   // ajuste por diferencia (output)
        $create(null, 4, 16);   // inventario inicial (input)

        $this->assertSame(16.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_stock_import_real_stock_keeps_kardex(): void
    {
        $item = $this->makeItem(10);
        request()->merge(['warehouse_id' => $this->warehouse->id]);

        foreach ([4, 12] as $real) {
            (new StockImport())->collection(collect([['codigo', 'stock'], [$item->internal_id, $real]]));
            $this->assertSame((float) $real, $this->stock($item->id));
            $this->assertLedgerInSync($item->id, "stock real $real");
        }
    }

    public function test_real_stock_adjustment_sets_report_balance_even_with_desynced_history(): void
    {
        $item = $this->makeItem(10);
        // Historial antiguo descuadrado: stock en BD distinto a la suma del kardex
        DB::connection('tenant')->table('item_warehouse')
            ->where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)
            ->update(['stock' => 20]);

        app(StockMovementService::class)->adjustToRealStock($item->id, $this->warehouse->id, 654);

        $this->assertSame(654.0, $this->stock($item->id));
        $this->assertEqualsWithDelta(654, $this->reportControllerBalance($item->id), 0.00001, 'el saldo del kardex no quedó en el stock real indicado');
        $this->assertEqualsWithDelta(654, $this->reportControllerBalance($item->id, null, date('Y-m-d', strtotime('+1 day'))), 0.00001, 'saldo inicial del rango');
    }

    public function test_real_stock_adjustment_with_all_warehouses_replaces_only_its_warehouse(): void
    {
        $item = $this->makeItem(10);
        $other = $this->secondWarehouse();
        $this->addStock($item, 5, $other->id);
        DB::connection('tenant')->table('item_warehouse')
            ->where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)
            ->update(['stock' => 21]);

        app(StockMovementService::class)->adjustToRealStock($item->id, $this->warehouse->id, 8888);

        // Mismo camino que ReportKardexController@records con "Todos"
        $controller = app(ReportKardexController::class);
        $method = new \ReflectionMethod(ReportKardexController::class, 'getDataRecords');
        $method->setAccessible(true);
        $request = Request::create('/', 'GET', ['item_id' => $item->id, 'warehouse_id' => 'all']);

        $balance = 0;
        $warehouse_balances = [];
        foreach ($method->invoke($controller, $request)->get() as $row) {
            $row->getKardexReportCollection($balance, 'all', $warehouse_balances);
        }

        $this->assertEqualsWithDelta(8888 + 5, $balance, 0.00001, 'el ajuste en "Todos" debe reemplazar solo el saldo de su almacén');
    }

    public function test_restaurant_order_status_discount_goes_through_kardex(): void
    {
        $item = $this->makeItem(10);
        $item_warehouse_id = DB::connection('tenant')->table('item_warehouse')
            ->where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)->value('id');

        // Restaurant > pedidos: pasar a estado 3 descuenta los insumos/productos
        app(RestaurantOrderController::class)->updateStatusOrders(new Request([
            'record' => ['id' => 0, 'status_order_id' => 3],
            'discount' => [['id' => $item_warehouse_id, 'cantidad' => 2]],
        ]));

        $this->assertSame(8.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id, 'el descuento del restaurante no dejó kardex');
    }

    // ---------------------------------------------------------------- reporte

    public function test_report_with_date_filter_matches_stock(): void
    {
        $item = $this->makeItem(10);
        $this->makePurchase($item, 5);
        $sale_note = $this->makeSaleNote($item, 2);
        $this->makeBoletaFrom($item, 2, ['sale_note_id' => $sale_note->id]);

        // Historial de ayer: todo lo anterior
        DB::connection('tenant')->table('inventory_kardex')->where('item_id', $item->id)
            ->update(['date_of_issue' => date('Y-m-d', strtotime('-1 day'))]);

        $this->makeBoleta($item, 4);
        $this->assertSame(9.0, $this->stock($item->id));

        $this->assertEqualsWithDelta(9.0, $this->reportControllerBalance($item->id, null, date('Y-m-d')), 0.00001, 'saldo anterior + movimientos de hoy');
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- documentos anteriores al ledger

    public function test_legacy_rejected_cpe_edited_does_not_restore_twice(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $this->makeLegacy($boleta);

        // Rechazado: devuelve 3 (espejo de filas antiguas, sin línea)
        $boleta->update(['state_type_id' => '09']);
        $this->assertSame(10.0, $this->stock($item->id));

        // Edición del rechazado (invoiceupdate reenvía 09): borra y recrea las líneas
        foreach ($boleta->refresh()->items as $line) {
            $line->delete();
        }
        $this->assertSame(10.0, $this->stock($item->id), 'la línea ya se devolvió con el rechazo');
        $this->assertLedgerInSync($item->id);
    }
}
