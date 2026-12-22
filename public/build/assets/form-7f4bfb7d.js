import { S as SelectLotsGroup } from "./lots_group-db589e36.js";
import { S as SelectLotsForm } from "./lots-ad045c92.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import Logo from "./logo-d44c22e2.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./base-f17dfd72.js";
const item_vue_vue_type_style_index_0_lang = "";
const _sfc_main$1 = {
  props: ["showDialog"],
  components: { LotsGroup: SelectLotsGroup, SelectLotsForm },
  data() {
    return {
      loading_search: false,
      titleAction: "",
      titleDialog: "",
      resource: "devolutions",
      errors: {},
      form: {},
      all_items: [],
      items: [],
      showDialogLots: false,
      showDialogSelectLots: false,
      lots: [],
      lotsGroupAll: []
    };
  },
  async created() {
    await this.initForm();
    await this.reloadDataItems();
    this.$eventHub.$on("reloadDataItems", () => {
      this.reloadDataItems();
    });
  },
  methods: {
    async reloadDataItems() {
      await this.$http.get(`/${this.resource}/item/tables`).then((response) => {
        this.all_items = response.data.items;
        this.filterItems();
      });
    },
    async searchRemoteItems(input) {
      if (input.length > 1) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        await this.$http.get(`/${this.resource}/search-items?${parameters}`).then((response) => {
          this.items = response.data.items;
          this.loading_search = false;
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
    initForm() {
      this.errors = {};
      this.form = {
        item_id: null,
        item: {},
        quantity: 1,
        lots_group: [],
        IdLoteSelected: null
      };
    },
    async create() {
      this.titleDialog = " Agregar Producto";
      this.titleAction = " Agregar";
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    async changeItem() {
      this.form.item = _.find(this.items, { "id": this.form.item_id });
      this.lots = this.form.item.lots;
      this.form.quantity = 1;
      this.cleanTotalItem();
      this.lotsGroupAll = this.form.item.lots_group;
    },
    cleanTotalItem() {
      this.total_item = null;
    },
    async clickAddItem() {
      this.validateQuantity();
      if (this.form.item.lots_enabled) {
        if (!this.form.lots_group)
          return this.$message.error("Debe seleccionar un lote.");
      }
      let IdLoteSelected = this.form.IdLoteSelected;
      let select_lots = _.filter(this.lots || [], { "has_sale": true });
      if ((!select_lots || select_lots.length === 0) && this.form.item && this.form.item.lots) {
        select_lots = _.filter(this.form.item.lots, { "has_sale": true });
      }
      if (this.form.item.series_enabled) {
        if (select_lots.length != this.form.quantity) {
          return this.$message.error("La cantidad de series seleccionadas es diferente a la cantidad a devolver");
        }
        this.form.item.lots = select_lots;
      }
      if (IdLoteSelected) {
        this.form.item.lot_selected = await _.find(this.form.lots_group, { id: IdLoteSelected, checked: true });
      }
      this.$emit("add", this.form);
      this.initForm();
    },
    addRowLotGroup(id) {
      this.form.lots_group = id;
    },
    clickLotGroup() {
      this.showDialogLots = true;
    },
    async clickSelectLots() {
      this.showDialogSelectLots = true;
    },
    addRowSelectLot(lots) {
      this.lots = lots;
      if (this.form.item) {
        this.form.item.lots = lots;
      }
    },
    validateQuantity() {
      if (!this.form.quantity) {
        this.setMinQuantity();
      }
      if (isNaN(Number(this.form.quantity))) {
        this.setMinQuantity();
      }
      if (typeof parseFloat(this.form.quantity) !== "number") {
        this.setMinQuantity();
      }
      if (this.form.quantity <= this.getMinQuantity()) {
        this.setMinQuantity();
      }
    },
    getMinQuantity() {
      return 0.01;
    },
    setMinQuantity() {
      this.form.quantity = this.getMinQuantity();
    },
    clickDecrease() {
      this.form.quantity = parseInt(this.form.quantity - 1);
      if (this.form.quantity <= this.getMinQuantity()) {
        this.setMinQuantity();
        return;
      }
    },
    clickIncrease() {
      this.form.quantity = parseInt(this.form.quantity + 1);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "top": "7vh", "close-on-click-modal": false }, on: { "open": _vm.create, "close": _vm.close } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 col-lg-6 col-xl-6 col-sm-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id }, attrs: { "id": "custom-select" } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto ")]), _c("el-input", { attrs: { "id": "custom-input" } }, [_c("el-select", { attrs: { "slot": "prepend", "filterable": "", "remote": "", "placeholder": "Buscar", "popper-class": "el-select-items", "id": "select-width", "remote-method": _vm.searchRemoteItems, "loading": _vm.loading_search }, on: { "change": _vm.changeItem }, slot: "prepend", model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.full_description } });
  }), 1)], 1)], 1)]), _c("div", { staticClass: "col-md-3 col-sm-3 py-0" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { ref: "inputQuantity", attrs: { "min": 0.01, "step": 1, "disabled": _vm.form.item.calculate_quantity }, on: { "change": _vm.calculateTotal }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _vm.form.item_id && _vm.form.item.lots_enabled ? _c("div", { staticClass: "col-md-4 mt-4" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotGroup.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar lotes]")])]) : _vm._e(), _vm.form.item_id && _vm.form.item.series_enabled ? _c("div", { staticClass: "col-md-3 col-sm-3 mt-3", staticStyle: { "padding-top": "1%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLots.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar series]")])]) : _vm._e()])])]), _c("lots-group", { attrs: { "showDialog": _vm.showDialogLots, "itemId": _vm.form.item_id, "lots-group-all": _vm.lotsGroupAll, "lots_group": _vm.form.lots_group, "quantity": _vm.form.quantity, "compromise-all-quantity": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } }), _c("select-lots-form", { attrs: { "showDialog": _vm.showDialogSelectLots, "lots": _vm.lots, "itemId": _vm.form.item_id, "documentItemId": _vm.form.document_item_id, "quantity": _vm.form.quantity }, on: { "update:showDialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "addRowSelectLot": _vm.addRowSelectLot } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _vm.form.item_id ? _c("el-button", { staticClass: "add", attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid } }, [_vm._v(_vm._s(_vm.titleAction) + " ")]) : _vm._e()], 1)], 1);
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
const DevolutionFormItem = __component__$1.exports;
const _sfc_main = {
  props: ["typeUser"],
  components: { DevolutionFormItem, Logo },
  computed: {
    getCurrentLogo() {
      const isDarkMode = document.documentElement.classList.contains("dark");
      if (isDarkMode && this.company.logo_dark) {
        return `/storage/uploads/logos/${this.company.logo_dark}`;
      }
      if (this.company.logo) {
        return `/storage/uploads/logos/${this.company.logo}`;
      }
      return "";
    }
  },
  data() {
    return {
      resource: "devolutions",
      showDialogAddItem: false,
      showDialogOptions: false,
      loading_submit: false,
      loading_form: false,
      errors: {},
      form: {},
      devolution_reasons: [],
      company: null,
      establishments: [],
      establishment: null,
      suppliers: [],
      purchases: [],
      loading_suppliers: false,
      loading_purchases: false
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.devolution_reasons = response.data.devolution_reasons;
      this.establishments = response.data.establishments;
      this.company = response.data.company;
      this.form.establishment_id = this.establishments.length > 0 ? this.establishments[0].id : null;
      this.changeEstablishment();
    });
    this.searchSuppliers("");
    this.loading_form = true;
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        prefix: "DV",
        establishment_id: null,
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        items: [],
        observation: null,
        devolution_reason_id: null,
        supplier_id: null,
        purchase_id: null
      };
      this.purchases = [];
    },
    resetForm() {
      this.initForm();
      this.form.establishment_id = this.establishments.length > 0 ? this.establishments[0].id : null;
      this.changeEstablishment();
    },
    changeEstablishment() {
      this.establishment = _.find(this.establishments, { "id": this.form.establishment_id });
    },
    searchSuppliers(input) {
      this.loading_suppliers = true;
      this.$http.get(`/${this.resource}/search-suppliers`, { params: { input } }).then((response) => {
        this.suppliers = response.data.suppliers;
      }).finally(() => {
        this.loading_suppliers = false;
      });
    },
    changeSupplier() {
      this.form.purchase_id = null;
      this.purchases = [];
      if (!this.form.supplier_id)
        return;
      this.loading_purchases = true;
      this.$http.get(`/${this.resource}/supplier-purchases`, { params: { supplier_id: this.form.supplier_id } }).then((response) => {
        this.purchases = response.data.purchases;
      }).finally(() => {
        this.loading_purchases = false;
      });
    },
    addRow(row) {
      this.form.items.push(JSON.parse(JSON.stringify(row)));
    },
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
    },
    async submit() {
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadDataItems");
          this.resetForm();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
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
      location.href = `/${this.resource}`;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card mb-0 pt-2 pt-md-0" }, [_c("span", { staticClass: "module-title-marker", attrs: { "data-page-title": "Nueva Devolución" } }), _vm.loading_form ? _c("div", { staticClass: "tab-content tab-content-default row-new" }, [_c("div", { staticClass: "invoice p-0" }, [_c("header", { staticClass: "clearfix clearfix-default p-2" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-sm-2 text-center mt-3 mb-0" }, [_c("logo", { attrs: { "url": "/", "path_logo": _vm.getCurrentLogo } })], 1), _c("div", { staticClass: "col-sm-10 text-start mt-3 mb-0" }, [_c("address", { staticClass: "ib me-2" }, [_c("span", { staticClass: "font-weight-bold d-block" }, [_vm._v("Documento de Devolución")]), _c("span", { staticClass: "font-weight-bold" }, [_vm._v(_vm._s(_vm.company.name))]), _c("br"), _vm.establishment.address != "-" ? _c("div", [_vm._v(_vm._s(_vm.establishment.address) + ",")]) : _vm._e(), _vm._v(" " + _vm._s(_vm.establishment.district.description) + ", " + _vm._s(_vm.establishment.province.description) + ", " + _vm._s(_vm.establishment.department.description) + " - " + _vm._s(_vm.establishment.country.description) + " "), _c("br"), _vm._v(" " + _vm._s(_vm.establishment.email) + " - "), _vm.establishment.telephone != "-" ? _c("span", [_vm._v(_vm._s(_vm.establishment.telephone))]) : _vm._e()])])])]), _c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body m-4" }, [_c("div", { staticClass: "row mt-1" }, [_c("div", { staticClass: "col-lg-4 pb-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.devolution_reason_id } }, [_c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v(" Motivo ")]), _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "filterable": "", "popper-class": "el-select-customers" }, model: { value: _vm.form.devolution_reason_id, callback: function($$v) {
    _vm.$set(_vm.form, "devolution_reason_id", $$v);
  }, expression: "form.devolution_reason_id" } }, _vm._l(_vm.devolution_reasons, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.devolution_reason_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.devolution_reason_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Emisión")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.observation } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Observación ")]), _c("el-input", { attrs: { "type": "textarea", "rows": 3 }, model: { value: _vm.form.observation, callback: function($$v) {
    _vm.$set(_vm.form, "observation", $$v);
  }, expression: "form.observation" } }), _vm.errors.observation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.observation[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-1" }, [_c("div", { staticClass: "col-lg-6 pb-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.supplier_id } }, [_c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v(" Proveedor ")]), _c("el-select", { attrs: { "filterable": "", "remote": "", "clearable": "", "placeholder": "Buscar por nombre o RUC", "remote-method": _vm.searchSuppliers, "loading": _vm.loading_suppliers }, on: { "change": _vm.changeSupplier }, model: { value: _vm.form.supplier_id, callback: function($$v) {
    _vm.$set(_vm.form, "supplier_id", $$v);
  }, expression: "form.supplier_id" } }, _vm._l(_vm.suppliers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.supplier_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.supplier_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6 pb-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Compra (opcional)")]), _c("el-select", { attrs: { "filterable": "", "clearable": "", "disabled": !_vm.form.supplier_id, "loading": _vm.loading_purchases, "placeholder": "Compra de la que sale la devolución" }, model: { value: _vm.form.purchase_id, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_id", $$v);
  }, expression: "form.purchase_id" } }, _vm._l(_vm.purchases, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.purchase_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_id[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _vm.form.items.length > 0 ? _c("tbody", [_vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.item.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.item.unit_type_id))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.quantity))]), _c("td", { staticClass: "text-end" }, _vm._l(row.lots_group, function(lg, index2) {
      return _c("div", { key: index2 }, [_vm._v(_vm._s(lg.code))]);
    }), 0), _c("td", { staticClass: "text-end" }, _vm._l(row.lots_group, function(lg, index2) {
      return _c("div", { key: index2 }, [_vm._v(_vm._s(lg.date_of_due))]);
    }), 0), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _vm._m(1)], 2) : _vm._e()])])]), _c("div", { staticClass: "col-lg-12 col-md-6 d-flex align-items-end" }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAddItem = true;
  } } }, [_vm._v("+ Agregar Producto ")])])])])]), _c("div", { staticClass: "form-actions footer-card-default text-end mt-4 px-4 py-3" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Generar ")]) : _vm._e()], 1)])])]) : _vm._e(), _c("devolution-form-item", { attrs: { "showDialog": _vm.showDialogAddItem }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "add": _vm.addRow } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", { staticClass: "table-titles-default" }, [_c("th", [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-center font-weight-bold" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-end font-weight-bold" }, [_vm._v("Cantidad")]), _c("th", { staticClass: "text-end font-weight-bold" }, [_vm._v("Lote")]), _c("th", { staticClass: "text-end font-weight-bold" }, [_vm._v("F. Vencimiento")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("tr", [_c("td", { attrs: { "colspan": "7" } })]);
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
