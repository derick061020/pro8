<?php

namespace Modules\Hotel\Traits;

use Illuminate\Database\Eloquent\Builder;

/**
 * Búsquedas por id limitadas a la sucursal del usuario.
 *
 * Los listados ya filtraban por sucursal, pero las acciones buscaban solo por
 * id: un recepcionista podía hacer check-out, editar o borrar registros de otra
 * sucursal cambiando el id en la petición. El admin gestiona todas.
 */
trait FindsByUserEstablishment
{
    /**
     * @param  Builder|string $query  consulta o clase del modelo (con columna establishment_id)
     * @param  int $id
     * @return \Illuminate\Database\Eloquent\Model
     */
    protected function findForUser($query, $id)
    {
        if (is_string($query)) {
            $query = $query::query();
        }

        $user = auth()->user();

        if ($user->type !== 'admin') {
            $query->where($query->getModel()->getTable().'.establishment_id', $user->establishment_id);
        }

        return $query->findOrFail($id);
    }
}
