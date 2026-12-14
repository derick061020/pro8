<template>
    <div>
        <div class="page-header pe-0">
            <h2>
                <a href="/list-reports">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        style="margin-top: -5px;"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        class="icon icon-tabler icons-tabler-outline icon-tabler-file-analytics"
                    >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                        <path
                            d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z"
                        />
                        <path d="M9 17l0 -5" />
                        <path d="M12 17l0 -1" />
                        <path d="M15 17l0 -3" />
                    </svg>
                </a>
            </h2>
            <ol class="breadcrumbs">
                <li class="active"><span> Consulta de Documentos </span></li>
            </ol>
        </div>
        <div class="card mb-0 pt-md-0 tab-content-default row-new">
            <div class="">
                <!-- <h3 class="my-0">Consulta de Documentos</h3> -->
                <div class="data-table-visible-columns">
                    <el-dropdown :hide-on-click="false">
                        <el-button type="secondary">
                            Mostrar columnas<i
                                class="el-icon-arrow-down el-icon--right"
                            ></i>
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
                    <data-table
                        :applyCustomer="true"
                        :resource="resource"
                        :visibleColumns="columns"
                        :footColumns="visibleColumnKeys"
                    >
                        <tr slot="heading">
                            <template v-for="col in visibleColumns">
                                <th v-if="col.key === 'row_index'" :key="col.key">#</th>
                                <th v-if="col.key === 'user_seller'" :key="col.key">Usuario/Vendedor</th>
                                <th v-if="col.key === 'establishment'" :key="col.key">Sucursal</th>
                                <th v-if="col.key === 'document_type'" :key="col.key">Tipo Documento</th>
                                <th v-if="col.key === 'series'" :key="col.key">Serie</th>
                                <th v-if="col.key === 'number'" :key="col.key">Numero</th>
                                <th v-if="col.key === 'date_of_issue'" :key="col.key">Fecha emisión</th>
                                <th v-if="col.key === 'time_of_issue'" :key="col.key">Hora emisión</th>
                                <th v-if="col.key === 'date_of_due'" :key="col.key">Fecha vencimiento</th>
                                <th v-if="col.key === 'guides'" :key="col.key" class="text-end">Guia</th>
                                <th v-if="col.key === 'options'" :key="col.key" class="text-end">Opciones</th>
                                <th v-if="col.key === 'doc_affect'" :key="col.key">Doc. Afectado</th>
                                <th v-if="col.key === 'quote'" :key="col.key">Cotización</th>
                                <th v-if="col.key === 'documents'" :key="col.key">Comprobantes</th>
                                <th v-if="col.key === 'case'" :key="col.key">Caso</th>
                                <th v-if="col.key === 'district'" :key="col.key" class="text-end">Distrito</th>
                                <th v-if="col.key === 'department'" :key="col.key" class="text-end">Departamento</th>
                                <th v-if="col.key === 'province'" :key="col.key" class="text-end">Provincia</th>
                                <th v-if="col.key === 'client_direction'" :key="col.key" class="text-end">Direc. del cliente</th>
                                <th v-if="col.key === 'customer'" :key="col.key">Cliente</th>
                                <th v-if="col.key === 'ruc'" :key="col.key" class="text-end">Ruc</th>
                                <th v-if="col.key === 'region'" :key="col.key">Región</th>
                                <th v-if="col.key === 'items'" :key="col.key">Productos</th>
                                <th v-if="col.key === 'payment_status'" :key="col.key" class="text-center">Estado pago</th>
                                <th v-if="col.key === 'state_type'" :key="col.key">Estado</th>
                                <th v-if="col.key === 'currency_type_id'" :key="col.key">Moneda</th>
                                <th v-if="col.key === 'web_platforms'" :key="col.key" class="text-center">Plataforma</th>
                                <th v-if="col.key === 'purchase_order'" :key="col.key">Orden de compra</th>
                                <th v-if="col.key === 'note_sale'" :key="col.key" class="text-end">Nota de venta</th>
                                <th v-if="col.key === 'date_note'" :key="col.key" class="text-end">Fecha N.Venta</th>
                                <th v-if="col.key === 'payment_form'" :key="col.key" class="text-end">Forma de pago</th>
                                <th v-if="col.key === 'payment_method'" :key="col.key" class="text-end">Metodo de pago</th>
                                <th v-if="col.key === 'total_charge'" :key="col.key">Total Cargos</th>
                                <th v-if="col.key === 'total_discount'" :key="col.key">Descuento</th>
                                <th v-if="col.key === 'total_exportation'" :key="col.key">Total Exportación</th>
                                <th v-if="col.key === 'total_exonerated'" :key="col.key">Total Exonerado</th>
                                <th v-if="col.key === 'total_unaffected'" :key="col.key">Total Inafecto</th>
                                <th v-if="col.key === 'total_free'" :key="col.key">Total Gratuito</th>
                                <th v-if="col.key === 'total_taxed'" :key="col.key">Total Gravado</th>
                                <th v-if="col.key === 'total_igv'" :key="col.key">Total IGV</th>
                                <th v-if="col.key === 'total_isc'" :key="col.key">Total ISC</th>
                                <th v-if="col.key === 'total'" :key="col.key">Total</th>
                                <th v-if="col.key === 'agent'" :key="col.key">Agente</th>
                                <th v-if="col.key === 'reference_data'" :key="col.key">Datos de referencia</th>
                                <th v-if="col.key === 'plate'" :key="col.key">Placa</th>
                            </template>
                        </tr>
                        <tr slot-scope="{ index, row }">
                            <template v-for="col in visibleColumns">
                                <td v-if="col.key === 'row_index'" :key="col.key">{{ index }}</td>
                                <td v-if="col.key === 'user_seller'" :key="col.key">{{ row.user_name }}</td>
                                <td v-if="col.key === 'establishment'" :key="col.key">{{ row.establishment_description }}</td>
                                <td v-if="col.key === 'document_type'" :key="col.key">{{ row.document_type_description }}</td>
                                <td v-if="col.key === 'series'" :key="col.key">{{ row.serie }}</td>
                                <td v-if="col.key === 'number'" :key="col.key">{{ row.serie ? row.alone_number : row.number }}</td>
                                <td v-if="col.key === 'date_of_issue'" :key="col.key">{{ formatDate(row.date_of_issue) }}</td>
                                <td v-if="col.key === 'time_of_issue'" :key="col.key">{{ row.time_of_issue }}</td>
                                <td v-if="col.key === 'date_of_due'" :key="col.key">{{ formatDate(row.date_of_due) }}</td>
                                <td v-if="col.key === 'guides'" :key="col.key" class="text-center">
                                    <span v-for="(item, i) in row.guides" :key="i">
                                        {{ item.number }} <br />
                                    </span>
                                </td>
                                <td v-if="col.key === 'options'" :key="col.key" class="text-center">
                                    <!-- Opciones de comprobante: no aplica a nota de venta ni cotización -->
                                    <button
                                        v-if="!['80', 'COT'].includes(row.document_type_id)"
                                        class="btn btn-xs btn-info btn-shad btn-shad-text m-1__2"
                                        type="button"
                                        @click.prevent="clickOptions(row.id)"
                                    >
                                        Opciones
                                    </button>
                                </td>
                                <td v-if="col.key === 'doc_affect'" :key="col.key">{{ row.affected_document }}</td>
                                <td v-if="col.key === 'quote'" :key="col.key">{{ row.quotation_number_full }}</td>
                                <td v-if="col.key === 'documents'" :key="col.key">
                                    <label v-for="(doc, i) in row.documents" :key="i" class="d-block">{{ doc.number_full }}</label>
                                </td>
                                <td v-if="col.key === 'case'" :key="col.key">{{ row.sale_opportunity_number_full }}</td>
                                <td v-if="col.key === 'district'" :key="col.key">{{ row.district }}</td>
                                <td v-if="col.key === 'department'" :key="col.key">{{ row.department }}</td>
                                <td v-if="col.key === 'province'" :key="col.key">{{ row.province }}</td>
                                <td v-if="col.key === 'client_direction'" :key="col.key">{{ row.client_direction }}</td>
                                <td v-if="col.key === 'customer'" :key="col.key">
                                    {{ row.customer_name }}<br /><small v-text="row.customer_number"></small>
                                </td>
                                <td v-if="col.key === 'ruc'" :key="col.key">{{ row.ruc }}</td>
                                <td v-if="col.key === 'region'" :key="col.key">{{ row.customer_region }}</td>
                                <td v-if="col.key === 'items'" :key="col.key" class="text-center">
                                    <button
                                        class="btn btn-xs btn-primary btn-shad"
                                        type="button"
                                        @click.prevent="clickViewProducts(row.items)"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-eye"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" /><path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" /></svg>
                                    </button>
                                </td>
                                <td v-if="col.key === 'payment_status'" :key="col.key" class="text-center">
                                    <!-- La cotización no se cobra: sin estado de pago -->
                                    <span v-if="row.total_canceled !== null && row.total_canceled !== undefined"
                                          class="badge text-white"
                                          :class="row.total_canceled ? 'bg-success' : 'bg-warning'">{{ row.total_canceled ? 'Pagado' : 'Pendiente' }}</span>
                                </td>
                                <td v-if="col.key === 'state_type'" :key="col.key">{{ row.state_type_description }}</td>
                                <td v-if="col.key === 'currency_type_id'" :key="col.key">{{ row.currency_type_id }}</td>
                                <td v-if="col.key === 'web_platforms'" :key="col.key">
                                    <template v-if="row.web_platforms !== undefined">
                                        <label v-for="(platform, i) in row.web_platforms" :key="i" class="d-block">{{ platform.name }}</label>
                                    </template>
                                </td>
                                <td v-if="col.key === 'purchase_order'" :key="col.key">{{ row.purchase_order }}</td>
                                <td v-if="col.key === 'note_sale'" :key="col.key">{{ row.note_sale }}</td>
                                <td v-if="col.key === 'date_note'" :key="col.key">{{ formatDate(row.date_sale) }}</td>
                                <td v-if="col.key === 'payment_form'" :key="col.key">{{ row.payment_form }}</td>
                                <td v-if="col.key === 'payment_method'" :key="col.key">{{ row.payment_method }}</td>
                                <td v-if="col.key === 'total_charge'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total_charge')) }}</td>
                                <td v-if="col.key === 'total_discount'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total_discount')) }}</td>
                                <td v-if="col.key === 'total_exportation'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total_exportation')) }}</td>
                                <td v-if="col.key === 'total_exonerated'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total_exonerated')) }}</td>
                                <td v-if="col.key === 'total_unaffected'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total_unaffected')) }}</td>
                                <td v-if="col.key === 'total_free'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total_free')) }}</td>
                                <td v-if="col.key === 'total_taxed'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total_taxed')) }}</td>
                                <td v-if="col.key === 'total_igv'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total_igv')) }}</td>
                                <td v-if="col.key === 'total_isc'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total_isc')) }}</td>
                                <td v-if="col.key === 'total'" :key="col.key">{{ formatDecimal(signedAmount(row, 'total')) }}</td>
                                <td v-if="col.key === 'agent'" :key="col.key">{{ row.agent_name }}</td>
                                <td v-if="col.key === 'reference_data'" :key="col.key">{{ row.reference_data }}</td>
                                <td v-if="col.key === 'plate'" :key="col.key">{{ row.plate_number }}</td>
                            </template>
                        </tr>
                    </data-table>
                </div>
            </div>
            <document-options
                :showDialog.sync="showDialogOptions"
                :recordId="recordId"
                :showClose="true"
                :configuration="configuration"
            ></document-options>
            <product-sale
                :records="recordsItems"
                :showDialog.sync="showDialogProducts"
            >
            </product-sale>
        </div>
    </div>
</template>

<script>
import DataTable from "@componentsModuleReport/DataTableReportsDocuments.vue";
import DocumentOptions from "@views/documents/partials/options.vue";
import ProductSale from "./partials/product_sale.vue";
import { decimalQuantity } from "@mixins/decimal-quantity";
import { columnVisibility } from "@mixins/column-visibility";

export default {
    mixins: [decimalQuantity, columnVisibility("documents_report_index")],
    props: ["configuration"],
    components: { DataTable, DocumentOptions, ProductSale },
    data() {
        return {
            showDialogOptions: false,
            recordId: null,
            resource: "reports/sales",
            form: {},
            columns: {
                row_index: { title: "#", visible: true, order: 0 },
                user_seller: { title: "Usuario/Vendedor", visible: true, order: 1 },
                establishment: { title: "Sucursal", visible: false, order: 1.5 },
                document_type: { title: "Tipo Documento", visible: true, order: 2 },
                series: { title: "Serie", visible: true, order: 3 },
                number: { title: "Numero", visible: true, order: 4 },
                date_of_issue: { title: "Fecha emisión", visible: true, order: 5 },
                time_of_issue: { title: "Hora emisión", visible: true, order: 5.5 },
                date_of_due: { title: "Fecha vencimiento", visible: true, order: 6 },
                guides: { title: "Guias", visible: false, order: 7 },
                options: { title: "Opciones", visible: false, order: 8 },
                doc_affect: { title: "Doc. Afectado", visible: true, order: 9 },
                quote: { title: "Cotizacion", visible: false, order: 10 },
                documents: { title: "Comprobantes", visible: false, order: 10.5 },
                case: { title: "Caso", visible: true, order: 11 },
                district: { title: "Distrito", visible: false, order: 12 },
                department: { title: "Departamento", visible: false, order: 13 },
                province: { title: "Provincia", visible: false, order: 14 },
                client_direction: { title: "Direccion del cliente", visible: false, order: 15 },
                customer: { title: "Cliente", visible: true, order: 16 },
                ruc: { title: "Ruc", visible: false, order: 17 },
                region: { title: "Región", visible: false, order: 17.5 },
                items: { title: "Productos", visible: true, order: 18 },
                payment_status: { title: "Estado pago", visible: true, order: 18.5 },
                state_type: { title: "Estado", visible: true, order: 19 },
                currency_type_id: { title: "Moneda", visible: true, order: 20 },
                web_platforms: { title: "Plataformas web", visible: false, order: 21 },
                purchase_order: { title: "Orden de compra", visible: true, order: 22 },
                note_sale: { title: "Nota de venta", visible: false, order: 23 },
                date_note: { title: "Fecha de N.Venta", visible: false, order: 24 },
                payment_form: { title: "Forma de pago", visible: false, order: 25 },
                payment_method: { title: "Metodo de pago", visible: false, order: 26 },
                total_charge: { title: "Total Cargos", visible: false, order: 27 },
                total_discount: { title: "Descuento", visible: false, order: 27.3 },
                total_exportation: { title: "Total Exportación", visible: false, order: 27.6 },
                total_exonerated: { title: "Total Exonerado", visible: true, order: 28 },
                total_unaffected: { title: "Total Inafecto", visible: true, order: 29 },
                total_free: { title: "Total Gratuito", visible: true, order: 30 },
                total_taxed: { title: "Total Gravado", visible: true, order: 31 },
                total_igv: { title: "Total IGV", visible: true, order: 32 },
                total_isc: { title: "Total ISC", visible: true, order: 33 },
                total: { title: "Total", visible: true, order: 34 },
                agent: { title: "Agente", visible: false, order: 35 },
                reference_data: { title: "Datos de referencia", visible: false, order: 36 },
                plate: { title: "Placa", visible: false, order: 37 },
            },
            showDialogProducts: false,
            recordsItems: [],
        };
    },
    created() {
        this.loadColumnVisibility();
    },
    computed: {
      availableColumns() {
        return this.orderedColumns.filter(col => this.configuration.enabled_sales_agents || (col.key !== 'agent' && col.key !== 'reference_data'));
      },
      visibleColumns() {
        return this.availableColumns.filter(col => col.visible);
      },
      visibleColumnKeys() {
        return this.visibleColumns.map(col => col.key);
      }
    },
    methods: {
        // las notas de crédito restan y los anulados/rechazados no suman
        signedAmount(row, field) {
            const value = row[field];
            if (row.document_type_id == "07") return value == 0 ? "0.00" : "-" + value;
            if (row.state_type_id == "11" || row.state_type_id == "09") return "0.00";
            return value;
        },
        formatDate(date) {
            if (!date) return null;
            const parsedDate = moment(date);
            return parsedDate.isValid()
                ? parsedDate.format("DD-MM-YYYY")
                : null;
        },
        clickOptions(recordId = null) {
            this.recordId = recordId;
            this.showDialogOptions = true;
        },
        clickViewProducts(items = []) {
            this.recordsItems = items;
            this.showDialogProducts = true;
        }
    }
};
</script>
