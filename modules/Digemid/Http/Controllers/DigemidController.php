<?php

namespace Modules\Digemid\Http\Controllers;

use App\Helpers\CacheHelper;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Item;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Routing\Controller;

class DigemidController extends Controller
{
    /**
     * Display a listing of the resource.
     * @return Response
     */
    public function index()
    {
        return view('digemid::index');
    }
    /**
     * Marca o desmarca un producto como Exportable. Recibe el valor deseado (antes alternaba,
     * y la pantalla volvía a invertirlo) y limpia el caché de la lista de productos.
     */
    public function updateExportableItem(Request $request, Item $item)
    {
        $catDigemid = $item->cat_digemid()->first();
        if (empty($catDigemid)) {
            return response()->json([
                'success' => false,
                'message' => 'El producto aún no está enlazado al catálogo DIGEMID: importe el catálogo para poder exportarlo.',
            ], 422);
        }

        $exportable = $request->has('exportable') ? $request->boolean('exportable') : !$catDigemid->isActive();
        $catDigemid->setActive($exportable);
        if ($exportable) {
            $catDigemid->updatePrices();
        }
        $catDigemid->push();

        CacheHelper::flush(['items_list']);

        return [
            'success' => true,
            'message' => $exportable ? 'Producto marcado como Exportable.' : 'Producto quitado de Exportable.',
            'exportable' => (bool) $exportable,
        ];
    }

    /**
     * Show the form for creating a new resource.
     * @return Response
     */
    public function create()
    {
        return view('digemid::create');
    }

    /**
     * Store a newly created resource in storage.
     * @param Request $request
     * @return Response
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Show the specified resource.
     * @param int $id
     * @return Response
     */
    public function show($id)
    {
        return view('digemid::show');
    }

    /**
     * Show the form for editing the specified resource.
     * @param int $id
     * @return Response
     */
    public function edit($id)
    {
        return view('digemid::edit');
    }

    /**
     * Update the specified resource in storage.
     * @param Request $request
     * @param int $id
     * @return Response
     */
    public function update(Request $request, $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     * @param int $id
     * @return Response
     */
    public function destroy($id)
    {
        //
    }
}
