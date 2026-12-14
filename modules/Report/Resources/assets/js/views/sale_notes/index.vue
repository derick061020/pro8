<template>
    <div>
        <div class="page-header pe-0">
            <h2><a href="/list-reports">
                <svg  xmlns="http://www.w3.org/2000/svg" style="margin-top: -5px;" width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-file-analytics"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" /><path d="M9 17l0 -5" /><path d="M12 17l0 -1" /><path d="M15 17l0 -3" /></svg>
            </a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span> Consulta de Notas de venta </span></li>
            </ol>
        </div>
        <div class="card mb-0 pt-md-0 tab-content-default row-new">
            <div class="">
                <!-- <h3 class="my-0">Consulta de Notas de venta</h3> -->
    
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
            </div>
    
    
    
            <div class="card mb-0">
                    <div class="card-body">
                        <data-table :resource="resource" :applyCustomer="true">
                            <tr slot="heading">
                                <template v-for="col in visibleColumns">
                                    <th v-if="col.key === 'row_index'" :key="col.key">#</th>
                                    <th v-if="col.key === 'date_of_issue'" :key="col.key" class="text-center">Fecha Emisión</th>
                                    <th v-if="col.key === 'time_of_issue'" :key="col.key" class="text-center">Hora Emisión</th>
                                    <th v-if="col.key === 'user_name'" :key="col.key">Usuario/Vendedor</th>
                                    <th v-if="col.key === 'customer'" :key="col.key">Cliente</th>
                                    <th v-if="col.key === 'number'" :key="col.key">Nota de Venta</th>
                                    <th v-if="col.key === 'payment_status'" :key="col.key" class="text-center">Estado pago</th>
                                    <th v-if="col.key === 'state_type'" :key="col.key">Estado</th>
                                    <th v-if="col.key === 'currency_type'" :key="col.key" class="text-center">Moneda</th>
                                    <th v-if="col.key === 'web_platforms'" :key="col.key" class="text-center">Plataforma</th>
                                    <th v-if="col.key === 'purchase_order'" :key="col.key">Orden de compra</th>
                                    <th v-if="col.key === 'region'" :key="col.key" class="text-center">Region</th>
                                    <th v-if="col.key === 'documents'" :key="col.key" class="text-center">Comprobantes</th>
                                    <th v-if="col.key === 'quotation'" :key="col.key">Cotización</th>
                                    <th v-if="col.key === 'sale_opportunity'" :key="col.key">Caso</th>
                                    <th v-if="col.key === 'items'" :key="col.key" class="text-center">Productos</th>
                                    <th v-if="col.key === 'total_discount'" :key="col.key" class="text-end">Descuento</th>
                                    <th v-if="col.key === 'total_exportation'" :key="col.key" class="text-end">T.Exportación</th>
                                    <th v-if="col.key === 'total_unaffected'" :key="col.key" class="text-end">T.Inafecta</th>
                                    <th v-if="col.key === 'total_exonerated'" :key="col.key" class="text-end">T.Exonerado</th>
                                    <th v-if="col.key === 'total_taxed'" :key="col.key" class="text-end">T.Gravado</th>
                                    <th v-if="col.key === 'total_igv'" :key="col.key" class="text-end">T.Igv</th>
                                    <th v-if="col.key === 'total'" :key="col.key" class="text-end">Total</th>
                                    <th v-if="col.key === 'agent'" :key="col.key">Agente</th>
                                    <th v-if="col.key === 'reference_data'" :key="col.key">Datos de referencia</th>
                                </template>
                            </tr>
                            <tr slot-scope="{ index, row }">
                                <template v-for="col in visibleColumns">
                                    <td v-if="col.key === 'row_index'" :key="col.key">{{ index }}</td>
                                    <td v-if="col.key === 'date_of_issue'" :key="col.key">{{ row.date_of_issue }}</td>
                                    <td v-if="col.key === 'time_of_issue'" :key="col.key">{{ row.time_of_issue }}</td>
                                    <td v-if="col.key === 'user_name'" :key="col.key">{{ row.user_name }}</td>
                                    <td v-if="col.key === 'customer'" :key="col.key">{{ row.customer_name }}</td>
                                    <td v-if="col.key === 'number'" :key="col.key">{{ row.number_full }}</td>
                                    <td v-if="col.key === 'payment_status'" :key="col.key" class="text-center">
                                        <span class="badge text-white" :class="{'bg-success': (row.total_canceled), 'bg-warning': (!row.total_canceled)}">{{ row.total_canceled ? 'Pagado' : 'Pendiente' }}</span>
                                    </td>
                                    <td v-if="col.key === 'state_type'" :key="col.key">{{ row.state_type_description }}</td>
                                    <td v-if="col.key === 'currency_type'" :key="col.key">{{ row.currency_type_id }}</td>
                                    <td v-if="col.key === 'web_platforms'" :key="col.key">
                                        <template v-if="row.web_platforms !== undefined">
                                            <label v-for="(platform, i) in row.web_platforms" :key="i" class="d-block">{{ platform.name }}</label>
                                        </template>
                                    </td>
                                    <td v-if="col.key === 'purchase_order'" :key="col.key">{{ row.purchase_order }}</td>
                                    <td v-if="col.key === 'region'" :key="col.key">{{ row.customer_region }}</td>
                                    <td v-if="col.key === 'documents'" :key="col.key">
                                        <label v-for="(doc, i) in row.documents" :key="i" class="d-block">{{ doc.number_full }}</label>
                                    </td>
                                    <td v-if="col.key === 'quotation'" :key="col.key">{{ row.quotation_number_full }}</td>
                                    <td v-if="col.key === 'sale_opportunity'" :key="col.key">{{ row.sale_opportunity_number_full }}</td>
                                    <td v-if="col.key === 'items'" :key="col.key" class="text-center">
                                        <el-popover
                                            placement="right"
                                            width="400"
                                            trigger="click">
                                            <el-table :data="row.items_for_report">
                                                <el-table-column width="80" property="index" label="#"></el-table-column>
                                                <el-table-column width="220" property="description" label="Producto"></el-table-column>
                                                <el-table-column width="90" property="quantity" label="Cantidad"></el-table-column>
                                            </el-table>
                                            <el-button slot="reference"> <i class="fa fa-eye"></i></el-button>
                                        </el-popover>
                                    </td>
                                    <td v-if="col.key === 'total_discount'" :key="col.key">{{ formatDecimal((row.state_type_id == '11') ? "0.00" : row.total_discount) }}</td>
                                    <td v-if="col.key === 'total_exportation'" :key="col.key">{{ formatDecimal((row.state_type_id == '11') ? "0.00" : row.total_exportation) }}</td>
                                    <td v-if="col.key === 'total_unaffected'" :key="col.key">{{ formatDecimal((row.state_type_id == '11') ? "0.00" : row.total_unaffected) }}</td>
                                    <td v-if="col.key === 'total_exonerated'" :key="col.key">{{ formatDecimal((row.state_type_id == '11') ? "0.00" : row.total_exonerated) }}</td>
                                    <td v-if="col.key === 'total_taxed'" :key="col.key">{{ formatDecimal((row.state_type_id == '11') ? "0.00" : row.total_taxed) }}</td>
                                    <td v-if="col.key === 'total_igv'" :key="col.key">{{ formatDecimal((row.state_type_id == '11') ? "0.00" : row.total_igv) }}</td>
                                    <td v-if="col.key === 'total'" :key="col.key">{{ formatDecimal((row.state_type_id == '11') ? "0.00" : row.total) }}</td>
                                    <td v-if="col.key === 'agent'" :key="col.key">{{ row.agent_name }}</td>
                                    <td v-if="col.key === 'reference_data'" :key="col.key">{{ row.reference_data }}</td>
                                </template>
                            </tr>

                        </data-table>
    
    
                    </div>
            </div>
    
        </div>
    </div>
</template>

<script>

    import DataTable from '../../components/DataTableReports.vue'
    import {columnVisibility} from '@mixins/column-visibility'
    import {decimalQuantity} from '@mixins/decimal-quantity'

    export default {
        props: ['configuration'],
        components: {DataTable},
        mixins: [decimalQuantity, columnVisibility('sale_notes_reports_index')],
        data() {
            return {
                resource: 'reports/sale-notes',
                form: {},
                columns: {
                    row_index: { title: '#', visible: true, order: 0 },
                    date_of_issue: { title: 'Fecha Emisión', visible: true, order: 1 },
                    time_of_issue: { title: 'Hora Emisión', visible: true, order: 2 },
                    user_name: { title: 'Usuario/Vendedor', visible: true, order: 3 },
                    customer: { title: 'Cliente', visible: true, order: 4 },
                    number: { title: 'Nota de Venta', visible: true, order: 5 },
                    payment_status: { title: 'Estado pago', visible: true, order: 6 },
                    state_type: { title: 'Estado', visible: true, order: 7 },
                    currency_type: { title: 'Moneda', visible: true, order: 8 },
                    web_platforms: { title: 'Plataformas web', visible: false, order: 9 },
                    purchase_order: { title: 'Orden de compra', visible: true, order: 10 },
                    region: { title: 'Region', visible: false, order: 11 },
                    documents: { title: 'Comprobantes', visible: true, order: 12 },
                    quotation: { title: 'Cotización', visible: true, order: 13 },
                    sale_opportunity: { title: 'Caso', visible: true, order: 14 },
                    items: { title: 'Productos', visible: true, order: 15 },
                    total_discount: { title: 'Descuento', visible: true, order: 16 },
                    total_exportation: { title: 'T.Exportación', visible: true, order: 17 },
                    total_unaffected: { title: 'T.Inafecta', visible: true, order: 18 },
                    total_exonerated: { title: 'T.Exonerado', visible: true, order: 19 },
                    total_taxed: { title: 'T.Gravado', visible: true, order: 20 },
                    total_igv: { title: 'T.Igv', visible: true, order: 21 },
                    total: { title: 'Total', visible: true, order: 22 },
                    agent: { title: 'Agente', visible: true, order: 23 },
                    reference_data: { title: 'Datos de referencia', visible: true, order: 24 },
                },

            }
        },
        created() {
            this.loadColumnVisibility()
        },
        computed: {
            availableColumns() {
                return this.orderedColumns.filter(col => this.configuration.enabled_sales_agents || (col.key !== 'agent' && col.key !== 'reference_data'))
            },
            visibleColumns() {
                return this.availableColumns.filter(col => col.visible)
            },
        },
        methods: {

        }
    }
</script>
