<?php

namespace Tests\Unit\Restaurant;

use App\Services\CentrifugoService;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Restaurant\Models\PrintOrder;
use Modules\Restaurant\Models\PrintOrderAttempt;
use Modules\Restaurant\Services\PrintOrderRegistry;
use Tests\Unit\TenantSchedules\TenantSchedulesTestCase;

/**
 * Impresión directa: mozo registra lo que mandó a su BuhoPrinter y el agente
 * reporta cómo terminó. Los avisos llegan en cualquier orden y se repiten.
 *
 * Usa la base de TenantSchedulesTestCase (SQLite en memoria, sin base real).
 *
 *   vendor/bin/phpunit tests/Unit/Restaurant/PrintOrderRegistryTest.php
 */
class PrintOrderRegistryTest extends TenantSchedulesTestCase
{
    /** @var array eventos publicados en Centrifugo */
    private $published = [];

    /** @var PrintOrderRegistry */
    private $registry;

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow('2026-12-07 12:00:00');

        $this->createPrintTables();

        $this->published = [];
        $this->mock(CentrifugoService::class, function ($mock) {
            $mock->shouldReceive('publish')->andReturnUsing(function ($channel, $data) {
                $this->published[] = $data;
            });
        });

        $this->registry = $this->app->make(PrintOrderRegistry::class);
    }

    public function test_dispatch_then_report_marks_order_printed(): void
    {
        $order = $this->dispatch('o1', 'a1', 'COCINA', ['pdf_b64' => 'UERG', 'source' => 'comanda', 'reference' => 'Salón · Mesa 4']);

        $this->assertSame(PrintOrder::STATUS_SENT, $order->status);
        $this->assertSame('sent', $order->state);

        $order = $this->report('o1', 'a1', 2);

        $this->assertSame(PrintOrder::STATUS_PRINTED, $order->status);
        $this->assertSame('COCINA', $order->name_printer);
        $this->assertSame('comanda', $order->source);
        $this->assertSame(1, $order->attempts()->count());
        $this->assertNotNull($order->attempts()->first()->reported_at);
        $this->assertSame('android', $order->attempts()->first()->platform);

        $this->assertCount(2, $this->published);
        $this->assertSame('print-order-updated', $this->published[1]['event']);
        $this->assertSame('printed', $this->published[1]['payload']['state']);
        $this->assertArrayNotHasKey('pdf_b64', $this->published[1]['payload']);
    }

    public function test_report_before_dispatch_keeps_reported_status(): void
    {
        $this->report('o1', 'a1', 2);

        $order = $this->dispatch('o1', 'a1', 'COCINA', ['pdf_b64' => 'UERG', 'reference' => 'Mesa 4', 'device_id' => 'tablet-1']);

        $this->assertSame(PrintOrder::STATUS_PRINTED, $order->status);
        $this->assertSame('Mesa 4', $order->reference);
        $this->assertSame('UERG', $order->getAttributes()['pdf_b64']);
        $this->assertSame(1, PrintOrderAttempt::count());
        $this->assertSame('tablet-1', PrintOrderAttempt::first()->device_id);
    }

    public function test_repeated_report_is_ignored(): void
    {
        $this->dispatch('o1', 'a1', 'COCINA');
        $this->report('o1', 'a1', 3, 'Sin papel');
        $published = count($this->published);

        $order = $this->report('o1', 'a1', 2);

        $this->assertSame(PrintOrder::STATUS_FAILED, $order->status);
        $this->assertSame('Sin papel', $order->error);
        $this->assertCount($published, $this->published);
    }

    public function test_retry_to_other_printer_becomes_current_attempt(): void
    {
        $this->dispatch('o1', 'a1', 'COCINA');
        $this->report('o1', 'a1', 3, 'Impresora apagada');

        $order = $this->dispatch('o1', 'a2', 'BARRA');

        $this->assertSame(PrintOrder::STATUS_SENT, $order->status);
        $this->assertSame('BARRA', $order->name_printer);
        $this->assertNull($order->error);

        $order = $this->report('o1', 'a2', 2);

        $this->assertSame(PrintOrder::STATUS_PRINTED, $order->status);
        $this->assertSame(2, $order->attempts()->count());
    }

    public function test_late_report_of_previous_attempt_only_goes_to_history(): void
    {
        $this->dispatch('o1', 'a1', 'COCINA');
        $this->dispatch('o1', 'a2', 'COCINA'); // reintento antes de que llegara el reporte de a1

        $order = $this->report('o1', 'a1', 2);

        $this->assertSame(PrintOrder::STATUS_SENT, $order->status);
        $this->assertSame($this->uuid('a2'), $order->attempt_uuid);
        $this->assertSame(PrintOrderAttempt::STATUS_PRINTED, PrintOrderAttempt::where('attempt_uuid', $this->uuid('a1'))->value('status'));
    }

    public function test_unreported_order_is_lost_after_90_seconds(): void
    {
        $this->dispatch('o1', 'a1', 'COCINA');

        Carbon::setTestNow('2026-12-07 12:01:29');
        $this->assertSame('sent', PrintOrder::first()->state);
        $this->assertSame(0, PrintOrder::lost()->count());

        Carbon::setTestNow('2026-12-07 12:01:31');
        $this->assertSame('lost', PrintOrder::first()->state);
        $this->assertSame(1, PrintOrder::lost()->count());
    }

    public function test_pdf_is_retryable_only_for_24_hours(): void
    {
        $this->dispatch('o1', 'a1', 'COCINA', ['pdf_b64' => 'UERG']);

        $listed = PrintOrder::withoutPdf()->first();
        $this->assertArrayNotHasKey('pdf_b64', $listed->getAttributes());
        $this->assertTrue($listed->hasRetryablePdf());

        Carbon::setTestNow('2026-12-08 12:00:01');
        $this->assertFalse(PrintOrder::withoutPdf()->first()->hasRetryablePdf());
    }

    public function test_dismiss_sets_status_and_publishes(): void
    {
        $order = $this->dispatch('o1', 'a1', 'COCINA');

        $order = $this->registry->dismiss($order);

        $this->assertSame('dismissed', $order->state);
        $this->assertSame('dismissed', end($this->published)['payload']['state']);
    }

    // ─── ayudantes ──────────────────────────────────────────────────────────

    /** uuid estable a partir de un nombre corto, para leer las pruebas */
    private function uuid(string $name): string
    {
        $h = md5($name);

        return sprintf('%s-%s-4%s-8%s-%s', substr($h, 0, 8), substr($h, 8, 4), substr($h, 13, 3), substr($h, 17, 3), substr($h, 20, 12));
    }

    private function dispatch(string $order, string $attempt, string $printer, array $extra = []): PrintOrder
    {
        return $this->registry->registerDispatch([
            'uuid'         => $this->uuid($order),
            'attempt_uuid' => $this->uuid($attempt),
            'name_printer' => $printer,
        ] + $extra, 7);
    }

    private function report(string $order, string $attempt, int $status, ?string $error = null): PrintOrder
    {
        return $this->registry->reportAttempt($this->uuid($order), [
            'attempt_uuid' => $this->uuid($attempt),
            'status'       => $status,
            'error'        => $error,
            'platform'     => 'android',
            'device_id'    => 'tablet-1',
        ]);
    }

    /** Mismo esquema que las migraciones de MySQL, en SQLite */
    private function createPrintTables(): void
    {
        $schema = Schema::connection('tenant');

        $schema->create('users', function (Blueprint $table) {
            $table->increments('id');
            $table->string('name')->nullable();
        });

        $schema->create('print_orders', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->nullable()->unique();
            $table->uuid('attempt_uuid')->nullable();
            $table->string('name_printer');
            $table->tinyInteger('status')->default(0);
            $table->string('source', 20)->nullable();
            $table->string('reference')->nullable();
            $table->unsignedInteger('table_id')->nullable();
            $table->unsignedInteger('document_id')->nullable();
            $table->unsignedInteger('sale_note_id')->nullable();
            $table->unsignedInteger('user_id')->nullable();
            $table->string('device_id', 64)->nullable();
            $table->string('error', 500)->nullable();
            $table->timestamp('last_attempt_at')->nullable();
            $table->longText('pdf_b64')->nullable();
            $table->timestamps();
        });

        $schema->create('print_order_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('print_order_id')->constrained('print_orders')->cascadeOnDelete();
            $table->uuid('attempt_uuid')->unique();
            $table->string('name_printer');
            $table->tinyInteger('status')->default(1);
            $table->string('error', 500)->nullable();
            $table->string('device_id', 64)->nullable();
            $table->string('platform', 20)->nullable();
            $table->unsignedInteger('user_id')->nullable();
            $table->timestamp('reported_at')->nullable();
            $table->timestamps();
        });
    }
}
