import "./bus-f892e227.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import "./vue.esm-79369350.js";
const form_vue_vue_type_style_index_0_scoped_e396af60_lang = "";
const _sfc_main$1 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      account_types: [],
      headers: headers_token,
      loading_submit: false,
      titleDialog: null,
      resource: "bank_accounts",
      errors: {},
      form: {},
      banks: [],
      currency_types: [],
      establishments: [],
      select_establishment_bank_account: false
    };
  },
  async created() {
    this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.banks = response.data.banks;
      this.account_types = response.data.account_types;
      this.currency_types = response.data.currency_types;
      this.establishments = response.data.establishments;
      this.select_establishment_bank_account = response.data.select_establishment_bank_account;
    });
  },
  computed: {
    selectedType() {
      return this.account_types.find((type) => type.id === this.form.type);
    },
    // La tarjeta de la empresa no guarda dinero propio: lo que hay ahi
    // es lo consumido pendiente de liquidar, y se cuadra contra el
    // estado de cuenta.
    hasBalance() {
      const type = this.selectedType;
      return type ? type.has_balance !== false : true;
    },
    initials() {
      const words = (this.form.description || "").trim().split(/\s+/);
      return words.length > 1 ? (words[0][0] + words[1][0]).toUpperCase() : (this.form.description || "").substring(0, 2).toUpperCase();
    }
  },
  methods: {
    onLogoUploaded(response) {
      if (response.success) {
        this.$set(this.form, "logo_url", response.logo_url);
        this.$message.success(response.message);
        this.$eventHub.$emit("reloadData");
      } else {
        this.$message.error("No se pudo subir el logotipo");
      }
    },
    onTypeChange() {
      if (this.form.type !== "bank")
        this.form.bank_id = null;
      if (this.form.type !== "bank" && this.form.type !== "wallet") {
        this.form.show_in_documents = false;
      }
      if (!this.hasBalance)
        this.form.initial_balance = 0;
      const type = this.selectedType;
      if (type) {
        this.form.receives_income = type.receives_income;
        this.form.allows_payments = type.allows_payments;
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        type: "bank",
        id: null,
        bank_id: null,
        description: null,
        number: null,
        currency_type_id: null,
        cci: null,
        initial_balance: 0,
        show_in_documents: false,
        establishment_id: null,
        select_establishment_bank_account: false,
        receives_income: true,
        allows_payments: true
      };
    },
    async create() {
      this.titleDialog = this.recordId ? "Editar Cuenta Bancaria" : "Nueva Cuenta Bancaria";
      if (this.recordId) {
        await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        });
      } else {
        this.setDefaultCurrency();
      }
      this.setData();
    },
    setDefaultCurrency() {
      const soles = this.currency_types.find((c) => c.id === "PEN");
      if (soles) {
        this.form.currency_type_id = "PEN";
      } else if (this.currency_types.length) {
        this.form.currency_type_id = this.currency_types[0].id;
      }
    },
    setData() {
      this.form.select_establishment_bank_account = this.select_establishment_bank_account;
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.type } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de cuenta")]), _c("el-select", { on: { "change": _vm.onTypeChange }, model: { value: _vm.form.type, callback: function($$v) {
    _vm.$set(_vm.form, "type", $$v);
  }, expression: "form.type" } }, _vm._l(_vm.account_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.type[0]) } }) : _vm._e()], 1)]), _vm.form.type === "bank" ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.bank_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Banco")]), _c("el-select", { model: { value: _vm.form.bank_id, callback: function($$v) {
    _vm.$set(_vm.form, "bank_id", $$v);
  }, expression: "form.bank_id" } }, _vm._l(_vm.banks, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.bank_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.bank_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número")]), _c("el-input", { model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.cci } }, [_c("label", { staticClass: "control-label" }, [_vm._v("CCI")]), _c("el-input", { model: { value: _vm.form.cci, callback: function($$v) {
    _vm.$set(_vm.form, "cci", $$v);
  }, expression: "form.cci" } }), _vm.errors.cci ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.cci[0]) } }) : _vm._e()], 1)]), _vm.hasBalance ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.initial_balance } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Saldo inicial")]), _c("el-input", { model: { value: _vm.form.initial_balance, callback: function($$v) {
    _vm.$set(_vm.form, "initial_balance", $$v);
  }, expression: "form.initial_balance" } }), _vm.errors.initial_balance ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.initial_balance[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("¿Para qué se usa?")]), _c("div", { staticClass: "d-flex gap-4" }, [_c("el-checkbox", { model: { value: _vm.form.receives_income, callback: function($$v) {
    _vm.$set(_vm.form, "receives_income", $$v);
  }, expression: "form.receives_income" } }, [_vm._v("Recibe cobros")]), _c("el-checkbox", { model: { value: _vm.form.allows_payments, callback: function($$v) {
    _vm.$set(_vm.form, "allows_payments", $$v);
  }, expression: "form.allows_payments" } }, [_vm._v("Permite pagos")])], 1)])]), _vm.form.type === "bank" || _vm.form.type === "wallet" ? _c("div", { staticClass: "col-md-8 form-group mt-3" }, [_c("el-switch", { model: { value: _vm.form.show_in_documents, callback: function($$v) {
    _vm.$set(_vm.form, "show_in_documents", $$v);
  }, expression: "form.show_in_documents" } }), _c("label", { staticClass: "ms-2" }, [_vm._v("Visualizar en el pdf al generar comprobantes")])], 1) : _vm._e(), _vm.establishments.length > 1 ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sucursal")]), _c("el-select", { attrs: { "clearable": "", "placeholder": "Todas las sucursales" }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.establishment_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.recordId ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Logotipo")]), _c("div", { staticClass: "d-flex align-items-center gap-3" }, [_vm.form.logo_url ? _c("img", { staticClass: "destination-logo", attrs: { "src": _vm.form.logo_url, "alt": "" } }) : _c("span", { staticClass: "destination-monogram" }, [_vm._v(_vm._s(_vm.initials))]), _c("el-upload", { attrs: { "action": `/${_vm.resource}/logo/${_vm.recordId}`, "headers": _vm.headers, "show-file-list": false, "on-success": _vm.onLogoUploaded, "accept": "image/*" } }, [_c("el-button", { attrs: { "size": "small" } }, [_vm._v("Subir logotipo")])], 1)], 1)])]) : _vm._e()])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "e396af60",
  null,
  null
);
const BankAccountsForm = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_a656579f_lang = "";
const _sfc_main = {
  mixins: [deletable],
  props: ["typeUser"],
  components: { BankAccountsForm },
  data() {
    return {
      showDialog: false,
      resource: "bank_accounts",
      recordId: null,
      records: []
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.getData();
  },
  methods: {
    getData() {
      this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data.data;
      });
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", [_c("td", [_vm._v(_vm._s(index2 + 1))]), _c("td", [_c("div", { staticClass: "d-flex align-items-center gap-2" }, [row.logo_url ? _c("img", { staticClass: "destination-logo", attrs: { "src": row.logo_url, "alt": "" } }) : _c("span", { staticClass: "destination-monogram", style: { backgroundColor: row.monogram_color } }, [_vm._v(_vm._s(row.initials))]), _c("span", [_vm._v(_vm._s(row.description))])])]), _c("td", [_vm._v(_vm._s(row.type_label))]), _c("td", [_vm._v(_vm._s(row.uses_label))]), _c("td", [_vm._v(_vm._s(row.establishment_label))]), _c("td", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.reconciles_with))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.number))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _vm.typeUser === "admin" ? [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])] : _vm._e()], 2)]);
  }), 0)])])]), _c("bank-accounts-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Destinos y orígenes de dinero ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Tipo")]), _c("th", [_vm._v("Uso")]), _c("th", [_vm._v("Sucursal")]), _c("th", [_vm._v("Dónde se cuadra")]), _c("th", { staticClass: "text-end" }, [_vm._v("Número")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "a656579f",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
