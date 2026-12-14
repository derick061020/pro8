<?php

namespace Tests\Feature\Points;

use App\Http\Controllers\Tenant\DocumentController;
use App\Http\Controllers\Tenant\PersonController;
use App\Http\Controllers\Tenant\SaleNoteController;
use App\Http\Requests\Tenant\PersonRequest;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Document;
use App\Models\Tenant\Item;
use App\Models\Tenant\Note;
use App\Models\Tenant\Person;
use App\Models\Tenant\PointMovement;
use App\Models\Tenant\SaleNote;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Modules\Sale\Services\PointSystemService;
use Tests\Feature\Inventory\TenantTestCase;

/**
 * Auditoría del kardex de puntos: para cada cliente persons.accumulated_points == suma(point_movements)
 * y cada movimiento apunta a su documento origen. Alcance: boleta/factura, sus NC y notas de venta.
 *
 * Cada caso de "huecos corregidos" falló antes del arreglo (auditoría del 29-oct-2026).
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Points/PointKardexAuditTest.php
 */
class PointKardexAuditTest extends TenantTestCase
{
    /** @var Configuration */
    private $configuration;

    protected function setUp(): void
    {
        parent::setUp();

        $this->configuration = Configuration::first();
        $this->configuration->update([
            'enabled_point_system' => true,
            'point_system_sale_amount' => 10,   // cada S/ 10...
            'quantity_of_points' => 1,          // ...da 1 punto
            'points_discount_points' => 10,     // 10 puntos...
            'points_discount_amount' => 1,      // ...= S/ 1
            'points_discount_minimum' => 0,
            'points_discount_max_percent' => 100,
        ]);
        request()->replace([]);
    }

    // ================================================================ huecos corregidos

    /**
     * NC rechazada por SUNAT: no existe, los puntos que revirtió deben volver a la venta.
     */
    public function test_rejected_credit_note_gives_back_the_points_it_reverted(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 200);           // +20
        $credit_note = $this->makeCreditNote($boleta, 100);         // -10
        $this->assertSame(10.0, $this->balance($customer));

        $credit_note->update(['state_type_id' => '09']);

        $this->assertSame(20.0, $this->balance($customer), 'la NC rechazada sigue restando sus puntos');
        $this->assertInvariant($customer);
    }

    /**
     * NC anulada por comunicación de baja (11): igual que el rechazo.
     */
    public function test_voided_credit_note_gives_back_the_points_it_reverted(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 200);
        $credit_note = $this->makeCreditNote($boleta, 200);         // NC total: -20
        $this->assertSame(0.0, $this->balance($customer));

        $credit_note->update(['state_type_id' => '11']);

        $this->assertSame(20.0, $this->balance($customer), 'la NC anulada sigue restando sus puntos');
        $this->assertInvariant($customer);
    }

    /**
     * Eliminar una boleta registrada (DocumentController@destroyDocument, config delete_document_type_03)
     * deja sus puntos en el saldo y los movimientos apuntando a un documento que ya no existe.
     */
    public function test_deleting_a_registered_boleta_reverts_its_points(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95),
            $this->configuration
        );
        $boleta = $this->makePointBoleta($customer, 95, $redemption);   // -50 +9
        $this->assertSame(59.0, $this->balance($customer));

        $result = app(DocumentController::class)->destroyDocument($boleta->id);
        $this->assertTrue($result['success'], $result['message'] ?? '');
        $this->assertNull(Document::find($boleta->id));

        $this->assertSame(100.0, $this->balance($customer), 'la boleta eliminada sigue sumando/restando puntos');
        $this->assertInvariant($customer);
    }

    /**
     * Editar el cliente (PersonController@store hace fill($request->all()) y accumulated_points es
     * fillable): el formulario reenvía el saldo que cargó y pisa el saldo real sin movimiento.
     */
    public function test_editing_the_customer_does_not_overwrite_the_points_balance(): void
    {
        $customer = $this->customer();
        $form = $customer->fresh()->getCollectionData();            // el formulario se abre con saldo 0

        $this->makePointSaleNote($customer, 300);                   // mientras tanto: +30
        $this->assertSame(30.0, $this->balance($customer));

        $request = PersonRequest::create('/persons', 'POST', array_merge($form, [
            'id' => $customer->id,
            'type' => 'customers',
            'addresses' => [],
            'location_id' => null,
            'optional_email' => null,
        ]));
        $result = app(PersonController::class)->store($request);
        $this->assertTrue($result['success'], $result['message'] ?? '');

        $this->assertSame(30.0, $this->balance($customer), 'guardar el cliente pisó el saldo de puntos');
        $this->assertInvariant($customer);
    }

    /**
     * Varias NC parciales que en conjunto devuelven toda la venta: el floor por NC deja puntos residuales.
     */
    public function test_partial_credit_notes_covering_the_whole_sale_revert_every_point(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 100);           // +10
        $this->makeCreditNote($boleta, 33.33);                      // floor(3.333) = 3
        $this->makeCreditNote($boleta, 33.33);                      // 3
        $this->makeCreditNote($boleta, 33.34);                      // 3

        $this->assertSame(0.0, $this->balance($customer), 'la venta se devolvió entera y quedan puntos');
        $this->assertInvariant($customer);
    }

    /**
     * Duplicar NV (SaleNoteController@duplicate): registerSale toma los productos canjeados del
     * request (que solo trae el id), así que la copia no descuenta los puntos de su canje de productos.
     */
    public function test_duplicated_sale_note_charges_its_exchanged_products(): void
    {
        $customer = $this->customer(100);
        $original = $this->makeSaleNoteWithExchangedItem($customer, 50, 20);   // -20 +5
        $this->assertSame(85.0, $this->balance($customer));

        request()->replace(['id' => $original->id]);
        $result = app(SaleNoteController::class)->duplicate(request());
        $copy = SaleNote::findOrFail($result['data']['id']);

        $this->assertMovement($customer, PointMovement::TYPE_REDEMPTION, -20, $copy);
        $this->assertSame(70.0, $this->balance($customer), 'la copia no cobró los productos canjeados');
        $this->assertInvariant($customer);
    }

    /**
     * Duplicar NV con descuento por puntos sin saldo: duplicate() no abre transacción; el canje se
     * registra, registerSale lanza la excepción y el saldo queda negativo con una NV sin items.
     */
    public function test_duplicating_sale_note_without_balance_does_not_leave_a_negative_balance(): void
    {
        $customer = $this->customer(50);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95),
            $this->configuration
        );
        $original = $this->makePointSaleNote($customer, 95, $redemption);      // 50 - 50 + 9 = 9
        $notes_before = SaleNote::count();

        try {
            request()->replace(['id' => $original->id]);
            app(SaleNoteController::class)->duplicate(request());
        } catch (Exception $e) {
            // se espera el rechazo por saldo...
        }

        // ...pero sin dejar rastro (en producción no hay transacción que lo deshaga)
        $this->assertSame($notes_before, SaleNote::count(), 'quedó una NV duplicada a medias');
        $this->assertGreaterThanOrEqual(0.0, $this->balance($customer), 'el saldo quedó negativo');
    }

    /**
     * used_points_for_exchange viene del frontend sin validar: un valor negativo no se cobra al
     * crear (registerSale solo mira > 0) y al editar syncSale lo convierte en puntos regalados.
     */
    public function test_negative_exchanged_points_cannot_create_points(): void
    {
        $customer = $this->customer();
        $sale_note = $this->makeSaleNoteWithExchangedItem($customer, 50, -100);  // +5
        $this->assertSame(5.0, $this->balance($customer));

        PointSystemService::resyncEditedSale($sale_note->fresh(), $this->inputs($customer, [], 50));

        $this->assertSame(5.0, $this->balance($customer), 'un canje negativo regaló puntos');
    }

    public function test_correction_credit_notes_do_not_revert_points(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 200);           // +20
        $this->makeCreditNote($boleta, 200, [], '03');              // corrección de descripción
        $this->makeCreditNote($boleta, 200, [], '13');              // ajuste de montos/fechas

        $this->assertSame(20.0, $this->balance($customer));

        $this->makeCreditNote($boleta, 100);                        // devolución: sí revierte
        $this->assertSame(10.0, $this->balance($customer));
        $this->assertInvariant($customer);
    }

    public function test_voided_credit_note_on_a_voided_boleta_does_not_give_points_back(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 200);           // +20
        $credit_note = $this->makeCreditNote($boleta, 100);         // -10
        $boleta->update(['state_type_id' => '11']);                 // -10
        $this->assertSame(0.0, $this->balance($customer));

        $credit_note->update(['state_type_id' => '11']);
        $this->assertSame(0.0, $this->balance($customer));
        $this->assertInvariant($customer);
    }

    public function test_rejected_credit_note_accepted_later_reverts_again(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 200);
        $credit_note = $this->makeCreditNote($boleta, 100);
        $credit_note->update(['state_type_id' => '09']);
        $this->assertSame(20.0, $this->balance($customer));

        $credit_note->update(['state_type_id' => '05']);
        $this->assertSame(10.0, $this->balance($customer));
        $this->assertInvariant($customer);
    }

    public function test_deleting_a_sale_note_reverts_its_points(): void
    {
        $customer = $this->customer();
        $sale_note = $this->makePointSaleNote($customer, 150);      // +15
        $sale_note->delete();

        $this->assertSame(0.0, $this->balance($customer));
        $this->assertInvariant($customer);
    }

    // ================================================================ caminos que ya estaban bien

    public function test_debit_note_does_not_touch_points(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 100);
        $this->makeNote($boleta, '08', 'debit', 50);

        $this->assertSame(10.0, $this->balance($customer));
        $this->assertInvariant($customer);
    }

    public function test_credit_note_on_a_credit_note_does_not_touch_points(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 100);
        $credit_note = $this->makeCreditNote($boleta, 50);         // -5
        $this->makeCreditNote($credit_note, 50);                    // sobre la NC: nada

        $this->assertSame(5.0, $this->balance($customer));
        $this->assertInvariant($customer);
    }

    public function test_total_credit_note_then_voiding_the_boleta_reverts_once(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 205, 50, 5)], 200),
            $this->configuration
        );
        $boleta = $this->makePointBoleta($customer, 200, $redemption);  // -50 +20
        $this->makeCreditNote($boleta, 200);
        $this->assertSame(100.0, $this->balance($customer));

        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(100.0, $this->balance($customer));
        $this->assertInvariant($customer);
    }

    public function test_usd_boleta_accrues_in_soles_and_credit_note_reverts_proportionally(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 100, null, ['currency_type_id' => 'USD', 'exchange_rate_sale' => 3.75]);
        $this->assertSame(37.0, $this->balance($customer), '375 / 10 = 37.5 -> 37');

        $this->makeCreditNote($boleta, 50, ['currency_type_id' => 'USD', 'exchange_rate_sale' => 3.75]);
        $this->assertSame(19.0, $this->balance($customer), '37 - floor(18.5)');
        $this->assertInvariant($customer);
    }

    public function test_disabling_the_point_system_after_selling_still_reverts(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 200);
        $sale_note = $this->makePointSaleNote($customer, 100);
        $this->assertSame(30.0, $this->balance($customer));

        $this->configuration->update(['enabled_point_system' => false]);

        $this->makeCreditNote($boleta, 100);
        $this->assertSame(20.0, $this->balance($customer));
        $boleta->update(['state_type_id' => '11']);
        $sale_note->update(['state_type_id' => '11']);
        $this->assertSame(0.0, $this->balance($customer));
        $this->assertInvariant($customer);
    }

    public function test_voided_summary_flow_and_deleting_the_voided_record(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 100);

        // comunicación de baja / resumen de anulación: 13 (por anular) no revierte, 11 sí
        $boleta->update(['state_type_id' => '13']);
        $this->assertSame(10.0, $this->balance($customer));
        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(0.0, $this->balance($customer));

        // VoidedController@destroy devuelve los documentos a 05: vuelven sus puntos
        $boleta->update(['state_type_id' => '05']);
        $this->assertSame(10.0, $this->balance($customer));
        $this->assertInvariant($customer);
    }

    public function test_sale_note_voided_with_integer_state_and_double_update_is_idempotent(): void
    {
        $customer = $this->customer();
        $sale_note = $this->makePointSaleNote($customer, 100);

        // SaleNoteController@anulate asigna el entero 11
        $sale_note->state_type_id = 11;
        $sale_note->save();
        $sale_note->update(['filename' => 'x']);
        $this->assertSame(0.0, $this->balance($customer));
        $this->assertSame(2, PointMovement::where('source_type', SaleNote::class)->where('source_id', $sale_note->id)->count());
        $this->assertInvariant($customer);
    }

    public function test_editing_document_to_various_clients_reverts_the_previous_customer(): void
    {
        $various = Person::where('type', 'customers')->where('identity_document_type_id', '0')->where('number', '99999999')->first();
        if (!$various) {
            $this->markTestSkipped('El tenant no tiene "Clientes varios"');
        }
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 100);

        $boleta->update(['customer_id' => $various->id]);
        PointSystemService::resyncEditedSale($boleta->fresh(), $this->inputs($various, [], 100), false);

        $this->assertSame(0.0, $this->balance($customer));
        $this->assertSame(0, PointMovement::where('person_id', $various->id)->where('source_id', $boleta->id)->count());
        $this->assertInvariant($customer);
    }

    public function test_payments_do_not_touch_points(): void
    {
        $customer = $this->customer();
        $boleta = $this->makePointBoleta($customer, 100);
        $boleta->update(['total_canceled' => true]);
        $boleta->update(['total_canceled' => false]);

        $this->assertSame(1, PointMovement::where('person_id', $customer->id)->count());
        $this->assertInvariant($customer);
    }

    // ================================================================ fixtures

    /**
     * Cliente con saldo inicial registrado en el kardex (ajuste), para poder exigir la invariante
     * saldo == suma(movimientos).
     */
    private function customer(float $points = 0): Person
    {
        $person = new Person();
        $person->forceFill([
            'type' => 'customers',
            'identity_document_type_id' => '1',
            'number' => (string) random_int(10000000, 99999999),
            'name' => 'TEST PUNTOS ' . Str::random(5),
            'country_id' => 'PE',
            'accumulated_points' => 0,
        ])->save();

        if ($points > 0) {
            PointSystemService::adjust($person->id, $points, 'Saldo inicial de prueba');
        }

        return $person;
    }

    private function balance(Person $customer): float
    {
        return (float) Person::whereKey($customer->id)->value('accumulated_points');
    }

    private function assertInvariant(Person $customer): void
    {
        $sum = round((float) PointMovement::where('person_id', $customer->id)->sum('points'), 2);
        $this->assertSame($this->balance($customer), $sum, 'saldo != suma(kardex)');
    }

    private function assertMovement(Person $customer, string $type, float $points, $source): void
    {
        $query = PointMovement::where('person_id', $customer->id)->where('type', $type)
            ->where('source_type', get_class($source))->where('source_id', $source->id);

        $this->assertEqualsWithDelta($points, (float) $query->sum('points'), 0.001, "movimiento {$type}");
    }

    private function pointsItem(array $attributes = []): Item
    {
        return $this->makeItem(100, array_merge(['allow_points_discount' => true], $attributes));
    }

    private function row(Item $item, float $gross, float $points, float $discount): array
    {
        return [
            'item_id' => $item->id,
            'item' => ['description' => $item->description, 'points_redeemed' => $points],
            'affectation_igv_type_id' => '10',
            'percentage_igv' => 18,
            'total' => $gross - $discount,
            'discounts' => [[
                'discount_type_id' => '00',
                'from_points' => true,
                'amount' => round($discount / 1.18, 2),
                'amount_without_rounded' => $discount / 1.18,
            ]],
        ];
    }

    private function inputs(Person $customer, array $rows, float $total): array
    {
        return [
            'customer_id' => $customer->id,
            'currency_type_id' => 'PEN',
            'exchange_rate_sale' => 1,
            'total' => $total,
            'items' => $rows,
        ];
    }

    private function pointData(?array $redemption): array
    {
        $data = PointSystemService::configurationSnapshot($this->configuration);
        if ($redemption) {
            $data['redemption'] = $redemption;
        }

        return $data;
    }

    private function makePointSaleNote(Person $customer, float $total, ?array $redemption = null): SaleNote
    {
        $sale_note = new SaleNote();
        $sale_note->forceFill(array_merge($this->headerFields(), [
            'prefix' => 'NV',
            'series' => 'NV01',
            'number' => random_int(100000, 999999),
            'customer_id' => $customer->id,
            'customer' => ['id' => $customer->id, 'name' => $customer->name],
            'total' => $total,
            'point_system' => true,
            'point_system_data' => $this->pointData($redemption),
        ]))->save();

        return $sale_note->fresh();
    }

    /**
     * NV con una fila de producto canjeado por $points puntos, como la crea el controlador: el
     * hook lee los puntos del request y la fila los guarda en item.used_points_for_exchange.
     */
    private function makeSaleNoteWithExchangedItem(Person $customer, float $total, float $points): SaleNote
    {
        $item = $this->makeItem(100);
        $item_json = array_merge($this->itemJson($item), ['exchanged_for_points' => true, 'used_points_for_exchange' => $points]);

        request()->replace(['items' => [['item_id' => $item->id, 'item' => $item_json]]]);
        $sale_note = $this->makePointSaleNote($customer, $total);
        request()->replace([]);

        $sale_note->items()->create(array_merge($this->lineFields($item, 1, $total), ['item' => $item_json]));

        return $sale_note->fresh();
    }

    private function makePointBoleta(Person $customer, float $total, ?array $redemption = null, array $extra = []): Document
    {
        $document = new Document();
        $document->forceFill(array_merge($this->headerFields(), [
            'ubl_version' => '2.1',
            'group_id' => '02',
            'document_type_id' => '03',
            'series' => 'B999',
            'number' => random_int(100000, 999999),
            'customer_id' => $customer->id,
            'customer' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'number' => $customer->number,
                'identity_document_type_id' => $customer->identity_document_type_id,
            ],
            'total' => $total,
            'point_system' => true,
            'point_system_data' => $this->pointData($redemption),
        ], $extra))->save();

        return $document->fresh();
    }

    private function makeCreditNote(Document $affected, float $total, array $extra = [], string $credit_type = '07'): Document
    {
        return $this->makeNote($affected, '07', 'credit', $total, $extra, $credit_type);
    }

    private function makeNote(Document $affected, string $type, string $note_type, float $total, array $extra = [], string $note_type_id = '07'): Document
    {
        $note = new Document();
        $note->forceFill(array_merge($this->headerFields(), [
            'ubl_version' => '2.1',
            'group_id' => '02',
            'document_type_id' => $type,
            'series' => $type === '07' ? 'BC99' : 'BD99',
            'number' => random_int(100000, 999999),
            'customer_id' => $affected->customer_id,
            'customer' => $affected->customer,
            'total' => $total,
        ], $extra))->save();

        Note::create([
            'document_id' => $note->id,
            'note_type' => $note_type,
            'note_credit_type_id' => $type === '07' ? $note_type_id : null,
            'note_debit_type_id' => $type === '07' ? null : '02',
            'note_description' => 'TEST',
            'affected_document_id' => $affected->id,
        ]);

        return $note->fresh();
    }
}
