<template>
    <div class="cash">
        <div class="page-header pe-0">
            <h2>
                <a href="/cash">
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
                        class="icon icon-tabler icons-tabler-outline icon-tabler-calculator"
                    >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path
                            d="M4 3m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"
                        />
                        <path
                            d="M8 7m0 1a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1z"
                        />
                        <path d="M8 14l0 .01" />
                        <path d="M12 14l0 .01" />
                        <path d="M16 14l0 .01" />
                        <path d="M8 17l0 .01" />
                        <path d="M12 17l0 .01" />
                        <path d="M16 17l0 .01" />
                    </svg>
                </a>
            </h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Cajas chicas</span></li>
            </ol>
            <div class="right-wrapper pull-right">
                <template v-if="open_cash">
                    <button
                        type="button"
                        class="btn btn-custom btn-sm  mt-2 me-2"
                        @click.prevent="clickDownloadGeneral()"
                    >
                        <i class="fas fa-file-invoice"></i> Consolidado del día
                    </button>

                    <button
                        type="button"
                        class="btn btn-custom btn-sm  mt-2 me-2"
                        @click.prevent="clickCreate()"
                    >
                        <i class="fas fa-shopping-cart"></i> Aperturar caja chica
                    </button>
                </template>
                <!-- <template v-else>                 -->
                <!-- <button type="button" class="btn btn-success btn-sm  mt-2 me-2" @click.prevent="clickOpenPos()"><i class="fas fa-shopping-cart" ></i> Aperturar punto de venta</button> -->
                <!-- </template> -->
            </div>
        </div>
        <div class="card tab-content-default row-new mb-0">
            <!-- <div class="card-header bg-info">
                <h3 class="my-0">Listado de cajas</h3>
            </div> -->
            <div class="card-body">
                <data-table :resource="resource">
                    <tr slot="heading">
                        <!-- <th>#</th> -->
                        <th>Referencia</th>
                        <th>Vendedor</th>
                        <th class="text-start">Apertura</th>
                        <th class="text-start">Cierre</th>
                        <template v-if="canViewBalances">
                        <th class="text-end">Saldo inicial</th>
                        <th class="text-end">Efectivo teórico</th>
                        <th class="text-end" title="Efectivo teórico más lo cobrado por tarjeta, transferencia o billetera y los dólares en efectivo, todo en soles">Total teórico</th>
                        <th class="text-end">Arqueo</th>
                        </template>
                        <!-- <th>Ingreso</th> -->
                        <!-- <th>Egreso</th> -->
                        <th>Estado</th>
                        <th class="text-end">Acciones</th>
                    </tr>

                    <tr></tr>
                    <tr slot-scope="{ index, row }">
                        <!-- <td>{{ index }}</td> -->
                        <td>{{ row.reference_number }}</td>
                        <td>
                            {{ row.user }}
                            <br>
                            <small class="text-muted">{{ row.user_email }}</small>
                        </td>
                        <td class="text-start">{{ formatDate(row.opening) }}</td>
                        <td class="text-start">{{ formatDate(row.closed) }}</td>
                        <template v-if="canViewBalances">
                        <td class="text-end">{{ formatDecimal(row.beginning_balance) }}</td>
                        <td class="text-end">{{ formatDecimal(row.final_balance) }}</td>
                        <td class="text-end">{{ formatDecimal(row.total_theoretical) }}</td>
                        <td class="text-end">
                            <template v-if="row.state">
                                <span class="text-muted">&mdash;</span>
                            </template>
                            <template v-else-if="!row.has_arqueo">
                                <span class="badge bg-secondary" title="Se cerró sin declarar el efectivo contado">Sin arqueo</span>
                            </template>
                            <template v-else>
                                <span :class="differenceClass(row)" :title="row.closing_notes">
                                    {{ row.difference_label }}
                                    <template v-if="row.difference != 0">{{ signed(row.difference) }}</template>
                                </span>
                            </template>
                        </td>
                        </template>
                        <!-- <td>{{ row.income }}</td>
                        <td>{{ row.expense }}</td> -->
                        <td>{{ row.state_description }}</td>
                        <td class="text-end" @click.stop>
                            <el-dropdown
                                trigger="click"
                                @command="handleRowCommand"
                            >
                                <button
                                    class="btn btn-default btn-sm btn-dropdown-toggle"
                                    type="button"
                                >
                                    <i class="fas fa-ellipsis-v"></i>
                                    <i class="fas fa-ellipsis-h" style="display: none;"></i>
                                </button>
                                <el-dropdown-menu slot="dropdown" class="actions-dropdown">
                                    <el-dropdown-item
                                        v-if="availableReportForSeller"
                                        :command="{ action: 'reports', row }"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-report-analytics me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" /><path d="M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2" /><path d="M9 17v-5" /><path d="M12 17v-1" /><path d="M15 17v-3" /></svg>
                                        Reportes
                                    </el-dropdown-item>

                                    <el-dropdown-item
                                        v-if="row.state"
                                        :command="{ action: 'close', id: row.id }"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-lock me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6" /><path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" /><path d="M8 11v-4a4 4 0 1 1 8 0v4" /></svg>
                                        Cerrar caja
                                    </el-dropdown-item>

                                    <el-dropdown-item
                                        v-if="row.state && typeUser === 'admin'"
                                        :command="{ action: 'edit', id: row.id }"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" /><path d="M16 5l3 3" /></svg>
                                        Editar
                                    </el-dropdown-item>

                                    <el-dropdown-item
                                        :command="{ action: 'email', id: row.id }"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-mail me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10" /><path d="M3 7l9 6l9 -6" /></svg>
                                        Correo electrónico
                                    </el-dropdown-item>

                                    <template v-if="row.state && typeUser === 'admin'">
                                        <el-dropdown-item divided />

                                        <el-dropdown-item
                                            :command="{ action: 'delete', id: row.id }"
                                            class="text-danger option-delete"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                            Eliminar
                                        </el-dropdown-item>
                                    </template>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </td>
                    </tr>
                </data-table>
            </div>
        </div>
        <cash-form
            :showDialog.sync="showDialog"
            :typeUser="typeUser"
            :recordId="recordId"
        ></cash-form>

        <cash-options
            :showDialog.sync="showDialogOptions"
            :recordId="recordId"
        ></cash-options>

        <cash-reports
            :showDialog.sync="showDialogReports"
            :recordId="recordId"
            :cashLabel="cashLabel"
        ></cash-reports>

        <cash-closing
            :showDialog.sync="showDialogClosing"
            :recordId="recordId"
        ></cash-closing>
    </div>
</template>
<style>
@media only screen and (max-width: 485px) {
    .filter-container {
        margin-top: 0px;
        & .btn-filter-content,
        .btn-container-mobile {
            display: flex;
            align-items: center;
            justify-content: start;
        }
    }
}
</style>
<script>
import DataTable from "../../../components/DataTable.vue";
import { deletable } from "../../../mixins/deletable";
import { decimalQuantity } from "@mixins/decimal-quantity";
import CashForm from "./form.vue";
import CashOptions from "./partials/options.vue";
import CashReports from "./partials/reports.vue";
import CashClosing from './partials/closing.vue'

export default {
    mixins: [deletable, decimalQuantity],
    components: { DataTable, CashForm, CashOptions, CashReports, CashClosing },
    props: {
        typeUser: String,
        configuration: Object,
        // false cuando el administrador oculto todos los reportes de caja
        hasCashReports: { type: Boolean, default: true },
    },
    data() {
        return {
            showDialog: false,
            showDialogOptions: false,
            showDialogReports: false,
            showDialogClosing: false,
            cashLabel: null,
            open_cash: true,
            resource: "cash",
            recordId: null,
            cash: null
        };
    },
    async created() {
        /*await this.$http.get(`/${this.resource}/opening_cash`)
                .then(response => {
                    this.cash = response.data.cash
                    this.open_cash = (this.cash) ? false : true
                })*/
        /*this.$eventHub.$on('openCash', () => {
                this.open_cash = false
            })*/
        
        // Verificar si se redirigió por falta de caja
        this.checkRedirectReason();
    },
    computed:{
        isRestrictedSeller() {
            return this.typeUser === 'seller';
        },
        // Los permisos nacen encendidos: solo un false explicito restringe.
        // Sin arqueo, el vendedor cierra y el sistema registra el teorico.
        autoCashCount() {
            return this.isRestrictedSeller && !!this.configuration && this.configuration.seller_does_cash_count === false;
        },
        canViewBalances() {
            return !(this.isRestrictedSeller && this.configuration && this.configuration.seller_can_view_cash_balances === false);
        },
        availableReportForSeller() {
            if (!this.hasCashReports) return false;
            return this.typeUser === 'admin' ? true : (this.typeUser === 'seller' && this.configuration.available_cash_report_seller ? true : false);
        }
    },
    methods: {
        checkRedirectReason() {
            const urlParams = new URLSearchParams(window.location.search);
            const redirectReason = urlParams.get('redirect_reason');
            
            if (redirectReason === 'no_cash_sale_note') {
                this.$message({
                    message: 'Debe aperturar una caja antes de crear una nota de venta.',
                    type: 'warning',
                    duration: 5000
                });
                this.clearUrlParameters();
            } else if (redirectReason === 'no_cash_document') {
                this.$message({
                    message: 'Debe aperturar una caja antes de crear un nuevo comprobante.',
                    type: 'warning',
                    duration: 5000
                });
                this.clearUrlParameters();
            } else if (redirectReason === 'no_cash_pos') {
                this.$message({
                    message: 'Debe aperturar una caja antes de acceder al punto de venta.',
                    type: 'warning',
                    duration: 5000
                });
                this.clearUrlParameters();
            } else if (redirectReason === 'no_cash_fast_sale') {
                this.$message({
                    message: 'Debe aperturar una caja antes de acceder a la venta rápida.',
                    type: 'warning',
                    duration: 5000
                });
                this.clearUrlParameters();
            } else if (redirectReason === 'no_cash_garage') {
                this.$message({
                    message: 'Debe aperturar una caja antes de acceder a la venta rápida.',
                    type: 'warning',
                    duration: 5000
                });
                this.clearUrlParameters();
            }
        },
        clearUrlParameters() {
            const url = new URL(window.location);
            url.searchParams.delete('redirect_reason');
            window.history.replaceState({}, document.title, url.pathname);
        },
        formatDate(date) {
            if (!date) return null;
            const parsedDate = moment(date);
            return parsedDate.isValid()
                ? parsedDate.format("DD-MM-YYYY h:mmA")
                : null;
        },
        differenceClass(row) {
            if (row.difference == 0) return 'badge bg-success';
            return row.difference < 0 ? 'badge bg-danger' : 'badge bg-warning text-dark';
        },
        signed(value) {
            const n = parseFloat(value || 0);
            return `${n > 0 ? '+' : '−'}${Math.abs(n).toFixed(2)}`;
        },
        handleRowCommand(command) {
            if (!command || !command.action) {
                return;
            }

            const { action, id, row } = command;

            switch (action) {
                case "reports":
                    this.clickReports(row);
                    break;
                case "close":
                    this.clickCloseCash(id);
                    break;
                case "edit":
                    this.clickCreate(id);
                    break;
                case "email":
                    this.clickOptions(id);
                    break;
                case "delete":
                    this.clickDelete(id);
                    break;
            }
        },
        clickReports(row) {
            this.recordId = row.id;
            this.cashLabel = `${row.user} · Apertura ${this.formatDate(row.opening)}`;
            this.showDialogReports = true;
        },
        clickOptions(recordId) {
            this.showDialogOptions = true;
            this.recordId = recordId;
        },
        clickCreate(recordId = null) {
            this.recordId = recordId;
            this.showDialog = true;
        },
        clickCloseCash(recordId) {
            if (this.autoCashCount) {
                this.closeWithAutoCount(recordId);
                return;
            }
            // El cierre pasa por el arqueo: se declara el efectivo contado y
            // queda registrada la diferencia. Antes era solo un "¿está seguro?".
            this.recordId = recordId;
            this.showDialogClosing = true;
        },
        closeWithAutoCount(recordId) {
            this.$confirm(
                'La caja se cerrará y el arqueo se registrará automáticamente. ¿Desea continuar?',
                'Cerrar caja',
                { confirmButtonText: 'Cerrar caja', cancelButtonText: 'Cancelar', type: 'warning' }
            ).then(async () => {
                try {
                    const { data } = await this.$http.get(`/${this.resource}/close/${recordId}`);
                    if (data.success) {
                        this.$message.success(data.message);
                        this.$eventHub.$emit('reloadData');
                        this.$eventHub.$emit('closeCash');
                    } else {
                        this.$message.error(data.message);
                    }
                } catch (error) {
                    this.$message.error('No se pudo cerrar la caja.');
                }
            }).catch(() => {});
        },
        clickOpenPos() {
            window.open("/pos");
        },
        clickDelete(id) {
            this.destroy(`/${this.resource}/${id}`).then(() =>
                this.$eventHub.$emit("reloadData")
            );
        },
        clickDownloadGeneral() {
            window.open(`/cash-reports/daily?format=pdf&action=preview`, "_blank");
        },
    }
};
</script>
