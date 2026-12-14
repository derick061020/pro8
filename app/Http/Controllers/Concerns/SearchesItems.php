<?php

namespace App\Http\Controllers\Concerns;

use App\Services\Items\ItemSearchCriteria;
use App\Services\Items\ItemSearchService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

/**
 * Acceso a la búsqueda unificada de productos desde cualquier controlador.
 *
 * Devuelve la consulta sin ejecutar: cada controlador conserva su with(), sus filtros propios
 * y el transform que define la forma de su respuesta.
 *
 *   $items = $this->itemSearchQuery($request)->whereNotIsSet()->get();
 */
trait SearchesItems
{
    protected function itemSearch(): ItemSearchService
    {
        return app(ItemSearchService::class);
    }

    protected function itemSearchCriteria(Request $request = null): ItemSearchCriteria
    {
        return ItemSearchCriteria::fromRequest($request);
    }

    /**
     * Consulta de búsqueda completa (texto, código de barras, serie, ids, ocultos, activos, límite).
     *
     * @param bool $service false: productos; true: servicios
     */
    protected function itemSearchQuery(Request $request = null, bool $service = false, $id = 0): Builder
    {
        return $this->itemSearch()->query($this->itemSearchCriteria($request), $service, $id);
    }
}
