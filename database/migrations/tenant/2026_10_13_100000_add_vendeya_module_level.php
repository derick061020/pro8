<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up()
    {
        $level = DB::table('module_levels')->where('value', 'vendeya')->first();

        if (!$level) {
            $moduleId = DB::table('module_levels')->where('value', 'pos_garage')->value('module_id');

            if (!$moduleId) {
                $moduleId = DB::table('modules')->where('value', 'documents')->value('id') ?: 1;
            }

            $levelId = DB::table('module_levels')->insertGetId([
                'value' => 'vendeya',
                'description' => 'Vendeya',
                'module_id' => $moduleId,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $levelId = $level->id;
        }

        $userIds = DB::table('users')->where('type', 'admin')->pluck('id');

        if (DB::table('users')->where('id', 1)->exists() && !$userIds->contains(1)) {
            $userIds->push(1);
        }

        foreach ($userIds as $userId) {
            $assigned = DB::table('module_level_user')
                ->where('module_level_id', $levelId)
                ->where('user_id', $userId)
                ->exists();

            if (!$assigned) {
                DB::table('module_level_user')->insert([
                    'module_level_id' => $levelId,
                    'user_id' => $userId,
                ]);
            }
        }
    }

    public function down()
    {
        $level = DB::table('module_levels')->where('value', 'vendeya')->first();

        if (!$level) {
            return;
        }

        DB::table('module_level_user')->where('module_level_id', $level->id)->delete();
        DB::table('module_levels')->where('id', $level->id)->delete();
    }
};
