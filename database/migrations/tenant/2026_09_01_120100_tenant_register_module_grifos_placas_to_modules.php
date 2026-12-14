<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    const CONNECTION = 'tenant';

    const MODULE_VALUE = 'grifos_placas';
    const MODULE_DESCRIPTION = 'Grifos y placas';
    const MODULE_PREFERRED_ID = 55;

    const REFERENCE_VALUE = 'hotels';
    const FALLBACK_ORDER_MENU = 18;

    const LEVEL_VALUE = 'grifos_placas_despacho';
    const LEVEL_DESCRIPTION = 'Despacho';
    const LEVEL_PREFERRED_ID = 97;

    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        $module = $this->table('modules')->where('value', self::MODULE_VALUE)->first();

        if ($module) {
            $module_id = $module->id;
        } else {
            $order_menu = $this->targetOrderMenu();

            $this->table('modules')->where('order_menu', '>=', $order_menu)->increment('order_menu');

            $module_id = $this->insertWithPreferredId('modules', self::MODULE_PREFERRED_ID, [
                'value' => self::MODULE_VALUE,
                'description' => self::MODULE_DESCRIPTION,
                'order_menu' => $order_menu,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        if (!$this->table('module_levels')->where('value', self::LEVEL_VALUE)->exists()) {
            $this->insertWithPreferredId('module_levels', self::LEVEL_PREFERRED_ID, [
                'value' => self::LEVEL_VALUE,
                'description' => self::LEVEL_DESCRIPTION,
                'module_id' => $module_id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        $module = $this->table('modules')->where('value', self::MODULE_VALUE)->first();

        if ($module === null) {
            return;
        }

        $level_ids = $this->table('module_levels')->where('module_id', $module->id)->pluck('id');

        if ($level_ids->isNotEmpty()) {
            $this->table('module_level_user')->whereIn('module_level_id', $level_ids)->delete();
            $this->table('module_levels')->whereIn('id', $level_ids)->delete();
        }

        $this->table('module_user')->where('module_id', $module->id)->delete();
        $this->table('modules')->where('id', $module->id)->delete();

        $this->table('modules')->where('order_menu', '>', $module->order_menu)->decrement('order_menu');
    }

    /**
     * Posición inmediatamente posterior a Hoteles.
     *
     * @return int
     */
    private function targetOrderMenu()
    {
        $reference = $this->table('modules')->where('value', self::REFERENCE_VALUE)->first();

        return $reference ? (int) $reference->order_menu + 1 : self::FALLBACK_ORDER_MENU;
    }

    /**
     * Los ids deben coincidir con los de la base system: al crear un cliente nuevo
     * (ClientController@store) los ids elegidos en system se insertan tal cual en module_user del
     * tenant. Por eso se reserva un id fijo y solo si ya está ocupado se cae al autoincremento.
     *
     * @param string $table
     * @param int    $preferred_id
     * @param array  $data
     *
     * @return int
     */
    private function insertWithPreferredId($table, $preferred_id, array $data)
    {
        if (!$this->table($table)->where('id', $preferred_id)->exists()) {
            $this->table($table)->insert(array_merge(['id' => $preferred_id], $data));

            return $preferred_id;
        }

        return (int) $this->table($table)->insertGetId($data);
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
