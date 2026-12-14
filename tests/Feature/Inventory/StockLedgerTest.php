<?php

namespace Tests\Feature\Inventory;

use App\Console\Commands\RegularizeStockKardexCommand;
use App\Http\Controllers\Tenant\SaleNoteController;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemSet;
use App\Models\Tenant\Note;
use App\Models\Tenant\SaleNote;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Inventory\Models\InventoryKardex;
use Modules\Order\Http\Controllers\OrderNoteController;
use Modules\Order\Models\OrderNoteItem;

/**
 * Ledger de stock: cada fila de kardex guarda si movió stock (affects_stock) y su línea (line_id).
 * Invariante: item_warehouse.stock = SUM(quantity WHERE affects_stock) y el saldo del
 * Reporte Kardex = ese mismo valor.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Inventory
 */
class StockLedgerTest extends TenantTestCase
{
    use LedgerHelpers;

    // ---------------------------------------------------------------- tests

    public function test_rows_store_affects_stock_and_line(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        $rows = $this->kardexOf($boleta);
        $this->assertCount(1, $rows);
        $this->assertSame(1, (int) $rows[0]->affects_stock);
        $this->assertSame((int) $boleta->items->first()->id, (int) $rows[0]->line_id);

        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_cpe_from_sale_note_is_informative_and_report_matches_stock(): void
    {
        $item = $this->makeItem(10);
        $sale_note = $this->makeSaleNote($item, 4);
        $this->assertSame(6.0, $this->stock($item->id));

        $boleta = $this->makeBoletaFrom($item, 4, ['sale_note_id' => $sale_note->id]);

        $this->assertSame(6.0, $this->stock($item->id), 'el CPE desde NV no descuenta otra vez');
        $this->assertSame(0, (int) $this->kardexOf($boleta)->first()->affects_stock);
        $this->assertLedgerInSync($item->id);
    }

    public function test_empty_sale_notes_relateds_no_longer_skips_stock(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoletaFrom($item, 2, ['sale_notes_relateds' => []]);

        $this->assertNull($boleta->getRawOriginal('sale_notes_relateds'));
        $this->assertSame(8.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_rejected_cpe_edited_does_not_restore_lines_twice(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        // SUNAT rechaza: devuelve 3
        $boleta->update(['state_type_id' => '09']);
        $this->assertSame(10.0, $this->stock($item->id));

        // Se corrige y reenvía (Facturalo::update): vuelve a 01, borra y recrea las líneas
        $boleta->refresh()->update(['state_type_id' => '01']);
        foreach ($boleta->items as $line) {
            $line->delete();
        }
        $this->assertSame(10.0, $this->stock($item->id), 'la línea ya estaba revertida por el rechazo');

        $boleta->items()->create($this->lineFields($item, 2));
        $this->assertSame(8.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_void_document_mirrors_and_is_idempotent(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));

        // 09 -> 11, o un save posterior, no vuelve a devolver
        $boleta->refresh()->update(['state_type_id' => '09']);
        $boleta->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_void_cpe_from_sale_note_does_not_restore_stock(): void
    {
        $item = $this->makeItem(10);
        $sale_note = $this->makeSaleNote($item, 4);
        $boleta = $this->makeBoletaFrom($item, 4, ['sale_note_id' => $sale_note->id]);

        $boleta->update(['state_type_id' => '11']);

        $this->assertSame(6.0, $this->stock($item->id), 'el stock lo movió la NV, que sigue vigente');
        $this->assertLedgerInSync($item->id);
    }

    public function test_editing_cpe_lines_reverses_exactly_what_each_line_moved(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        // Edición (Facturalo::update): borra y recrea las líneas
        foreach ($boleta->items as $line) {
            $line->delete();
        }
        $this->assertSame(10.0, $this->stock($item->id));

        $boleta->items()->create($this->lineFields($item, 5));
        $this->assertSame(5.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_annul_sale_note_from_order_note_keeps_stock(): void
    {
        $item = $this->makeItem(20);
        $order_note = $this->makeOrderNote($item, 4);
        $sale_note = $this->makeSaleNote($item, 4, $order_note->id);
        $this->assertSame(16.0, $this->stock($item->id));

        $result = app(SaleNoteController::class)->anulate($sale_note->id);

        $this->assertTrue($result['success'], $result['message'] ?? '');
        $this->assertSame(16.0, $this->stock($item->id), 'el stock lo movió el pedido, que sigue vigente');
        $this->assertLedgerInSync($item->id);
    }

    public function test_annul_sale_note_twice_restores_once(): void
    {
        $item = $this->makeItem(10);
        $sale_note = $this->makeSaleNote($item, 4);
        $controller = app(SaleNoteController::class);

        $this->assertTrue($controller->anulate($sale_note->id)['success']);
        $this->assertSame(10.0, $this->stock($item->id));

        $this->assertFalse($controller->anulate($sale_note->id)['success']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertSame('11', SaleNote::find($sale_note->id)->state_type_id);
        $this->assertLedgerInSync($item->id);
    }

    public function test_order_note_void_and_line_delete_mirror_creation(): void
    {
        $item = $this->makeItem(10);
        $order_note = $this->makeOrderNote($item, 3);
        $this->assertSame(7.0, $this->stock($item->id));

        $order_note->items()->first()->delete();
        $this->assertSame(10.0, $this->stock($item->id));

        $order_note->items()->create($this->lineFields($item, 2));
        $this->assertSame(8.0, $this->stock($item->id));

        $order_note->refresh()->update(['state_type_id' => '11']);
        $order_note->refresh()->update(['state_type_id' => '09']);
        $this->assertSame(10.0, $this->stock($item->id), 'anular el pedido devuelve una sola vez');
        $this->assertLedgerInSync($item->id);
    }

    public function test_delete_boleta_reverses_and_removes_its_kardex(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);

        $boleta->delete();

        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertCount(0, $this->kardexOf($boleta));
        $this->assertLedgerInSync($item->id);
    }

    public function test_regularize_command_finds_no_differences_after_flows(): void
    {
        $item = $this->makeItem(10);
        $order_note = $this->makeOrderNote($item, 2);
        $this->makeSaleNote($item, 2, $order_note->id);
        $sale_note = $this->makeSaleNote($item, 1);
        $this->makeBoletaFrom($item, 1, ['sale_note_id' => $sale_note->id]);
        $this->makePurchase($item, 5);

        $differences = app(RegularizeStockKardexCommand::class)->differences($this->warehouse->id)
            ->where('item_id', $item->id);

        $this->assertCount(0, $differences);
        $this->assertSame(12.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- notas de crédito

    public function test_credit_note_line_delete_reverses_the_entry(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $credit_note = $this->makeCreditNote($boleta, $item, 3);
        $this->assertSame(10.0, $this->stock($item->id), 'la NC devuelve la mercadería');

        // Antes: al borrar la línea de la NC sumaba otra vez (+3)
        $credit_note->items()->first()->delete();

        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_credit_note_without_goods_never_moves_stock(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $credit_note = $this->makeCreditNote($boleta, $item, 3, '04');

        $this->assertSame(7.0, $this->stock($item->id), 'descuento global: no devuelve mercadería');
        $this->assertCount(0, $this->kardexOf($credit_note));

        // Antes: al borrar la línea sumaba +3 aunque nunca se movió nada
        $credit_note->items()->first()->delete();

        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_void_credit_note_reverses_its_entry_once(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $credit_note = $this->makeCreditNote($boleta, $item, 3);

        $credit_note->update(['state_type_id' => '11']);
        $this->assertSame(7.0, $this->stock($item->id));

        $credit_note->refresh()->update(['state_type_id' => '05']);
        $credit_note->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(7.0, $this->stock($item->id), 'una segunda anulación no resta otra vez');
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- filas anteriores al ledger

    public function test_legacy_boleta_void_restores_once(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $this->makeLegacy($boleta);

        $boleta->update(['state_type_id' => '11']);

        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_legacy_boleta_line_delete_uses_previous_logic(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $this->makeLegacy($boleta);

        $boleta->items()->first()->delete();

        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_legacy_credit_note_line_delete_subtracts(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $credit_note = $this->makeCreditNote($boleta, $item, 3);
        $this->makeLegacy($credit_note);

        $credit_note->items()->first()->delete();

        $this->assertSame(7.0, $this->stock($item->id), 'NC antigua: borrar su línea resta lo que sumó');
        $this->assertLedgerInSync($item->id);
    }

    public function test_legacy_cpe_from_sale_note_with_empty_relateds_stays_informative(): void
    {
        $item = $this->makeItem(10);
        $boleta = $this->makeBoleta($item, 3);
        $this->assertSame(7.0, $this->stock($item->id));

        // Fila antigua de un CPE con sale_notes_relateds = '[]': en su día no descontó stock
        DB::connection('tenant')->table('documents')->where('id', $boleta->id)->update(['sale_notes_relateds' => '[]']);
        DB::connection('tenant')->table('item_warehouse')->where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)->update(['stock' => 10]);
        $this->makeLegacy($boleta);

        $this->assertLedgerInSync($item->id);

        Document::find($boleta->id)->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id), 'no devuelve lo que nunca descontó');
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- sets (packs)

    public function test_set_line_delete_reverses_components_even_if_set_changed(): void
    {
        $a = $this->makeItem(10);
        $b = $this->makeItem(10);
        $c = $this->makeItem(10);
        $set = $this->makeSet([[$a, 2], [$b, 1]]);

        $boleta = $this->makeBoleta($a, 1);
        $boleta->items()->first()->delete();
        $boleta->items()->create($this->setLineFields($set, 2));
        $this->assertSame(6.0, $this->stock($a->id));
        $this->assertSame(8.0, $this->stock($b->id));

        // Se cambia el pack en el catálogo después de vender: B sale, entra C
        ItemSet::where('item_id', $set->id)->where('individual_item_id', $b->id)->delete();
        ItemSet::create(['item_id' => $set->id, 'individual_item_id' => $c->id, 'quantity' => 5]);

        // Antes: devolvía según el pack actual (A y C)
        $boleta->items()->first()->delete();

        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(10.0, $this->stock($b->id), 'devuelve el componente que se descontó');
        $this->assertSame(10.0, $this->stock($c->id), 'no toca un componente que no se descontó');
        foreach ([$a, $b, $c] as $component) {
            $this->assertLedgerInSync($component->id);
        }
    }

    public function test_void_boleta_with_set_restores_components(): void
    {
        $a = $this->makeItem(10);
        $b = $this->makeItem(10);
        $set = $this->makeSet([[$a, 2], [$b, 3]]);

        $boleta = $this->makeBoleta($a, 1);
        $boleta->items()->first()->delete();
        $boleta->items()->create($this->setLineFields($set, 1));
        $this->assertSame(8.0, $this->stock($a->id));
        $this->assertSame(7.0, $this->stock($b->id));

        $boleta->refresh()->update(['state_type_id' => '11']);

        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(10.0, $this->stock($b->id));
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($b->id);
    }

    public function test_annul_sale_note_with_set_restores_components(): void
    {
        $a = $this->makeItem(10);
        $b = $this->makeItem(10);
        $set = $this->makeSet([[$a, 1], [$b, 2]]);

        $sale_note = $this->makeSaleNote($a, 1);
        $sale_note->items()->first()->delete();
        $sale_note->items()->create($this->setLineFields($set, 2));
        $this->assertSame(8.0, $this->stock($a->id));
        $this->assertSame(6.0, $this->stock($b->id));

        $this->assertTrue(app(SaleNoteController::class)->anulate($sale_note->id)['success']);

        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(10.0, $this->stock($b->id));
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($b->id);
    }

    // ---------------------------------------------------------------- guía <-> CPE

    public function test_dispatch_and_cpe_from_dispatch_restore_once(): void
    {
        $item = $this->makeItem(10);
        $dispatch = $this->makeDispatch($item, 3);
        $this->assertSame(7.0, $this->stock($item->id), 'la guía de venta descuenta');

        $boleta = $this->makeBoletaFrom($item, 3, ['dispatch_id' => $dispatch->id]);
        $this->assertSame(7.0, $this->stock($item->id), 'el CPE desde la guía no descuenta otra vez');
        $this->assertSame(0, (int) $this->kardexOf($boleta)->first()->affects_stock);

        // Anular el CPE no devuelve: el stock lo movió la guía
        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(7.0, $this->stock($item->id));

        // Anular la guía devuelve una sola vez (también 09 -> 11)
        $dispatch->refresh()->update(['state_type_id' => '09']);
        $this->assertSame(10.0, $this->stock($item->id));
        $dispatch->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_legacy_cpe_voided_before_dispatch_is_not_restored_twice(): void
    {
        $item = $this->makeItem(10);
        $dispatch = $this->makeDispatch($item, 3);
        $boleta = $this->makeBoletaFrom($item, 3, ['dispatch_id' => $dispatch->id]);

        // Antes del ledger, anular el CPE devolvía el stock de la guía (fila +3 con affects NULL)
        $this->makeLegacy($dispatch);
        $this->makeLegacy($boleta);
        DB::connection('tenant')->table('documents')->where('id', $boleta->id)->update(['state_type_id' => '11']);
        $boleta->inventory_kardex()->create([
            'date_of_issue' => date('Y-m-d'), 'item_id' => $item->id, 'warehouse_id' => $this->warehouse->id, 'quantity' => 3,
        ]);
        DB::connection('tenant')->table('item_warehouse')->where('item_id', $item->id)->where('warehouse_id', $this->warehouse->id)->update(['stock' => 10]);

        $dispatch->refresh()->update(['state_type_id' => '11']);

        $this->assertSame(10.0, $this->stock($item->id), 'la guía no devuelve otra vez');
    }

    public function test_dispatch_rejected_by_sunat_saved_through_model_restores_stock(): void
    {
        $item = $this->makeItem(10);
        $dispatch = $this->makeDispatch($item, 3);
        $this->assertSame(7.0, $this->stock($item->id));

        // Lo que hace ServiceDispatchController::statusTicket al recibir el rechazo (codRespuesta 99)
        Dispatch::findOrFail($dispatch->id)->forceFill([
            'state_type_id' => '09',
            'qr_url' => null,
            'has_cdr' => false,
            'sunat_error_response' => ['codigo' => '2571', 'descripcion' => 'Error de sunat', 'mensaje' => 'rechazo'],
            'soap_shipping_response' => ['sent' => true, 'code' => '2571', 'description' => 'rechazo', 'notes' => []],
        ])->save();

        $this->assertSame(10.0, $this->stock($item->id), 'el rechazo devuelve lo que descontó la guía');
        $this->assertLedgerInSync($item->id);

        // Los JSON se guardan una sola vez codificados (cast array / mutador)
        $raw = DB::connection('tenant')->table('dispatches')->where('id', $dispatch->id)->first();
        $this->assertSame('2571', json_decode($raw->sunat_error_response)->codigo);
        $this->assertSame('2571', json_decode($raw->soap_shipping_response)->code);
    }

    public function test_dispatch_line_delete_returns_stock(): void
    {
        $item = $this->makeItem(10);
        $dispatch = $this->makeDispatch($item, 4);
        $this->assertSame(6.0, $this->stock($item->id));

        $dispatch->items()->first()->delete();

        $this->assertSame(10.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    // ---------------------------------------------------------------- pedido

    public function test_order_note_edit_detects_lines_that_change_stock(): void
    {
        $item = $this->makeItem(10);
        $other = $this->makeItem(10);
        $order_note = $this->makeOrderNote($item, 3);
        /** @var OrderNoteItem $line */
        $line = $order_note->items()->first();

        $changed = function (array $row) use ($line) {
            $method = new \ReflectionMethod(OrderNoteController::class, 'orderNoteItemStockChanged');
            $method->setAccessible(true);
            return $method->invoke(app(OrderNoteController::class), $line, $row);
        };

        $this->assertFalse($changed(['item_id' => $item->id, 'quantity' => 3, 'warehouse_id' => $this->warehouse->id, 'unit_price' => 99]));
        $this->assertTrue($changed(['item_id' => $item->id, 'quantity' => 5]));
        $this->assertTrue($changed(['item_id' => $other->id, 'quantity' => 3]));

        // Lo que hace update() al detectar el cambio: reemplaza la línea
        $line->delete();
        $order_note->items()->create($this->lineFields($item, 5));
        $this->assertSame(5.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_order_note_back_to_active_discounts_again(): void
    {
        $item = $this->makeItem(10);
        $order_note = $this->makeOrderNote($item, 3);
        $controller = app(OrderNoteController::class);

        // Desplegable de estado del listado: Rechazado y de vuelta a Registrado, dos veces
        foreach ([1, 2] as $round) {
            $controller->updateStateType('09', $order_note->id);
            $this->assertSame(10.0, $this->stock($item->id), "rechazado devuelve (vuelta $round)");

            $controller->updateStateType('01', $order_note->id);
            $this->assertSame(7.0, $this->stock($item->id), "vigente vuelve a descontar (vuelta $round)");
        }

        // Pasar a vigente estando vigente no descuenta otra vez
        $controller->updateStateType('05', $order_note->id);
        $this->assertSame(7.0, $this->stock($item->id));
        $this->assertLedgerInSync($item->id);
    }

    public function test_voided_order_note_edited_back_to_active_only_reapplies_existing_lines(): void
    {
        $a = $this->makeItem(10);
        $b = $this->makeItem(10);
        $order_note = $this->makeOrderNote($a, 3);
        $order_note->items()->create($this->lineFields($b, 4));
        $this->assertSame(6.0, $this->stock($b->id));

        $order_note->refresh()->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->stock($a->id));
        $this->assertSame(10.0, $this->stock($b->id));

        // Edición (OrderNoteController::update): se quita la línea de A y el pedido vuelve a 01
        $order_note->items()->where('item_id', $a->id)->first()->delete();
        $order_note->refresh()->update(['state_type_id' => '01']);

        $this->assertSame(10.0, $this->stock($a->id), 'la línea borrada no vuelve a descontar');
        $this->assertSame(6.0, $this->stock($b->id), 'la línea que sigue vuelve a descontar');
        $this->assertLedgerInSync($a->id);
        $this->assertLedgerInSync($b->id);
    }
}
