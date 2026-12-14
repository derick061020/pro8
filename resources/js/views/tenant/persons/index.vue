<template>
    <div class="persons">
        <div class="page-header pe-0">
            <h2>
                <a :href="personUrl">
                    <svg
                        v-if="type === 'suppliers'"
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
                        class="icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag"
                    >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path
                            d="M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z"
                        />
                        <path d="M9 11v-5a3 3 0 0 1 6 0v5" />
                    </svg>

                    <svg
                        v-else-if="type === 'customers'"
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
                        class="icon icon-tabler icons-tabler-outline icon-tabler-users-group"
                    >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path d="M10 13a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
                        <path d="M8 21v-1a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v1" />
                        <path d="M15 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
                        <path d="M17 10h2a2 2 0 0 1 2 2v1" />
                        <path d="M5 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
                        <path d="M3 13v-1a2 2 0 0 1 2 -2h2" />
                    </svg>
                </a>
            </h2>
            <ol class="breadcrumbs">
                <li class="active">
                    <span>{{ title }}</span>
                </li>
            </ol>
            <div class="right-wrapper pull-right">
                <button
                    class="btn btn-custom btn-sm  mt-2 me-2"
                    type="button"
                    style="color: #fff;"
                    @click.prevent="clickExport()"
                >
                    <i class="fa fa-download"></i> Exportar
                </button>
                <button
                    class="btn btn-custom btn-sm  mt-2 me-2"
                    type="button"
                    style="color: #fff;"
                    @click.prevent="clickImport()"
                >
                    <i class="fa fa-upload"></i> Importar
                </button>
                <button
                    class="btn btn-custom btn-sm  mt-2 me-2"
                    type="button"
                    style="color: #fff;"
                    @click.prevent="clickCreate()"
                >
                    <i class="fa fa-plus-circle"></i> Nuevo
                </button>
            </div>
        </div>
        <div class="card tab-content-default row-new mb-0">
            <!-- <div class="card-header bg-info">
                <h3 class="my-0">Listado de {{ title }}</h3>
            </div> -->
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
            <div class="card-body">
                <data-table 
                    :resource="resource + `/${this.type}`"
                    :showProductFilter="true"
                    :filterLabel="'Estado'"
                    :filterPlaceholder="'Filtrar por estado'"
                    filterEnabledLabel="Activos"
                    filterDisabledLabel="Inactivos"
                >
                    <tr slot="heading">
                        <template v-for="col in visibleColumns">
                            <th v-if="col.key === 'id'" :key="col.key">ID</th>
                            <th v-if="col.key === 'name'" :key="col.key">Nombre</th>
                            <th v-if="col.key === 'internal_code'" :key="col.key" class="text-end">Cód interno</th>
                            <th v-if="col.key === 'document_type'" :key="col.key" class="text-start">Tipo de documento</th>
                            <th v-if="col.key === 'number'" :key="col.key" class="text-end">Número</th>
                            <th v-if="col.key === 'person_type'" :key="col.key" class="text-center">T. Cliente</th>
                            <th v-if="col.key === 'observation'" :key="col.key" class="text-start">Observaciones</th>
                            <th v-if="col.key === 'website'" :key="col.key" class="text-start">WebSite</th>
                            <th v-if="col.key === 'credit_days'" :key="col.key" class="text-end">Días de crédito</th>
                            <th v-if="col.key === 'seller'" :key="col.key" class="text-start">Vendedor asignado</th>
                            <th v-if="col.key === 'email'" :key="col.key" class="text-start">Correo</th>
                            <th v-if="col.key === 'telephone'" :key="col.key" class="text-end">Telefono</th>
                            <th v-if="col.key === 'department'" :key="col.key" class="text-start">Departamento</th>
                            <th v-if="col.key === 'province'" :key="col.key" class="text-start">Provincia</th>
                            <th v-if="col.key === 'district'" :key="col.key" class="text-start">Distrito</th>
                            <th v-if="col.key === 'accumulated_points'" :key="col.key" class="text-center">Puntos acumulados</th>
                            <th v-if="col.key === 'actions'" :key="col.key" class="text-end">Acciones</th>
                        </template>
                    </tr>

                    <tr></tr>
                    <tr
                        slot-scope="{ index, row }"
                        :class="{ disable_color: !row.enabled }"
                    >
                        <template v-for="col in visibleColumns">
                        <td v-if="col.key === 'id'" :key="col.key">{{ row.id }}</td>
                        <td v-if="col.key === 'name'" :key="col.key">
                            <span
                                class="customer-link"
                                role="button"
                                tabindex="0"
                                @click="clickDetail(row.id)"
                                @keyup.enter.prevent="clickDetail(row.id)"
                            >
                                {{ row.name }}
                            </span>
                        </td>
                        <td v-if="col.key === 'internal_code'" :key="col.key" class="text-end">{{ row.internal_code }}</td>
                        <td v-if="col.key === 'document_type'" :key="col.key" class="text-start">{{ row.document_type }}</td>
                        <td v-if="col.key === 'number'" :key="col.key" class="text-end">{{ row.number }}</td>
                        <td v-if="col.key === 'person_type'" :key="col.key" class="text-start">{{ row.person_type }}</td>
                        <td v-if="col.key === 'observation'" :key="col.key" class="text-start">{{ row.observation }}</td>
                        <td v-if="col.key === 'website'" :key="col.key" class="text-start">{{ row.website }}</td>
                        <td v-if="col.key === 'credit_days'" :key="col.key" class="text-end">{{ row.credit_days }}</td>
                        <td v-if="col.key === 'seller'" :key="col.key" class="text-start">{{ row.seller && row.seller.name ? row.seller.name : "" }}</td>
                        <td v-if="col.key === 'email'" :key="col.key" class="text-start">{{ row.email }}</td>
                        <td v-if="col.key === 'telephone'" :key="col.key" class="text-end">{{ row.telephone ? row.telephone : "" }}</td>
                        <td v-if="col.key === 'department'" :key="col.key" class="text-start">{{ row.department ? row.department.description : "" }}</td>
                        <td v-if="col.key === 'province'" :key="col.key" class="text-start">{{ row.province ? row.province.description : "" }}</td>
                        <td v-if="col.key === 'district'" :key="col.key" class="text-start">{{ row.district ? row.district.description : "" }}</td>
                        <td v-if="col.key === 'accumulated_points'" :key="col.key" class="text-center" @click.stop>
                            <!-- Número y botón en una sola línea -->
                            <span class="d-inline-flex align-items-center text-nowrap" style="gap: 8px">
                                <span>{{ row.accumulated_points }}</span>
                                <el-button
                                    v-if="typeUser === 'admin' && !isVariousClients(row)"
                                    size="mini"
                                    type="text"
                                    @click="openPointsAdjustment(row)"
                                >Ajustar</el-button>
                            </span>
                        </td>
                        <td v-if="col.key === 'actions'" :key="col.key" class="text-end" @click.stop>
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
                                    :command="{ action: 'detail', id: row.id }"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-eye me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" /><path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" /></svg>
                                    Ver detalle
                                  </el-dropdown-item>

                                  <el-dropdown-item
                                    v-if="row.enabled && !isVariousClients(row)"
                                    :command="{ action: 'edit', id: row.id }"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" /><path d="M16 5l3 3" /></svg>
                                    Editar
                                  </el-dropdown-item>
                              
                                  <el-dropdown-item
                                    :command="{ action: 'barcode', row }"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-barcode me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7v-1a2 2 0 0 1 2 -2h2" /><path d="M4 17v1a2 2 0 0 0 2 2h2" /><path d="M16 4h2a2 2 0 0 1 2 2v1" /><path d="M16 20h2a2 2 0 0 0 2 -2v-1" /><path d="M5 11h1v2h-1z" /><path d="M10 11l0 2" /><path d="M14 11h1v2h-1z" /><path d="M19 11l0 2" /></svg>
                                    Cod. Barras
                                  </el-dropdown-item>
                              
                                  <el-dropdown-item
                                    :command="{ action: 'printBarcode', row }"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-tags"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 8v4.172a2 2 0 0 0 .586 1.414l5.71 5.71a2.41 2.41 0 0 0 3.408 0l3.592 -3.592a2.41 2.41 0 0 0 0 -3.408l-5.71 -5.71a2 2 0 0 0 -1.414 -.586h-4.172a2 2 0 0 0 -2 2z" /><path d="M18 19l1.592 -1.592a4.82 4.82 0 0 0 0 -6.816l-4.592 -4.592" /><path d="M7 10h-.01" /></svg>
                                    Etiquetas
                                  </el-dropdown-item>
                              
                                  <el-dropdown-item divided />
                              
                                  <template v-if="typeUser === 'admin' && !isVariousClients(row)">
                                    <el-dropdown-item
                                      v-if="row.enabled"
                                      :command="{ action: 'disable', id: row.id }"
                                      class="text-danger option-delete"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-ban me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M5.7 5.7l12.6 12.6" /></svg>
                                      Inhabilitar
                                    </el-dropdown-item>
                                
                                    <el-dropdown-item
                                      v-else
                                      :command="{ action: 'enable', id: row.id }"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                      Habilitar
                                    </el-dropdown-item>
                                  </template>
                              
                                  <el-dropdown-item
                                    v-if="typeUser === 'admin' && !isVariousClients(row)"
                                    :command="{ action: 'delete', id: row.id }"
                                    class="text-danger option-delete"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                    Eliminar
                                  </el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </td>
                        </template>
                    </tr>
                </data-table>
            </div>

            <persons-form
                :api_service_token="api_service_token"
                :recordId="recordId"
                :showDialog.sync="showDialog"
                :type="type"
            ></persons-form>

            <persons-import
                :showDialog.sync="showImportDialog"
                :type="type"
            ></persons-import>

            <persons-export
                :showDialog.sync="showExportDialog"
                :type="type"
            ></persons-export>

            <persons-detail-drawer
                :showDrawer.sync="showDetailDrawer"
                :recordId="detailRecordId"
                :type="type"
                :typeUser="typeUser"
                @edit="openEditFromDrawer"
            ></persons-detail-drawer>

            <!-- ajuste manual de puntos: queda en el kardex de puntos -->
            <el-dialog
                :visible.sync="pointsAdjustment.visible"
                append-to-body
                title="Ajustar puntos"
                width="420px"
            >
                <p class="mb-2">
                    {{ pointsAdjustment.name }}<br>
                    Saldo actual: <b>{{ pointsAdjustment.balance }}</b>
                </p>
                <div class="form-group">
                    <label class="control-label">Puntos (negativo para restar)</label>
                    <el-input-number v-model="pointsAdjustment.points" :precision="2" :step="1" class="w-100"></el-input-number>
                </div>
                <div class="form-group">
                    <label class="control-label">Motivo</label>
                    <el-input v-model="pointsAdjustment.reason" maxlength="255" type="textarea"></el-input>
                </div>
                <span slot="footer">
                    <el-button @click="pointsAdjustment.visible = false">Cancelar</el-button>
                    <el-button :loading="pointsAdjustment.loading" type="primary" @click="submitPointsAdjustment">Guardar</el-button>
                </span>
            </el-dialog>
        </div>
    </div>
</template>
<script>
import PersonsForm from "./form.vue";
import PersonsImport from "./import.vue";
import PersonsExport from "./partials/export.vue";
import PersonsDetailDrawer from "./partials/detail-drawer.vue";
import DataTable from "../../../components/DataTable.vue";
import { deletable } from "../../../mixins/deletable";
import { columnVisibility } from "@mixins/column-visibility";

export default {
    mixins: [deletable, columnVisibility("client_index")],
    props: ["type", "typeUser", "api_service_token", "configuration"],
    components: { PersonsForm, PersonsImport, PersonsExport, PersonsDetailDrawer, DataTable },
    data() {
        return {
            isClient: true,
            title: null,
            showDialog: false,
            showImportDialog: false,
            showExportDialog: false,
            showDetailDrawer: false,
            detailRecordId: null,
            pointsAdjustment: {
                visible: false,
                loading: false,
                person_id: null,
                name: null,
                balance: 0,
                points: 0,
                reason: null,
            },
            resource: "persons",
            recordId: null,
            columns: {
                id:                 { title: "ID",                 visible: true,  order: 0 },
                name:               { title: "Nombre",             visible: true,  order: 1 },
                internal_code:      { title: "Cód interno",        visible: true,  order: 2 },
                document_type:      { title: "Tipo de documento",  visible: true,  order: 3 },
                number:             { title: "Número",             visible: true,  order: 4 },
                person_type:        { title: "Tipo de cliente",    visible: false, order: 5 },
                observation:        { title: "Observacion",        visible: false, order: 6 },
                website:            { title: "Sitio Web",          visible: false, order: 7 },
                credit_days:        { title: "Días de crédito",    visible: false, order: 8 },
                seller:             { title: "Vendedor asignado",  visible: false, order: 9 },
                email:              { title: "Correo electrónico", visible: false, order: 10 },
                telephone:          { title: "Teléfono",           visible: false, order: 11 },
                department:         { title: "Departamento",       visible: false, order: 12 },
                province:           { title: "Provincia",          visible: false, order: 13 },
                district:           { title: "Distrito",           visible: false, order: 14 },
                accumulated_points: { title: "Puntos acumulados",  visible: true,  order: 15 },
                actions:            { title: "Acciones",           visible: true,  order: 16 },
            }
        };
    },
    created() {
        this.title = this.type === "customers" ? "Clientes" : "Proveedores";
        this.loadColumnVisibility();
    },
    mounted() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get("create")) {
            this.$nextTick(() => {
                this.clickCreate();
            });
        }
    },
    computed: {
        availableColumns() {
            return this.orderedColumns.filter(col => col.key !== 'accumulated_points' || this.showAccumulatedPoints);
        },
        visibleColumns() {
            return this.availableColumns.filter(col => col.visible);
        },
        personUrl() {
            return this.type === "customers"
                ? "/persons/customers"
                : "/persons/suppliers";
        },
        showAccumulatedPoints() {
            if (this.configuration) {
                return (
                    this.configuration.enabled_point_system &&
                    this.type === "customers"
                );
            }

            return false;
        }
    },
    methods: {
        openPointsAdjustment(row) {
            this.pointsAdjustment = {
                visible: true,
                loading: false,
                person_id: row.id,
                name: row.name,
                balance: row.accumulated_points,
                points: 0,
                reason: null,
            };
        },
        submitPointsAdjustment() {
            const form = this.pointsAdjustment;
            if (!Number(form.points)) return this.$message.error("Ingrese los puntos a ajustar");
            if (!form.reason || !form.reason.trim()) return this.$message.error("El motivo es obligatorio");

            form.loading = true;
            this.$http
                .post("/persons/points-adjustment", {
                    person_id: form.person_id,
                    points: form.points,
                    reason: form.reason,
                })
                .then(response => {
                    if (!response.data.success) return this.$message.error(response.data.message);

                    this.$message.success(response.data.message);
                    form.visible = false;
                    this.$eventHub.$emit("reloadData");
                })
                .catch(error => {
                    const errors = error.response && error.response.data && error.response.data.errors;
                    this.$message.error(errors ? Object.values(errors)[0][0] : "No se pudo ajustar los puntos");
                })
                .then(() => {
                    form.loading = false;
                });
        },

        handleRowCommand(command) {
            if (!command || !command.action) {
                return;
            }

            const { action, id, row } = command;

            switch (action) {
                case "detail":
                    this.clickDetail(id);
                    break;
                case "edit":
                    this.clickCreate(id);
                    break;
                case "delete":
                    this.clickDelete(id);
                    break;
                case "disable":
                    this.clickDisable(id);
                    break;
                case "enable":
                    this.clickEnable(id);
                    break;
                case "barcode":
                    this.clickBarcode(row);
                    break;
                case "printBarcode":
                    this.clickPrintBarcode(row);
                    break;
                default:
                    break;
            }
        },

        clickCreate(recordId = null) {
            this.recordId = recordId;
            this.showDialog = true;
        },
        clickDetail(recordId) {
            this.detailRecordId = recordId;
            this.showDetailDrawer = true;
        },
        openEditFromDrawer(recordId) {
            this.showDetailDrawer = false;
            this.clickCreate(recordId);
        },
        clickImport() {
            this.showImportDialog = true;
        },
        clickExport() {
            this.showExportDialog = true;
        },
        isVariousClients(row) {
            if (!row) {
                return false;
            }

            return (
                String(row.identity_document_type_id) === "0" &&
                String(row.number) === "99999999" &&
                row.type === "customers"
            );
        },
        clickDelete(id) {
            this.destroy(`/${this.resource}/${id}`).then(() =>
                this.$eventHub.$emit("reloadData")
            );
        },
        changeEnabled(row) {
            const newValue = row.enabled;
            const previousValue = !newValue;

            const applyChange = () => {
                this.$http
                    .get(`/${this.resource}/enabled/${newValue ? 1 : 0}/${row.id}`)
                    .then(response => {
                        if (response.data.success) {
                            this.$message.success(response.data.message);
                            return;
                        }

                        row.enabled = previousValue;
                        this.$message.error(response.data.message || 'No se pudo actualizar el estado.');
                    })
                    .catch(() => {
                        row.enabled = previousValue;
                        this.$message.error('No se pudo actualizar el estado.');
                    });
            };

            if (!newValue) {
                const entityLabel = this.type === 'customers' ? 'cliente' : 'proveedor';
                this.$confirm(
                    `¿Desea inhabilitar este ${entityLabel}?`,
                    'Inhabilitar',
                    {
                        confirmButtonText: 'Inhabilitar',
                        cancelButtonText: 'Cancelar',
                        type: 'warning'
                    }
                )
                    .then(() => applyChange())
                    .catch(() => {
                        row.enabled = previousValue;
                    });
                return;
            }

            applyChange();
        },
        clickDisable(id) {
            this.disable(`/${this.resource}/enabled/${0}/${id}`).then(() =>
                this.$eventHub.$emit("reloadData")
            );
        },
        clickEnable(id) {
            this.enable(`/${this.resource}/enabled/${1}/${id}`).then(() =>
                this.$eventHub.$emit("reloadData")
            );
        },
        clickBarcode(row) {
            if (!row.barcode) {
                return this.$message.error(
                    "Para generar el código de barras debe registrar el código de barras."
                );
            }

            window.open(`/${this.resource}/barcode/${row.id}`);
        },
        clickPrintBarcode(row) {
            if (!row.barcode) {
                return this.$message.error(
                    "Para generar el código de barras debe registrar el código de barras."
                );
            }

            window.open(`/${this.resource}/export/barcode/print?id=${row.id}`);
        }
    }
};
</script>

<style scoped>
.btn-custom, .btn-primary, .btn-danger {
    color: #fff !important;
}
.person-name-link {
    color: inherit;
    cursor: pointer;
    text-decoration: underline;
}
.person-name-link:hover,
.person-name-link:focus {
    color: inherit;
    text-decoration: underline;
    outline: none;
}
</style>