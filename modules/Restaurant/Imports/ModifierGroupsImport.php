<?php

namespace Modules\Restaurant\Imports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Modules\Restaurant\Models\ModifierGroup;
use Exception;

class ModifierGroupsImport implements ToCollection, WithHeadingRow
{
    public function collection(Collection $rows)
    {
        // Group rows by 'Group Name'
        $grouped = $rows->groupBy('nombre_del_grupo_group_name');

        foreach ($grouped as $groupName => $items) {
            if (!$groupName) continue;

            // Get group level data from the first row of the group
            $firstRow = $items->first();
            $selectionTypeInput = strtolower($firstRow['tipo_de_seleccion_selection_type'] ?? 'unica');
            $selectionType = ($selectionTypeInput === 'multiple' || $selectionTypeInput === 'múltiple') ? 'multiple' : 'single';

            // Prepare items array
            $options = [];
            foreach ($items as $itemRow) {
                if (!empty($itemRow['nombre_del_modificador_modifier_name'])) {
                    $options[] = [
                        'name' => $itemRow['nombre_del_modificador_modifier_name'],
                        'price' => (float) ($itemRow['precio_price'] ?? 0)
                    ];
                }
            }

            // Create or Update the ModifierGroup
            // We use 'name' as the unique key to avoid duplicates or to update existing ones
            // Logic: If it exists, update items. If not, create.
            $modifierGroup = ModifierGroup::firstOrNew(['name' => $groupName]);
            $modifierGroup->selection_type = $selectionType;
            $modifierGroup->items = $options;
            $modifierGroup->active = true;
            $modifierGroup->save();
        }
    }
}
