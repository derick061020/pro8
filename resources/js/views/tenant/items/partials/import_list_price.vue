<template>
    <import-dialog
        :show-dialog="showDialog"
        title="Importar listado de precios"
        format="item_price_lists"
        action="/items/import/item-price-lists"
        all-option-label="Todos los productos"
        destination-hint="Si eliges un establecimiento, solo se actualizarán los productos que ese establecimiento maneja en su almacén."
        @update:showDialog="$emit('update:showDialog', $event)"
    >
        <template slot="notes">
            <div class="alert alert-light border mb-3" style="font-size:0.8rem;">
                Las listas de precios se actualizan sobre la presentación del producto.
                El <strong>Código interno</strong> identifica al producto a modificar.
            </div>
        </template>
    </import-dialog>
</template>

<script>
import ImportDialog from './import/import_dialog.vue'

export default {
    components: {ImportDialog},
    props: ['showDialog'],
}
</script>
