<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Impresión directa: cada equipo le manda el PDF a su BuhoPrinter local y el
 * backend solo registra el proceso (a qué impresora fue, cómo terminó, si se
 * perdió) y guarda el PDF para poder reintentar desde la vista (solo se ofrece
 * durante 24 h; no hay limpieza automática nueva).
 *
 * Las órdenes antiguas (de la vía por Redis, ya retirada) no tienen uuid y
 * quedan solo como historial.
 */
return new class extends Migration
{
    public function up()
    {
        Schema::table('print_orders', function (Blueprint $table) {
            $table->uuid('uuid')->nullable()->unique()->after('id')
                ->comment('Lo genera mozo. Null en las órdenes de la vía Redis');
            $table->uuid('attempt_uuid')->nullable()->after('uuid')
                ->comment('Intento vigente: solo su reporte cambia el status de la orden');
            $table->string('source', 20)->nullable()->after('status')
                ->comment('comanda | precuenta | documento');
            $table->string('reference')->nullable()->after('source')
                ->comment('Texto para la vista: ambiente y mesa, o número del comprobante');
            $table->unsignedInteger('table_id')->nullable()->after('reference');
            $table->unsignedInteger('document_id')->nullable()->after('table_id');
            $table->unsignedInteger('sale_note_id')->nullable()->after('document_id');
            $table->unsignedInteger('user_id')->nullable()->after('sale_note_id');
            $table->string('device_id', 64)->nullable()->after('user_id')
                ->comment('Equipo que originó la orden');
            $table->string('error', 500)->nullable()->after('device_id')
                ->comment('Motivo del último fallo, lo manda BuhoPrinter');
            $table->timestamp('last_attempt_at')->nullable()->after('error')
                ->comment('Cuándo se mandó el intento vigente: base para calcular «perdida»');

            $table->index(['status', 'created_at']);
        });

        // Nullable: una orden puede nacer del reporte del agente, antes de que mozo mande el PDF
        DB::statement('ALTER TABLE `print_orders` MODIFY `pdf_b64` LONGTEXT NULL');
        DB::statement("ALTER TABLE `print_orders` MODIFY `status` TINYINT NOT NULL DEFAULT 0 COMMENT '0 = pendiente (Redis), 1 = enviada al agente, 2 = impresa, 3 = fallida, 5 = descartada'");

        Schema::create('print_order_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('print_order_id')->constrained('print_orders')->cascadeOnDelete();
            $table->uuid('attempt_uuid')->unique()
                ->comment('Lo genera mozo; hace idempotente el reporte del agente');
            $table->string('name_printer');
            $table->tinyInteger('status')->default(1)->comment('1 = enviado, 2 = impreso, 3 = fallido');
            $table->string('error', 500)->nullable();
            $table->string('device_id', 64)->nullable();
            $table->string('platform', 20)->nullable()->comment('android | windows | macos | linux');
            $table->unsignedInteger('user_id')->nullable();
            $table->timestamp('reported_at')->nullable()->comment('Cuándo llegó el reporte del agente');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('print_order_attempts');

        DB::table('print_orders')->whereNull('pdf_b64')->delete();
        DB::statement('ALTER TABLE `print_orders` MODIFY `pdf_b64` LONGTEXT NOT NULL');

        Schema::table('print_orders', function (Blueprint $table) {
            $table->dropIndex(['status', 'created_at']);
            $table->dropUnique(['uuid']);
            $table->dropColumn([
                'uuid', 'attempt_uuid', 'source', 'reference', 'table_id', 'document_id',
                'sale_note_id', 'user_id', 'device_id', 'error', 'last_attempt_at',
            ]);
        });
    }
};
