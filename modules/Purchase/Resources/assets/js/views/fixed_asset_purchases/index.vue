<template>
    <div>
        <div class="page-header pe-0">
            <h2><a href="/fixed-asset/purchases">
                <svg  xmlns="http://www.w3.org/2000/svg" style="margin-top: -5px;"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" /><path d="M9 11v-5a3 3 0 0 1 6 0v5" /></svg>
            </a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Compras - Activos fijos</span></li>
            </ol>
            <div class="right-wrapper pull-right">
                <a :href="`/${resource}/create`" class="btn btn-custom btn-sm  mt-2 me-2"><i class="fa fa-plus-circle"></i> Nuevo</a>
            </div>
        </div>
        <div class="card tab-content-default row-new mb-0">
            <div class="data-table-visible-columns">
                <el-dropdown :hide-on-click="false">
                    <el-button type="secondary">
                        Mostrar columnas<i class="el-icon-arrow-down el-icon--right"></i>
                    </el-button>
                    <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item v-for="col in availableColumns" :key="col.key">
                            <el-checkbox v-model="columns[col.key].visible" @change="saveColumnVisibility">{{ col.title }}</el-checkbox>
                        </el-dropdown-item>
                    </el-dropdown-menu>
                </el-dropdown>
            </div>
            <div class="card-body">
                <data-table :resource="resource">
                    <tr slot="heading">
                        <template v-for="col in visibleColumns">
                            <th v-if="col.key === 'date_of_issue'" :key="col.key" class="text-start">F. Emisión</th>
                            <th v-if="col.key === 'date_of_due'" :key="col.key" class="text-center" >F. Vencimiento</th>
                            <th v-if="col.key === 'supplier'" :key="col.key">Proveedor</th>
                            <th v-if="col.key === 'state_type'" :key="col.key">Estado</th>
                            <th v-if="col.key === 'number'" :key="col.key">Número</th>
                            <th v-if="col.key === 'items'" :key="col.key">Productos</th>
                            <th v-if="col.key === 'currency_type'" :key="col.key" class="text-center">Moneda</th>
                            <th v-if="col.key === 'total_free'" :key="col.key"  class="text-end">T.Gratuita</th>
                            <th v-if="col.key === 'total_unaffected'" :key="col.key" class="text-end">T.Inafecta</th>
                            <th v-if="col.key === 'total_exonerated'" :key="col.key" class="text-end">T.Exonerado</th>
                            <th v-if="col.key === 'total_taxed'" :key="col.key" class="text-end">T.Gravado</th>
                            <th v-if="col.key === 'total_igv'" :key="col.key" class="text-end">T.Igv</th>
                            <th v-if="col.key === 'total'" :key="col.key" class="text-end">Total</th>
                            <th v-if="col.key === 'actions'" :key="col.key" class="text-end">Acciones</th>
                        </template>
                    </tr>
                    <tr slot-scope="{ index, row }">
                        <template v-for="col in visibleColumns">
                            <td v-if="col.key === 'date_of_issue'" :key="col.key" class="text-start">{{ row.date_of_issue }}</td>
                            <td v-if="col.key === 'date_of_due'" :key="col.key" class="text-center">{{ row.date_of_due }}</td>
                            <td v-if="col.key === 'supplier'" :key="col.key">{{ row.supplier_name }}<br/><small v-text="row.supplier_number"></small></td>
                            <td v-if="col.key === 'state_type'" :key="col.key">{{row.state_type_description}}</td>
                            <td v-if="col.key === 'number'" :key="col.key">{{ row.number }}<br/>
                                <small v-text="row.document_type_description"></small><br/>
                            </td>
                            <td v-if="col.key === 'items'" :key="col.key">

                                <el-popover
                                    placement="right"
                                    width="400"
                                    trigger="click">
                                    <el-table :data="row.items">
                                        <el-table-column width="80" property="key" label="#"></el-table-column>
                                        <el-table-column width="220" property="description" label="Nombre"></el-table-column>
                                        <el-table-column width="90" property="quantity" label="Cantidad"></el-table-column>
                                    </el-table>
                                    <el-button slot="reference" class="btn btn-sm"> <i class="fa fa-eye"></i></el-button>
                                </el-popover>

                            </td>
                            <td v-if="col.key === 'currency_type'" :key="col.key" class="text-center">{{ row.currency_type_id }}</td>
                            <td v-if="col.key === 'total_free'" :key="col.key" class="text-end">{{row.currency_type_id === 'PEN' ? 'S/' : '$'}} {{ formatDecimal(row.total_free) }}</td>
                            <td v-if="col.key === 'total_unaffected'" :key="col.key" class="text-end">{{row.currency_type_id === 'PEN' ? 'S/' : '$'}} {{ formatDecimal(row.total_unaffected) }}</td>
                            <td v-if="col.key === 'total_exonerated'" :key="col.key" class="text-end">{{row.currency_type_id === 'PEN' ? 'S/' : '$'}} {{ formatDecimal(row.total_exonerated) }}</td>
                            <td v-if="col.key === 'total_taxed'" :key="col.key" class="text-end">{{row.currency_type_id === 'PEN' ? 'S/' : '$'}} {{ formatDecimal(row.total_taxed) }}</td>
                            <td v-if="col.key === 'total_igv'" :key="col.key" class="text-end">{{row.currency_type_id === 'PEN' ? 'S/' : '$'}} {{ formatDecimal(row.total_igv) }}</td>
                            <td v-if="col.key === 'total'" :key="col.key" class="text-end">{{row.currency_type_id === 'PEN' ? 'S/' : '$'}} {{ formatDecimal(row.total) }}</td>
                            <td v-if="col.key === 'actions'" :key="col.key" class="text-end">

                                <a v-if="row.state_type_id != '11'" :href="`/${resource}/create/${row.id}`" type="button" class="btn btn-xs btn-info btn-shad me-1" title="Editar">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" /><path d="M16 5l3 3" /></svg>
                                </a>
                                <button v-if="row.state_type_id != '11'" type="button" class="btn btn-xs btn-danger btn-shad me-1" title="Anular" @click.prevent="clickVoided(row.id)">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-circle-x"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M10 10l4 4m0 -4l-4 4" /></svg>
                                </button>
                                <button v-if="row.state_type_id == '11'" type="button" class="btn btn-xs btn-danger btn-shad me-1" title="Eliminar" @click.prevent="clickDelete(row.id)">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                </button>
                            </td>
                        </template>
                    </tr>
                </data-table>
            </div>
 
        </div>

         
    </div>
</template>

<script>

    import DataTable from '../../components/DataTable.vue'
    import {deletable} from '@mixins/deletable'
    import { columnVisibility } from '@mixins/column-visibility'


    export default {
        mixins: [deletable, columnVisibility('fixed_asset_purchases_index', { legacyKey: 'columnVisibilityFixedpurchases' })],
        components: {DataTable},
        computed: {
            availableColumns() {
                return this.orderedColumns;
            },
            visibleColumns() {
                return this.availableColumns.filter(col => col.visible);
            },
        },
        data() {
            return {
                showDialogVoided: false,
                resource: 'fixed-asset/purchases',
                recordId: null,
                showDialogOptions: false,
                showDialogPurchasePayments: false,
                showImportDialog: false,
                decimal_quantity: 2,
                columns: {
                    date_of_issue:    { title: "F. Emisión", visible: true, order: 0 },
                    date_of_due:      { title: "F. Vencimiento", visible: false, order: 1 },
                    supplier:         { title: "Proveedor", visible: true, order: 2 },
                    state_type:       { title: "Estado", visible: true, order: 3 },
                    number:           { title: "Número", visible: true, order: 4 },
                    items:            { title: "Productos", visible: true, order: 5 },
                    currency_type:    { title: "Moneda", visible: true, order: 6 },
                    total_free:       { title: "T.Gratuita", visible: false, order: 7 },
                    total_unaffected: { title: "T.Inafecta", visible: false, order: 8 },
                    total_exonerated: { title: "T.Exonerado", visible: false, order: 9 },
                    total_taxed:      { title: "T.Gravado", visible: false, order: 10 },
                    total_igv:        { title: "T.Igv", visible: false, order: 11 },
                    total:            { title: "Total", visible: true, order: 12 },
                    actions:          { title: "Acciones", visible: true, order: 13 },
                }
            }
        },
        created() {
            this.loadDecimalQuantity();
            this.loadColumnVisibility();
        },
        methods: { 
            async loadDecimalQuantity() {
                try {
                    const response = await this.$http.get('/configurations/record')
                    const decimalQuantity = response.data.data.decimal_quantity

                    this.decimal_quantity = parseInt(decimalQuantity || 2)
                } catch (error) {
                    this.decimal_quantity = 2
                }
            },
            formatDecimal(value) {
                const number = parseFloat(value || 0)

                if (isNaN(number)) {
                    return Number(0).toFixed(this.decimal_quantity)
                }

                return number.toFixed(this.decimal_quantity)
            },
            clickDownload(download) {
                window.open(download, '_blank');
            },
            clickOptions(recordId = null) {
                this.recordId = recordId
                this.showDialogOptions = true
            },
            clickVoided(id)
            {
                this.anular(`/${this.resource}/voided/${id}`).then(() =>
                    this.$eventHub.$emit('reloadData')
                )
            },
            clickDelete(id)
            {
                this.destroy(`/${this.resource}/delete/${id}`).then(() =>
                    this.$eventHub.$emit('reloadData')
                )
            }
        }
    }
</script>
