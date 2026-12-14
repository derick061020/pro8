<template>
    <div class="card">
        <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-2 px-1">
                <small class="text-muted">
                    <i class="fa fa-info-circle me-1"></i> Arrastra las filas desde el icono <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none" style="vertical-align: -1px;"><circle cx="9" cy="5" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="15" cy="5" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="15" cy="19" r="1.5"/></svg> para elegir el orden en que aparecerán al registrar pagos.
                </small>
            </div>
            <div class="table-responsive">
                <table class="table">
                    <thead>
                    <tr>
                        <th style="width: 80px;">#</th>
                        <th>Descripción</th>
                        <th>Condición de pago</th>
                        <th>Uso</th>
                        <th>Cuenta</th>
                        <th>Estado</th>
                        <th class="text-end">Acciones</th>
                    </tr>
                    </thead>
                    <draggable
                        v-model="records"
                        tag="tbody"
                        handle=".drag-handle"
                        animation="150"
                        ghost-class="sortable-ghost"
                        @change="onRowReorder"
                    >
                        <tr v-for="(row, index) in records" :key="row.id">
                            <td class="text-nowrap">
                                <div class="d-flex align-items-center gap-2">
                                    <span class="drag-handle" title="Arrastrar para cambiar el orden">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="9" cy="5" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="15" cy="5" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="15" cy="19" r="1.5"/></svg>
                                    </span>
                                    <span class="text-muted fw-semibold">{{ index + 1 }}</span>
                                </div>
                            </td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <img v-if="row.logo_url" :src="row.logo_url" alt="" class="method-logo">
                                    <span v-else class="method-monogram" :style="{ backgroundColor: row.monogram_color }">{{ row.initials }}</span>
                                    <span>{{ row.description }}</span>
                                </div>
                            </td>
                            <td>{{ (row.is_credit == 1)?'Crédito':'Contado' }}</td>
                            <td>{{ row.uses_label }}</td>
                            <td>{{ row.destination_label }}</td>
                            <td>
                                <el-tooltip :disabled="!row.has_no_use" content="Marca al menos un uso (cobrar o pagar) para activarlo" placement="top">
                                    <span><el-switch v-model="row.is_active" :disabled="row.has_no_use" @change="clickActive(row)"></el-switch></span>
                                </el-tooltip>
                            </td>
                            <td class="text-end">

                                <template v-if="row.show_actions">

                                    <button type="button" class="btn btn-xs btn-info btn-shad me-1" @click.prevent="clickCreate(row.id)">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" /><path d="M16 5l3 3" /></svg>
                                    </button>

                                    <template v-if="typeUser === 'admin'">
                                        <button v-if="row.can_delete" type="button" class="btn btn-xs btn-danger btn-shad"  @click.prevent="clickDelete(row.id)">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                        </button>
                                    </template>

                                </template>

                            </td>
                        </tr>
                    </draggable>
                </table>
            </div>
        </div>
        <payment-method-types-form :showDialog.sync="showDialog"
                         :recordId="recordId"></payment-method-types-form>
    </div>
</template>

<style scoped>
.method-logo { width: 26px; height: 26px; object-fit: contain; flex-shrink: 0; }
.method-monogram {
    width: 26px; height: 26px; flex-shrink: 0; border-radius: 6px; color: #fff;
    font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center;
}
.drag-handle {
    cursor: grab;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 3px;
    border-radius: 4px;
    user-select: none;
    color: #94a3b8;
    transition: background-color 0.15s ease, color 0.15s ease;
}
.drag-handle:hover {
    background-color: #f1f5f9;
    color: #1e293b;
}
.drag-handle:active {
    cursor: grabbing;
}
.sortable-ghost {
    opacity: 0.35;
    background-color: #f8fafc !important;
}
</style>

<script>
    import draggable from 'vuedraggable'
    import PaymentMethodTypesForm from './form.vue'
    import {deletable} from '@mixins/deletable'

    export default {
        mixins: [deletable],
        props: ['typeUser'],
        components: {PaymentMethodTypesForm, draggable},
        data() {
            return {
                showDialog: false,
                resource: 'payment-method-types',
                recordId: null,
                records: [],
                isSorting: false,
            }
        },
        created() {
            this.$eventHub.$on('reloadData', () => {
                this.getData()
            })
            this.$eventHub.$on('paymentMethodTypesCreate', this.openCreate)
            this.getData()
        },
        beforeDestroy() {
            this.$eventHub.$off('paymentMethodTypesCreate', this.openCreate)
        },
        methods: {
            openCreate() {
                this.clickCreate()
            },
            getData() {
                this.$http.get(`/${this.resource}/records`)
                    .then(response => {
                        this.records = response.data.data
                    })
            },
            clickCreate(recordId = null) {
                this.recordId = recordId
                this.showDialog = true
            },
            clickDelete(id) {
                this.destroy(`/${this.resource}/${id}`).then(() =>
                    this.$eventHub.$emit('reloadData')
                )
            },
            clickActive(row) {
                this.$http.post(`/${this.resource}/active`, row)
                    .then(response => {
                        if (response.data.success) {
                            this.$message.success(response.data.message)
                        } else {
                            this.$message.error(response.data.message)
                            row.is_active = !row.is_active
                        }
                    })
                    .catch(error => {
                        this.$message.error('Error al actualizar')
                    })
            },
            onRowReorder() {
                const ids = this.records.map(row => row.id)
                this.isSorting = true
                this.$http.post(`/${this.resource}/sort-order`, { ids })
                    .then(response => {
                        if (response.data && response.data.success) {
                            this.$message.success(response.data.message || 'Orden actualizado con éxito')
                        } else {
                            this.$message.error(response.data.message || 'No se pudo guardar el orden')
                            this.getData()
                        }
                    })
                    .catch(() => {
                        this.$message.error('Error al actualizar el orden')
                        this.getData()
                    })
                    .finally(() => {
                        this.isSorting = false
                    })
            }
        }
    }
</script>
