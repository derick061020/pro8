<?php

namespace Modules\Finance\Http\Resources;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Modules\Finance\Models\GlobalPayment;
use Modules\Finance\Traits\MovementRelationsTrait;
use Modules\Finance\Traits\MovementRowsTrait;


class MovementCollection extends ResourceCollection
{
    use LoadsCollectionRelations, MovementRelationsTrait, MovementRowsTrait;

    /**
     * Transform the resource collection into an array.
     *
     * El saldo de cada fila es el acumulado de esta pagina; el listado lo
     * recalcula sobre todo el periodo cuando termina de cargar las paginas.
     *
     * @param Request $request
     *
     * @return array
     */
    public function toArray($request)
    {
        $models = $this->getCollectionModels(GlobalPayment::class);
        // Cada fila lee el pago, su documento, el registro asociado y el destino: se cargan una sola vez.
        $this->preloadMovementRelations($models);
        $this->preloadLedgerAmounts($models);

        $rows = $models->map(function (GlobalPayment $row) {
            return $this->movementRow($row, 'd-m-Y h:i A');
        })->all();

        return $this->withRunningBalance($rows);
    }

}
