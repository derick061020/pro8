<?php

use App\Models\Tenant\Item;
use Illuminate\Database\Migrations\Migration;
use Modules\Item\Services\ItemTextFilterService;

class TenantRegenerateItemsTextFilter extends Migration
{
    /**
     * text_filter pasa a ser el buscador general de productos: se regenera para
     * incluir los campos nuevos (código GS1, DIGEMID, línea,
     * atributos) y llenar los items creados por insert directo (DELIVERY-ECOM, PENALIDAD).
     *
     * @return void
     */
    public function up()
    {
        ItemTextFilterService::refresh(Item::query());
    }

    /**
     * Sin reversa: el text_filter anterior se puede volver a generar con el observer
     *
     * @return void
     */
    public function down()
    {
        //
    }
}
