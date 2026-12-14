<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Límites del reseller fijados por API (App\Support\ResellerLimits).
 * null = usar el valor del .env; 0 = ilimitado.
 */
class AddResellerLimitsToConfigurationsTable extends Migration
{
    public function up()
    {
        Schema::table('configurations', function (Blueprint $table) {
            if (!Schema::hasColumn('configurations', 'limit_clients')) {
                $table->unsignedInteger('limit_clients')->nullable();
            }
            if (!Schema::hasColumn('configurations', 'limit_documents_monthly')) {
                $table->unsignedInteger('limit_documents_monthly')->nullable();
            }
            if (!Schema::hasColumn('configurations', 'limit_storage_gb')) {
                $table->decimal('limit_storage_gb', 10, 2)->nullable();
            }
        });
    }

    public function down()
    {
        Schema::table('configurations', function (Blueprint $table) {
            foreach (['limit_clients', 'limit_documents_monthly', 'limit_storage_gb'] as $column) {
                if (Schema::hasColumn('configurations', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
}
