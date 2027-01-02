<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Permisos por usuario para las pantallas del hotel que no tenían casilla
 * (Junior 02/01/2027): Reservas, Cochera, Avisos de Yape, Mensajes de WhatsApp,
 * Facturas a empresas, Personalizar web y Blog. Se asignan a todos los usuarios
 * que ya tenían algún permiso del hotel para que nadie pierda acceso; luego se
 * desmarcan por usuario en Usuarios.
 */
return new class extends Migration
{
    public const LEVELS = [
        'hotels_reservations' => 'Reservas',
        'hotels_parking' => 'Cochera',
        'hotels_yape' => 'Avisos de Yape',
        'hotels_whatsapp' => 'Mensajes de WhatsApp',
        'hotels_company_invoices' => 'Facturas a empresas',
        'hotels_web' => 'Personalizar web',
        'hotels_blog' => 'Blog',
    ];

    public function up()
    {
        $db = DB::connection('tenant');
        $module = $db->table('modules')->where('value', 'hotels')->first();
        if (!$module) {
            return;
        }

        $oldLevelIds = $db->table('module_levels')->where('module_id', $module->id)
            ->whereNotIn('value', array_keys(self::LEVELS))->pluck('id');
        $userIds = $db->table('module_level_user')->whereIn('module_level_id', $oldLevelIds)
            ->distinct()->pluck('user_id')->push(1)->unique();

        foreach (self::LEVELS as $value => $description) {
            $levelId = $db->table('module_levels')->where('value', $value)->value('id');
            if (!$levelId) {
                $levelId = $db->table('module_levels')->insertGetId([
                    'module_id' => $module->id,
                    'value' => $value,
                    'description' => $description,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            foreach ($userIds as $userId) {
                if (!$db->table('users')->where('id', $userId)->exists()) {
                    continue;
                }
                $assigned = $db->table('module_level_user')
                    ->where('user_id', $userId)->where('module_level_id', $levelId)->exists();
                if (!$assigned) {
                    $db->table('module_level_user')->insert(['user_id' => $userId, 'module_level_id' => $levelId]);
                }
            }
        }
    }

    public function down()
    {
        $db = DB::connection('tenant');
        $ids = $db->table('module_levels')->whereIn('value', array_keys(self::LEVELS))->pluck('id');
        $db->table('module_level_user')->whereIn('module_level_id', $ids)->delete();
        $db->table('module_levels')->whereIn('id', $ids)->delete();
    }
};
