<template>
    <div>
        <div class="page-header pe-0">
            <h2>
                <a href="/digemid">
                    <svg  xmlns="http://www.w3.org/2000/svg" style="margin-top: -5px;" width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-medicine-syrup"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M8 21h8a1 1 0 0 0 1 -1v-10a3 3 0 0 0 -3 -3h-4a3 3 0 0 0 -3 3v10a1 1 0 0 0 1 1z" /><path d="M10 14h4" /><path d="M12 12v4" /><path d="M10 7v-3a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v3" /></svg>
                </a>
            </h2>
            <ol class="breadcrumbs">
                <li class="active"><span>{{ titleTopBar }} DIGEMID</span></li>
            </ol>
            <div class="right-wrapper pull-right">
                <template v-if="typeUser === 'admin'">
                    <div class="btn-group flex-wrap dropdown">
                        <button
                            aria-expanded="false"
                            class="btn btn-custom btn-sm mt-2 me-2 dropdown-toggle"
                            data-bs-toggle="dropdown"
                            type="button"
                        >
                            <i class="fa fa-download"></i> Exportar
                            <span class="caret"></span>
                        </button>
                        <div
                            class="dropdown-menu"
                            role="menu"
                            style="
                                position: absolute;
                                will-change: transform;
                                top: 0px;
                                left: 0px;
                                transform: translate3d(0px, 42px, 0px);
                            "
                            x-placement="bottom-start"
                        >
                            <a
                                class="dropdown-item text-1"
                                href="#"
                                @click.prevent="clickExport()"
                            >
                                Listado
                            </a>
                            <a
                                class="dropdown-item text-1"
                                href="#"
                                @click.prevent="clickExportWp()"
                            >
                                Woocommerce
                            </a>
                            <a
                                class="dropdown-item text-1"
                                href="#"
                                @click.prevent="clickExportBarcode()"
                            >
                                Etiquetas
                            </a>
                            <a
                                class="dropdown-item text-1"
                                href="#"
                                @click.prevent="clickExportDigemid()"
                            >
                                DIGEMID
                            </a>
                        </div>
                    </div>
                    <div class="btn-group flex-wrap dropdown">
                        <button
                            aria-expanded="false"
                            class="btn btn-custom btn-sm mt-2 me-2 dropdown-toggle"
                            data-bs-toggle="dropdown"
                            type="button"
                        >
                            <i class="fa fa-upload"></i> Importar
                            <span class="caret"></span>
                        </button>
                        <div
                            class="dropdown-menu"
                            role="menu"
                            style="
                                position: absolute;
                                will-change: transform;
                                top: 0px;
                                left: 0px;
                                transform: translate3d(0px, 42px, 0px);
                            "
                            x-placement="bottom-start"
                        >
                            <a
                                class="dropdown-item text-1"
                                href="#"
                                @click.prevent="clickImport()"
                            >Productos</a
                            >

                            <a
                                class="dropdown-item text-1"
                                href="#"
                                @click.prevent="clickDigemidImport()"
                            >DIGEMID</a
                            >
                            <a
                                class="dropdown-item text-1"
                                href="#"
                                @click.prevent="clickImportListPrice()"
                            >L. Precios</a
                            >
                        </div>
                    </div>
                </template>
                <button
                    v-if="can_add_new_product"
                    class="btn btn-custom btn-sm mt-2 me-2"
                    type="button"
                    @click.prevent="clickCreate()"
                >
                    <i class="fa fa-plus-circle"></i> Nuevo
                </button>
            </div>
        </div>
        <div class="card mb-0 tab-content-default row-new">
            <!-- <div class="card-header bg-info">
                <h3 class="my-0">{{ title }}</h3>
            </div> -->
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
                <data-table
                    :productType="type"
                    :resource="resource"
                    :pharmacy="pharmacy"
                >
                    <tr slot="heading" width="100%">
                        <template v-for="col in visibleColumns">
                            <th v-if="col.key === 'internal_id'" :key="col.key">Cód. Interno</th>
                            <th v-if="col.key === 'unit_type'" :key="col.key">Unidad</th>
                            <th v-if="col.key === 'name'" :key="col.key">Nombre</th>
                            <th v-if="col.key === 'description'" :key="col.key">Descripción</th>
                            <th v-if="col.key === 'model'" :key="col.key">Modelo</th>
                            <th v-if="col.key === 'brand'" :key="col.key" >Marca</th>
                            <th v-if="col.key === 'item_code'" :key="col.key">Cód. SUNAT</th>
                            <th v-if="col.key === 'sanitary'" :key="col.key" >R.S.</th>
                            <th v-if="col.key === 'cod_digemid'" :key="col.key" >DIGEMID </th>
                            <th v-if="col.key === 'name_disa'" :key="col.key" >Nom. DIGEMID </th>
                            <th v-if="col.key === 'laboratory'" :key="col.key" >Laboratorio </th>
                            <th v-if="col.key === 'exportable_pharmacy'" :key="col.key" >Exportable </th>
                            <th v-if="col.key === 'stock'" :key="col.key" class="text-start">Stock</th>
                            <th v-if="col.key === 'sale_unit_price'" :key="col.key" class="text-end">P.Unitario (Venta)</th>
                            <th v-if="col.key === 'purchase_unit_price' && typeUser != 'seller'" :key="col.key" class="text-end">
                                P.Unitario (Compra)
                            </th>
                            <th v-if="col.key === 'has_igv'" :key="col.key" class="text-center">Tiene Igv (Venta)</th>
                            <th v-if="col.key === 'purchase_has_igv_description'" :key="col.key" class="text-center">Tiene Igv (Compra)
                            </th>
                            <th v-if="col.key === 'actions'" :key="col.key" class="text-end">Acciones</th>
                        </template>
                    </tr>

                    <tr></tr>
                    <tr
                        slot-scope="{ index, row }"
                        :class="{ disable_color: !row.active }"
                    >
                        <template v-for="col in visibleColumns">
                            <td v-if="col.key === 'internal_id'" :key="col.key">{{ row.internal_id }}</td>
                            <td v-if="col.key === 'unit_type'" :key="col.key">{{ row.unit_type_label || row.unit_type_id }}</td>
                            <td v-if="col.key === 'name'" :key="col.key">{{ row.description }}</td>
                            <td v-if="col.key === 'model'" :key="col.key">{{ row.model }}</td>
                            <td v-if="col.key === 'brand'" :key="col.key" >{{ row.brand }}</td>
                            <td v-if="col.key === 'description'" :key="col.key">{{ row.name }}</td>
                            <td v-if="col.key === 'item_code'" :key="col.key">{{ row.item_code }}</td>
                            <td v-if="col.key === 'sanitary'" :key="col.key" >{{ row.sanitary }} </td>
                            <td v-if="col.key === 'cod_digemid'" :key="col.key" >{{ row.cod_digemid }} </td>
                            <td v-if="col.key === 'name_disa'" :key="col.key" >{{ row.name_disa }} </td>
                            <td v-if="col.key === 'laboratory'" :key="col.key" >{{ row.laboratory }} </td>
                            <td v-if="col.key === 'exportable_pharmacy'" :key="col.key" >
                                <el-checkbox
                                    v-if="row.digemid_linked"
                                    @change="(value) => updateExportable(row, value)"
                                    v-model="row.exportable_pharmacy"
                                >{{ (row.exportable_pharmacy === true) ? 'Si' : 'No' }}
                                </el-checkbox>
                                <el-tooltip
                                    v-else
                                    content="Importe el catálogo DIGEMID para enlazarlo y poder exportarlo"
                                    placement="top"
                                >
                                    <span class="text-muted">Sin enlazar</span>
                                </el-tooltip>
                            </td>
                            <td v-if="col.key === 'stock'" :key="col.key">
                                <div v-if="config.product_only_location == true">
                                    {{ row.stock }}
                                </div>
                                <div v-else>
                                    <template
                                        v-if="
                                            typeUser == 'seller' &&
                                            row.unit_type_id != 'ZZ'
                                        "
                                    >{{ row.stock }}
                                    </template
                                    >
                                    <template
                                        v-else-if="
                                            typeUser != 'seller' &&
                                            row.unit_type_id != 'ZZ'
                                        "
                                    >
                                        <button
                                            class="btn btn-xs btn-info btn-shad"
                                            type="button"
                                            @click.prevent="
                                                clickWarehouseDetail(row.warehouses, row.item_unit_types)
                                            "
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-search"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" /><path d="M21 21l-6 -6" /></svg>
                                        </button>
                                    </template>
                                </div>
                                <!-- <template v-for="item in row.warehouses">
                                    <template>{{item.stock}} - {{item.warehouse_description}}</template><br>
                                </template> -->

                                <!-- <br/>Mín:{{ row.stock_min }} -->
                            </td>
                            <td v-if="col.key === 'sale_unit_price'" :key="col.key" class="text-end">{{ formatDecimalText(row.sale_unit_price) }}</td>
                            <td v-if="col.key === 'purchase_unit_price' && typeUser != 'seller'" :key="col.key" class="text-end">
                                {{ formatDecimalText(row.purchase_unit_price) }}
                            </td>
                            <td v-if="col.key === 'has_igv'" :key="col.key" class="text-center">
                                {{ row.has_igv_description }}
                            </td>
                            <td v-if="col.key === 'purchase_has_igv_description'" :key="col.key" class="text-center">
                                {{ row.purchase_has_igv_description }}
                            </td>
                            <td v-if="col.key === 'actions'" :key="col.key" class="text-end">
                                <template v-if="typeUser === 'admin'">
                                    <button
                                        class="btn btn-xs btn-info btn-shad btn-shad-text me-1"
                                        type="button"
                                        @click.prevent="clickCreate(row.id)"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        class="btn btn-xs btn-danger btn-shad btn-shad-text me-1"
                                        type="button"
                                        @click.prevent="clickDelete(row.id)"
                                    >
                                        Eliminar
                                    </button>
                                    <button
                                        class="btn btn-xs btn-warning btn-shad btn-shad-text me-1"
                                        type="button"
                                        @click.prevent="duplicate(row.id)"
                                    >
                                        Duplicar
                                    </button>

                                    <button
                                        v-if="row.active"
                                        class="btn btn-xs btn-danger btn-shad btn-shad-text me-1"
                                        type="button"
                                        @click.prevent="clickDisable(row.id)"
                                    >
                                        Inhabilitar
                                    </button>
                                    <button
                                        v-else
                                        class="btn btn-xs btn-primary btn-shad btn-shad-text me-1"
                                        type="button"
                                        @click.prevent="clickEnable(row.id)"
                                    >
                                        Habilitar
                                    </button>

                                    <button
                                        class="btn btn-xs btn-primary btn-shad btn-shad-text me-1"
                                        type="button"
                                        @click.prevent="clickBarcode(row)"
                                    >
                                        Cod. Barras
                                    </button>

                                    <button
                                        class="btn btn-xs btn-primary btn-shad btn-shad-text"
                                        type="button"
                                        @click.prevent="clickPrintBarcode(row)"
                                    >
                                        Etiquetas
                                    </button>
                                </template>
                            </td>
                        </template>
                    </tr>
                </data-table>
            </div>
            <items-form
                :recordId="recordId"
                :showDialog.sync="showDialog"
                :type="type"
                :pharmacy="pharmacy"
            ></items-form>
            <items-import
                :pharmacy="pharmacy"
                :showDialog.sync="showImportDialog"
            ></items-import>
            <catalog-import
                :pharmacy="pharmacy"
                :showDialog.sync="showDigemidImportDialog"
            ></catalog-import>

            <items-export
                :pharmacy="pharmacy"
                :showDialog.sync="showExportDialog"
            ></items-export>
            <items-export-wp
                :pharmacy="pharmacy"
                :showDialog.sync="showExportWpDialog"
            ></items-export-wp>

            <items-export-barcode
                :pharmacy="pharmacy"
                :showDialog.sync="showExportBarcodeDialog"
            ></items-export-barcode>

            <item-export-digemid
                :pharmacy="pharmacy"
                :showDialog.sync="showExportDigemid"
            ></item-export-digemid>

            <warehouses-detail
                :item_unit_types="item_unit_types"
                :showDialog.sync="showWarehousesDetail"
                :warehouses="warehousesDetail"
            >
            </warehouses-detail>

            <items-import-list-price
                :pharmacy="pharmacy"
                :showDialog.sync="showImportListPriceDialog"
            ></items-import-list-price>
        </div>
    </div>
</template>
<script>
import ItemsForm from "@views/items/form.vue";
import WarehousesDetail from "@views/items/partials/warehouses.vue";
import ItemsImport from "@views/items/import.vue";
import  CatalogImport from "@views/items/catalog.vue";
import ItemsImportListPrice from "@views/items/partials/import_list_price.vue";
import ItemsExport from "@views/items/partials/export.vue";
import ItemsExportWp from "@views/items/partials/export_wp.vue";
import ItemsExportBarcode from "@views/items/partials/export_barcode.vue";
import ItemExportDigemid from "@views/items/partials/export_digemid.vue";
import DataTable from "@components/DataTable.vue";
import {deletable} from "@mixins/deletable";
import { decimalQuantity } from "@mixins/decimal-quantity";
import { columnVisibility } from '@mixins/column-visibility'

export default {
    props: [
        "configuration",
        "typeUser",
        "type"
    ],
    mixins: [deletable, decimalQuantity, columnVisibility('digemid_index', { legacyKey: 'columnVisibilityDigemid' })],
    components: {
        ItemExportDigemid,
        ItemsForm,
        ItemsImport,
        ItemsExport,
        ItemsExportWp,
        ItemsExportBarcode,
        CatalogImport,
        DataTable,
        WarehousesDetail,
        ItemsImportListPrice,
    },
    data() {
        return {
            can_add_new_product: false,
            showDialog: false,
            showImportDialog: false,
            showDigemidImportDialog: false,
            showExportDialog: false,
            showExportWpDialog: false,
            showExportBarcodeDialog: false,
            showExportDigemid: false,
            showImportListPriceDialog: false,
            pharmacy: true,
            showWarehousesDetail: false,
            resource: "items",
            recordId: null,
            warehousesDetail: [],
            config: {},
            columns: {
                internal_id:                  { title: "Cód. Interno", visible: true, order: 0 },
                unit_type:                    { title: "Unidad", visible: true, order: 1 },
                name:                         { title: "Nombre", visible: true, order: 2 },
                description:                  { title: "Descripción", visible: false, order: 3 },
                model:                        { title: "Modelo", visible: false, order: 4 },
                brand:                        { title: "Marca", visible: true, order: 5 },
                item_code:                    { title: "Cód. SUNAT", visible: false, order: 6 },
                sanitary:                     { title: "R.S.", visible: true, order: 7 },
                cod_digemid:                  { title: "DIGEMID", visible: true, order: 8 },
                name_disa:                    { title: "Nom. DIGEMID", visible: true, order: 9 },
                laboratory:                   { title: "Laboratorio", visible: true, order: 10 },
                exportable_pharmacy:          { title: "Exportable", visible: true, order: 11 },
                stock:                        { title: "Stock", visible: true, order: 12 },
                sale_unit_price:              { title: "P.Unitario (Venta)", visible: true, order: 13 },
                purchase_unit_price:          { title: "P.Unitario (Compra)", visible: false, order: 14 },
                has_igv:                      { title: "Tiene Igv (Venta)", visible: true, order: 15 },
                purchase_has_igv_description: { title: "Tiene Igv (Compra)", visible: false, order: 16 },
                actions:                      { title: "Acciones", visible: true, order: 17 },
            },
            item_unit_types: [],
            titleTopBar: '',
            title: ''
        };
    },
    created() {
        if (this.type === 'ZZ') {
            this.titleTopBar = 'Servicios';
            this.title = 'Listado de servicios';
        } else {
            this.titleTopBar = 'Productos';
            this.title = 'Listado de productos DIGEMID';
        }
        this.$http.get(`/configurations/record`).then((response) => {
            this.config = response.data.data;
            this.$setStorage('configuration',this.config)
        });
        this.canCreateProduct();
        this.loadColumnVisibility();
    },
    computed: {
        availableColumns() {
            return this.orderedColumns.filter(col => col.key !== 'purchase_unit_price' || this.typeUser != 'seller');
        },
        visibleColumns() {
            return this.availableColumns.filter(col => col.visible);
        },
        columnsComputed: function () {
            return this.columns;
        }
    },
    methods: {
        updateExportable(row, value) {
            // v-model ya cambió la casilla; se envía el valor elegido y se revierte si falla
            this.$http
                .post(`/digemid/update_exportable/${row.id}`, {exportable: value})
                .then((response) => {
                    this.$message.success(response.data.message);
                })
                .catch((error) => {
                    row.exportable_pharmacy = !value;
                    const message = error.response && error.response.data && error.response.data.message;
                    this.$message.error(typeof message === 'string' ? message : 'No se guardaron los cambios');
                });
        },
        canCreateProduct() {
            if (this.typeUser === 'admin') {
                this.can_add_new_product = true
            } else if (this.typeUser === 'seller') {
                if (this.configuration !== undefined && this.configuration.seller_can_create_product !== undefined) {
                    this.can_add_new_product = this.configuration.seller_can_create_product;
                }
            }
            return this.can_add_new_product;
        },
        duplicate(id) {
            this.$http
                .post(`${this.resource}/duplicate`, {id})
                .then((response) => {
                    if (response.data.success) {
                        this.$message.success(
                            "Se guardaron los cambios correctamente."
                        );
                        this.$eventHub.$emit("reloadData");
                    } else {
                        this.$message.error("No se guardaron los cambios");
                    }
                })
                .catch((error) => {
                });
            this.$eventHub.$emit("reloadData");
        },
        clickWarehouseDetail(warehouses, item_unit_types) {
            this.warehousesDetail = warehouses;
            this.item_unit_types = item_unit_types
            this.showWarehousesDetail = true;
        },
        clickCreate(recordId = null) {
            this.recordId = recordId;
            this.showDialog = true;
        },
        clickImport() {
            this.showImportDialog = true;
        },
        clickDigemidImport() {
            this.showDigemidImportDialog = true;
        },
        clickExport() {
            this.showExportDialog = true;
        },
        clickExportWp() {
            this.showExportWpDialog = true;
        },
        clickExportBarcode() {
            this.showExportBarcodeDialog = true;
        },
        clickExportDigemid() {
            this.showExportDigemid = true;
        },
        clickImportListPrice() {
            this.showImportListPriceDialog = true;
        },
        clickDelete(id) {
            this.destroy(`/${this.resource}/${id}`).then(() =>
                this.$eventHub.$emit("reloadData")
            );
        },
        clickDisable(id) {
            this.disable(`/${this.resource}/disable/${id}`).then(() =>
                this.$eventHub.$emit("reloadData")
            );
        },
        clickEnable(id) {
            this.enable(`/${this.resource}/enable/${id}`).then(() =>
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
        },
    },
};
</script>
