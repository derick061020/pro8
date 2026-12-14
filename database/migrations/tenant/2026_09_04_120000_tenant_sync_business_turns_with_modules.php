<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    const CONNECTION = 'tenant';

    const REQUIRED_MODULE = [
        'hotel' => 'hotels',
        'restaurant' => 'restaurant_app',
        'pharmacy' => 'digemid',
        'tap' => 'grifos_placas',
    ];

    const TENANT_ADMIN_USER_ID = 1;

    /**
     *
     * @return void
     */
    public function up()
    {
        if (!Schema::connection(self::CONNECTION)->hasTable('business_turns')) {
            return;
        }

        $this->grantTapModuleToActiveTurn();

        $enabled_modules = $this->table('modules')
            ->join('module_user', 'module_user.module_id', '=', 'modules.id')
            ->where('module_user.user_id', self::TENANT_ADMIN_USER_ID)
            ->pluck('modules.value')
            ->all();

        $enabled_turns = [];

        foreach (self::REQUIRED_MODULE as $turn_value => $module_value) {
            if (in_array($module_value, $enabled_modules, true)) {
                $enabled_turns[] = $turn_value;
            }
        }

        $this->table('business_turns')
            ->whereIn('value', array_keys(self::REQUIRED_MODULE))
            ->whereNotIn('value', $enabled_turns)
            ->update(['active' => false, 'updated_at' => now()]);

        if (!empty($enabled_turns)) {
            $this->table('business_turns')
                ->whereIn('value', $enabled_turns)
                ->update(['active' => true, 'updated_at' => now()]);
        }

        if (Schema::connection(self::CONNECTION)->hasTable('configurations')
            && Schema::connection(self::CONNECTION)->hasColumn('configurations', 'is_pharmacy')) {
            $this->table('configurations')
                ->update(['is_pharmacy' => in_array('pharmacy', $enabled_turns, true)]);
        }
    }

    /**
     *
     * @return void
     */
    public function down()
    {
        //
    }

    /**
     * El módulo Grifos y placas nació después que el giro: quien ya usaba Grifos lo conserva
     * recibiendo el módulo, en lugar de perder el giro por no tenerlo contratado.
     *
     * @return void
     */
    private function grantTapModuleToActiveTurn()
    {
        $tap_active = $this->table('business_turns')
            ->where('value', 'tap')
            ->where('active', true)
            ->exists();

        if (!$tap_active) {
            return;
        }

        $user_id = self::TENANT_ADMIN_USER_ID;

        if (!$this->table('users')->where('id', $user_id)->exists()) {
            return;
        }

        $module = $this->table('modules')->where('value', self::REQUIRED_MODULE['tap'])->first();

        if (!$module) {
            return;
        }

        $has_module = $this->table('module_user')
            ->where('module_id', $module->id)
            ->where('user_id', $user_id)
            ->exists();

        if (!$has_module) {
            $this->table('module_user')->insert(['module_id' => $module->id, 'user_id' => $user_id]);
        }

        $level_ids = $this->table('module_levels')->where('module_id', $module->id)->pluck('id');

        foreach ($level_ids as $level_id) {
            $has_level = $this->table('module_level_user')
                ->where('module_level_id', $level_id)
                ->where('user_id', $user_id)
                ->exists();

            if (!$has_level) {
                $this->table('module_level_user')->insert(['module_level_id' => $level_id, 'user_id' => $user_id]);
            }
        }
    }

    /**
     * @param string $table
     *
     * @return \Illuminate\Database\Query\Builder
     */
    private function table($table)
    {
        return DB::connection(self::CONNECTION)->table($table);
    }
};
