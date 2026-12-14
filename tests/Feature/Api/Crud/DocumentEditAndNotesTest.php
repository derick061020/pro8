<?php

namespace Tests\Feature\Api\Crud;

use App\Http\Controllers\Tenant\DocumentController as WebDocumentController;
use App\Http\Requests\Tenant\DocumentUpdateRequest;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Document;
use App\Models\Tenant\DocumentPayment;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\Series;
use App\Models\Tenant\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\Feature\Api\Legacy\Billing\LegacyBillingTestCase;

/**
 * Edición de comprobantes y notas de crédito/débito por la API CRUD:
 *   PUT|PATCH /api/documents/{id}, POST /api/documents/{id}/credit-note,
 *   POST /api/documents/{id}/debit-note y GET /api/documents/{id}/notes.
 *
 * Nada se envía a SUNAT (ver LegacyBillingTestCase): los estados 03/05/09/11
 * se fuerzan en la base.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=1024M vendor/bin/phpunit tests/Feature/Api/Crud/DocumentEditAndNotesTest.php
 */
class DocumentEditAndNotesTest extends LegacyBillingTestCase
{
    // ------------------------------------------------------------------ helpers

    /**
     * Cuerpo de POST/PUT /api/documents con varias líneas [[Item, cantidad, precio con IGV]].
     */
    private function linesPayload(array $lines, string $type = '03', ?array $pagos = null, ?Person $customer = null, ?User $user = null): array
    {
        [$first_item, $first_quantity, $first_price] = $lines[0];
        $payload = $this->documentPayload($first_item, $first_quantity, $first_price, $type, $pagos, $customer);
        if ($user) {
            $payload['serie_documento'] = $this->series($type, $user)->number;
        }

        $payload['items'] = [];
        $total = 0;
        foreach ($lines as [$item, $quantity, $price]) {
            $line_total = round($price * $quantity, 2);
            $line_value = round($line_total / 1.18, 2);
            $line_igv = round($line_total - $line_value, 2);
            $total += $line_total;

            $payload['items'][] = [
                'codigo_interno' => $item->internal_id,
                'descripcion' => $item->description,
                'unidad_de_medida' => $item->unit_type_id,
                'cantidad' => $quantity,
                'valor_unitario' => round($price / 1.18, 6),
                'codigo_tipo_precio' => '01',
                'precio_unitario' => $price,
                'codigo_tipo_afectacion_igv' => '10',
                'total_base_igv' => $line_value,
                'porcentaje_igv' => 18,
                'total_igv' => $line_igv,
                'total_impuestos' => $line_igv,
                'total_valor_item' => $line_value,
                'total_item' => $line_total,
            ];
        }

        $total = round($total, 2);
        $value = round(array_sum(array_column($payload['items'], 'total_valor_item')), 2);
        $igv = round($total - $value, 2);
        $payload['totales'] = [
            'total_exportacion' => 0,
            'total_operaciones_gravadas' => $value,
            'total_operaciones_inafectas' => 0,
            'total_operaciones_exoneradas' => 0,
            'total_operaciones_gratuitas' => 0,
            'total_igv' => $igv,
            'total_impuestos' => $igv,
            'total_valor' => $value,
            'total_venta' => $total,
        ];

        return $payload;
    }

    private function forceState(Document $document, string $state_type_id): Document
    {
        DB::connection('tenant')->table('documents')->where('id', $document->id)->update(['state_type_id' => $state_type_id]);

        return $document->fresh();
    }

    private function documentPaymentGlobals(Document $document): int
    {
        return DB::connection('tenant')->table('global_payments')
            ->where('payment_type', DocumentPayment::class)
            ->whereIn('payment_id', $document->payments()->pluck('id'))
            ->count();
    }

    private function assertStockMatchesKardex(Item $item, int $warehouse_id, float $expected): void
    {
        $this->assertEquals($expected, $this->stockOf($item->id, $warehouse_id), "Stock de {$item->description} en el almacén {$warehouse_id}");
        $this->assertEquals($expected, $this->kardexSum($item->id, $warehouse_id), "Kardex de {$item->description} en el almacén {$warehouse_id}");
    }

    private function allowEditPermission(User $user): void
    {
        Configuration::query()->update(['permission_to_edit_cpe' => true]);
        $user->forceFill(['permission_edit_cpe' => true])->save();
    }

    /** Boleta aceptada (05) emitida por la API con dos líneas */
    private function acceptedDocument(Item $a, Item $b, string $type = '03'): Document
    {
        $this->openCash(0);
        $document = $this->emitDocument($this->linesPayload([[$a, 2, 15], [$b, 3, 10]], $type, [$this->pago('01', 60)]));

        return $this->forceState($document, '05');
    }

    // ------------------------------------------------------------------ edición

    public function test_editar_boleta_registrada_reemplaza_cliente_items_y_pagos_y_regenera_xml()
    {
        $cash = $this->openCash(0);
        $a = $this->newItem(10);
        $b = $this->newItem(10);
        $warehouse = $this->userWarehouseId();

        $document = $this->emitDocument($this->documentPayload($a, 2, 15, '03', [$this->pago('01', 30)]));
        $original = $document->only(['series', 'number', 'external_id', 'filename', 'hash', 'user_id']);
        $this->assertStockMatchesKardex($a, $warehouse, 8);

        $customer = $this->dniCustomer();
        $payload = $this->linesPayload([[$b, 4, 10]], '03', [$this->pago('01', 40)], $customer);

        $response = $this->api('PUT', "documents/{$document->id}", $payload, $this->user)
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.id', $document->id)
            ->assertJsonPath('data.state_type_id', '01')
            ->assertJsonPath('data.number', "{$original['series']}-{$original['number']}")
            ->assertJsonStructure(['data' => ['external_id', 'hash', 'links' => ['xml', 'pdf']]]);

        $document = $document->fresh(['items', 'payments']);
        $this->assertSame($original['series'], $document->series);
        $this->assertEquals($original['number'], $document->number);
        $this->assertSame($original['external_id'], $document->external_id, 'El external_id no cambia al editar por la API');
        $this->assertSame($original['filename'], $document->filename);
        $this->assertSame((int) $original['user_id'], (int) $document->user_id);
        $this->assertSame($customer->id, (int) $document->customer_id);
        $this->assertEquals(40, (float) $document->total);
        $this->assertCount(1, $document->items);
        $this->assertSame($b->id, (int) $document->items->first()->item_id);
        $this->assertNotSame($original['hash'], $document->hash, 'El hash se regenera');
        $this->assertSame($response->json('data.hash'), $document->hash);

        $xml = Storage::disk('tenant')->get("signed/{$document->filename}.xml");
        $this->assertStringContainsString($customer->number, $xml, 'El XML firmado lleva el cliente nuevo');

        // Stock y kardex: A vuelve completo, B descuenta 4, en el almacén del vendedor
        $this->assertStockMatchesKardex($a, $warehouse, 10);
        $this->assertStockMatchesKardex($b, $warehouse, 6);

        // Pagos reemplazados, sin duplicar en la caja
        $this->assertCount(1, $document->payments);
        $this->assertEquals(40, (float) $document->payments->first()->payment);
        $this->assertSame(1, $this->documentPaymentGlobals($document));
        $this->assertEquals(40, $this->balance($cash)['expected_cash']);
    }

    public function test_patch_tambien_edita_y_conserva_serie_aunque_se_envie_otra_valida()
    {
        $item = $this->newItem(10);
        $document = $this->emitDocument($this->documentPayload($item, 1, 20, '03'));

        $payload = $this->documentPayload($item, 2, 20, '03');
        $this->api('PATCH', "documents/{$document->id}", $payload, $this->user)
            ->assertOk()->assertJsonPath('data.total', 40);

        // Serie o número distintos: 422
        $payload['numero_documento'] = $document->number + 1000;
        $this->api('PUT', "documents/{$document->id}", $payload, $this->user)
            ->assertStatus(422)->assertJsonPath('success', false);

        // El tipo de comprobante no cambia
        $invoice = $this->documentPayload($item, 1, 20, '01');
        $this->api('PUT', "documents/{$document->id}", $invoice, $this->user)
            ->assertStatus(422);
    }

    public function test_editar_sin_pagos_cuando_tiene_cobros_pide_enviarlos()
    {
        $this->openCash(0);
        $item = $this->newItem(10);
        $document = $this->emitDocument($this->documentPayload($item, 1, 20, '03', [$this->pago('01', 20)]));

        $payload = $this->documentPayload($item, 1, 25, '03');
        $this->api('PUT', "documents/{$document->id}", $payload, $this->user)
            ->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertEquals(20, (float) $document->fresh()->total, 'No se tocó el comprobante');
        $this->assertEquals(9, $this->stockOf($item->id, $this->userWarehouseId()));
    }

    public function test_editar_con_ids_desfasados_descuenta_del_almacen_del_establecimiento_del_comprobante()
    {
        [$establishment, $warehouse, $decoy] = $this->shiftedEstablishment();

        $seller = $this->makeUser('seller');
        $seller->forceFill(['establishment_id' => $establishment->id])->save();
        $seller = $seller->fresh();
        Series::create(['establishment_id' => $establishment->id, 'document_type_id' => '03', 'number' => 'B' . Str::upper(Str::random(3)), 'contingency' => false]);

        $item = $this->newItem(10, $warehouse->id);
        $decoy_stock = $this->stockOf($item->id, $decoy->id);
        $admin_warehouse = $this->userWarehouseId($this->admin);
        $admin_stock = $this->stockOf($item->id, $admin_warehouse);

        $document = $this->emitDocument($this->linesPayload([[$item, 2, 10]], '03', null, null, $seller), $seller);
        $this->assertSame($establishment->id, (int) $document->establishment_id);
        $this->assertStockMatchesKardex($item, $warehouse->id, 8);

        // Lo edita un admin con permiso, de otro establecimiento: la sede y el
        // almacén siguen siendo los del comprobante
        $this->allowEditPermission($this->admin);
        $payload = $this->linesPayload([[$item, 5, 10]], '03', null, null, $seller);

        $this->api('PUT', "documents/{$document->id}", $payload, $this->admin)->assertOk();

        $document = $document->fresh();
        $this->assertSame($establishment->id, (int) $document->establishment_id);
        $this->assertSame($seller->id, (int) $document->user_id);
        $this->assertStockMatchesKardex($item, $warehouse->id, 5);
        $this->assertEquals($decoy_stock, $this->stockOf($item->id, $decoy->id), 'El almacén señuelo no se tocó');
        $this->assertEquals($admin_stock, $this->stockOf($item->id, $admin_warehouse), 'El almacén del admin no se tocó');
    }

    public function test_editar_rechaza_comprobantes_no_registrados_con_409()
    {
        $item = $this->newItem(50);
        $expected = [
            '03' => 'enviado',
            '05' => 'nota de crédito o débito',
            '09' => 'rechazado por SUNAT no se puede editar: emite uno nuevo',
            '11' => 'anulado',
            '13' => 'anulación',
        ];

        foreach ($expected as $state => $fragment) {
            $document = $this->forceState($this->emitDocument($this->documentPayload($item, 1, 20, '03')), $state);
            $before = $document->hash;

            $response = $this->api('PUT', "documents/{$document->id}", $this->documentPayload($item, 3, 20, '03'), $this->user);

            $response->assertStatus(409)->assertJsonPath('success', false);
            $this->assertStringContainsString($fragment, (string) $response->json('message'), "Estado {$state}");
            $this->assertSame($before, $document->fresh()->hash);
            $this->assertEquals(20, (float) $document->fresh()->total);
        }
    }

    public function test_vendedor_ajeno_no_ve_ni_edita_y_otro_admin_necesita_permiso()
    {
        $item = $this->newItem(20);
        $document = $this->emitDocument($this->documentPayload($item, 1, 20, '03'));
        $payload = $this->documentPayload($item, 2, 20, '03');

        // Otro vendedor: no lo ve (403 de findScoped)
        $other = $this->makeUser('seller');
        $this->api('PUT', "documents/{$document->id}", $payload, $other)->assertStatus(403);

        // Un admin sin el permiso de editar CPE y que no lo emitió: 403
        $response = $this->api('PUT', "documents/{$document->id}", $payload, $this->admin);
        $response->assertStatus(403);
        $this->assertStringContainsString('permiso', (string) $response->json('message'));

        // Con la opción de la empresa pero sin el permiso del usuario: 403
        Configuration::query()->update(['permission_to_edit_cpe' => true]);
        $this->api('PUT', "documents/{$document->id}", $payload, $this->admin)->assertStatus(403);

        // Con ambos: edita
        $this->allowEditPermission($this->admin);
        $this->api('PUT', "documents/{$document->id}", $payload, $this->admin)->assertOk();
        $this->assertEquals(40, (float) $document->fresh()->total);

        $this->api('PUT', 'documents/999999999', $payload, $this->admin)->assertStatus(404);
    }

    public function test_web_update_rechaza_un_rechazado_y_una_nota()
    {
        $item = $this->newItem(20);
        $document = $this->forceState($this->emitDocument($this->documentPayload($item, 1, 20, '03')), '09');

        // La guarda corre antes que la edición: no hace falta un cuerpo completo
        $this->app['auth']->shouldUse('web');
        Auth::login($this->user);
        $request = DocumentUpdateRequest::create("/documents/{$document->id}/update", 'POST', ['id' => $document->id]);

        $result = app(WebDocumentController::class)->update($request, $document->id);

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('rechazado por SUNAT', $result['message']);
        $this->assertSame('09', $document->fresh()->state_type_id);

        // Registrado pero sin permiso ni ser quien lo emitió: también lo rechaza
        $registered = $this->emitDocument($this->documentPayload($item, 1, 20, '03'));
        $this->app['auth']->shouldUse('web');
        Auth::login($this->admin);
        $result = app(WebDocumentController::class)->update($request, $registered->id);
        $this->assertFalse($result['success']);
        $this->assertStringContainsString('permiso', $result['message']);
    }

    // ------------------------------------------------------------------ notas de crédito

    public function test_nota_de_credito_total_tipo_01_reingresa_stock_y_deja_saldo_cero()
    {
        $a = $this->newItem(10);
        $b = $this->newItem(10);
        $warehouse = $this->userWarehouseId();
        $document = $this->acceptedDocument($a, $b);
        $this->assertStockMatchesKardex($a, $warehouse, 8);

        $response = $this->api('POST', "documents/{$document->id}/credit-note", [
            'note_type' => '01',
            'description' => 'Anulación de la venta por pedido del cliente',
            'actions' => ['send_xml_signed' => false],
        ], $this->user);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.document_type_id', '07')
            ->assertJsonPath('data.state_type_id', '01')
            ->assertJsonPath('data.total', 60)
            ->assertJsonPath('data.affected_document.id', $document->id)
            ->assertJsonStructure(['data' => ['id', 'number', 'external_id', 'links' => ['xml', 'pdf', 'cdr']]]);
        $this->assertStringStartsWith('B', $response->json('data.number'));

        $note = Document::findOrFail($response->json('data.id'));
        $this->assertSame($document->id, (int) $note->note->affected_document_id);
        $this->assertSame('01', $note->note->note_credit_type_id);
        $this->assertSame('02', $note->group_id);
        $this->assertCount(2, $note->items);
        $this->assertTrue(Storage::disk('tenant')->exists("signed/{$note->filename}.xml"));

        $this->assertStockMatchesKardex($a, $warehouse, 10);
        $this->assertStockMatchesKardex($b, $warehouse, 10);

        $this->api('GET', "documents/{$document->id}/notes", [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.credit_notes_total', 60)
            ->assertJsonPath('data.available_for_credit_note', 0)
            ->assertJsonPath('data.notes.0.id', $note->id)
            ->assertJsonPath('data.items.0.available_quantity', 0);

        // Una segunda nota supera el saldo
        $this->api('POST', "documents/{$document->id}/credit-note", ['note_type' => '07', 'description' => 'Otra',
            'items' => [['item_id' => $a->id, 'quantity' => 1]]], $this->user)
            ->assertStatus(422);

        // Aceptada la NC de anulación, el comprobante ya no admite notas
        $this->forceState($note, '05');
        $this->api('POST', "documents/{$document->id}/debit-note", ['note_type' => '01', 'description' => 'Intereses'], $this->user)
            ->assertStatus(409);

        // Una nota no se edita
        $this->forceState($note, '01');
        $this->api('PUT', "documents/{$note->id}", $this->documentPayload($a, 1, 20, '03'), $this->user)
            ->assertStatus(409);
        // ...ni admite notas
        $this->forceState($note, '05');
        $this->api('POST', "documents/{$note->id}/credit-note", ['note_type' => '01', 'description' => 'x'], $this->user)
            ->assertStatus(409);
    }

    public function test_nota_de_credito_parcial_por_item_valida_cantidades_y_saldo()
    {
        $a = $this->newItem(10);
        $b = $this->newItem(10);
        $warehouse = $this->userWarehouseId();
        $document = $this->acceptedDocument($a, $b, '01');
        $line_b = $document->items()->where('item_id', $b->id)->firstOrFail();

        // Devolución de 1 de A (precio original) y 2 de B por line_id
        $response = $this->api('POST', "documents/{$document->id}/credit-note", [
            'note_type' => '07',
            'description' => 'Devolución parcial',
            'date_of_issue' => date('Y-m-d'),
            'items' => [
                ['item_id' => $a->id, 'quantity' => 1],
                ['line_id' => $line_b->id, 'quantity' => 2, 'unit_price' => 10],
            ],
            'actions' => ['send_xml_signed' => false],
        ], $this->user);

        $response->assertStatus(201)->assertJsonPath('data.total', 35);
        $this->assertStringStartsWith('F', $response->json('data.number'));
        $note = Document::findOrFail($response->json('data.id'));
        $this->assertEquals(35, (float) $note->total);
        $this->assertEquals(29.66, (float) $note->total_taxed);
        $this->assertEquals(5.34, (float) $note->total_igv);

        $this->assertStockMatchesKardex($a, $warehouse, 9);
        $this->assertStockMatchesKardex($b, $warehouse, 9);

        $summary = $this->api('GET', "documents/{$document->id}/notes", [], $this->user)->assertOk();
        $this->assertEquals(25, $summary->json('data.available_for_credit_note'));
        $items = collect($summary->json('data.items'))->keyBy('item_id');
        $this->assertEquals(1, $items[$a->id]['available_quantity']);
        $this->assertEquals(1, $items[$b->id]['available_quantity']);

        // Más de lo que queda por devolver
        $exceso = $this->api('POST', "documents/{$document->id}/credit-note", ['note_type' => '07', 'description' => 'Exceso',
            'items' => [['item_id' => $a->id, 'quantity' => 2]]], $this->user);
        $exceso->assertStatus(422)->assertJsonPath('success', false);
        $this->assertStringContainsString('queda por devolver (1)', (string) $exceso->json('message'));

        // Disminución en el valor que supera el saldo (25)
        $this->api('POST', "documents/{$document->id}/credit-note", ['note_type' => '09', 'description' => 'Rebaja',
            'items' => [['line_id' => $line_b->id, 'quantity' => 3, 'unit_price' => 10]]], $this->user)
            ->assertStatus(422);

        // Tipo 01 (total) con notas previas
        $this->api('POST', "documents/{$document->id}/credit-note", ['note_type' => '01', 'description' => 'Anular'], $this->user)
            ->assertStatus(422);

        // Disminución en el valor dentro del saldo: no mueve stock
        $this->api('POST', "documents/{$document->id}/credit-note", ['note_type' => '09', 'description' => 'Rebaja',
            'items' => [['line_id' => $line_b->id, 'quantity' => 1, 'unit_price' => 5]], 'actions' => ['send_xml_signed' => false]], $this->user)
            ->assertStatus(201)->assertJsonPath('data.total', 5);
        $this->assertStockMatchesKardex($b, $warehouse, 9);
    }

    public function test_nota_de_credito_valida_estado_tipo_y_serie()
    {
        $a = $this->newItem(10);
        $b = $this->newItem(10);

        // Registrado (01) y rechazado (09): 409
        $this->openCash(0);
        $registered = $this->emitDocument($this->linesPayload([[$a, 1, 10]], '03', [$this->pago('01', 10)]));
        $this->api('POST', "documents/{$registered->id}/credit-note", ['note_type' => '01', 'description' => 'x'], $this->user)
            ->assertStatus(409);
        $rejected = $this->forceState($registered, '09');
        $response = $this->api('POST', "documents/{$rejected->id}/credit-note", ['note_type' => '01', 'description' => 'x'], $this->user);
        $response->assertStatus(409);
        $this->assertStringContainsString('rechazado', (string) $response->json('message'));

        $document = $this->acceptedDocument($a, $b);
        $before = DB::connection('tenant')->table('documents')->count();

        $cases = [
            'sin motivo' => ['note_type' => '07'],
            'tipo inexistente' => ['note_type' => '99', 'description' => 'x'],
            'tipo 03 (importes en cero)' => ['note_type' => '03', 'description' => 'x'],
            'tipo total con items' => ['note_type' => '06', 'description' => 'x', 'items' => [['item_id' => $a->id, 'quantity' => 1]]],
            'serie de factura en una boleta' => ['note_type' => '01', 'description' => 'x', 'series' => 'FC01'],
            'producto que no está' => ['note_type' => '07', 'description' => 'x', 'items' => [['item_id' => $this->newItem(0)->id, 'quantity' => 1]]],
            'precio mayor al vendido' => ['note_type' => '07', 'description' => 'x', 'items' => [['item_id' => $a->id, 'quantity' => 1, 'unit_price' => 99]]],
            'fecha anterior al comprobante' => ['note_type' => '01', 'description' => 'x', 'date_of_issue' => '2000-01-01'],
        ];

        foreach ($cases as $case => $body) {
            $response = $this->api('POST', "documents/{$document->id}/credit-note", $body, $this->user);
            $this->assertSame(422, $response->status(), "{$case}: " . $response->getContent());
            $this->assertFalse($response->json('success'));
        }

        $this->assertSame($before, DB::connection('tenant')->table('documents')->count(), 'Ninguna nota rechazada quedó registrada');

        // Vendedor ajeno: 403
        $this->api('POST', "documents/{$document->id}/credit-note", ['note_type' => '01', 'description' => 'x'], $this->makeUser('seller'))
            ->assertStatus(403);
        $this->api('GET', "documents/{$document->id}/notes", [], $this->makeUser('seller'))
            ->assertStatus(403);
    }

    // ------------------------------------------------------------------ notas de débito

    public function test_nota_de_debito_por_intereses_no_mueve_stock()
    {
        $a = $this->newItem(10);
        $b = $this->newItem(10);
        $warehouse = $this->userWarehouseId();
        $document = $this->acceptedDocument($a, $b, '01');
        $line_a = $document->items()->where('item_id', $a->id)->firstOrFail();

        $response = $this->api('POST', "documents/{$document->id}/debit-note", [
            'note_type' => '01',
            'description' => 'Intereses por mora',
            'items' => [['line_id' => $line_a->id, 'quantity' => 1, 'unit_price' => 5.9]],
            'actions' => ['send_xml_signed' => false],
        ], $this->user);

        $response->assertStatus(201)
            ->assertJsonPath('data.document_type_id', '08')
            ->assertJsonPath('data.note_type', '01')
            ->assertJsonPath('data.total', 5.9);
        $this->assertStringStartsWith('FD', $response->json('data.number'));

        $note = Document::findOrFail($response->json('data.id'));
        $this->assertSame($document->id, (int) $note->note->affected_document_id);
        $this->assertSame('01', $note->note->note_debit_type_id);
        $this->assertEquals(5, (float) $note->total_value);

        $this->assertStockMatchesKardex($a, $warehouse, 8);

        $this->api('GET', "documents/{$document->id}/notes", [], $this->user)
            ->assertOk()
            ->assertJsonPath('data.debit_notes_total', 5.9)
            ->assertJsonPath('data.available_for_credit_note', 60)
            ->assertJsonPath('data.notes.0.document_type_id', '08');

        // Penalidad (13): solo desde el web
        $this->api('POST', "documents/{$document->id}/debit-note", ['note_type' => '13', 'description' => 'Penalidad'], $this->user)
            ->assertStatus(422);
    }
}
