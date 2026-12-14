<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class TenantAddClosingAuditToCash extends Migration
{
    public function up()
    {
        Schema::table('cash', function (Blueprint $table) {
            // Quien cerro la caja y cuando. Antes el cierre no dejaba rastro:
            // date_closed/time_closed son el corte contable, no la autoria.
            $table->unsignedInteger('closed_by_user_id')->nullable()->after('state');
            $table->timestamp('closed_at')->nullable()->after('closed_by_user_id');

            $table->foreign('closed_by_user_id')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down()
    {
        Schema::table('cash', function (Blueprint $table) {
            $table->dropForeign(['closed_by_user_id']);
            $table->dropColumn(['closed_by_user_id', 'closed_at']);
        });
    }
}
