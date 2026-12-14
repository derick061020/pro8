<template>
    <el-dialog
        title="Configuración del detalle"
        :visible="showDialog"
        width="480px"
        append-to-body
        :close-on-click-modal="false"
        @open="create"
        @close="close"
    >
        <h5 class="font-weight-bold mt-0 mb-0">Columnas visibles</h5>
        <p class="mb-2 mt-0 text-muted">Marca las columnas que quieres ver en el detalle del comprobante.</p>
        <div class="row">
            <div
                v-for="column in columns"
                :key="column.key"
                class="col-6 py-1"
            >
                <el-checkbox v-model="draft.columns[column.key]">{{ column.title }}</el-checkbox>
            </div>
        </div>
        <a
            v-if="columnsChanged"
            href="#"
            class="d-inline-flex align-items-center gap-1 mt-1 text-muted"
            @click.prevent="restoreDefaults"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-arrow-back-up"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M9 14l-4 -4l4 -4" /><path d="M5 10h11a4 4 0 1 1 0 8h-1" /></svg>
            Restablecer columnas por defecto
        </a>

        <h5 class="font-weight-bold mt-4 mb-0">Totales</h5>

        <div v-if="restaurantActive" class="d-flex align-items-center justify-content-between gap-2 py-1">
            <label class="control-label mb-0 text-break">
                Factor recargo al consumo/propinas (Restaurante)
                <el-tooltip class="item"
                    content="Establece el factor de recargo al consumo y/o propinas para restaurante. Valor entre 0 y 13."
                    effect="dark" placement="top-start">
                    <i class="fa fa-info-circle"></i>
                </el-tooltip>
            </label>
            <el-input-number
                v-model="draftTotals.restaurant_tip_factor"
                :min="0"
                :max="13"
                :precision="0"
                :step="1"
                controls-position="right"
                class="flex-shrink-0"
                style="width: 110px"
            ></el-input-number>
        </div>

        <div class="d-flex align-items-center justify-content-between gap-2 py-1">
            <label class="control-label mb-0 text-break">
                Habilitar descuento global
                <el-tooltip class="item"
                    content="Permite aplicar descuento global en POS, ventas, cotizaciones y servicios técnicos"
                    effect="dark" placement="top-start">
                    <i class="fa fa-info-circle"></i>
                </el-tooltip>
            </label>
            <el-switch v-model="draftTotals.enable_global_discount" class="flex-shrink-0"></el-switch>
        </div>

        <div class="d-flex align-items-center justify-content-between gap-2 py-1">
            <label class="control-label mb-0 text-break" id="invoice-default-discount-label">Descuento por defecto</label>
            <el-select v-model="draftTotals.default_discount_input_type" class="flex-shrink-0"
                style="width: 150px" aria-labelledby="invoice-default-discount-label">
                <el-option label="Monto" value="amount"></el-option>
                <el-option label="Porcentaje" value="percentage"></el-option>
            </el-select>
        </div>

        <div class="d-flex align-items-center justify-content-between gap-2 py-1">
            <label class="control-label mb-0 text-break">Habilitar fondo de garantia para detracción o retención</label>
            <el-switch v-model="draftTotals.enabled_guarantee_fund" class="flex-shrink-0"></el-switch>
        </div>

        <div class="d-flex align-items-center justify-content-between gap-2 py-1">
            <label class="control-label mb-0 text-break">
                Mostrar Otros cargos
                <el-tooltip class="item"
                    content="Muestra la fila OTROS CARGOS en el bloque de totales"
                    effect="dark" placement="top-start">
                    <i class="fa fa-info-circle"></i>
                </el-tooltip>
            </label>
            <el-switch v-model="draft.totals.allowance_charge" class="flex-shrink-0"></el-switch>
        </div>

        <div class="d-flex align-items-center justify-content-between gap-2 py-1">
            <label class="control-label mb-0 text-break">
                Aplicar cargo automático
                <el-tooltip class="item"
                    content="Calcula OTROS CARGOS con este porcentaje del total y bloquea el campo"
                    effect="dark" placement="top-start">
                    <i class="fa fa-info-circle"></i>
                </el-tooltip>
            </label>
            <el-switch v-model="draftTotals.active_allowance_charge" class="flex-shrink-0"></el-switch>
        </div>
        <div v-if="draftTotals.active_allowance_charge" class="d-flex align-items-center justify-content-between gap-2 py-1 ps-3">
            <label class="control-label mb-0">Porcentaje</label>
            <el-input-number
                v-model="draftTotals.percentage_allowance_charge"
                :min="0.01"
                :precision="2"
                :max="99"
                controls-position="right"
                class="flex-shrink-0"
                style="width: 110px"
            ></el-input-number>
        </div>

        <span slot="footer" class="dialog-footer">
            <div class="form-actions d-flex justify-content-end gap-2">
                <el-button class="second-buton" @click.prevent="close">Cancelar</el-button>
                <el-button type="primary" :loading="saving" @click.prevent="submit">Guardar</el-button>
            </div>
        </span>
    </el-dialog>
</template>

<script>
import {
    ITEM_COLUMNS,
    getDefaultItemSettings,
    normalizeItemSettings,
} from '../_document_item_settings';

export default {
    props: {
        showDialog: { type: Boolean, default: false },
        value: { type: Object, default: () => ({}) },
        totalsOptions: { type: Object, default: () => ({}) },
        restaurantActive: { type: Boolean, default: false },
        saving: { type: Boolean, default: false },
    },
    data() {
        return {
            columns: ITEM_COLUMNS.filter(column => !column.locked),
            draft: getDefaultItemSettings(),
            draftTotals: {},
        };
    },
    computed: {
        columnsChanged() {
            const defaults = getDefaultItemSettings().columns;
            return this.columns.some(column => !!this.draft.columns[column.key] !== defaults[column.key]);
        },
    },
    methods: {
        create() {
            this.draft = normalizeItemSettings(this.value);
            this.draftTotals = { ...this.totalsOptions };
        },
        restoreDefaults() {
            this.draft = { ...this.draft, columns: getDefaultItemSettings().columns };
        },
        submit() {
            const percentage = Number(this.draftTotals.percentage_allowance_charge);
            if (this.draftTotals.active_allowance_charge && !(percentage > 0)) {
                this.$message.error('Ingresa el porcentaje del cargo automático');
                return;
            }
            this.$emit(
                'save',
                { settings: normalizeItemSettings(this.draft), totalsOptions: { ...this.draftTotals } },
                () => this.close()
            );
        },
        close() {
            this.$emit('update:showDialog', false);
        },
    },
};
</script>
