<?php

namespace Modules\Sale\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;

class PaymentMethodTypeCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return mixed
     */
    public function toArray($request)
    {

        return $this->collection->transform(function($row, $key) {

            /** @var \App\Models\Tenant\PaymentMethodType  $row */
            $default_payment_method_type_ids = [
                '01', '02', '03', '04', '05', '06', '07', '08', '09', '10',
            ];

            $can_delete = !in_array((string) $row->id, $default_payment_method_type_ids, true);

            // Todas las entradas del catalogo son editables: bloquear unas
            // pocas obligaba a tocar la base de datos para corregirlas.
            $return = $row->toArray();
            $return['show_actions'] = true;
            $return['can_delete'] = $can_delete;
            // Lo unico que el arqueo necesita del metodo. Donde se cuadra lo
            // que no entra a la caja lo dice el destino.
            $return['goes_to_cash_drawer'] = $row->goesToCashDrawer();
            $return['destination_label'] = $row->getDestinationLabel();
            $return['uses_label'] = $row->getUsesLabel();
            $return['has_no_use'] = $row->hasNoUse();
            return $return;
        });
    }
}
