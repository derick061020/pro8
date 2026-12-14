<?php

namespace Tests\Feature\Inventory;

use App\Models\Tenant\Person;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Modules\Inventory\Http\Controllers\DevolutionController;
use Modules\Inventory\Http\Controllers\InventoryController;
use Modules\Inventory\Http\Requests\DevolutionRequest;
use Modules\Inventory\Imports\ItemLotsGroupImport;
use Modules\Inventory\Imports\TransfersImport;
use Modules\Inventory\Models\Devolution;
use Modules\Inventory\Models\DevolutionReason;

/**
 * Hallazgos de QA del menú Inventario (nov-2026): devolución a proveedor, importaciones
 * que ocultaban errores y motivos repetidos.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Inventory/InventoryQaFixesTest.php
 */
class InventoryQaFixesTest extends TenantTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        // createPdf escribe el PDF de la devolución en el disco del tenant
        Storage::fake('tenant');
    }

    private function devolutionPayload(array $items, array $extra = []): array
    {
        $supplier = $this->person('suppliers');

        return array_merge([
            'prefix' => 'DV',
            'establishment_id' => $this->user->establishment_id,
            'date_of_issue' => date('Y-m-d'),
            'time_of_issue' => date('H:i:s'),
            'devolution_reason_id' => DevolutionReason::query()->value('id'),
            'observation' => 'TEST QA',
            'supplier_id' => $supplier->id,
            'purchase_id' => null,
            'items' => $items,
        ], $extra);
    }

    private function devolutionLine($item, float $quantity): array
    {
        return [
            'item_id' => $item->id,
            'item' => $this->itemJson($item),
            'quantity' => $quantity,
        ];
    }

    private function storeDevolution(array $payload): array
    {
        return app(DevolutionController::class)->store(new DevolutionRequest($payload));
    }

    private function rulesPass(array $payload): bool
    {
        $request = new DevolutionRequest($payload);

        return Validator::make($payload, $request->rules())->passes();
    }

    public function test_devolution_saves_supplier_and_purchase_and_discounts_stock()
    {
        $item = $this->makeItem(10);
        $purchase = $this->makePurchase($item, 1);

        $res = $this->storeDevolution($this->devolutionPayload([$this->devolutionLine($item, 3)], [
            'supplier_id' => $purchase->supplier_id,
            'purchase_id' => $purchase->id,
        ]));

        $this->assertTrue($res['success'], $res['message'] ?? '');
        $devolution = Devolution::findOrFail($res['data']['id']);
        $this->assertSame((int) $purchase->supplier_id, (int) $devolution->supplier_id);
        $this->assertSame((int) $purchase->id, (int) $devolution->purchase_id);
        $this->assertNotNull($devolution->supplier);
        $this->assertSame($purchase->number_full, $devolution->purchase->number_full);
        $this->assertEqualsWithDelta(10 + 1 - 3, $this->stock($item->id), 0.0001);
        $this->assertStockMatchesKardex($item->id);
    }

    public function test_devolution_rejects_more_than_stock()
    {
        $item = $this->makeItem(2);
        $before = Devolution::count();

        $res = $this->storeDevolution($this->devolutionPayload([$this->devolutionLine($item, 5)]));

        $this->assertFalse($res['success']);
        $this->assertStringContainsString('Stock insuficiente', $res['message']);
        $this->assertSame($before, Devolution::count());
        $this->assertEqualsWithDelta(2, $this->stock($item->id), 0.0001);
    }

    public function test_devolution_stock_check_sums_repeated_lines()
    {
        $item = $this->makeItem(4);

        $res = $this->storeDevolution($this->devolutionPayload([
            $this->devolutionLine($item, 3),
            $this->devolutionLine($item, 3),
        ]));

        $this->assertFalse($res['success']);
        $this->assertEqualsWithDelta(4, $this->stock($item->id), 0.0001);
    }

    public function test_devolution_requires_supplier_and_purchase_of_that_supplier()
    {
        $item = $this->makeItem(5);
        $purchase = $this->makePurchase($item, 1);
        $line = [$this->devolutionLine($item, 1)];

        $this->assertFalse($this->rulesPass($this->devolutionPayload($line, ['supplier_id' => null])));

        $customer = $this->person('customers');
        $this->assertFalse($this->rulesPass($this->devolutionPayload($line, ['supplier_id' => $customer->id])));

        $other_supplier = Person::where('type', 'suppliers')->where('id', '!=', $purchase->supplier_id)->first();
        if ($other_supplier) {
            $this->assertFalse($this->rulesPass($this->devolutionPayload($line, [
                'supplier_id' => $other_supplier->id,
                'purchase_id' => $purchase->id,
            ])));
        }

        $this->assertTrue($this->rulesPass($this->devolutionPayload($line, [
            'supplier_id' => $purchase->supplier_id,
            'purchase_id' => $purchase->id,
        ])));

        $purchase->forceFill(['state_type_id' => '11'])->save();
        $this->assertFalse($this->rulesPass($this->devolutionPayload($line, [
            'supplier_id' => $purchase->supplier_id,
            'purchase_id' => $purchase->id,
        ])), 'una compra anulada no se puede asociar');
    }

    public function test_supplier_purchases_lists_only_that_supplier_and_not_voided()
    {
        $item = $this->makeItem(0);
        $purchase = $this->makePurchase($item, 1);
        $voided = $this->makePurchase($item, 1);
        $voided->forceFill(['state_type_id' => '11'])->save();

        $request = request()->duplicate(['supplier_id' => $purchase->supplier_id]);
        $ids = collect(app(DevolutionController::class)->supplierPurchases($request)['purchases'])->pluck('id');

        $this->assertTrue($ids->contains($purchase->id));
        $this->assertFalse($ids->contains($voided->id));
    }

    public function test_input_reasons_are_not_repeated()
    {
        $names = app(InventoryController::class)->optionsInventoryTransaction('input')
            ->map(function ($row) {
                return mb_strtolower(trim($row->name));
            });

        $this->assertSame($names->count(), $names->unique()->count());
        $this->assertTrue($names->contains('ingreso temporal'));
    }

    public function test_lots_import_reports_missing_and_non_lot_items()
    {
        $plain = $this->makeItem(0);
        request()->merge(['warehouse_id' => $this->warehouse->id]);

        $import = new ItemLotsGroupImport();
        $import->collection(new Collection([
            ['codigo', 'lote', 'stock', 'vencimiento'],
            ['NO-EXISTE-' . uniqid(), 'L1', 5, 45000],
            [$plain->internal_id, 'L2', 5, 45000],
        ]));

        $data = $import->getData();
        $this->assertSame(2, $data['total']);
        $this->assertSame(0, $data['registered']);
        $this->assertCount(2, $data['errors']);
        $this->assertStringContainsString('no existe', $data['errors'][0]);
        $this->assertStringContainsString('no maneja lotes', $data['errors'][1]);
    }

    public function test_transfers_import_reports_skipped_rows()
    {
        $establishment = $this->user->establishment;
        $has_series = DB::connection('tenant')->table('series')
            ->where('establishment_id', $establishment->id)
            ->where('document_type_id', 'U4')
            ->exists();
        if (!$has_series) {
            $this->markTestSkipped('El establecimiento del tenant no tiene serie U4');
        }

        $import = (new TransfersImport())->setDocumentTypeId('U4');
        $import->collection(new Collection([
            ['producto', 'origen', 'destino', 'cantidad'],
            ['NO-EXISTE-' . uniqid(), $establishment->code, $establishment->code, 1],
            ['X', 'SUC-INEXISTENTE', $establishment->code, 1],
            ['', '', '', null],
        ]));

        $errors = $import->getData();
        $this->assertSame(0, $import->getRegistered());
        $this->assertCount(2, $errors, implode(' | ', (array) $errors));
        $this->assertStringContainsString('No existe el producto', $errors[0]);
        $this->assertStringContainsString('sucursal de origen', $errors[1]);
    }
}
