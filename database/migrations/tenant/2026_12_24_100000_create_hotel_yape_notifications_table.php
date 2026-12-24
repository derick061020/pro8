<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Avisos de Yape/Plin que manda el celular del hotel (app que lee la notificación del abono)
return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasTable('hotel_yape_notifications')) {
            Schema::create('hotel_yape_notifications', function (Blueprint $table) {
                $table->id();
                $table->string('app', 20)->default('yape');
                $table->string('payer_name', 150)->nullable();
                $table->decimal('amount', 12, 2)->nullable();
                $table->string('security_code', 10)->nullable();
                $table->text('raw_title')->nullable();
                $table->text('raw_text')->nullable();
                $table->string('device', 80)->nullable();
                $table->timestamp('received_at')->nullable();
                $table->unsignedInteger('checked_by')->nullable();
                $table->timestamp('checked_at')->nullable();
                $table->timestamps();
                $table->index('received_at');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('hotel_yape_notifications');
    }
};
