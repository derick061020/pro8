<?php

namespace Tests\Feature\Points;

use App\CoreFacturalo\Requests\Inputs\DocumentInput;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Document;
use App\Models\Tenant\Item;
use App\Models\Tenant\Note;
use App\Models\Tenant\Person;
use App\Models\Tenant\PointMovement;
use App\Models\Tenant\SaleNote;
use Exception;
use Illuminate\Support\Str;
use Modules\Sale\Services\PointSystemService;
use Tests\Feature\Inventory\TenantTestCase;

/**
 * Sistema de puntos: acumulación con floor, descuento por puntos (global y por producto),
 * reversiones y kardex de puntos.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Points
 */
class PointSystemTest extends TenantTestCase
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
            'round_points_of_sale' => false,    // se ignora: siempre floor
            'points_discount_points' => 10,     // 10 puntos...
            'points_discount_amount' => 1,      // ...= S/ 1
            'points_discount_minimum' => 0,
            'points_discount_max_percent' => 100,
        ]);
    }

    // ---------------------------------------------------------------- acumulación

    public function test_earned_points_are_always_rounded_down(): void
    {
        $data = ['point_system_sale_amount' => 1, 'quantity_of_points' => 1, 'round_points_of_sale' => false];

        $this->assertSame(9.0, PointSystemService::earnedPoints(9.99, $data));
        $this->assertSame(3.0, PointSystemService::earnedPoints(3.0, $data), 'sin perder el entero por coma flotante');
        $this->assertSame(0.0, PointSystemService::earnedPoints(0.5, $data));
    }

    public function test_sale_note_from_any_origin_accrues_points_with_floor(): void
    {
        $customer = $this->customer(0);

        $sale_note = $this->makePointSaleNote($customer, 99.90);

        $this->assertSame(9.0, $this->balance($customer), '99.90 / 10 = 9.99 -> 9');
        $this->assertMovement($customer, PointMovement::TYPE_ACCRUAL, 9, $sale_note);
        $this->assertSame(9.0, $sale_note->getPointsBySale());
    }

    public function test_redemption_is_not_counted_for_accrual(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();

        // venta de S/ 100 con 50 puntos = S/ 5 de descuento -> se cobra S/ 95 -> 9 puntos
        $inputs = $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95);
        $redemption = PointSystemService::buildRedemption($inputs, $this->configuration);
        $sale_note = $this->makePointSaleNote($customer, 95, $redemption);

        $this->assertSame(59.0, $this->balance($customer), '100 - 50 + 9');
        $this->assertMovement($customer, PointMovement::TYPE_REDEMPTION, -50, $sale_note);
        $this->assertMovement($customer, PointMovement::TYPE_ACCRUAL, 9, $sale_note);
    }

    // ---------------------------------------------------------------- canje

    public function test_redemption_uses_the_configuration_rate(): void
    {
        $customer = $this->customer(100);
        $a = $this->pointsItem();
        $b = $this->pointsItem();

        // una sola conversión (10 puntos = S/ 1): 30 + 20 puntos = S/ 3 + S/ 2
        $inputs = $this->inputs($customer, [$this->row($a, 50, 30, 3), $this->row($b, 50, 20, 2)], 95);
        $redemption = PointSystemService::buildRedemption($inputs, $this->configuration);

        $this->assertSame(50.0, (float) $redemption['points']);
        $this->assertSame(5.0, $redemption['amount']);
    }

    public function test_any_product_can_be_discounted(): void
    {
        $customer = $this->customer(100);
        // sin check: todos los productos admiten descuento por puntos
        $item = $this->makeItem(100, ['allow_points_discount' => false]);

        $redemption = PointSystemService::buildRedemption($this->inputs($customer, [$this->row($item, 50, 10, 1)], 49), $this->configuration);

        $this->assertSame(10.0, (float) $redemption['points']);
        $this->assertSame(1.0, $redemption['amount']);
    }

    public function test_discount_must_match_redeemed_points(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();

        // 10 puntos valen S/ 1, pero la fila trae S/ 8 de descuento
        $this->expectExceptionMessage('no coincide');
        PointSystemService::buildRedemption($this->inputs($customer, [$this->row($item, 50, 10, 8)], 42), $this->configuration);
    }

    public function test_discount_cannot_cover_the_whole_line(): void
    {
        $customer = $this->customer(1000);
        $item = $this->pointsItem();

        // S/ 50 de descuento sobre una línea de S/ 50: quedaría gravada en 0
        $this->expectExceptionMessage('100%');
        PointSystemService::buildRedemption($this->inputs($customer, [$this->row($item, 50, 500, 50)], 0), $this->configuration);
    }

    public function test_minimum_points_to_redeem(): void
    {
        $this->configuration->update(['points_discount_minimum' => 50]);
        $customer = $this->customer(100);
        $item = $this->pointsItem();

        $this->expectExceptionMessage('al menos');
        PointSystemService::buildRedemption($this->inputs($customer, [$this->row($item, 50, 40, 4)], 46), $this->configuration);
    }

    public function test_max_percent_of_sale(): void
    {
        $this->configuration->update(['points_discount_max_percent' => 10]);
        $customer = $this->customer(1000);
        $item = $this->pointsItem();

        // S/ 20 de descuento sobre S/ 100 = 20% > 10%
        $this->expectExceptionMessage('10%');
        PointSystemService::buildRedemption($this->inputs($customer, [$this->row($item, 100, 200, 20)], 80), $this->configuration);
    }

    public function test_cannot_redeem_more_than_balance(): void
    {
        $customer = $this->customer(5);
        $item = $this->pointsItem();

        $this->expectExceptionMessage('solo tiene');
        PointSystemService::buildRedemption($this->inputs($customer, [$this->row($item, 50, 10, 1)], 49), $this->configuration);
    }

    public function test_various_clients_cannot_redeem(): void
    {
        $various = Person::where('type', 'customers')->where('identity_document_type_id', '0')->where('number', '99999999')->first();
        if (!$various) {
            $this->markTestSkipped('El tenant no tiene "Clientes varios"');
        }
        $item = $this->pointsItem();

        $this->expectExceptionMessage('cliente identificado');
        PointSystemService::buildRedemption($this->inputs($various, [$this->row($item, 50, 10, 1)], 49), $this->configuration);
    }

    public function test_concurrent_sale_without_balance_is_rolled_back(): void
    {
        $customer = $this->customer(50);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95),
            $this->configuration
        );

        // otra caja gastó los puntos entre la validación y el guardado
        $customer->forceFill(['accumulated_points' => 20])->save();

        try {
            $this->makePointSaleNote($customer, 95, $redemption);
            $this->fail('debió rechazar el canje');
        } catch (Exception $e) {
            $this->assertStringContainsString('puntos suficientes', $e->getMessage());
        }
    }

    // ---------------------------------------------------------------- reversiones

    public function test_voiding_reverts_accrual_and_returns_redemption_once(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95),
            $this->configuration
        );
        $boleta = $this->makePointBoleta($customer, 95, $redemption);
        $this->assertSame(59.0, $this->balance($customer));

        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(100.0, $this->balance($customer));

        // otro update estando anulada no vuelve a revertir
        $boleta->update(['state_type_id' => '11', 'filename' => 'x']);
        $this->assertSame(100.0, $this->balance($customer));
        $this->assertMovement($customer, PointMovement::TYPE_ACCRUAL_REVERSAL, -9, $boleta);
        $this->assertMovement($customer, PointMovement::TYPE_REDEMPTION_REVERSAL, 50, $boleta);
    }

    public function test_voiding_sale_note_reverts_points(): void
    {
        $customer = $this->customer(10);
        $sale_note = $this->makePointSaleNote($customer, 200);
        $this->assertSame(30.0, $this->balance($customer));

        $sale_note->update(['state_type_id' => '11']);
        $this->assertSame(10.0, $this->balance($customer));
    }

    public function test_partial_credit_note_reverts_proportionally(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 205, 50, 5)], 200),
            $this->configuration
        );
        $boleta = $this->makePointBoleta($customer, 200, $redemption);
        $this->assertSame(70.0, $this->balance($customer), '100 - 50 + 20');

        // NC por S/ 50 = 25%: revierte floor(20 * 0.25) = 5 y devuelve 12.5 puntos
        $this->makeCreditNote($boleta, 50);
        $this->assertSame(77.5, $this->balance($customer));

        // anular la boleta revierte solo lo que quedaba vigente
        $boleta->update(['state_type_id' => '11']);
        $this->assertSame(100.0, $this->balance($customer));
    }

    public function test_document_from_sale_note_does_not_accrue_twice(): void
    {
        $customer = $this->customer(0);
        $sale_note = $this->makePointSaleNote($customer, 100);
        $this->assertSame(10.0, $this->balance($customer));

        $boleta = $this->makePointBoleta($customer, 100, null, ['sale_note_id' => $sale_note->id]);

        $this->assertSame(10.0, $this->balance($customer));
        $this->assertSame(0, PointMovement::where('source_type', Document::class)->where('source_id', $boleta->id)->count());
    }

    public function test_document_input_builds_redemption_except_from_sale_note(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();
        $inputs = $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95) + ['document_type_id' => '03'];

        $data = DocumentInput::getPointSystemData($inputs, $this->configuration);
        $this->assertTrue($data['point_system']);
        $this->assertSame(50.0, (float) $data['point_system_data']['redemption']['points']);
        $this->assertArrayNotHasKey('round_points_of_sale', $data['point_system_data']);

        // NV -> CPE: el canje ya se cobró en la nota de venta
        $data = DocumentInput::getPointSystemData($inputs + ['sale_note_id' => 1], $this->configuration);
        $this->assertArrayNotHasKey('redemption', $data['point_system_data']);

        // nota de crédito: no es factura ni boleta
        $data = DocumentInput::getPointSystemData(array_merge($inputs, ['document_type_id' => '07']), $this->configuration);
        $this->assertFalse($data['point_system']);
    }

    public function test_sale_note_data_is_the_same_for_every_channel(): void
    {
        // la usan la nota de venta web/POS y la de la API
        $customer = $this->customer(100);
        $item = $this->pointsItem();
        $inputs = $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95);

        $data = PointSystemService::saleNoteData($inputs, $this->configuration);
        $this->assertTrue((bool) $data['point_system']);
        $this->assertSame(50.0, (float) $data['point_system_data']['redemption']['points']);

        $this->configuration->update(['enabled_point_system' => false]);
        $this->assertSame([], PointSystemService::saleNoteData($inputs, $this->configuration->fresh()));
    }

    // ---------------------------------------------------------------- ediciones

    public function test_editing_sale_note_recalculates_earned_points_once(): void
    {
        $customer = $this->customer(0);
        $sale_note = $this->makePointSaleNote($customer, 100);
        $this->assertSame(10.0, $this->balance($customer));

        $sale_note->update(['total' => 250]);
        PointSystemService::resyncEditedSale($sale_note->fresh(), $this->inputs($customer, [], 250));
        $this->assertSame(25.0, $this->balance($customer));

        // guardar otra vez sin cambios no duplica
        PointSystemService::resyncEditedSale($sale_note->fresh(), $this->inputs($customer, [], 250));
        $this->assertSame(25.0, $this->balance($customer));

        $sale_note->update(['total' => 40]);
        PointSystemService::resyncEditedSale($sale_note->fresh(), $this->inputs($customer, [], 40));
        $this->assertSame(4.0, $this->balance($customer));
        $this->assertKardexMatches($customer);
    }

    public function test_editing_sale_note_customer_moves_its_points(): void
    {
        $first = $this->customer(0);
        $second = $this->customer(0);
        $sale_note = $this->makePointSaleNote($first, 100);

        $sale_note->update(['customer_id' => $second->id]);
        PointSystemService::resyncEditedSale($sale_note->fresh(), $this->inputs($second, [], 100));

        $this->assertSame(0.0, $this->balance($first));
        $this->assertSame(10.0, $this->balance($second));
        $this->assertKardexMatches($first);
        $this->assertKardexMatches($second);
    }

    public function test_editing_sale_note_redemption_reuses_its_own_points(): void
    {
        $customer = $this->customer(50);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95),
            $this->configuration
        );
        $sale_note = $this->makePointSaleNote($customer, 95, $redemption);
        $this->assertSame(9.0, $this->balance($customer), '50 - 50 + 9');

        // canjea 40 en vez de 50: los 50 que ya usó siguen disponibles para esta nota
        $sale_note->update(['total' => 96]);
        PointSystemService::resyncEditedSale($sale_note->fresh(), $this->inputs($customer, [$this->row($item, 100, 40, 4)], 96));
        $this->assertSame(19.0, $this->balance($customer), '50 - 40 + 9');
        $this->assertSame(40.0, (float) $sale_note->fresh()->point_system_data->redemption->points);

        // disponibles: 19 + 40 propios = 59
        $this->expectExceptionMessage('solo tiene');
        PointSystemService::resyncEditedSale($sale_note->fresh(), $this->inputs($customer, [$this->row($item, 100, 60, 6)], 94));
    }

    public function test_rejected_document_accepted_later_registers_points_again(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95),
            $this->configuration
        );
        $boleta = $this->makePointBoleta($customer, 95, $redemption);
        $this->assertSame(59.0, $this->balance($customer));

        $boleta->update(['state_type_id' => '09']);
        $this->assertSame(100.0, $this->balance($customer));

        // se corrige y se reenvía: SUNAT la acepta
        $boleta->update(['state_type_id' => '05']);
        $this->assertSame(59.0, $this->balance($customer));

        // otro update ya aceptada no vuelve a registrar
        $boleta->update(['filename' => 'x']);
        $this->assertSame(59.0, $this->balance($customer));
        $this->assertKardexMatches($customer);
    }

    public function test_rejected_document_accepted_without_balance_still_records_redemption(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 100, 50, 5)], 95),
            $this->configuration
        );
        $boleta = $this->makePointBoleta($customer, 95, $redemption);
        $boleta->update(['state_type_id' => '09']);
        PointSystemService::adjust($customer->id, -100, 'Gastó sus puntos');

        // la respuesta de SUNAT no se puede rechazar: el canje ya se emitió
        $boleta->update(['state_type_id' => '05']);
        $this->assertSame(-41.0, $this->balance($customer), '0 - 50 + 9');
        $this->assertKardexMatches($customer);
    }

    // ---------------------------------------------------------------- notas de crédito desde NV

    public function test_credit_note_on_document_from_sale_note_reverts_on_the_sale_note(): void
    {
        $customer = $this->customer(0);
        $sale_note = $this->makePointSaleNote($customer, 200);
        $boleta = $this->makePointBoleta($customer, 200, null, ['sale_note_id' => $sale_note->id]);
        $this->assertSame(20.0, $this->balance($customer));

        // NC por la mitad: revierte 10 en la nota de venta
        $this->makeCreditNote($boleta, 100);
        $this->assertSame(10.0, $this->balance($customer));
        $this->assertSame(1, PointMovement::where('affected_sale_note_id', $sale_note->id)->count());

        // anular la nota de venta revierte solo lo que quedaba
        $sale_note->update(['state_type_id' => '11']);
        $this->assertSame(0.0, $this->balance($customer));
        $this->assertKardexMatches($customer);
    }

    public function test_credit_note_on_document_from_several_sale_notes(): void
    {
        $customer = $this->customer(0);
        $first = $this->makePointSaleNote($customer, 100);
        $second = $this->makePointSaleNote($customer, 300);
        $boleta = $this->makePointBoleta($customer, 400, null, [
            'sale_notes_relateds' => [['id' => $first->id], ['id' => $second->id]],
        ]);
        $this->assertSame(40.0, $this->balance($customer));

        // NC por el 50%: 5 de la primera y 15 de la segunda
        $this->makeCreditNote($boleta, 200);
        $this->assertSame(20.0, $this->balance($customer));
        $this->assertKardexMatches($customer);
    }

    // ---------------------------------------------------------------- ajustes

    public function test_manual_adjustment_keeps_kardex_and_rejects_negative_balance(): void
    {
        $customer = $this->customer(10);

        PointSystemService::adjust($customer->id, 15, 'Regalo de cumpleaños');
        $this->assertSame(25.0, $this->balance($customer));
        $this->assertMovement($customer, PointMovement::TYPE_MANUAL_ADJUSTMENT, 15, null);

        $this->expectExceptionMessage('negativo');
        PointSystemService::adjust($customer->id, -30, 'Error');
    }

    public function test_kardex_balance_matches_customer_balance(): void
    {
        $customer = $this->customer(0);
        $sale_note = $this->makePointSaleNote($customer, 150);
        PointSystemService::adjust($customer->id, 5, 'Ajuste');
        $sale_note->update(['state_type_id' => '11']);

        $movements = PointMovement::where('person_id', $customer->id)->orderBy('id')->get();
        $this->assertSame($this->balance($customer), round($movements->sum('points'), 2));
        $this->assertSame($this->balance($customer), $movements->last()->balance);
    }

    public function test_customer_summary_nets_reversals_and_counts_sales(): void
    {
        $customer = $this->customer(100);
        $item = $this->pointsItem();
        $redemption = PointSystemService::buildRedemption(
            $this->inputs($customer, [$this->row($item, 205, 50, 5)], 200),
            $this->configuration
        );
        $boleta = $this->makePointBoleta($customer, 200, $redemption);  // +20, -50
        $this->makePointSaleNote($customer, 150);                       // +15
        $this->makePointSaleNote($customer, 40)->update(['state_type_id' => '11']); // +4 y se revierte
        PointSystemService::adjust($customer->id, 3, 'Ajuste');         // solo cuenta en el saldo

        $summary = PointSystemService::customerSummary($customer->fresh(), $this->configuration);
        $this->assertTrue($summary['enabled']);
        $this->assertEquals(35, $summary['earned']);
        $this->assertSame(2, $summary['earned_sales']);
        $this->assertEquals(50, $summary['redeemed']);
        $this->assertEquals(5, $summary['redeemed_amount']);
        $this->assertSame(1, $summary['redeemed_sales']);
        $this->assertEquals(88, $summary['balance']);
        $this->assertEquals(8.8, $summary['balance_amount']);

        // NC parcial: la reversión se descuenta de la boleta afectada, que sigue contando
        $this->makeCreditNote($boleta, 50);
        $summary = PointSystemService::customerSummary($customer->fresh(), $this->configuration);
        $this->assertEquals(30, $summary['earned']);
        $this->assertSame(2, $summary['earned_sales']);
        $this->assertEquals(37.5, $summary['redeemed']);
        $this->assertSame(1, $summary['redeemed_sales']);
        $this->assertEquals(95.5, $summary['balance']);
    }

    // ---------------------------------------------------------------- fixtures

    private function customer(float $points): Person
    {
        $person = new Person();
        $person->forceFill([
            'type' => 'customers',
            'identity_document_type_id' => '1',
            'number' => (string) random_int(10000000, 99999999),
            'name' => 'TEST PUNTOS ' . Str::random(5),
            'country_id' => 'PE',
            'accumulated_points' => $points,
        ])->save();

        return $person;
    }

    private function balance(Person $customer): float
    {
        return (float) Person::whereKey($customer->id)->value('accumulated_points');
    }

    private function pointsItem(array $attributes = []): Item
    {
        return $this->makeItem(100, array_merge(['allow_points_discount' => true], $attributes));
    }

    /**
     * Fila gravada de S/ $gross (con IGV) con $points puntos que dan S/ $discount de descuento.
     */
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

    private function makeCreditNote(Document $affected, float $total): Document
    {
        $credit_note = new Document();
        $credit_note->forceFill(array_merge($this->headerFields(), [
            'ubl_version' => '2.1',
            'group_id' => '02',
            'document_type_id' => '07',
            'series' => 'BC99',
            'number' => random_int(100000, 999999),
            'customer_id' => $affected->customer_id,
            'customer' => $affected->customer,
            'total' => $total,
        ]))->save();

        Note::create([
            'document_id' => $credit_note->id,
            'note_type' => 'credit',
            'note_credit_type_id' => '07',
            'note_description' => 'TEST',
            'affected_document_id' => $affected->id,
        ]);

        return $credit_note;
    }

    private function assertKardexMatches(Person $customer): void
    {
        // el saldo inicial de la fixture no deja movimiento: se compara el saldo del último
        $last = PointMovement::where('person_id', $customer->id)->orderByDesc('id')->first();
        $this->assertSame($this->balance($customer), $last ? $last->balance : 0.0, 'kardex vs saldo');
    }

    private function assertMovement(Person $customer, string $type, float $points, $source): void
    {
        $query = PointMovement::where('person_id', $customer->id)->where('type', $type);
        $source
            ? $query->where('source_type', get_class($source))->where('source_id', $source->id)
            : $query->whereNull('source_id');

        $this->assertEqualsWithDelta($points, (float) $query->sum('points'), 0.001, "movimiento {$type}");
    }
}
