<template>
    <el-dialog :title="isUpdateItem ? 'Editar Producto o Servicio' : titleDialog"
               :visible="showDialog"
               :close-on-click-modal="false"
               :close-on-press-escape="false"
                @close="handleCloseDialog">
        <Keypress
            :key-code="112"
            key-event="keyup"
            @success="handleFn112"
        />
        
        <div class="row">
            <div class="col-md-12">
                <h2 class="my-0">
                    <el-switch
                        v-model="search_item_by_barcode"
                        active-text="Buscar con escaner de código de barras"
                        @change="changeSearchItemBarcode"
                    ></el-switch>
                </h2>
            </div>
            <div class="col-md-12" v-if="search_item_by_barcode">
                <div class="form-group">
                    <label class="control-label">Código de barras</label>
                    <el-input   
                        v-model="input_search_barcode"
                        :loading="loading_search"
                        placeholder="Buscar"
                        ref="input_search_barcode"
                        @change="searchBarCode"
                    ></el-input>
                </div>
            </div>
        </div>

        <form :id="'dialog-form-' + _uid" autocomplete="off"
              @submit.prevent="clickAddItem">
            <div class="form-body row">
                <!-- <div class="col-md-12">
                    <h2>
                        <el-switch
                            v-model="search_item_by_barcode"
                            active-text="Buscar con escaner de código de barras"
                            @change="changeSearchItemBarcode"
                        ></el-switch>
                    </h2>
                </div> -->
                <div class="col-md-12">
                    <div :class="{'has-danger': errors.item_id}"
                         class="form-group">
                        <label class="control-label d-flex align-items-center">
                            Producto/Servicio
                            <span class="btn-add-new-product"
                               @click.prevent="showDialogNewItem = true">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-plus"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 5l0 14" /><path d="M5 12l14 0" /></svg>
                            </span>
                        </label>
                        <el-select
                                   ref="selectSearchNormal"
                                   v-model="form.item_id"
                                   :loading="loading_search"
                                   :remote-method="searchRemoteItems"
                                   filterable
                                   placeholder="Buscar"
                                   popper-class="el-select-items"
                                   remote
                                   @change="changeItem"
                                   :disabled="search_item_by_barcode || isUpdateItem"
                        >
                            <template v-for="option in items">
                                <el-tooltip
                                    :key="option.id"
                                    :disabled="option.variations_count > 0"
                                    placement="left">
                                    <div
                                        slot="content"
                                        v-html="ItemSlotTooltipView(option)"
                                    ></div>
                                    <el-option
                                        :label="ItemOptionDescriptionView(option)"
                                        :value="option.id"
                                    >
                                        <div v-if="option.variations_count > 0"
                                             class="d-flex align-items-center justify-content-between"
                                             @click.stop="toggleExpandVariations(option)">
                                            <span>
                                                {{ ItemOptionDescriptionView(option) }}
                                                <el-tag type="info">{{ option.variations_count }} variaciones</el-tag>
                                            </span>
                                            <span class="d-flex align-items-center">
                                                <small class="me-2">Stock en variaciones: {{ formatVariationStock(variationsTotalStock(option)) }}</small>
                                                <i :class="expanded_parent_ids.includes(option.id) ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
                                            </span>
                                        </div>
                                    </el-option>
                                </el-tooltip>
                                <template v-if="option.variations_count > 0 && expanded_parent_ids.includes(option.id)">
                                    <template v-for="group in variationGroups(option)">
                                        <div v-if="group.name"
                                             :key="'variation-group-' + option.id + '-' + group.key"
                                             class="variation-group-header">
                                            <span v-if="group.color"
                                                  class="variation-group-header__dot"
                                                  :style="{ background: group.color }"></span>
                                            <span class="variation-group-header__name">{{ group.name }}</span>
                                            <small>{{ formatVariationStock(group.stock) }} en stock</small>
                                        </div>
                                        <el-option
                                            v-for="variation in group.variations"
                                            :key="'variation-' + variation.id"
                                            :label="variation.description"
                                            :value="variation.id"
                                            class="variation-child-option"
                                        >
                                            <div class="d-flex align-items-center justify-content-between"
                                                 @click.stop="selectVariation(variation)">
                                                <span class="d-flex align-items-center">
                                                    <variation-chips v-if="variation.rest_attributes.length"
                                                                     :attributes="variation.rest_attributes"></variation-chips>
                                                    <template v-else>{{ variation.variation_label || variation.description }}</template>
                                                    <small class="text-soft ms-2">{{ variation.internal_id }}<template v-if="variation.barcode"> · {{ variation.barcode }}</template></small>
                                                </span>
                                                <span class="text-end variation-child-option__price">
                                                    {{ option.currency_type_symbol }} {{ variation.purchase_unit_price }}
                                                    <small class="d-block">Stock: {{ formatVariationStock(variation.stock) }}</small>
                                                </span>
                                            </div>
                                        </el-option>
                                    </template>
                                </template>
                            </template>
                            <template slot="empty">
                                <p v-if="loading_search" class="el-select-dropdown__empty">
                                    Cargando...
                                </p>
                            
                                <p v-else class="el-select-dropdown__empty">
                                    No se encontraron resultados
                                </p>
                            
                                <div
                                    v-if="!loading_search"
                                    class="el-select-dropdown__item new-option"
                                    @click.stop="openNewItemDialog"
                                >
                                    <span>{{ itemSearchTerm ? `Crear producto "${itemSearchTerm}"` : 'Crear producto' }}</span>
                                </div>
                            </template>
                        </el-select>

                        <!-- <el-input v-show="search_item_by_barcode"
                                  v-model="input_search_barcode"
                                  :loading="loading_search"
                                  placeholder="Buscar"
                                  ref="input_search_barcode"
                                  @change="searchBarCode"
                        ></el-input> -->

                        <small v-if="errors.item_id"
                               class="form-control-feedback"
                               v-text="errors.item_id[0]"></small>
                    </div>
                </div>
            </div>


            <el-tabs v-model="activeName" class="mt-2">

                <el-tab-pane
                    class
                    name="first">
                    <span slot="label">Datos generales</span>
                    <div class="row">
                        <div class="col-md-8" v-if="affectation_igv_types.length > 1">
                            <div :class="{'has-danger': errors.affectation_igv_type_id}"
                                 class="form-group">
                                <label class="control-label">Afectación Igv</label>
                                <el-select v-model="form.affectation_igv_type_id"
                                           :disabled="!change_affectation_igv_type_id"
                                           filterable>
                                    <el-option v-for="option in affectation_igv_types"
                                               :key="option.id"
                                               :label="option.description"
                                               :value="option.id"></el-option>
                                </el-select>
                                <el-checkbox v-model="change_affectation_igv_type_id">Editar</el-checkbox>
                                <small v-if="errors.affectation_igv_type_id"
                                       class="form-control-feedback"
                                       v-text="errors.affectation_igv_type_id[0]"></small>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div :class="{'has-danger': errors.quantity}"
                                 class="form-group">
                                <label class="control-label">Cantidad</label>
                                <el-input-number v-model="form.quantity"
                                                 :min="0.01"
                                                 ></el-input-number>
                                <small v-if="errors.quantity"
                                       class="form-control-feedback"
                                       v-text="errors.quantity[0]"></small>
                            </div>
                        </div>
                        <div v-if="form.item.currency_type_id !== undefined" class="col-12">
                            <div :class="{'has-danger': errors.unit_price}"
                                >
                                <label class="control-label">Precio Unitario</label>
                                <div class="position-relative el-select-currency-container row mx-0">
                                    <div class="col-3" v-if="showCurrencySelector">
                                        <div class="form-group">
                                            <el-select slot="prepend" v-model="form.item.currency_type_id" class="el-select-currency">
                                                <el-option v-for="option in availableCurrencyTypes"
                                                           :key="option.id"
                                                           :label="option.symbol"
                                                           :value="option.id"></el-option>
                                            </el-select>
                                        </div>
                                    </div>
                                    <div :class="showCurrencySelector ? 'col-9' : 'col-12'">
                                        <div class="form-group">
                                            <el-input v-if="form.item.currency_type_id !== undefined"
                                                      v-model="form.unit_price" decimal
                                                      class="input-with-select"
                                                      :filterable="false"
                                            >
                                            </el-input>
                                        </div>
                                    </div>
                                </div>
                                <small v-if="errors.unit_price"
                                       class="form-control-feedback"
                                       v-text="errors.unit_price[0]"></small>
                            </div>
                            <el-checkbox v-model="form.update_purchase_price">Actualizar precio de compra</el-checkbox>
                            <el-checkbox v-model="form.update_price">Editar precio de venta</el-checkbox>
                            <el-checkbox v-show="!isLotEnabled"
                                         v-model="form.update_date_of_due">Asignar Fecha de vencimiento
                            </el-checkbox>
                        </div>
                        <div v-if="form.update_price"
                             class="col-md-2">
                            <div :class="{'has-danger': errors.unit_price}"
                                 class="form-group">
                                <label class="control-label">Precio de venta
                                    <el-tooltip class="item"
                                                content="Precio base, no confundir con precios de almacen "
                                                effect="dark"
                                                placement="top">
                                        <i class="fa fa-info-circle"></i>
                                    </el-tooltip>
                                </label>
                                <el-input v-model="sale_unit_price" decimal></el-input>
                                <small v-if="errors.sale_unit_price"
                                       class="form-control-feedback"
                                       v-text="errors.sale_unit_price[0]"></small>
                            </div>
                        </div>
                        <div v-if="canSetDateOfDue && !isLotEnabled"
                             class="col-md-2">
                            <div :class="{'has-danger': errors.date_of_due}"
                                 class="form-group">
                                <label class="control-label">Fec. Vencimiento
                                    <el-tooltip class="item"
                                                content="Fecha de vencimiento general del item. No aplica a lotes."
                                                effect="dark"
                                                placement="top">
                                        <i class="fa fa-info-circle"></i>
                                    </el-tooltip>
                                </label>
                                <el-date-picker
                                    v-model="date_of_due"
                                    :clearable="false"
                                    :picker-options="datEmision"
                                    type="date"
                                    value-format="yyyy-MM-dd"
                                ></el-date-picker>

                                <small v-if="errors.date_of_due"
                                       class="form-control-feedback"
                                       v-text="errors.date_of_due[0]"></small>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div :class="{'has-danger': errors.warehouse_id}"
                                 class="form-group">
                                <label class="control-label">Almacén de destino
                                    <el-tooltip class="item"
                                                content="Aumenta el stock de ese almacen"
                                                effect="dark"
                                                placement="top">
                                        <i class="fa fa-info-circle"></i>
                                    </el-tooltip>
                                </label>
                                <el-select v-model="form.warehouse_id"
                                           filterable>
                                    <el-option v-for="option in warehouses"
                                               :key="option.id"
                                               :label="option.description"
                                               :value="option.id"></el-option>
                                </el-select>
                                <small v-if="errors.warehouse_id"
                                       class="form-control-feedback"
                                       v-text="errors.warehouse_id[0]"></small>
                            </div>
                        </div>
                        
                        <div class="col-md-3" v-if="form.item_id && config.show_weighted_cost_purchase">
                            <weighted-average-cost :item-id="form.item_id"></weighted-average-cost>
                        </div>

                        <div v-if="form.item_id"
                             class="col-md-6 mt-2">
                            <div v-if="form.item.lots_enabled"
                                 :class="{'has-danger': errors.lot_code}"
                                 class="form-group">
                                <label class="control-label">
                                    Código lote
                                </label>
                                <el-input v-model="lot_code">
                                    <!--<el-button slot="append" icon="el-icon-edit-outline"  @click.prevent="clickLotcode"></el-button> -->
                                </el-input>
                                <small v-if="errors.lot_code"
                                       class="form-control-feedback"
                                       v-text="errors.lot_code[0]"></small>
                            </div>
                        </div>
                        <div v-show="form.item_id"
                             class="col-md-3"
                             style="padding-top: 1%;">
                            <div v-if="form.item.lots_enabled"
                                 :class="{'has-danger': errors.date_of_due}"
                                 class="form-group">
                                <label class="control-label">Fec. Vencimiento</label>
                                <el-date-picker v-model="form.date_of_due"
                                                :clearable="true"
                                                type="date"
                                                value-format="yyyy-MM-dd"></el-date-picker>
                                <small v-if="errors.date_of_due"
                                       class="form-control-feedback"
                                       v-text="errors.date_of_due[0]"></small>
                            </div>
                        </div>
                        <div v-show="form.item_id"
                             class="col-md-3"><br>
                            <div v-if="form.item.series_enabled"
                                 :class="{'has-danger': errors.lot_code}"
                                 class="form-group">
                                <label class="control-label">
                                    <!-- <el-checkbox v-model="enabled_lots"  @change="changeEnabledPercentageOfProfit">Código lote</el-checkbox> -->
                                    Ingrese series
                                </label>

                                <el-button icon="el-icon-edit-outline"
                                           style="margin-top:2%;"
                                           type="primary"
                                           @click.prevent="clickLotcode"></el-button>

                                <small v-if="errors.lot_code"
                                       class="form-control-feedback"
                                       v-text="errors.lot_code[0]"></small>
                            </div>
                        </div>

                        <!-- Presentaciones: elegir en qué presentación se compra (la cantidad se multiplica por el factor) -->
                        <div v-if="form.item_id && form.item.item_unit_types && form.item.item_unit_types.length > 0"
                             class="col-md-12 mt-2">
                            <div class="table-responsive purchase-price-list">
                                <h5 class="separator-title">
                                    Comprar por presentación
                                    <el-tooltip class="item"
                                                content="Elige una presentación para que cada unidad comprada ingrese al almacén multiplicada por su factor."
                                                effect="dark"
                                                placement="top">
                                        <i class="fa fa-info-circle"></i>
                                    </el-tooltip>
                                </h5>
                                <table class="table">
                                    <thead class="bg-light">
                                    <tr>
                                        <th class="text-center">Unidad</th>
                                        <th class="text-center">Descripción</th>
                                        <th class="text-center">Factor</th>
                                        <th class="text-center"></th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    <tr v-for="(row, index) in form.item.item_unit_types"
                                        :key="'presentation-' + index"
                                        :class="{'presentation-selected': isSelectedPresentation(row)}">
                                        <td class="text-center align-middle">{{ row.unit_type_label || row.unit_type_id }}</td>
                                        <td class="text-center align-middle">{{ row.description }}</td>
                                        <td class="text-center align-middle">{{ row.quantity_unit }}</td>
                                        <td class="text-center align-middle">
                                            <el-button size="small"
                                                       :type="isSelectedPresentation(row) ? 'primary' : 'default'"
                                                       @click.prevent="selectPresentation(row)">
                                                {{ isSelectedPresentation(row) ? 'Seleccionada' : 'Seleccionar' }}
                                            </el-button>
                                        </td>
                                    </tr>
                                    </tbody>
                                </table>
                                <div v-if="hasSelectedPresentation" class="alert alert-info py-2 mb-0">
                                    Comprando en presentación <b>{{ item_unit_type.description }}</b>
                                    (factor {{ item_unit_type.quantity_unit }}):
                                    {{ form.quantity }} × {{ item_unit_type.quantity_unit }}
                                    = <b>{{ presentationStockQuantity }}</b> unidades ingresan al almacén.
                                    El precio unitario es por cada <b>{{ item_unit_type.description }}</b>.
                                    <a href="#" class="ms-2" @click.prevent="clearPresentation">Quitar presentación</a>
                                </div>
                            </div>
                        </div>

                        <div v-if="config.edit_name_product"
                            class="col-md-12 col-sm-12 mt-2">
                            <div class="form-group">
                                <label class="control-label">Nombre producto en PDF</label>
                                <vue-ckeditor
                                    v-if="showDialog"
                                    ref="namePdfEditor"
                                    :value="form.name_product_pdf"
                                    :editors="editors"
                                    type="classic"
                                    @input="onNameProductPdfInput"
                                    @ready="onNamePdfEditorReady"
                                    @keydown.native="onNamePdfUserEdit"
                                    @mousedown.native="onNamePdfUserEdit"
                                    @focusin.native="onNamePdfUserEdit"
                                    @focusout.native="onNamePdfUserBlur"
                                ></vue-ckeditor>
                            </div>
                        </div>

                    </div>

                </el-tab-pane>
                <el-tab-pane
                    v-if="canEditPresentations"
                    name="second">
                    <span slot="label">Presentaciones</span>
                    <div class="row">
                        <div class="col-md-12">
                            <h5 class="separator-title mt-0">
                                Listado de precios
                                <el-tooltip class="item"
                                            content="Aplica para realizar compra/venta en presentacion de diferentes precios y/o cantidades"
                                            effect="dark"
                                            placement="top">
                                    <i class="fa fa-info-circle"></i>
                                </el-tooltip>
                            </h5>
                        </div>
                        <div v-if="form.item.item_unit_types && form.item.item_unit_types.length > 0"
                             class="col-md-12">
                            <div class="table-responsive table-list-prices">
                                <table class="table table-sm mb-0">
                                    <thead class="bg-light">
                                    <tr>
                                        <th style="width: 50px;"></th>
                                        <th class="text-center">Unidad</th>
                                        <th class="text-center">Descripción</th>
                                        <th class="text-center">
                                            Factor
                                            <el-tooltip class="item"
                                                        content="Cantidad de unidades"
                                                        effect="dark"
                                                        placement="top">
                                                <i class="fa fa-info-circle"></i>
                                            </el-tooltip>
                                        </th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                        <template v-for="(row, index) in form.item.item_unit_types">
                                            <tr :key="'unit-' + index" class="border-0 border-bottom-prices-list">
                                                <td class="text-center align-middle">
                                                    <button
                                                        type="button"
                                                        class="btn p-0 btn-dropdown-toggle btn-chevron"
                                                        :class="{'rotated': row.showPrices === true}"
                                                        @click.prevent="togglePrices(row)"
                                                    >
                                                        <i class="fa fa-chevron-right"></i>
                                                    </button>
                                                </td>
                                                <td class="text-center align-middle">{{ row.unit_type_label || row.unit_type_id }}</td>
                                                <td class="text-center align-middle">{{ row.description }}</td>
                                                <td class="text-center align-middle">{{ row.quantity_unit }}</td>
                                            </tr>
                                            <tr
                                                v-show="row.showPrices === true"
                                                :key="'prices-' + index"
                                                class="prices-row"
                                            >
                                                <td></td>
                                                <td colspan="3" class="pt-0 pb-2 td-prices-list">
                                                    <ItemPricesTable v-model="row.prices"/>
                                                </td>
                                            </tr>
                                        </template>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div v-else class="col-md-12 text-soft">
                            El producto no tiene presentaciones.
                        </div>
                    </div>
                </el-tab-pane>
                <!-- Almacenes -->
                <el-tab-pane
                    v-if="canEditWarehousePrices"
                    name="third">
                    <span slot="label">Precios por almacén</span>
                    <div class="row">
                        <div class="col-12">
                            <div class="table-responsive">
                                <table class="table table-bordered">
                                    <tbody>
                                    <tr v-for="item in form.item.item_warehouse_prices"
                                        :key="item.id">
                                        <td>{{ item.description }}</td>
                                        <td width="150">
                                            <el-input v-model="item.price"
                                                      min="0"
                                                      placeholder="Precio"
                                                      step="0.01"
                                                      type="number"></el-input>
                                        </td>
                                    </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </el-tab-pane>
            </el-tabs>


            <div class="form-body">
                <div class="row">
                    <div class="col-md-12 mt-3">
                        <template v-if="canShowExtraData">
                            <!-- resources/js/views/tenant/components/partials/item_extra_info.vue -->
                            <tenant-item-aditional-info-selector
                                :form="form"
                                :errors="errors"
                            ></tenant-item-aditional-info-selector>
                        </template>
                    </div>
                </div>
            </div>

            <div class="form-body" v-if="config.show_item_discounts_charges_attributes !== false">
                <div class="row">
                    <div class="col-md-12 mt-3">
                            <el-collapse v-model="activeNameCollapse" accordion>
                            <el-collapse-item title="Información adicional atributos UBL 2.1" name="1">
                            <div>
                                <div v-if="discount_types.length > 0"
                                     class="col-md-12 px-0">
                                    <label class="control-label">
                                        Descuentos
                                        <a href="#"
                                           @click.prevent="clickAddDiscount">[+ Agregar]</a>
                                    </label>
                                    <div class="table-overflow-x-auto">
                                        <table class="table">
                                            <thead>
                                            <tr>
                                                <th style="min-width: 145px;">Tipo</th>
                                                <th style="min-width: 155px;">Descripción</th>
                                                <th style="min-width: 75px;">Porcentaje</th>
                                                <th style="min-width: 48px;"></th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            <tr v-for="(row, index) in form.discounts">
                                                <td>
                                                    <el-select v-model="row.discount_type_id"
                                                               @change="changeDiscountType(index)">
                                                        <el-option v-for="option in discount_types"
                                                                   :key="option.id"
                                                                   :label="option.description"
                                                                   :value="option.id"></el-option>
                                                    </el-select>
                                                </td>
                                                <td>
                                                    <el-input v-model="row.description"></el-input>
                                                </td>
                                                <td>
                                                    <el-input v-model="row.percentage"></el-input>
                                                </td>
                                                <td>
                                                    <button class="btn btn-xs btn-danger btn-shad"
                                                            type="button"
                                                            @click.prevent="clickRemoveDiscount(index)"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                                    </button>
                                                </td>
                                            </tr>
                                            </tbody>
                                        </table>
                                    </div>                                    
                                </div>
                                <div v-if="charge_types.length > 0"
                                     class="col-md-12 px-0">
                                    <label class="control-label">
                                        Cargos
                                        <a href="#"
                                           @click.prevent="clickAddCharge">[+ Agregar]</a>
                                    </label>
                                    <div class="table-overflow-x-auto">
                                        <table class="table">
                                            <thead>
                                            <tr>
                                                <th style="min-width: 145px;">Tipo</th>
                                                <th style="min-width: 155px;">Descripción</th>
                                                <th style="min-width: 75px;">Porcentaje</th>
                                                <th style="min-width: 48px;"></th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            <tr v-for="(row, index) in form.charges">
                                                <td>
                                                    <el-select v-model="row.charge_type_id"
                                                               @change="changeChargeType(index)">
                                                        <el-option v-for="option in charge_types"
                                                                   :key="option.id"
                                                                   :label="option.description"
                                                                   :value="option.id"></el-option>
                                                    </el-select>
                                                </td>
                                                <td>
                                                    <el-input v-model="row.description"></el-input>
                                                </td>
                                                <td>
                                                    <el-input v-model="row.percentage"></el-input>
                                                </td>
                                                <td>
                                                    <button class="btn btn-xs btn-danger btn-shad"
                                                            type="button"
                                                            @click.prevent="clickRemoveCharge(index)"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                                    </button>
                                                </td>
                                            </tr>
                                            </tbody>
                                        </table>
                                    </div>                                    
                                </div>
                                <div v-if="attribute_types.length > 0"
                                     class="col-md-12 px-0">
                                    <label class="control-label">
                                        Atributos
                                        <a href="#"
                                           @click.prevent="clickAddAttribute">[+ Agregar]</a>
                                    </label>
                                    <div class="table-overflow-x-auto">
                                        <table class="table">
                                            <thead>
                                            <tr>
                                                <th style="min-width: 145px;">Tipo</th>
                                                <th style="min-width: 155px;">Descripción</th>
                                                <th style="min-width: 48px;"></th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            <tr v-for="(row, index) in form.attributes">
                                                <td>
                                                    <el-select v-model="row.attribute_type_id"
                                                               filterable
                                                               @change="changeAttributeType(index)">
                                                        <el-option v-for="option in attribute_types"
                                                                   :key="option.id"
                                                                   :label="option.description"
                                                                   :value="option.id"></el-option>
                                                    </el-select>
                                                </td>
                                                <td>
                                                    <el-input v-model="row.value"></el-input>
                                                </td>
                                                <td>
                                                    <button class="btn btn-xs btn-danger btn-shad"
                                                            type="button"
                                                            @click.prevent="clickRemoveAttribute(index)"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                                    </button>
                                                </td>
                                            </tr>
                                            </tbody>
                                        </table>
                                    </div>                                    
                                </div>
                            </div>
                            </el-collapse-item>
                            </el-collapse>
                    </div>
                </div>
            </div>
        </form>
        <item-form :external="true"
                   :showDialog.sync="showDialogNewItem"
                   :input_item="itemSearchTerm">
        </item-form>

        <lots-form
            :lots="lots"
            :showDialog.sync="showDialogLots"
            :stock="form.quantity"
            @addRowLot="addRowLot">
        </lots-form>

        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click.prevent="handleCloseDialog()">Cerrar</el-button>
            <el-button v-if="form.item_id"
                       native-type="submit"
                       :form="'dialog-form-' + _uid"
                       type="primary">{{ isUpdateItem ? 'Actualizar' : 'Agregar' }}
            </el-button>
        </span>
    </el-dialog>
</template>
<style>
.el-select-dropdown {
    margin-right: 5% !important;
    max-width: 80% !important;
}
.input-with-select {
    background-color: #FFFFFF;
}
</style>
<style scoped>
.purchase-price-list .presentation-selected td {
    background: #f0f7ff;
}
.prices-row td {
    border-top: none !important;
}
.btn-chevron i{
    transition: transform 0.3s ease;
}
.btn-chevron.rotated i{
    transform: rotate(90deg);
}
</style>
<script>

import itemForm from '../../items/form.vue'
import {calculateRowItem} from '../../../../helpers/functions'
import LotsForm from '@components/incomeLots.vue'
import Keypress from "vue-keypress";
import {ItemOptionDescription, ItemSlotTooltip} from "../../../../helpers/modal_item";
import {mapActions, mapState} from "vuex/dist/vuex.mjs";
import moment from "moment";
import ClassicEditor from '@ckeditor/ckeditor5-build-classic'
import VueCkeditor from 'vue-ckeditor5'
import WeightedAverageCost from '@components/items/WeightedAverageCost.vue'
import VariationChips from '../../items/partials/variation_chips.vue'
import ItemPricesTable from '@components/items/partials/ItemPricesTable.vue'

import { ensureActiveAffectationIgvType } from "@mixins/ensure-active-affectation-igv-type";
import { itemVariations } from "@mixins/item-variations";
import { nameProductPdfEditor } from "@mixins/name-product-pdf-editor";

export default {
    mixins: [ensureActiveAffectationIgvType, itemVariations, nameProductPdfEditor],
    props: {
        showDialog: { default: false },
        recordItem: { default: null },
        currencyTypeIdActive: { default: null },
        currencyTypes: { type: Array, default: () => [] },
        exchangeRateSale: { default: null },
        localHasGlobalIgv: { default: null },
        percentageIgv: { default: 0 },
    },
    components: {
        itemForm, 
        LotsForm, 
        Keypress,
        'vue-ckeditor': VueCkeditor.component,
        WeightedAverageCost,
        VariationChips,
        ItemPricesTable
    },
    computed: {
        ...mapState([
            'config',
            'hasGlobalIgv',
            'colors',
            'CatItemUnitsPerPackage',
            'CatItemMoldProperty',
            'CatItemUnitBusiness',
            'CatItemStatus',
            'CatItemPackageMeasurement',
            'CatItemMoldCavity',
            'CatItemProductFamily',
            'CatItemSize',
            'extra_colors',
            'extra_CatItemUnitsPerPackage',
            'extra_CatItemMoldProperty',
            'extra_CatItemSize',
            'extra_CatItemUnitBusiness',
            'extra_CatItemStatus',
            'extra_CatItemPackageMeasurement',
            'extra_CatItemMoldCavity',
            'extra_CatItemProductFamily',
        ]),
        isUpdateItem() {
            return !_.isEmpty(this.recordItem) && !!this.recordItem.edit_snapshot
        },
        canShowExtraData: function(){
            if(this.config && this.config.show_extra_info_to_item  !== undefined){
                return this.config.show_extra_info_to_item;
            }
            return false;
        },
        hasSelectedPresentation() {
            return !!(this.item_unit_type && this.item_unit_type.id)
        },
        presentationStockQuantity() {
            const quantity = parseFloat(this.form.quantity) || 0
            const factor = parseFloat(this.item_unit_type.quantity_unit) || 1
            return _.round(quantity * factor, 4)
        },
        canEditPrice() {
            if (this.form && this.form.update_price !== undefined) {
                return this.form.update_price
            }
            return false;
        },
        canEditPresentations() {
            return !!this.form.item_id && this.canEditPrice
        },
        canEditWarehousePrices() {
            const prices = this.form.item && this.form.item.item_warehouse_prices
            return Array.isArray(prices) && prices.length > 0 && this.canEditPrice
        },
        canSetDateOfDue() {
            if (this.form && this.form.update_date_of_due !== undefined) {
                return this.form.update_date_of_due
            }
            return false;
        },
        isLotEnabled() {
            if (this.form) {
                let form = this.form;
                if (
                    form &&
                    form.item &&
                    form.item.lots_enabled
                ) {
                    // this.date_of_due = null;
                    this.form.update_date_of_due = false;
                    return form.item.lots_enabled;
                }
            }

            return false;
        },
        availableCurrencyTypes() {
            const isActive = (c) => c.active === undefined || c.active === true || c.active === 1
            if (this.currencyTypes && this.currencyTypes.length > 0) {
                return this.currencyTypes.filter(isActive)
            }
            return []
        },
        showCurrencySelector() {
            return this.availableCurrencyTypes.length > 1
        },
    },
    data() {
        return {
            datEmision: {
                disabledDate(time) {
                    return time.getTime() < moment();
                }
            },
            search_item_by_barcode: false,
            sale_unit_price: 0,
            date_of_due: null,
            loading_search: false,
            titleDialog: 'Agregar Producto o Servicio',
            showDialogLots: false,
            resource: 'purchases',
            showDialogNewItem: false,
            errors: {},
            form: {},
            activeName: 'first',
            items: [],
            all_items: [],
            warehouses: [],
            lots: [],
            affectation_igv_types: [],
            system_isc_types: [],
            discount_types: [],
            charge_types: [],
            attribute_types: [],
            use_price: 1,
            lot_code: null,
            change_affectation_igv_type_id: false,
            prices: {},
            // Presentación elegida para la compra (debe ser reactiva para resaltar la selección)
            item_unit_type: {},
            // Unidad del producto antes de elegir una presentación, para poder volver a ella
            base_unit_type: null,
            editors: {
                classic: ClassicEditor
            },
            input_search_barcode: null,
            activeNameCollapse: [],
            itemSearchTerm: '',
        }
    },
    watch: {
        showDialog(newVal) {
            if (newVal) {
                this.itemSearchTerm = ''
                if (this.isUpdateItem) this.loadRecordItem()
            }
        },
        canEditPresentations(value) {
            if (!value && this.activeName === 'second') this.activeName = 'first'
        },
        canEditWarehousePrices(value) {
            if (!value && this.activeName === 'third') this.activeName = 'first'
        }
    },
    created() {
        this.loadConfiguration()
        this.loadHasGlobalIgv()
        this.activeName = 'first'
        this.initForm()
        this.$http.get(`/${this.resource}/item/tables`).then(response => {
            this.all_items = response.data.items
            this.affectation_igv_types = response.data.affectation_igv_types
            this.system_isc_types = response.data.system_isc_types
            this.discount_types = response.data.discount_types
            this.charge_types = response.data.charge_types
            this.attribute_types = response.data.attribute_types
            this.warehouses = response.data.warehouses
            this.$store.commit('setConfiguration', response.data.configuration)
            this.initFilterItems()
        });
        this.getExtraInfoOfItems();
        this.$eventHub.$on('reloadDataItems', (item_id) => {
            this.reloadDataItems(item_id)
            this.itemSearchTerm = ''
        })
    },
    methods: {
        ...mapActions([
            'loadConfiguration',
            'loadHasGlobalIgv',
            'clearExtraInfoItem',
        ]),
        handleCloseDialog() {
          if (this.hasUnsavedChanges()) {
            this.$confirm('¿Estás seguro de cerrar el formulario? Se perderán los datos no guardados.', 'Confirmar', {
              confirmButtonText: 'Cerrar sin guardar',
              cancelButtonText: 'Cancelar',
              type: 'warning'
            }).then(() => {
              this.forceCloseDialog()
            }).catch(() => {

            });
          } else {
            this.forceCloseDialog()
          }
        },
        loadRecordItem() {
            const snapshot = _.cloneDeep(this.recordItem.edit_snapshot)
            this.form = snapshot.form
            this.lots = snapshot.lots
            this.lot_code = snapshot.lot_code
            this.sale_unit_price = snapshot.sale_unit_price
            this.date_of_due = snapshot.date_of_due
            this.item_unit_type = snapshot.item_unit_type
            this.base_unit_type = snapshot.base_unit_type || null
            this.prices = this.form.item_unit_types
            this.activeName = 'first'
            if (!_.find(this.items, {'id': this.form.item_id})) {
                this.items = [...this.items, this.form.item]
            }
            this.setExtraElements(this.form.item)
        },
        forceCloseDialog() {
          this.initForm()
          this.$emit('update:showDialog', false)
        },
        hasUnsavedChanges() {
          return this.form.item_id !== null || this.form.quantity !== 1 || this.form.unit_price > 0
        },
        ItemSlotTooltipView(item) {
            return ItemSlotTooltip(item);
        },
        ItemOptionDescriptionView(item) {
            return ItemOptionDescription(item)
        },
        handleFn112(response) {
            this.search_item_by_barcode = !this.search_item_by_barcode;
        },
        async searchBarCode(input) 
        {
            this.loading_search = true
            
            const search_by_barcode = this.search_item_by_barcode ? 1 : 0

            let parameters = `input=${input}&search_by_barcode=${search_by_barcode}`

            await this.$http.get(`/${this.resource}/search-items?${parameters}`)
                .then(response => {
                    let items = response.data.items
                    this.items = items
                    this.loading_search = false

                    if (items.length == 1) 
                    {
                        this.form.item_id = items[0].id

                        this.changeItem()
                        if (this.form.item_id) {
                            this.form.quantity = parseInt(this.form.quantity) + 1
                        }
                        this.setInputFocus()
                    }
                    else
                    {
                        this.$message.info('No se encontró el producto.')
                    }

                    this.cleanInputSearch()
                })
        },
        cleanInputSearch()
        {
            this.input_search_barcode = null
        },
        setInputFocus()
        {
            this.$refs.input_search_barcode.$el.getElementsByTagName('input')[0].focus()
        },
        async searchRemoteItems(input) {
            this.itemSearchTerm = input

            if (input.length > 2) {

                this.loading_search = true
                let parameters = `input=${input}`

                await this.$http.get(`/${this.resource}/search-items/?${parameters}`)
                    .then(response => {
                        this.items = response.data.items
                        this.loading_search = false

                        if (this.items.length == 0) {
                            this.initFilterItems();
                            this.items=[];
                        }
                    })
                    .then(() => {
                        this.activeName = 'first'
                    })
            } else {
                await this.initFilterItems()
            }

        },
        initFilterItems() {
            this.activeName = 'first'
            this.items = this.all_items
        },
        addRowLot(lots) {
            this.lots = lots
        },
        clickLotcode() {
            this.showDialogLots = true
        },
        filterItems() {
            this.items = this.items.filter(item => item.warehouses.length > 0)
            // this.items = this.items.filter(item => (item.warehouses!== undefined && item.warehouses.length >0))
        },
        initForm() {
            this.errors = {}
            let warehouse = 1;
            if (this.config !== undefined && this.config.warehouse_id !== undefined) {
                warehouse = this.config.warehouse_id;
            }
            this.form = {
                item_id: null,
                barcode: null,
                warehouse_id: warehouse,
                warehouse_description: null,
                item: {},
                affectation_igv_type_id: null,
                affectation_igv_type: {},
                has_isc: false,
                system_isc_type_id: null,
                percentage_isc: 0,
                suggested_price: 0,
                quantity: 1,
                unit_price: 0,
                charges: [],
                discounts: [],
                attributes: [],
                item_unit_types: [],
                lot_code: null,
                date_of_due: null,
                purchase_has_igv: null,
                update_price: false,
                update_date_of_due: false,
                update_purchase_price: this.config.checked_update_purchase_price,
                // update_purchase_price: true,
                name_product_pdf: ''
            }

            this.item_unit_type = {};
            this.base_unit_type = null;
            this.lots = []
            this.lot_code = null

            this.initQuantityForBarcode()
        },
        clickAddDiscount() {
            this.form.discounts.push({
                discount_type_id: null,
                discount_type: null,
                description: null,
                percentage: 0,
                factor: 0,
                amount: 0,
                amount_exact: 0,
                base: 0
            })
        },
        clickRemoveDiscount(index) {
            this.form.discounts.splice(index, 1)
        },
        changeDiscountType(index) {
            let discount_type_id = this.form.discounts[index].discount_type_id
            this.form.discounts[index].discount_type = _.find(this.discount_types, {id: discount_type_id})
        },
        clickAddCharge() {
            this.form.charges.push({
                charge_type_id: null,
                charge_type: null,
                description: null,
                percentage: 0,
                factor: 0,
                amount: 0,
                base: 0
            })
        },
        clickRemoveCharge(index) {
            this.form.charges.splice(index, 1)
        },
        changeChargeType(index) {
            let charge_type_id = this.form.charges[index].charge_type_id
            this.form.charges[index].charge_type = _.find(this.charge_types, {id: charge_type_id})
        },
        clickAddAttribute() {
            this.form.attributes.push({
                attribute_type_id: null,
                description: null,
                value: null,
                start_date: null,
                end_date: null,
                duration: null,
            })
        },
        clickRemoveAttribute(index) {
            this.form.attributes.splice(index, 1)
        },
        changeAttributeType(index) {
            let attribute_type_id = this.form.attributes[index].attribute_type_id
            let attribute_type = _.find(this.attribute_types, {id: attribute_type_id})
            this.form.attributes[index].description = attribute_type.description
        },
        isSelectedPresentation(row) {
            return this.hasSelectedPresentation && String(this.item_unit_type.id) === String(row.id)
        },
        selectPresentation(row) {
            // Un segundo clic sobre la misma presentación vuelve a la unidad base
            if (this.isSelectedPresentation(row)) {
                return this.clearPresentation()
            }
            if (!this.hasSelectedPresentation) {
                this.base_unit_type = {
                    unit_type_id: this.form.item.unit_type_id,
                    unit_type_label: this.form.item.unit_type_label,
                }
            }
            this.selectedPrice(row)
        },
        clearPresentation() {
            this.item_unit_type = {}
            this.form.item_unit_type_id = null
            if (this.base_unit_type) {
                this.form.item.unit_type_id = this.base_unit_type.unit_type_id
                this.$set(this.form.item, 'unit_type_label', this.base_unit_type.unit_type_label)
                this.base_unit_type = null
            }
        },
        togglePrices(row) {
            this.$set(row, 'showPrices', !row.showPrices)
        },
        selectedPrice(row) {
            this.form.item_unit_type_id = row.id
            this.item_unit_type = row
            this.form.item.unit_type_id = row.unit_type_id
            this.$set(this.form.item, 'unit_type_label', row.unit_type_label || row.unit_type_id)
        },
        changeItem() {
            // la presentación elegida pertenece al producto anterior: no debe sobrevivir al cambio
            this.item_unit_type = {};
            this.base_unit_type = null;
            this.form.item_unit_type_id = null;
            if (this.expandParentItem(_.find(this.items, {'id': this.form.item_id}))) {
                return;
            }
            const item = {..._.find(this.items, {'id': this.form.item_id})};
            item.item_unit_types = _.cloneDeep(item.item_unit_types || []);
            this.form.item = item;
            this.form.item = this.setExtraFieldOfitem(this.form.item)

            const saleUnitPrice = item.sale_unit_price;
            this.sale_unit_price = parseFloat(saleUnitPrice).toFixed(2);
            this.form.unit_price = this.form.item.purchase_unit_price
            this.form.affectation_igv_type_id = this.form.item.purchase_affectation_igv_type_id
            this.ensureActiveAffectationIgvType()
            this.form.item_unit_types = _.find(this.items, {'id': this.form.item_id}).item_unit_types
            this.prices = this.form.item_unit_types;
            this.date_of_due = this.form.date_of_due;
            this.form.purchase_has_igv = this.form.item.purchase_has_igv;
            this.setExtraElements(this.form.item);
            this.setGlobalIgvToItem()
            this.setGlobalPurchaseCurrencyToItem()

            //asignar variables isc
            this.form.has_isc = this.form.item.purchase_has_isc
            this.form.percentage_isc = this.form.item.purchase_percentage_isc
            this.form.system_isc_type_id = this.form.item.purchase_system_isc_type_id

            this.syncNameProductPdf();

        },
        setGlobalPurchaseCurrencyToItem(){

            if (this.availableCurrencyTypes.length === 1)
            {
                this.form.item.currency_type_id = this.availableCurrencyTypes[0].id
                return
            }

            if(this.config.set_global_purchase_currency_items)
            {
                this.form.item.currency_type_id = this.currencyTypeIdActive
            }

        },
        setGlobalIgvToItem() {
            if (this.config.enabled_global_igv_to_purchase === true) {
                // Ajusta el igv, si es global, se lo añade o quita al precio del item directamente
                // this.form.purchase_has_igv = this.hasGlobalIgv
                this.form.purchase_has_igv = this.localHasGlobalIgv

            }
        },

        changeItemAlt() {
            let item = _.find(this.items, {'id': this.form.item_id});
            this.form.item = item;
            this.form.item = this.setExtraFieldOfitem(this.form.item)
            let saleUnitPrice = item.sale_unit_price;
            this.sale_unit_price = parseFloat(saleUnitPrice).toFixed(2);
            this.form.unit_price = this.form.item.purchase_unit_price
            this.form.affectation_igv_type_id = this.form.item.purchase_affectation_igv_type_id
            this.ensureActiveAffectationIgvType()
            this.form.item_unit_types = item.item_unit_types
            this.prices = this.form.item_unit_types;
            this.date_of_due = this.form.date_of_due;
            this.form.purchase_has_igv = this.form.item.purchase_has_igv;
            this.search_item_by_barcode = 0;
            this.setExtraElements(this.form.item);
            this.setGlobalIgvToItem()
            this.syncNameProductPdf();
        },
        async clickAddItem() {
            this.commitNameProductPdf();
            if (!(await this.ensureActiveAffectationIgvType())) return false

            if (this.form.item.lots_enabled) {
                if (!this.lot_code)
                    return this.$message.error('Código de lote es requerido');

                if (!this.form.date_of_due)
                    return this.$message.error('Fecha de vencimiento es requerido si lotes esta habilitado.');
            }

            if (this.form.item.series_enabled) {
                if (this.lots.length > this.form.quantity)
                    return this.$message.error('La cantidad de series registradas es superior al stock');

                if (this.lots.length != this.form.quantity)
                    return this.$message.error('La cantidad de series registradas son diferentes al stock');
            }

            // El precio se escribe en un el-input de texto: vacío o con letras terminaba en unit_value NaN (null en el backend)
            const input_unit_price = parseFloat(String(this.form.unit_price).replace(',', '.'))
            if (isNaN(input_unit_price) || input_unit_price < 0)
                return this.$message.error('Ingrese un precio unitario válido');

            this.form.unit_price = input_unit_price

            const needs_exchange_rate = this.form.item.currency_type_id && this.form.item.currency_type_id !== this.currencyTypeIdActive
            if (needs_exchange_rate && !(parseFloat(this.exchangeRateSale) > 0))
                return this.$message.error('No hay tipo de cambio para convertir el precio del producto. Revise el tipo de cambio del documento.');

            let affectation_igv_types_exonerated_unaffected = ['20', '21', '30', '31', '32', '33', '34', '35', '36', '37']

            let unit_price = this.form.unit_price

            if (!affectation_igv_types_exonerated_unaffected.includes(this.form.affectation_igv_type_id)) {

                unit_price = (this.form.purchase_has_igv) ? this.form.unit_price : this.form.unit_price * (1 + this.percentageIgv);

            }

            let date_of_due = this.form.date_of_due
            if (this.date_of_due != null && this.form.update_date_of_due && !this.form.item.lots_enabled) {
                date_of_due = this.date_of_due;
            }

            this.form.item.unit_price = unit_price
            // solo se envía la presentación si es del producto de la línea; se copia el item
            // para no compartir la referencia con el catálogo ni con otras filas
            const own_unit_types = this.form.item.item_unit_types;
            const is_own_presentation = _.isEmpty(this.item_unit_type) || !Array.isArray(own_unit_types) ||
                own_unit_types.some(row => String(row.id) === String(this.item_unit_type.id));
            this.form.item = { ...this.form.item, presentation: is_own_presentation ? this.item_unit_type : {} };
            this.form.affectation_igv_type = _.find(this.affectation_igv_types, {'id': this.form.affectation_igv_type_id})
            this.row = await calculateRowItem(this.form, this.currencyTypeIdActive, this.exchangeRateSale, this.percentageIgv)
            this.row.lot_code = await this.lot_code
            this.row.lots = await this.lots
            this.row.update_price = this.form.update_price
            this.row.update_date_of_due = this.form.update_date_of_due
            this.row.update_purchase_price = this.form.update_purchase_price
            this.row.sale_unit_price = this.sale_unit_price

            this.row = this.changeWarehouse(this.row)

            this.row.date_of_due = date_of_due

            this.row.item.name_product_pdf = this.row.name_product_pdf || ''

            Object.defineProperty(this.row, 'edit_snapshot', {
                value: _.cloneDeep({
                    form: this.form,
                    lots: this.lots,
                    lot_code: this.lot_code,
                    sale_unit_price: this.sale_unit_price,
                    date_of_due: this.date_of_due,
                    item_unit_type: this.item_unit_type,
                    base_unit_type: this.base_unit_type,
                }),
                enumerable: false,
                writable: true,
                configurable: true,
            })

            const was_update = this.isUpdateItem

            this.initForm()

            this.$emit('add', this.row)

            if (was_update) this.$emit('update:showDialog', false)
        },
        changeWarehouse(row) {
            let warehouse = _.find(this.warehouses, {'id': this.form.warehouse_id})
            row.warehouse_id = warehouse.id
            row.warehouse_description = warehouse.description
            return row
        },
        reloadDataItems(item_id) {

            if (!item_id) {

                this.$http.get(`/${this.resource}/table/items`).then((response) => {
                    this.items = response.data
                    this.form.item_id = item_id
                })

            } else {

                this.$http.get(`/${this.resource}/search/item/${item_id}`).then((response) => {

                    this.items = response.data.items
                    this.form.item_id = item_id
                    this.changeItem()

                })
            }

        },
        enabledSearchItemsBarcode() {
            if (this.search_item_by_barcode) {
                if (this.items.length == 1) {
                    this.clickAddItem(this.items[0], 0);
                    this.filterItems();
                }

                this.cleanInput();
            }
        },
        changeSearchItemBarcode() {
            this.cleanInput();
            if (!this.search_item_by_barcode) {
                this.initFilterItems()
            }
            
            this.initQuantityForBarcode()
        },
        initQuantityForBarcode()
        {
            this.form.quantity = this.search_item_by_barcode ? 0 : 1
        },
        cleanInput() {
            this.input_item = null;
        },

        getExtraInfoOfItems(){
            let url = '/extra_info/items';
            this.$http.post(url,{})
            .then((response)=>{
                let data = response.data
                   if(this.canShowExtraData) {
                    this.$store.commit('setColors', data.colors);
                    this.$store.commit('setCatItemUnitsPerPackage', data.CatItemUnitsPerPackage);
                    this.$store.commit('setCatItemStatus', data.CatItemStatus);
                    this.$store.commit('setCatItemMoldCavity', data.CatItemMoldCavity);
                    this.$store.commit('setCatItemMoldProperty', data.CatItemMoldProperty);
                    this.$store.commit('setCatItemUnitBusiness', data.CatItemUnitBusiness);
                    this.$store.commit('setCatItemPackageMeasurement', data.CatItemPackageMeasurement);
                    this.$store.commit('setCatItemProductFamily', data.CatItemPackageMeasurement);
                    this.$store.commit('setCatItemSize', data.CatItemSize);
                }
                this.$store.commit('setConfiguration', data.configuration);
            })
            .finally(()=>{})
        },
        setExtraElements(item) {
            this.clearExtraInfoItem()
            if(this.canShowExtraData) {
                let temp = [];
                this.colors.find(obj => {
                    for (var i = 0, iLen = item.colors.length; i < iLen; i++) {
                        if (item.colors[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                });
                this.$store.commit('setExtraColors', temp)
                temp = [];
                this.CatItemUnitsPerPackage.find(obj => {
                    for (var i = 0, iLen = item.CatItemUnitsPerPackage.length; i < iLen; i++) {
                        if (item.CatItemUnitsPerPackage[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                })
                this.$store.commit('setExtraCatItemUnitsPerPackage', temp)
                temp = [];
                this.CatItemMoldProperty.find(obj => {
                    for (var i = 0, iLen = item.CatItemMoldProperty.length; i < iLen; i++) {
                        if (item.CatItemMoldProperty[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                })
                this.$store.commit('setExtraCatItemMoldProperty', temp)
                temp = [];
                this.CatItemUnitBusiness.find(obj => {
                    for (var i = 0, iLen = item.CatItemUnitBusiness.length; i < iLen; i++) {
                        if (item.CatItemUnitBusiness[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                })
                this.$store.commit('setExtraCatItemUnitBusiness', temp)
                temp = [];
                this.CatItemStatus.find(obj => {
                    for (var i = 0, iLen = item.CatItemStatus.length; i < iLen; i++) {
                        if (item.CatItemStatus[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                })
                this.$store.commit('setExtraCatItemStatus', temp)
                temp = [];
                this.CatItemPackageMeasurement.find(obj => {
                    for (var i = 0, iLen = item.CatItemPackageMeasurement.length; i < iLen; i++) {
                        if (item.CatItemPackageMeasurement[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                })
                this.$store.commit('setExtraCatItemPackageMeasurement', temp)
                temp = [];
                this.CatItemMoldCavity.find(obj => {
                    for (var i = 0, iLen = item.CatItemMoldCavity.length; i < iLen; i++) {
                        if (item.CatItemMoldCavity[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                })
                this.$store.commit('setExtraCatItemMoldCavity', temp)
                temp = [];
                this.CatItemProductFamily.find(obj => {
                    for (var i = 0, iLen = item.CatItemProductFamily.length; i < iLen; i++) {
                        if (item.CatItemProductFamily[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                })
                this.$store.commit('setExtraCatItemProductFamily', temp)
                temp = [];
                this.CatItemSize.find(obj => {
                    for (var i = 0, iLen = item.CatItemSize.length; i < iLen; i++) {
                        if (item.CatItemSize[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                })
                this.$store.commit('setExtraCatItemSize', temp)
                temp = [];
                this.CatItemMoldProperty.find(obj => {
                    for (var i = 0, iLen = item.CatItemMoldProperty.length; i < iLen; i++) {
                        if (item.CatItemMoldProperty[i] === obj.id) {
                            temp.push(obj)
                        }
                    }
                })
                this.$store.commit('setExtraCatItemMoldProperty', temp)
                if (this.extra_temp !== undefined) {
                    this.form.item.extra = this.extra_temp;
                }
            }
        },
        setExtraFieldOfitem(item) {
            if(this.canShowExtraData) {
                if (item.extra === undefined) item.extra = {};
                if (item.extra.colors === undefined) item.extra.colors = null;
                if (item.extra.CatItemUnitsPerPackage === undefined) item.extra.CatItemUnitsPerPackage = null;
                if (item.extra.CatItemMoldProperty === undefined) item.extra.CatItemMoldProperty = null;
                if (item.extra.CatItemUnitBusiness === undefined) item.extra.CatItemUnitBusiness = null;
                if (item.extra.CatItemStatus === undefined) item.extra.CatItemStatus = null;
                if (item.extra.CatItemPackageMeasurement === undefined) item.extra.CatItemPackageMeasurement = null;
                if (item.extra.CatItemMoldCavity === undefined) item.extra.CatItemMoldCavity = null;
                if (item.extra.CatItemProductFamily === undefined) item.extra.CatItemProductFamily = null;
                if (item.extra.CatItemSize === undefined) item.extra.CatItemSize = null;

                if (this.extra_temp !== undefined) {
                    item.extra = this.extra_temp;
                }
            }
            return item
        },
        openNewItemDialog() {
            this.showDialogNewItem = true;
        },
    }
}

</script>
