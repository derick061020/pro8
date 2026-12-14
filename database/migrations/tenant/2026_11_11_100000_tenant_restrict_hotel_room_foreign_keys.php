<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Las habitaciones ya no se borran en cascada.
 *
 * Con ON DELETE CASCADE, eliminar una ubicación (piso), una categoría o el
 * producto "Habitación 101" borraba sus habitaciones, incluso ocupadas, y las
 * estadías quedaban apuntando a habitaciones que ya no existían. Con RESTRICT
 * la base de datos rechaza ese borrado; los controladores avisan antes con un
 * mensaje claro.
 *
 * No toca datos: solo cambia la regla de borrado de cuatro claves foráneas.
 */
return new class extends Migration
{
    /**
     * tabla => [columna => [tabla referenciada, columna referenciada]]
     */
    private $foreign_keys = [
        'hotel_rooms' => [
            'hotel_floor_id'    => ['hotel_floors', 'id'],
            'hotel_category_id' => ['hotel_categories', 'id'],
            'item_id'           => ['items', 'id'],
        ],
        'hotel_rent_items' => [
            'item_id' => ['items', 'id'],
        ],
    ];

    public function up()
    {
        $this->changeDeleteRule('RESTRICT');
    }

    public function down()
    {
        $this->changeDeleteRule('CASCADE');
    }

    private function changeDeleteRule($rule)
    {
        foreach ($this->foreign_keys as $table => $columns) {
            if (!Schema::hasTable($table)) {
                continue;
            }

            foreach ($columns as $column => [$referenced_table, $referenced_column]) {
                if (!Schema::hasColumn($table, $column) || !Schema::hasTable($referenced_table)) {
                    continue;
                }

                // El nombre puede variar entre empresas: se busca por columna.
                $constraint = DB::selectOne(
                    'SELECT CONSTRAINT_NAME AS name FROM information_schema.KEY_COLUMN_USAGE
                      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
                        AND REFERENCED_TABLE_NAME = ?',
                    [$table, $column, $referenced_table]
                );

                $name = $constraint ? $constraint->name : "{$table}_{$column}_foreign";

                if ($constraint) {
                    DB::statement("ALTER TABLE `{$table}` DROP FOREIGN KEY `{$name}`");
                }

                DB::statement(
                    "ALTER TABLE `{$table}` ADD CONSTRAINT `{$name}` FOREIGN KEY (`{$column}`)
                     REFERENCES `{$referenced_table}` (`{$referenced_column}`) ON DELETE {$rule}"
                );
            }
        }
    }
};
