import { I as ItemsForm } from "./form-defc7ac1.js";
import { V as VueCkeditor, C as ClassicEditor } from "./vue-ckeditor5-5219b520.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { f as functions, e as exchangeRate } from "./functions-36dc29db.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./functions-fb58c2e1.js";
const item_vue_vue_type_style_index_0_lang = "";
const _sfc_main$1 = {
  props: [
    "showDialog",
    "currencyTypeIdActive",
    "exchangeRateSale"
  ],
  components: {
    itemForm: ItemsForm,
    // WarehousesDetail,
    "vue-ckeditor": VueCkeditor.component
  },
  data() {
    return {
      can_add_new_product: false,
      loading_search: false,
      titleAction: "",
      is_client: false,
      titleDialog: "Agregar Producto",
      resource: "mill-production",
      showDialogNewItem: false,
      has_list_prices: false,
      errors: {},
      form: {
        height_to_mill: 0,
        total_height: 0,
        unit_type_id: null,
        unit_id: 0,
        item_extra_data: {
          color: null
        }
      },
      all_items: [],
      items: [],
      item: {},
      operation_types: [],
      all_affectation_igv_types: [],
      aux_items: [],
      affectation_igv_types: [],
      system_isc_types: [],
      discount_types: [],
      charge_types: [],
      unit_types: [],
      unit_types_item: [],
      attribute_types: [],
      use_price: 1,
      change_affectation_igv_type_id: false,
      activePanel: 0,
      total_item: 0,
      item_unit_types: [],
      item_unit_type: {},
      showWarehousesDetail: false,
      warehousesDetail: [],
      showListStock: false,
      search_item_by_barcode: false,
      isUpdateWarehouseId: null,
      showDialogLots: false,
      showDialogSelectLots: false,
      lots: [],
      editors: {
        classic: ClassicEditor
      }
    };
  },
  created() {
    this.loadConfiguration();
    this.initForm();
    this.$http.get(`/${this.resource}/item/tables`).then((response) => {
      this.items = response.data.items;
      this.affectation_igv_types = response.data.affectation_igv_types;
      this.system_isc_types = response.data.system_isc_types;
      this.discount_types = response.data.discount_types;
      this.charge_types = response.data.charge_types;
      this.attribute_types = response.data.attribute_types;
      this.unit_types = response.data.unit_types;
    });
    this.$eventHub.$on("reloadDataItems", (item_id) => {
      this.reloadDataItems(item_id);
    });
  },
  computed: {
    ...mapState([
      "config"
    ])
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    hasAttributes() {
      return false;
    },
    ItemSlotTooltipView(item) {
      return ItemSlotTooltip(item);
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
    },
    async searchRemoteItems(input) {
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          "input": input,
          "search_by_barcode": this.search_item_by_barcode ? 1 : 0
        };
        await this.$http.get(`/${this.resource}/search-items/`, { params }).then((response) => {
          this.items = response.data.items;
          this.loading_search = false;
          this.enabledSearchItemsBarcode();
          this.enabledSearchItemBySeries();
          if (this.items.length == 0) {
            this.filterItems();
          }
        });
      } else {
        await this.filterItems();
      }
    },
    filterItems() {
      this.items = this.all_items;
    },
    enabledSearchItemsBarcode() {
      if (this.search_item_by_barcode) {
        this.$refs.selectBarcode.$data.selectedLabel = "";
        if (this.items.length == 1) {
          this.form.item_id = this.items[0].id;
          this.$refs.selectBarcode.blur();
          this.changeItem();
        }
      }
    },
    async enabledSearchItemBySeries() {
      if (this.config.search_item_by_series && this.items.length == 1) {
        this.$notify({ title: "Serie ubicada", message: "Producto añadido!", type: "success", duration: 1200 });
        this.form.item_id = this.items[0].id;
        this.$refs.selectSearchNormal.$data.selectedLabel = "";
        await this.changeItem();
        this.lots = await this.form.item.lots.map((lot) => {
          lot.has_sale = true;
        });
        await this.clickAddItem();
        this.$refs.selectSearchNormal.$data.selectedLabel = "";
      }
      if (this.config.search_item_by_series && this.items.length == 0) {
        this.$notify({ title: "Serie no ubicada", message: "", type: "warning", duration: 1200 });
      }
    },
    filterMethod(query) {
      let item = _.find(this.items, { "internal_id": query });
      if (item) {
        this.form.item_id = item.id;
        this.changeItem();
      }
    },
    //filterItems() {
    // this.items = this.items.filter(item => item.warehouses.length >0)
    // },
    initForm() {
      this.errors = {};
      this.form = {
        item_id: null,
        item: {},
        height_to_mill: 0,
        total_height: 0,
        item_extra_data: {
          color: null
        }
      };
      this.form.unit_type_id = null;
      this.form.unit_id = 0;
    },
    clickRemoveAttribute(index) {
      this.form.attributes.splice(index, 1);
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    changeItem() {
      this.getItems();
      let item = _.find(this.items, { "id": this.form.item_id });
      this.form.item = item;
      this.item = item;
      if (item !== void 0) {
        this.form.unit_type_id = this.item.unit_type_id;
        this.updateUnitTypes();
      }
    },
    clickAddItem() {
      this.form.quantity = this.form.total_height;
      this.form.full_description = this.item && this.item.description ? this.item.description : "";
      this.$emit("add", this.form);
      this.initForm();
      this.setFocusSelectItem();
    },
    focusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    setFocusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    getItems() {
      this.$http.get(`/${this.resource}/item/tables`).then((response) => {
        this.unit_types = response.data.unit_types;
        this.items = response.data.items;
      });
    },
    create() {
    },
    updateUnitTypes() {
      let unitTypeItem = void 0, unitTypesItem = void 0, unit_types_item_temp = [];
      this.unit_types_item = unit_types_item_temp;
      if (this.item !== void 0) {
        if (this.item.unit_type_id !== void 0) {
          unitTypeItem = this.item.unit_type_id;
        }
        if (this.item.item_unit_types !== void 0) {
          unitTypesItem = this.item.item_unit_types;
        }
        this.unit_types.forEach(function(a, b) {
          if (a.id === unitTypeItem) {
            a.unit_id = 0;
            unit_types_item_temp.push(a);
          } else if (unitTypesItem !== void 0) {
            let t = _.find(unitTypesItem, { unit_type_id: a.id });
            if (t !== void 0) {
              a.unit_id = t.id;
              unit_types_item_temp.push(a);
            }
          }
        });
      }
      this.unit_types_item = unit_types_item_temp;
    },
    reloadDataItems(item_id) {
      this.$http.get(`/${this.resource}/table/items`).then((response) => {
        this.items = response.data;
        this.form.item_id = item_id;
        if (item_id) {
          this.changeItem();
        }
      });
    },
    selectUnit() {
      let t = _.find(this.unit_types_item, { id: this.form.unit_type_id });
      if (t !== void 0) {
        this.form.unit_id = t.unit_id;
      } else {
        this.form.unit_id = 0;
      }
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "top": "7vh" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id }, attrs: { "id": "custom-select" } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto ")]), [_c("el-input", { attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectSearchNormal", attrs: { "slot": "prepend", "id": "select-width", "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items" }, on: { "change": _vm.changeItem }, slot: "prepend", model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)], _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.height_to_mill } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cantidad a moler ")]), _c("el-input-number", { attrs: { "min": 1 }, model: { value: _vm.form.height_to_mill, callback: function($$v) {
    _vm.$set(_vm.form, "height_to_mill", $$v);
  }, expression: "form.height_to_mill" } }), _vm.errors.height_to_mill ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.height_to_mill[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_height } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cantidad obtenida ")]), _c("el-input-number", { attrs: { "min": 0.01 }, model: { value: _vm.form.total_height, callback: function($$v) {
    _vm.$set(_vm.form, "total_height", $$v);
  }, expression: "form.total_height" } }), _vm.errors.total_height ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_height[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_types } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Unidades de medida "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Unidad de medida principal y multiplicacion de unidades de medida de presentacion de producto.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.selectUnit }, model: { value: _vm.form.unit_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_id", $$v);
  }, expression: "form.unit_type_id" } }, _vm._l(_vm.unit_types_item, function(option) {
    return _c("el-option", { key: option.id, attrs: { "disabled": !option.active, "label": option.description, "value": option.id } });
  }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_extra_data } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Color ")]), _c("el-select", { attrs: { "disable": _vm.item === void 0 || _vm.item.colors === void 0 || _vm.item.colors.length < 1, "filterable": "" }, model: { value: _vm.form.item_extra_data.color, callback: function($$v) {
    _vm.$set(_vm.form.item_extra_data, "color", $$v);
  }, expression: "form.item_extra_data.color" } }, _vm._l(_vm.item.colors, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.color_name, "value": option.id } });
  }), 1), _vm.errors.item_extra_data ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_extra_data[0]) } }) : _vm._e()], 1)])])])]), _c("item-form", { attrs: { "external": true, "showDialog": _vm.showDialogNewItem }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _vm.form.item_id ? _c("el-button", { attrs: { "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v(" Agregar ")]) : _vm._e()], 1)], 1);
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
const MillFormItem = __component__$1.exports;
const _sfc_main = {
  props: ["id"],
  components: {
    MillFormItem
    /*
    ,
    PersonForm,
    ExpenseOptions
    */
  },
  mixins: [
    functions,
    exchangeRate
  ],
  data() {
    return {
      resource: "mill-production",
      showDialog: false,
      showDialogNewPerson: false,
      showDialogOptions: false,
      loading_submit: false,
      errors: {},
      form: {
        items: [],
        item_extra_data: {
          color: null
        }
      },
      aux_supplier_id: null,
      mill_types: [],
      unit_types: [],
      currency_types: [],
      suppliers: [],
      establishment: {},
      currency_type: {},
      mill_method_types: [],
      payment_destinations: [],
      mill_reasons: [],
      millNewId: null
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.mill_reasons = response.data.mill_reasons;
      this.mill_method_types = response.data.mill_method_types;
      this.mill_types = response.data.mill_types;
      this.currency_types = response.data.currency_types;
      this.establishment = response.data.establishment;
      this.suppliers = response.data.suppliers;
      this.form.establishment_id = this.establishment.id ? this.establishment.id : null;
      this.payment_destinations = response.data.payment_destinations;
      this.unit_types = response.data.unit_types;
      this.changeDateOfIssue();
      this.changeCurrencyType();
    });
    await this.$eventHub.$on("reloadDataPersons", (supplier_id) => {
      this.reloadDataSuppliers(supplier_id);
    });
    await this.isUpdate();
  },
  methods: {
    showAddItemModal() {
      this.showDialog = true;
    },
    setTime(timePicker) {
      this.form.time_start = `${moment(timePicker).format("HH:mm")}:00`;
    },
    setTimeEnd(timePicker) {
      this.form.time_end = `${moment(timePicker).format("HH:mm")}:00`;
    },
    async isUpdate() {
      if (this.id) {
        await this.$http.get(`/${this.resource}/record/${this.id}`).then((response) => {
          this.form = response.data.data.mill;
        });
      }
    },
    changeExpenseMethodType(index = 0) {
    },
    selectSupplier() {
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        date_start: moment().format("YYYY-MM-DD"),
        time_start: moment().format("HH:mm"),
        date_end: moment().format("YYYY-MM-DD"),
        time_end: moment().format("HH:mm"),
        items: [],
        item_extra_data: {
          color: null
        }
        /*
        establishment_id: null,
        mill_type_id: null,
        mill_reason_id: null,
        number: null,
        date_of_issue: moment().format('YYYY-MM-DD'),
        time_of_issue: moment().format('HH:mm:ss'),
        supplier_id: null,
        currency_type_id: null,
        exchange_rate_sale: 0,
        total: 0,
        payments: [],
        */
      };
    },
    resetForm() {
      this.initForm();
      this.form.establishment_id = this.establishment.id;
      this.changeDateOfIssue();
      this.changeCurrencyType();
    },
    changeDateOfIssue() {
    },
    clickCancel(index) {
    },
    addRow(row) {
      this.form.items.push(row);
      this.calculateTotal();
    },
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
      this.calculateTotal();
    },
    changeCurrencyType() {
      let items = [];
      this.form.items.forEach((row) => {
        items.push(row);
      });
      this.form.items = items;
      this.calculateTotal();
    },
    /*
            calculateRowItem(row, currency_type_id, exchange_rate_sale) {
    
                let currency_type_id_old = row.currency_type_id
    
                row.total = row.total_original
    
                if (currency_type_id_old === 'PEN' && currency_type_id_old !== currency_type_id) {
                    row.total = row.total_original / exchange_rate_sale;
                }
    
                if (currency_type_id === 'PEN' && currency_type_id_old !== currency_type_id) {
                    row.total = row.total_original * exchange_rate_sale;
                }
    
                row.total = _.round(row.total, 2)
    
                return row
            },*/
    calculateTotal() {
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.initForm();
          this.isUpdate();
          this.$message.success(response.data.message);
          window.location.href = "/mill-production";
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    close() {
      location.href = `/${this.resource}`;
    },
    reloadDataSuppliers(supplier_id) {
      this.$http.get(`/${this.resource}/table/suppliers`).then((response) => {
        this.form.supplier_id = supplier_id;
        this.suppliers = response.data;
      });
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
    },
    ItemUnit(row) {
      let t = _.find(this.unit_types, { id: row.unit_type_id });
      if (t !== void 0) {
        return t.description;
      }
      return row.unit_type_id;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/mill-production" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-factory-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-12l5 4v-4l5 4h4" } }), _c("path", { attrs: { "d": "M19 21v-8l-1.436 -9.574a.5 .5 0 0 0 -.495 -.426h-1.145a.5 .5 0 0 0 -.494 .418l-1.43 8.582" } }), _c("path", { attrs: { "d": "M9 17h1" } }), _c("path", { attrs: { "d": "M14 17h1" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content tab-content-default row-new mb-0 pt-2 pt-md-0" }, [_c("div", { staticClass: "invoice p-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-sm-12 col-md-6 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_start } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de inicio ")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } }), _vm.errors.date_start ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_start[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-6 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.time_start } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de inicio")]), _c("el-time-picker", { attrs: { "dusk": "time_start", "value-format": "HH:mm:ss", "placeholder": "Seleccionar" }, model: { value: _vm.form.time_start, callback: function($$v) {
    _vm.$set(_vm.form, "time_start", $$v);
  }, expression: "form.time_start" } }), _vm.errors.time_start ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_start[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-6 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_end } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de Finalizacion ")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } }), _vm.errors.date_end ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_end[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-6 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.time_end } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de finalizacion")]), _c("el-time-picker", { attrs: { "dusk": "time_end", "value-format": "HH:mm:ss", "placeholder": "Seleccionar" }, model: { value: _vm.form.time_end, callback: function($$v) {
    _vm.$set(_vm.form, "time_end", $$v);
  }, expression: "form.time_end" } }), _vm.errors.time_end ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_end[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-6 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de Ficha")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-6 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.comment } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Comentario")]), _c("el-input", { model: { value: _vm.form.comment, callback: function($$v) {
    _vm.$set(_vm.form, "comment", $$v);
  }, expression: "form.comment" } }), _vm.errors.comment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.comment[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-6 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.mill_name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Molino")]), _c("el-input", { model: { value: _vm.form.mill_name, callback: function($$v) {
    _vm.$set(_vm.form, "mill_name", $$v);
  }, expression: "form.mill_name" } }), _vm.errors.mill_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.mill_name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-6 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.lot_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Lote")]), _c("el-input", { model: { value: _vm.form.lot_code, callback: function($$v) {
    _vm.$set(_vm.form, "lot_code", $$v);
  }, expression: "form.lot_code" } }), _vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-2 col-md-6 mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.showAddItemModal.apply(null, arguments);
  } } }, [_vm._v("+ Seleccionar Insumo ")])])])]), _vm.form.items.length > 0 ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(_vm.ItemOptionDescriptionView(row)))]), _c("td", [_vm._v(_vm._s(_vm.ItemUnit(row)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.height_to_mill))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.total_height))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]), _c("div", { staticClass: "col-md-12" }, [_vm.form.total > 0 ? _c("h3", { staticClass: "text-end" }, [_c("b", [_vm._v("TOTAL: ")]), _vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.form.total))]) : _vm._e()])]) : _vm._e()]), _c("div", { staticClass: "form-actions text-end mt-4" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default me-2", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v(_vm._s(_vm.id ? "Actualizar" : "Generar") + " ")]) : _vm._e()], 1)])]), _c("mill-form-item", { attrs: { "currency-type-id-active": _vm.form.currency_type_id, "exchange-rate-sale": _vm.form.exchange_rate_sale, "showDialog": _vm.showDialog }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  }, "add": _vm.addRow } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Nuevo Ingreso de insumo ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Descripción")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-end font-weight-bold" }, [_vm._v("Entrada")]), _c("th", { staticClass: "text-end font-weight-bold" }, [_vm._v("Salida")]), _c("th")])]);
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
