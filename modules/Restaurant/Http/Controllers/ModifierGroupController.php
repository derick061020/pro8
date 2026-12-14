<?php

namespace Modules\Restaurant\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\Restaurant\Models\ModifierGroup;
use App\Models\Tenant\Item;

use Modules\Restaurant\Imports\ModifierGroupsImport;
use Maatwebsite\Excel\Facades\Excel;

use Modules\Restaurant\Exports\ModifierGroupFormatExport;

class ModifierGroupController extends Controller
{
    public function downloadTemplate()
    {
        return Excel::download(new ModifierGroupFormatExport, 'plantilla_grupos_modificadores.xlsx');
    }

    public function import(Request $request)
    {
        if ($request->hasFile('file')) {
            try {
                $import = new ModifierGroupsImport();
                Excel::import($import, $request->file('file'));
                return response()->json([
                    'success' => true,
                    'message' => 'Se importaron los datos correctamente.'
                ]);
            } catch (\Exception $e) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error al importar archivos',
                    'line' => $e->getLine(),
                    'msg' => $e->getMessage()
                ], 500);
            }
        }
        return response()->json([
            'success' => false,
            'message' => 'Error al subir archivo',
            'line' => 0,
            'msg' => 'No se ha encontrado el archivo'
        ], 500);
    }
    /**
     * List all modifier groups
     */
    public function records()
    {
        $groups = ModifierGroup::orderBy('name')->get();
        return response()->json(['data' => $groups]);
    }

    /**
     * Render web index page for modifier groups
     */
    public function indexPage()
    {
        return view('restaurant::modifier_groups.index');
    }

    /**
     * Store a new modifier group
     */
    public function store(Request $request)
    {
        $data = $request->only(['name', 'selection_type', 'items', 'active']);
        $group = ModifierGroup::create($data);
        return response()->json(['data' => $group], 201);
    }

    /**
     * Show a single group
     */
    public function show($id)
    {
        $group = ModifierGroup::findOrFail($id);
        return response()->json(['data' => $group]);
    }

    /**
     * Update a group
     */
    public function update(Request $request, $id)
    {
        $group = ModifierGroup::findOrFail($id);
        $group->fill($request->only(['name', 'selection_type', 'items', 'active']));
        $group->save();
        return response()->json(['data' => $group]);
    }

    /**
     * Delete a group
     */
    public function destroy($id)
    {
        $group = ModifierGroup::findOrFail($id);
        $group->delete();
        return response()->json(['success' => true]);
    }

    /**
     * Assign groups to an item (sync)
     * Accepts payload: { group_ids: [1,2], default_open_map: {groupId: true|false} }
     */
    public function assignToItem(Request $request, $itemId)
    {
        $item = Item::findOrFail($itemId);
        $groupIds = $request->input('group_ids', []);
        $defaultOpenMap = $request->input('default_open_map', []);

        $syncData = [];
        foreach ($groupIds as $gid) {
            $syncData[$gid] = ['default_open' => isset($defaultOpenMap[$gid]) ? (bool)$defaultOpenMap[$gid] : false];
        }

        $item->modifierGroups()->sync($syncData);

        return response()->json(['data' => $item->modifierGroups()->get()]);
    }

    /**
     * Get groups assigned to an item
     */
    public function groupsForItem($itemId)
    {
        $item = Item::findOrFail($itemId);
        return response()->json(['data' => $item->modifierGroups()->get()]);
    }
}
