import PersonForm from "./form-d777553e.js";
import { D as DispatcherForm } from "./form-2da46142.js";
import { D as DriverForm } from "./form-a0396be7.js";
import { O as OrderFormOptions } from "./options-749a506f.js";
import { I as ItemsForm } from "./form-defc7ac1.js";
import { W as WarehousesDetail } from "./select_warehouses-5522afb0.js";
import { H as HistorySalesForm } from "./sales-9ec21d94.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vuex-5d38ee4a.js";
import "./index-2203e924.js";
import "./functions-0f200c6c.js";
import "./functions-fb58c2e1.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-9013fab9.js";
import "./modal_item-12272887.js";
import "./base-f17dfd72.js";
const _sfc_main$1 = {
  components: { itemForm: ItemsForm, WarehousesDetail, HistorySalesForm },
  props: ["dialogVisible", "recordItem", "customerId"],
  data() {
    return {
      titleDialog: "Agregar Producto",
      showDialogNewItem: false,
      resource: "order-forms",
      errors: {},
      items: [],
      form: {},
      showWarehousesDetail: false,
      warehousesDetail: [],
      showDialogHistorySales: false,
      history_item_id: null
    };
  },
  computed: {
    isUpdateItem() {
      return !!this.recordItem;
    },
    selectedItem() {
      if (!this.form || !this.form.item)
        return null;
      return this.items.find((item) => item.id === this.form.item) || null;
    },
    hasSelectedItem() {
      return !!this.selectedItem;
    }
  },
  methods: {
    async create() {
      await this.$http.post(`/${this.resource}/tables`).then((response) => {
        this.items = response.data.items;
      });
      if (this.recordItem) {
        this.form = { quantity: this.recordItem.quantity, item: this.recordItem.item_id };
      } else {
        this.form = { quantity: 0 };
      }
    },
    close() {
      this.showWarehousesDetail = false;
      this.warehousesDetail = [];
      this.showDialogHistorySales = false;
      this.history_item_id = null;
      this.$emit("update:dialogVisible", false);
    },
    clickAddItem() {
      this.errors = {};
      if (this.recordItem) {
        this.recordItem.quantity = this.form.quantity;
        this.form = { quantity: 0, item: null };
        this.$emit("update:dialogVisible", false);
      } else {
        if (this.form.item != null && this.form.quantity != null) {
          this.$emit("addItem", {
            item: this.items.find((item) => item.id == this.form.item),
            quantity: this.form.quantity
          });
          this.form = { quantity: 0, item: null };
          return;
        }
        if (this.form.item == null)
          this.$set(this.errors, "items", ["Seleccione el producto"]);
        if (this.form.quantity == null)
          this.$set(this.errors, "quantity", ["Digite la cantidad"]);
      }
    },
    clickWarehouseDetail() {
      if (!this.hasSelectedItem) {
        return this.$message.error("Seleccione un item");
      }
      const item = this.selectedItem;
      if (!item || !item.warehouses || item.warehouses.length === 0) {
        return this.$message.warning("El producto no tiene almacenes disponibles");
      }
      this.warehousesDetail = item.warehouses;
      this.showWarehousesDetail = true;
    },
    clickHistorySales() {
      if (!this.hasSelectedItem) {
        return this.$message.error("Seleccione un item");
      }
      const item = this.selectedItem;
      if (!item) {
        return this.$message.error("Producto no encontrado");
      }
      this.history_item_id = item.id;
      this.showDialogHistorySales = true;
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.dialogVisible, "close-on-click-modal": false, "close-on-press-escape": false, "top": "8vh" }, on: { "open": _vm.create, "close": _vm.close } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.items } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("div", { staticClass: "product-model position-relative" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.hasSelectedItem, expression: "hasSelectedItem" }], staticClass: "tooltips-container btn-tooltips-products", staticStyle: { "top": "16px", "right": "0" } }, [_c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "disabled": _vm.isUpdateItem, "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { staticClass: "d-flex align-items-center btn btn-sm", staticStyle: { "border-radius": "0 !important" }, attrs: { "disabled": _vm.isUpdateItem }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail.apply(null, arguments);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-search", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" } }), _c("path", { attrs: { "d": "M21 21l-6 -6" } })])])], 1), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "disabled": _vm.isUpdateItem || !_vm.hasSelectedItem, "content": "Historial de ventas", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { staticClass: "d-flex align-items-center btn btn-sm", staticStyle: { "border-radius": "0 8px 8px 0 !important" }, attrs: { "disabled": _vm.isUpdateItem || !_vm.hasSelectedItem }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickHistorySales.apply(null, arguments);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-filled icon-tabler-list", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "currentColor" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M21 6a1 1 0 0 1 -1 1h-10a1 1 0 1 1 0 -2h10a1 1 0 0 1 1 1" } }), _c("path", { attrs: { "d": "M21 12a1 1 0 0 1 -1 1h-10a1 1 0 0 1 0 -2h10a1 1 0 0 1 1 1" } }), _c("path", { attrs: { "d": "M21 18a1 1 0 0 1 -1 1h-10a1 1 0 0 1 0 -2h10a1 1 0 0 1 1 1" } }), _c("path", { attrs: { "d": "M7 5.995v.02c0 1.099 -.895 1.99 -2 1.99s-2 -.891 -2 -1.99v-.02c0 -1.099 .895 -1.99 2 -1.99s2 .891 2 1.99" } }), _c("path", { attrs: { "d": "M7 11.995v.02c0 1.099 -.895 1.99 -2 1.99s-2 -.891 -2 -1.99v-.02c0 -1.099 .895 -1.99 2 -1.99s2 .891 2 1.99" } }), _c("path", { attrs: { "d": "M7 17.995v.02c0 1.099 -.895 1.99 -2 1.99s-2 -.891 -2 -1.99v-.02c0 -1.099 .895 -1.99 2 -1.99s2 .891 2 1.99" } })])])], 1)], 1), _c("el-select", { staticClass: "w-100", attrs: { "disabled": _vm.isUpdateItem, "filterable": "" }, model: { value: _vm.form.item, callback: function($$v) {
    _vm.$set(_vm.form, "item", $$v);
  }, expression: "form.item" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.full_description } });
  }), 1)], 1), _vm.errors.items ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.items[0]) } }) : _vm._e()])]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "precision": 4, "step": 1, "min": 0, "max": 99999999 }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close.apply(null, arguments);
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickAddItem } }, [_vm._v("Guardar")])], 1), _c("item-form", { attrs: { "showDialog": _vm.showDialogNewItem, "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _c("warehouses-detail", { attrs: { "showDialog": _vm.showWarehousesDetail, "warehouses": _vm.warehousesDetail, "isUpdateWarehouseId": null }, on: { "update:showDialog": function($event) {
    _vm.showWarehousesDetail = $event;
  }, "update:show-dialog": function($event) {
    _vm.showWarehousesDetail = $event;
  } } }), _c("history-sales-form", { attrs: { "showDialog": _vm.showDialogHistorySales, "item_id": _vm.history_item_id, "customer_id": _vm.customerId, "type": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogHistorySales = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogHistorySales = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  null,
  null,
  null
);
const Items = __component__$1.exports;
const _sfc_main = {
  props: ["id"],
  components: { DriverForm, PersonForm, Items, OrderFormOptions, DispatcherForm },
  data() {
    return {
      showDialogNewDriver: false,
      showDialogNewDispatcher: false,
      showDialogNewPerson: false,
      identityDocumentTypes: [],
      showDialogOptions: false,
      showDialogAddItems: false,
      transferReasonTypes: [],
      transportModeTypes: [],
      resource: "order-forms",
      establishment_id: null,
      loading_submit: false,
      provincesDelivery: [],
      districtsDelivery: [],
      provincesOrigin: [],
      districtsOrigin: [],
      establishments: [],
      districtsAll: [],
      provincesAll: [],
      departments: [],
      countries: [],
      seriesAll: [],
      unitTypes: [],
      customers: [],
      code: null,
      locations: [],
      series: [],
      dispatchers: [],
      drivers: [],
      errors: {
        errors: {}
      },
      form: {},
      title: null,
      recordId: null,
      recordItem: null
    };
  },
  async created() {
    await this.initForm();
    await this.$http.post(`/${this.resource}/tables`).then((response) => {
      this.identityDocumentTypes = response.data.identityDocumentTypes;
      this.transferReasonTypes = response.data.transferReasonTypes;
      this.transportModeTypes = response.data.transportModeTypes;
      this.establishments = response.data.establishments;
      this.departments = response.data.departments;
      this.provincesAll = response.data.provinces;
      this.districtsAll = response.data.districts;
      this.unitTypes = response.data.unitTypes;
      this.customers = response.data.customers;
      this.countries = response.data.countries;
      this.locations = response.data.locations;
      this.seriesAll = response.data.series;
      this.drivers = response.data.drivers;
      this.dispatchers = response.data.dispatchers;
    });
    await this.isUpdate();
    this.title = this.id ? "Editar orden de pedido" : "Nueva orden de pedido";
    this.events();
  },
  methods: {
    async keyUpLicensePlate1(e) {
      if (this.form.license_plates.license_plate_1.length == 3 && e.keyCode !== 8) {
        this.form.license_plates.license_plate_1 = await this.form.license_plates.license_plate_1.concat("-");
      }
    },
    async keyUpLicensePlate2(e) {
      if (this.form.license_plates.license_plate_2.length == 3 && e.keyCode !== 8) {
        this.form.license_plates.license_plate_2 = await this.form.license_plates.license_plate_2.concat("-");
      }
    },
    events() {
      this.$eventHub.$on("reloadDataDrivers", (driver_id) => {
        this.reloadDataDrivers(driver_id);
      });
      this.$eventHub.$on("reloadDataDispatchers", (dispatcher_id) => {
        this.reloadDataDispatchers(dispatcher_id);
      });
    },
    reloadDataDispatchers(dispatcher_id) {
      this.$http.get(`/${this.resource}/table/dispatchers`).then((response) => {
        this.dispatchers = response.data;
        this.form.dispatcher_id = dispatcher_id;
      });
    },
    reloadDataDrivers(driver_id) {
      this.$http.get(`/${this.resource}/table/drivers`).then((response) => {
        this.drivers = response.data;
        this.form.driver_id = driver_id;
      });
    },
    isUpdate() {
      if (this.id) {
        this.$http.get(`/${this.resource}/record/${this.id}`).then((response) => {
          let order_form = response.data.data.order_form;
          this.form = order_form;
        });
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        external_id: null,
        establishment_id: null,
        document_type_id: "09",
        number: "#",
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        date_of_shipping: moment().format("YYYY-MM-DD"),
        customer_id: null,
        observations: "",
        transport_mode_type_id: null,
        transfer_reason_type_id: null,
        transfer_reason_description: null,
        transshipment_indicator: false,
        port_code: null,
        unit_type_id: null,
        total_weight: 0,
        packages_number: null,
        container_number: null,
        delivery: {
          country_id: "PE",
          location_id: [],
          address: null
        },
        origin: {
          country_id: "PE",
          location_id: [],
          address: null
        },
        items: [],
        dispatcher_id: null,
        driver_id: null,
        license_plates: {
          license_plate_1: null,
          license_plate_2: null,
          register_number_1: null,
          register_number_2: null
        }
      };
    },
    changeEstablishment() {
      this.code = this.form.establishment_id;
      this.establishment_id = this.form.establishment_id;
    },
    filterProvince(origin = true) {
      if (origin) {
        this.provincesOrigin = _.filter(this.provincesAll, {
          "department_id": this.form.origin.department_id
        });
        this.$set(this.form.origin, "province_id", null);
        this.$set(this.form.origin, "location_id", null);
        return;
      }
      this.provincesDelivery = _.filter(this.provincesAll, {
        "department_id": this.form.delivery.department_id
      });
      this.$set(this.form.delivery, "province_id", null);
      this.$set(this.form.delivery, "location_id", null);
    },
    filterDistrict(origin = true) {
      if (origin) {
        this.districtsOrigin = _.filter(this.districtsAll, {
          "province_id": this.form.origin.province_id
        });
        this.$set(this.form.origin, "location_id", null);
        return;
      }
      this.districtsDelivery = _.filter(this.districtsAll, {
        "province_id": this.form.delivery.province_id
      });
      this.$set(this.form.delivery, "location_id", null);
    },
    addItem(form2) {
      let exist = this.form.items.find((item) => item.id == form2.item.id);
      if (exist) {
        exist.quantity += form2.quantity;
        return;
      }
      this.form.items.push({
        "description": form2.item.description,
        "internal_id": form2.item.internal_id,
        "quantity": form2.quantity,
        "item_id": form2.item.id,
        "unit_type_id": form2.item.unit_type_id,
        "unit_type_label": form2.item.unit_type_label || form2.item.unit_type_id,
        "id": form2.item.id
      });
    },
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
    },
    clickEditItem(item) {
      this.recordItem = item;
      this.showDialogAddItems = true;
    },
    submit() {
      if (this.form.origin.location_id.length != 3 || this.form.delivery.location_id.length != 3)
        return this.$message.error("El campo ubigeo es obligatorio");
      this.loading_submit = true;
      this.form.url = window.location.origin;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.initForm();
          this.recordId = response.data.data.id;
          this.showDialogOptions = true;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.loading_submit = false;
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      location.href = "/order-forms";
    },
    clickShowDialogFormItem() {
      this.recordItem = null;
      this.showDialogAddItems = true;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/order-forms" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-clipboard-text", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" } }), _c("path", { attrs: { "d": "M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M9 12h6" } }), _c("path", { attrs: { "d": "M9 16h6" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" " + _vm._s(_vm.title) + " ")])])])]), _c("div", { staticClass: "card tab-content tab-content-default row-new mb-0 pt-2 pt-md-0" }, [_c("div", { staticClass: "card-body invoice p-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_id } }, [_vm._m(0), _c("el-select", { on: { "change": _vm.changeEstablishment }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.establishment_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_vm._m(1), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_shipping } }, [_vm._m(2), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.form.date_of_shipping, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_shipping", $$v);
  }, expression: "form.date_of_shipping" } }), _vm.errors.date_of_shipping ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_shipping[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.customer_id } }, [_c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v(" Cliente"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewPerson = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.customer_id, callback: function($$v) {
    _vm.$set(_vm.form, "customer_id", $$v);
  }, expression: "form.customer_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.customer_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transport_mode_type_id } }, [_vm._m(3), _c("el-select", { model: { value: _vm.form.transport_mode_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "transport_mode_type_id", $$v);
  }, expression: "form.transport_mode_type_id" } }, _vm._l(_vm.transportModeTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.transport_mode_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transport_mode_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transfer_reason_type_id } }, [_vm._m(4), _c("el-select", { model: { value: _vm.form.transfer_reason_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "transfer_reason_type_id", $$v);
  }, expression: "form.transfer_reason_type_id" } }, _vm._l(_vm.transferReasonTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.transfer_reason_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transfer_reason_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transfer_reason_description } }, [_vm._m(5), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "placeholder": "Descripción de motivo de traslado...", "maxlength": "100" }, model: { value: _vm.form.transfer_reason_description, callback: function($$v) {
    _vm.$set(_vm.form, "transfer_reason_description", $$v);
  }, expression: "form.transfer_reason_description" } }), _vm.errors.transfer_reason_description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transfer_reason_description[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_type_id } }, [_vm._m(6), _c("el-select", { model: { value: _vm.form.unit_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_id", $$v);
  }, expression: "form.unit_type_id" } }, _vm._l(_vm.unitTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_weight } }, [_vm._m(7), _c("el-input-number", { attrs: { "precision": 3, "step": 1, "min": 0, "max": 9999999999 }, model: { value: _vm.form.total_weight, callback: function($$v) {
    _vm.$set(_vm.form, "total_weight", $$v);
  }, expression: "form.total_weight" } }), _vm.errors.total_weight ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_weight[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.packages_number } }, [_vm._m(8), _c("el-input-number", { attrs: { "precision": 0, "step": 1, "min": 0, "max": 9999999999 }, model: { value: _vm.form.packages_number, callback: function($$v) {
    _vm.$set(_vm.form, "packages_number", $$v);
  }, expression: "form.packages_number" } }), _vm.errors.packages_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.packages_number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.observations } }, [_vm._m(9), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "placeholder": "Observaciones...", "maxlength": "250" }, model: { value: _vm.form.observations, callback: function($$v) {
    _vm.$set(_vm.form, "observations", $$v);
  }, expression: "form.observations" } }), _vm.errors.observations ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.observations[0]) } }) : _vm._e()], 1)])]), _c("hr"), _c("h4", [_vm._v("Datos envío")]), _c("h5", [_vm._v("Dirección partida")]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.origin } }, [_vm._m(10), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.origin.country_id, callback: function($$v) {
    _vm.$set(_vm.form.origin, "country_id", $$v);
  }, expression: "form.origin.country_id" } }, _vm._l(_vm.countries, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.origin ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.origin.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.origin } }, [_vm._m(11), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.form.origin.location_id, callback: function($$v) {
    _vm.$set(_vm.form.origin, "location_id", $$v);
  }, expression: "form.origin.location_id" } }), _vm.errors.origin ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.origin.location_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["origin.address"] } }, [_vm._m(12), _c("el-input", { attrs: { "maxlength": 100, "placeholder": "Dirección..." }, model: { value: _vm.form.origin.address, callback: function($$v) {
    _vm.$set(_vm.form.origin, "address", $$v);
  }, expression: "form.origin.address" } }), _vm.errors["origin.address"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["origin.address"][0]) } }) : _vm._e()], 1)])]), _c("h5", [_vm._v("Dirección llegada")]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.delivery } }, [_vm._m(13), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.delivery.country_id, callback: function($$v) {
    _vm.$set(_vm.form.delivery, "country_id", $$v);
  }, expression: "form.delivery.country_id" } }, _vm._l(_vm.countries, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.delivery ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.delivery.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.delivery } }, [_vm._m(14), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.form.delivery.location_id, callback: function($$v) {
    _vm.$set(_vm.form.delivery, "location_id", $$v);
  }, expression: "form.delivery.location_id" } }), _vm.errors.delivery ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.delivery.location_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["delivery.address"] } }, [_vm._m(15), _c("el-input", { attrs: { "maxlength": 100, "placeholder": "Dirección..." }, model: { value: _vm.form.delivery.address, callback: function($$v) {
    _vm.$set(_vm.form.delivery, "address", $$v);
  }, expression: "form.delivery.address" } }), _vm.errors["delivery.address"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["delivery.address"][0]) } }) : _vm._e()], 1)])]), _c("hr"), _c("h4"), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dispatcher_id } }, [_c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v(" Transportista"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewDispatcher = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.dispatcher_id, callback: function($$v) {
    _vm.$set(_vm.form, "dispatcher_id", $$v);
  }, expression: "form.dispatcher_id" } }, _vm._l(_vm.dispatchers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.dispatcher_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dispatcher_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.driver_id } }, [_c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v(" Conductor"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewDriver = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.driver_id, callback: function($$v) {
    _vm.$set(_vm.form, "driver_id", $$v);
  }, expression: "form.driver_id" } }, _vm._l(_vm.drivers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.driver_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.driver_id[0]) } }) : _vm._e()], 1)])]), _c("h4"), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["license_plates.license_plate_1"] } }, [_vm._m(16), _c("el-input", { attrs: { "maxlength": 8 }, nativeOn: { "keyup": function($event) {
    return _vm.keyUpLicensePlate1.apply(null, arguments);
  } }, model: { value: _vm.form.license_plates.license_plate_1, callback: function($$v) {
    _vm.$set(_vm.form.license_plates, "license_plate_1", $$v);
  }, expression: "form.license_plates.license_plate_1" } }), _vm.errors["license_plates.license_plate_1"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["license_plates.license_plate_1"][0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["license_plates.register_number_1"] } }, [_vm._m(17), _c("el-input", { model: { value: _vm.form.license_plates.register_number_1, callback: function($$v) {
    _vm.$set(_vm.form.license_plates, "register_number_1", $$v);
  }, expression: "form.license_plates.register_number_1" } }), _vm.errors["license_plates.register_number_1"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["license_plates.register_number_1"][0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["license_plates.license_plate_2"] } }, [_vm._m(18), _c("el-input", { attrs: { "maxlength": 8 }, nativeOn: { "keyup": function($event) {
    return _vm.keyUpLicensePlate2.apply(null, arguments);
  } }, model: { value: _vm.form.license_plates.license_plate_2, callback: function($$v) {
    _vm.$set(_vm.form.license_plates, "license_plate_2", $$v);
  }, expression: "form.license_plates.license_plate_2" } }), _vm.errors["license_plates.license_plate_2"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["license_plates.license_plate_2"][0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["license_plates.register_number_2"] } }, [_vm._m(19), _c("el-input", { model: { value: _vm.form.license_plates.register_number_2, callback: function($$v) {
    _vm.$set(_vm.form.license_plates, "register_number_2", $$v);
  }, expression: "form.license_plates.register_number_2" } }), _vm.errors["license_plates.register_number_2"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["license_plates.register_number_2"][0]) } }) : _vm._e()], 1)])])]), _c("hr"), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(20), _vm.form.items.length > 0 ? _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.unit_type_label || row.unit_type_id || row.item.unit_type_label || row.item.unit_type_id))]), _c("td", [_vm._v(_vm._s(row.description ? row.description : row.item.description))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.quantity))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]), _c("button", { staticClass: "btn btn-xs btn-info btn-shad ms-1", attrs: { "data-toggle": "tooltip", "data-placement": "top", "title": "Editar", "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickEditItem(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])])]);
  }), 0) : _vm._e()])])]), _c("div", { staticClass: "col-lg-12" }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickShowDialogFormItem.apply(null, arguments);
  } } }, [_vm._v("+ Agregar Producto")])])]), _c("div", { staticClass: "form-actions d-flex justify-content-between mt-4" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Generar")]) : _vm._e()], 1)])]), _c("person-form", { attrs: { "showDialog": _vm.showDialogNewPerson, "type": "customers", "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("driver-form", { attrs: { "showDialog": _vm.showDialogNewDriver, "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewDriver = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewDriver = $event;
  } } }), _c("dispatcher-form", { attrs: { "showDialog": _vm.showDialogNewDispatcher, "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewDispatcher = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewDispatcher = $event;
  } } }), _c("items", { attrs: { "recordItem": _vm.recordItem, "dialogVisible": _vm.showDialogAddItems, "customer-id": _vm.form.customer_id }, on: { "update:recordItem": function($event) {
    _vm.recordItem = $event;
  }, "update:record-item": function($event) {
    _vm.recordItem = $event;
  }, "update:dialogVisible": function($event) {
    _vm.showDialogAddItems = $event;
  }, "update:dialog-visible": function($event) {
    _vm.showDialogAddItems = $event;
  }, "addItem": _vm.addItem } }), _c("order-form-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId, "isUpdate": _vm.id ? true : false }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Sucursal"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Fecha de emisión"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Fecha de traslado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Modo de translado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Motivo de translado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Descripción de motivo de traslado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Unidad de medida"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Peso total"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Número de paquetes"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Observaciones"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("País"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Ubigeo"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Dirección"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("País"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Ubigeo"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Dirección"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("N° placa del vehiculo"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("N° registro"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("N° placa semirremolque"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("N° registro"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Unidad")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-end font-weight-bold" }, [_vm._v("Cantidad")]), _c("th")])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  null,
  null,
  null
);
const form = __component__.exports;
export {
  form as default
};
