<?php

namespace Modules\Finance\Traits;

use App\Models\Tenant\Cash;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Model;

/**
 * Carga de una sola vez las relaciones que lee cada fila del reporte de movimientos
 * (listado, excel y pdf), en lugar de consultarlas registro por registro.
 */
trait MovementRelationsTrait
{

    /**
     * @param  \Illuminate\Support\Collection $global_payments
     * @return void
     */
    protected function preloadMovementRelations($global_payments)
    {
        $global_payments = new EloquentCollection(collect($global_payments)->filter(function ($row) {
            return $row instanceof Model;
        })->values()->all());

        if ($global_payments->isEmpty()) return;

        $global_payments->loadMissing(['payment', 'user']);

        // Los pagos son de distintas clases (relacion polimorfica)
        $this->loadMovementRelationsByClass($global_payments->pluck('payment'), ['document', 'associated_record_payment', 'payment_method_type', 'expense_method_type']);
        $this->loadMovementRelationsByClass($global_payments->pluck('payment.associated_record_payment'), ['document_type']);

        // solo gastos, ingresos y prestamos muestran el detalle de items
        $this->loadMovementRelationsByClass($global_payments->filter(function ($row) {
            return in_array($row->instance_type, ['expense', 'income', 'bank_loan_payment']);
        })->pluck('payment.associated_record_payment'), ['items']);

        // el destino solo se lee cuando no es caja (cuenta bancaria y su banco)
        $with_bank_destination = $global_payments->filter(function ($row) {
            return $row->destination_type !== Cash::class;
        });

        if ($with_bank_destination->isNotEmpty()) {
            $with_bank_destination->loadMissing('destination');
            $this->loadMovementRelationsByClass($with_bank_destination->pluck('destination'), ['bank']);
        }
    }

    /**
     * loadMissing para modelos de distintas clases: agrupa por clase y carga solo las relaciones que esa clase define
     *
     * @param  \Illuminate\Support\Collection|array $models
     * @param  array $relations
     * @return void
     */
    private function loadMovementRelationsByClass($models, array $relations)
    {
        collect($models)
            ->filter(function ($model) {
                return $model instanceof Model;
            })
            ->groupBy(function ($model) {
                return get_class($model);
            })
            ->each(function ($group, $class) use ($relations) {
                $available = array_values(array_filter($relations, function ($relation) use ($class) {
                    return method_exists($class, $relation);
                }));

                if ($available) (new EloquentCollection($group->all()))->loadMissing($available);
            });
    }

}
