<template>
    <div>
        <!-- Basado en resources/js/views/tenant/sale_notes/index.vue -->
        <div class="page-header pe-0">
            <h2>
                <a href="/suscription/payment_receipt">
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
                        class="icon icon-tabler icons-tabler-outline icon-tabler-calendar-user"
                    >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path
                            d="M12 21h-6a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v4.5"
                        />
                        <path d="M16 3v4" />
                        <path d="M8 3v4" />
                        <path d="M4 11h16" />
                        <path d="M19 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
                        <path d="M22 22a2 2 0 0 0 -2 -2h-2a2 2 0 0 0 -2 2" />
                    </svg>
                </a>
            </h2>
            <ol class="breadcrumbs">
                <li class="active">
                    <span>Recibos de pago</span>
                </li>
            </ol>
            <!--
            <div class="right-wrapper pull-right">
                <a class="btn btn-custom btn-sm  mt-2 mr-2"
                   href="#"
                   @click.prevent="clickCreate()">
                    <i class="fa fa-plus-circle">
                    </i> Nuevo</a>
                <a class="btn btn-custom btn-sm  mt-2 mr-2"
                   href="#"
                   @click.prevent="onOpenModalGenerateCPE">Generar comprobante desde múltiples Notas</a>
                <a v-if="config.send_data_to_other_server === true"
                   class="btn btn-custom btn-sm  mt-2 mr-2"
                   href="#"
                   @click.prevent="onOpenModalMigrateNv">Migrar Datos</a>
            </div>
            -->
        </div>
        <div class="card tab-content-default row-new mb-0">
            <div class="data-table-visible-columns">
                <el-dropdown :hide-on-click="false">
                    <el-button type="secondary">
                        Mostrar columnas<i
                            class="el-icon-arrow-down el-icon--right"
                        >
                        </i>
                    </el-button>
                    <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item v-for="col in availableColumns" :key="col.key">
                            <el-checkbox v-model="columns[col.key].visible" @change="saveColumnVisibility">{{ col.title }}</el-checkbox>
                        </el-dropdown-item>
                    </el-dropdown-menu>
                </el-dropdown>
            </div>
            <div class="card-body">
                <data-table-payment-receipt
                    :resource="resource"
                    :extraquery="{ onlySuscription: 1 }"
                >
                    <tr slot="heading">
                        <template v-for="col in visibleColumns">
                            <th v-if="col.key === 'date_of_issue'" :key="col.key" class="text-start">Fecha Emisión</th>
                            <th v-if="col.key === 'customer'" :key="col.key">Cliente</th>
                            <th v-if="col.key === 'children'" :key="col.key">Hijo</th>
                            <th v-if="col.key === 'grade'" :key="col.key">Grado</th>
                            <th v-if="col.key === 'section'" :key="col.key">Sección</th>
                            <th v-if="col.key === 'number'" :key="col.key">Recibo de pago</th>
                            <th v-if="col.key === 'state_type'" :key="col.key">Estado</th>
                            <th v-if="col.key === 'currency_type'" :key="col.key" class="text-center">Moneda</th>
                            <th v-if="col.key === 'due_date'" :key="col.key" class="text-end">F. Vencimiento</th>
                            <th v-if="col.key === 'total'" :key="col.key" class="text-end">Total</th>
                            <th v-if="col.key === 'total_paid'" :key="col.key"
                                class="text-center"
                            >
                                Pagado
                            </th>
                            <th v-if="col.key === 'total_pending_paid'" :key="col.key"
                                class="text-center"
                            >
                                Por pagar
                            </th>
                            <th v-if="col.key === 'documents'" :key="col.key" class="text-center">Comprobantes</th>
                            <th v-if="col.key === 'payment_status'" :key="col.key" class="text-center">Estado pago</th>
                            <th v-if="col.key === 'payments'" :key="col.key" class="text-center">Pagos</th>
                            <th v-if="col.key === 'download'" :key="col.key" class="text-center">Descarga</th>
                            <th v-if="col.key === 'actions'" :key="col.key" class="text-end">Acciones</th>
                        </template>
                    </tr>

                    <tr></tr>
                    <tr slot-scope="{ index, row }">
                        <template v-for="col in visibleColumns">
                            <td v-if="col.key === 'date_of_issue'" :key="col.key" class="text-start">
                                {{ formatDate(row.date_of_issue) }}
                            </td>
                            <td v-if="col.key === 'customer'" :key="col.key">
                                {{ row.customer_name }}<br />
                                <small v-text="row.customer_number"> </small>
                            </td>
                            <td v-if="col.key === 'children'" :key="col.key">
                                {{ row.children_name }}<br />
                                <small v-text="row.children_number"></small>
                            </td>
                            <td v-if="col.key === 'grade'" :key="col.key">{{ row.grade }}</td>
                            <td v-if="col.key === 'section'" :key="col.key">{{ row.section }}</td>
                            <td v-if="col.key === 'number'" :key="col.key">{{ row.full_number }}</td>
                            <td v-if="col.key === 'state_type'" :key="col.key">{{ row.state_type_description }}</td>
                            <td v-if="col.key === 'currency_type'" :key="col.key" class="text-center">{{ row.currency_type_id }}</td>
                            <td v-if="col.key === 'due_date'" :key="col.key" class="text-end">
                                {{ formatDate(row.due_date) }}
                            </td>
                            <td v-if="col.key === 'total'" :key="col.key" class="text-end">{{ formatDecimal(row.total) }}</td>
                            <td v-if="col.key === 'total_paid'" :key="col.key"
                                class="text-center"
                            >
                                {{ formatDecimal(row.total_paid) }}
                            </td>
                            <td v-if="col.key === 'total_pending_paid'" :key="col.key"
                                class="text-center"
                            >
                                {{ formatDecimal(row.total_pending_paid) }}
                            </td>
                            <td v-if="col.key === 'documents'" :key="col.key">
                                <template v-for="(document, i) in row.documents">
                                    <label
                                        :key="i"
                                        class="d-block"
                                        v-text="document.number_full"
                                    >
                                    </label>
                                </template>
                            </td>
                            <td v-if="col.key === 'payment_status'" :key="col.key" class="text-center">
                                <span
                                    :class="{
                                        'bg-success': row.total_canceled,
                                        'bg-warning': !row.total_canceled
                                    }"
                                    class="badge text-white"
                                    >{{
                                        row.total_canceled ? "Pagado" : "Pendiente"
                                    }}
                                </span>
                            </td>
                            <td v-if="col.key === 'payments'" :key="col.key" class="text-center">
                                <button
                                    class="btn btn-xs btn-primary btn-shad"
                                    style="min-width: 41px"
                                    type="button"
                                    @click.prevent="clickPayment(row.id)"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-cash"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 15h-3a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v3" /><path d="M7 10a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1l0 -8" /><path d="M12 14a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" /></svg>
                                </button>
                            </td>
                            <td v-if="col.key === 'download'" :key="col.key" class="text-end">
                                <button
                                    class="btn btn-xs btn-info btn-shad"
                                    type="button"
                                    @click.prevent="clickDownload(row.external_id)"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-file-type-pdf"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4" /><path d="M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6" /><path d="M17 18h2" /><path d="M20 15h-3v6" /><path d="M11 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1" /></svg>
                                </button>
                            </td>
                            <td v-if="col.key === 'actions'" :key="col.key" class="text-end">
                                <button
                                    v-if="row.state_type_id != '11'"
                                    class="btn btn-xs btn-danger btn-shad me-1"
                                    data-placement="top"
                                    data-toggle="tooltip"
                                    title="Anular"
                                    type="button"
                                    @click.prevent="clickVoided(row.id)"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                </button>

                                <!--
                                <button v-if="row.btn_generate && row.state_type_id != '11' && typeUser != 'seller'"
                                        class="btn waves-effect waves-light btn-xs btn-primary"
                                        data-placement="top"
                                        data-toggle="tooltip"
                                        title="Editar"
                                        type="button"
                                        @click.prevent="clickCreate(row.id)">
                                    <i class="fas fa-file-signature">
                                    </i>
                                </button>
                                -->

                                <button
                                    v-if="
                                        !row.changed &&
                                            row.state_type_id != '11' &&
                                            soapCompany != '03'
                                    "
                                    class="btn btn-xs btn-success btn-shad me-1"
                                    data-placement="top"
                                    data-toggle="tooltip"
                                    title="Generar comprobante"
                                    type="button"
                                    @click.prevent="clickGenerate(row.id)"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-file-spreadsheet"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" /><path d="M8 11h8v7h-8l0 -7" /><path d="M8 15h8" /><path d="M11 11v7" /></svg>
                                </button>
                                <!--
                                <el-tooltip class="item"
                                            content="Generar guía desde CPE"
                                            effect="dark"
                                            placement="top-start">
                                    <template v-for="(document,i) in row.documents">
                                        <a v-if="row.changed"
                                           :key="i"
                                           :href="`/dispatches/create/${document.id}`"
                                           class="btn waves-effect waves-light btn-xs btn-warning m-1__2">
                                            <i class="fas fa-file-alt">
                                            </i>
                                        </a>
                                    </template>
                                </el-tooltip>
                                <el-tooltip class="item"
                                            content="Generar guía desde Nota Venta"
                                            effect="dark"
                                            placement="top-start">
                                    <a :href="`/dispatches/generate/${row.id}`"
                                       class="btn waves-effect waves-light btn-xs btn-primary m-1__2">
                                        <i class="fas fa-file-alt">
                                        </i>
                                    </a>
                                </el-tooltip>
                                -->

                                <button
                                    v-if="row.state_type_id != '11'"
                                    class="btn btn-xs btn-info btn-shad"
                                    data-placement="top"
                                    data-toggle="tooltip"
                                    title="Imprimir"
                                    type="button"
                                    @click.prevent="clickOptions(row.id)"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-printer"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2" /><path d="M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4" /><path d="M7 15a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2l0 -4" /></svg>
                                </button>
                                <!--
                                <button class="btn waves-effect waves-light btn-xs btn-info"
                                        title="Duplica la Recibo de pago"
                                        type="button"
                                        @click="duplicate(row.id)">
                                    <i class="fas fa-copy">
                                    </i>
                                </button>
                                <button
                                    v-if="row.state_type_id != '11' && row.send_other_server=== true"
                                    class="btn waves-effect waves-light btn-xs btn-inverse"
                                    data-placement="top"
                                    data-toggle="tooltip"
                                    title="Enviar a otro servidor"
                                    type="button"
                                    @click.prevent="sendToServer(row.id)">
                                    <i class="fas fa-wifi">
                                    </i>
                                </button>
                                -->
                            </td>
                        </template>
                    </tr>
                </data-table-payment-receipt>
            </div>
        </div>

        <sale-note-payments
            :documentId="recordId"
            :showDialog.sync="showDialogPayments"
        >
        </sale-note-payments>

        <sale-notes-options
            :configuration="config"
            :recordId="saleNotesNewId"
            :showClose="true"
            :showDialog.sync="showDialogOptions"
        >
        </sale-notes-options>

        <sale-note-generate
            :recordId="recordId"
            :show.sync="showDialogGenerate"
            :showClose="false"
            :showGenerate="true"
        >
        </sale-note-generate>
        <ModalGenerateCPE :show.sync="showModalGenerateCPE"> </ModalGenerateCPE>
        <!--
        <UploadToOtherServer
            :configuration="config"
            :showMigrate.sync="showMigrateNv"
        >
        </UploadToOtherServer>
        -->
    </div>
</template>

<script>
// import DataTable from '../../../components/DataTableSaleNote.vue'
// import UploadToOtherServer from './partials/upload_other_server_group.vue'
import SaleNotePayments from "./partials/payments.vue";
import SaleNotesOptions from "./partials/options.vue";
import SaleNoteGenerate from "./partials/option_documents.vue";
import ModalGenerateCPE from "./ModalGenerateCPE.vue";
import { mapActions, mapState } from "vuex/dist/vuex.mjs";
import { deletable } from "../../../../../../resources/js/mixins/deletable";
import { decimalQuantity } from "@mixins/decimal-quantity";
import { columnVisibility } from '@mixins/column-visibility'

export default {
    // tenant-index-payment-receipt
    props: [
        "soapCompany",
        // 'typeUser',
        "configuration"
    ],
    mixins: [deletable, decimalQuantity, columnVisibility('suscription_payment_receipt_index', { legacyKey: 'columnVisibilitySchoolreceipt' })],
    components: {
        //  DataTable,
        SaleNotePayments,
        SaleNotesOptions,
        SaleNoteGenerate,
        ModalGenerateCPE
        // UploadToOtherServer
    },
    computed: {
        availableColumns() {
            return this.orderedColumns;
        },
        visibleColumns() {
            return this.availableColumns.filter(col => col.visible);
        },
        ...mapState(["config"])
    },
    data() {
        return {
            showModalGenerateCPE: false,
            showMigrateNv: false,
            resource: "sale-notes",
            showDialogPayments: false,
            showDialogOptions: false,
            showDialogGenerate: false,
            saleNotesNewId: null,
            recordId: null,
            columns: {
                date_of_issue:      { title: "Fecha Emisión", visible: true, order: 0 },
                customer:           { title: "Cliente", visible: true, order: 1 },
                children:           { title: "Hijo", visible: true, order: 2 },
                grade:              { title: "Grado", visible: true, order: 3 },
                section:            { title: "Sección", visible: true, order: 4 },
                number:             { title: "Recibo de pago", visible: true, order: 5 },
                state_type:         { title: "Estado", visible: true, order: 6 },
                currency_type:      { title: "Moneda", visible: true, order: 7 },
                due_date:           { title: "F. Vencimiento", visible: true, order: 8 },
                total:              { title: "Total", visible: true, order: 9 },
                total_paid:         { title: "Pagado", visible: false, order: 10 },
                total_pending_paid: { title: "Por pagar", visible: false, order: 11 },
                documents:          { title: "Comprobantes", visible: true, order: 12 },
                payment_status:     { title: "Estado pago", visible: true, order: 13 },
                payments:           { title: "Pagos", visible: true, order: 14 },
                download:           { title: "Descarga", visible: true, order: 15 },
                actions:            { title: "Acciones", visible: true, order: 16 },
            }
        };
    },
    created() {
        this.loadColumnVisibility();
        this.loadConfiguration();
        this.$store.commit("setConfiguration", this.configuration);
    },
    filters: {
        period(name) {
            let res = "";
            switch (name) {
                case "month":
                    res = "Mensual";
                    break;
                case "year":
                    res = "Anual";
                    break;
                default:
                    break;
            }

            return res;
        }
    },
    methods: {
        formatDate(date) {
            if (!date) return null;
            const parsedDate = moment(date);
            return parsedDate.isValid()
                ? parsedDate.format("DD-MM-YYYY")
                : null;
        },
        ...mapActions(["loadConfiguration"]),
        duplicate(id) {
            this.$http
                .post(`${this.resource}/duplicate`, { id })
                .then(response => {
                    if (response.data.success) {
                        this.$message.success(
                            "Se guardaron los cambios correctamente."
                        );
                        this.$eventHub.$emit("reloadData");
                    } else {
                        this.$message.error("No se guardaron los cambios");
                    }
                })
                .catch(error => {});
            this.$eventHub.$emit("reloadData");
        },
        onOpenModalGenerateCPE() {
            this.showModalGenerateCPE = true;
        },
        onOpenModalMigrateNv() {
            this.showMigrateNv = true;
        },
        clickDownload(external_id) {
            window.open(
                `/sale-notes/downloadExternal/${external_id}`,
                "_blank"
            );
        },
        clickOptions(recordId) {
            this.saleNotesNewId = recordId;
            this.showDialogOptions = true;
        },
        sendToServer(recordId) {
            this.$http
                .post("/sale-notes/UpToOther", { sale_note_id: recordId })
                .then(response => {
                    if (response.data.success) {
                        this.$message.success(response.data.message);
                        this.$eventHub.$emit("reloadData");
                    } else {
                        this.$message.error(response.data.message);
                    }
                })
                .catch(error => {
                    if (
                        error.response !== undefined &&
                        error.response.status !== undefined &&
                        error.response.status.errors !== undefined &&
                        error.response.status === 422
                    ) {
                        this.errors = error.response.data.errors;
                    } else {
                        console.log(error);
                    }
                })
                .then(() => {});
        },
        clickGenerate(recordId) {
            this.recordId = recordId;
            this.showDialogGenerate = true;
        },
        clickPayment(recordId) {
            this.recordId = recordId;
            this.showDialogPayments = true;
        },
        clickCreate(id = "") {
            location.href = `/${this.resource}/create/${id}`;
        },

        changeConcurrency(row) {
            this.$http
                .post(`/${this.resource}/enabled-concurrency`, row)
                .then(response => {
                    if (response.data.success) {
                        this.$message.success(response.data.message);
                        this.$eventHub.$emit("reloadData");
                    } else {
                        this.$message.error(response.data.message);
                    }
                })
                .catch(error => {
                    if (error.response.status === 422) {
                        this.errors = error.response.data.errors;
                    } else {
                        console.log(error);
                    }
                })
                .then(() => {});
        },
        clickVoided(id) {
            this.anular(`/${this.resource}/anulate/${id}`).then(() =>
                this.$eventHub.$emit("reloadData")
            );
        }
    }
};
</script>
