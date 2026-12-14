<?php

namespace App\Http\Requests\Tenant\Api\Crud;

/**
 * Los Requests del panel web leen el id del cuerpo ($this->input('id')) para
 * ignorarse a sí mismos en las reglas unique. En la API el id viene en la URL
 * (PUT /api/{recurso}/{id}): se copia al input antes de validar. En un POST
 * de creación se fuerza a null para que el cliente no pueda mandar un id y
 * terminar editando otro registro.
 */
trait MergesRouteId
{
    protected function prepareForValidation()
    {
        $id = $this->route('id');

        $id = $id !== null ? (int) $id : null;
        $this->merge(['id' => $id]);
        // Algunos Requests del web leen $this->get('id'), que mira primero los
        // attributes y en una petición JSON no ve lo agregado con merge()
        $this->attributes->set('id', $id);

        if (method_exists($this, 'prepareCrudInput')) {
            $this->prepareCrudInput();
        }
    }
}
