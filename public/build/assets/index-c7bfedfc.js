import { d as draggable } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const form_vue_vue_type_style_index_0_scoped_9cf2011c_lang = "";
const _sfc_main$1 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      all_accounts: [],
      headers: headers_token,
      loading_submit: false,
      titleDialog: null,
      is_credit_text: [
        {
          "id": 0,
          "name": "Contado"
        },
        {
          "id": 1,
          "name": "Crédito"
        }
      ],
      resource: "payment-method-types",
      errors: {},
      form: {},
      options: []
    };
  },
  created() {
    this.initForm();
    this.$http.get("/bank_accounts/records").then((response) => {
      this.all_accounts = response.data.data.map((row) => ({
        id: row.id,
        type: row.type,
        receives_income: row.receives_income !== false,
        allows_payments: row.allows_payments !== false,
        description: row.type === "bank" ? `${row.bank_description} - ${row.description}` : row.description
      }));
    });
  },
  computed: {
    // Solo las cuentas que sirven para todo lo marcado.
    accounts() {
      return this.all_accounts.filter((account) => (!this.form.use_for_income || account.receives_income) && (!this.form.use_for_expense || account.allows_payments));
    },
    accountTypes() {
      return [
        { value: "type:bank", label: "Cualquier banco", income: true, expense: true },
        { value: "type:wallet", label: "Cualquier billetera", income: true, expense: true },
        { value: "type:gateway", label: "Cualquier pasarela", income: true, expense: false },
        { value: "type:card", label: "Cualquier tarjeta de la empresa", income: false, expense: true }
      ].filter((type) => (!this.form.use_for_income || type.income) && (!this.form.use_for_expense || type.expense));
    },
    accountLabel() {
      if (this.form.use_for_income && this.form.use_for_expense)
        return "¿Qué cuenta usa para cobrar y pagar?";
      return this.form.use_for_expense ? "¿De dónde sale este pago?" : "¿A dónde va este cobro?";
    },
    askLabel() {
      if (this.form.use_for_income && this.form.use_for_expense)
        return "Preguntar al registrar";
      return this.form.use_for_expense ? "Preguntar al pagar" : "Preguntar al cobrar";
    }
  },
  watch: {
    // Si la cuenta elegida deja de servir para lo marcado, se vuelve a preguntar.
    "form.use_for_income"() {
      this.resetInvalidAccount();
    },
    "form.use_for_expense"() {
      this.resetInvalidAccount();
    }
  },
  methods: {
    resetInvalidAccount() {
      const rule = this.form.destination_rule || "any";
      if (rule.startsWith("type:") && !this.accountTypes.some((type) => type.value === rule)) {
        this.form.destination_rule = "any";
      }
      if (rule.startsWith("account:")) {
        const id = Number(rule.split(":")[1]);
        const known = this.all_accounts.some((account) => account.id === id);
        if (known && !this.accounts.some((account) => account.id === id)) {
          this.form.destination_rule = "any";
        }
      }
    },
    onLogoUploaded(response) {
      if (response.success) {
        this.$set(this.form, "logo_url", response.logo_url);
        this.$message.success(response.message);
        this.$eventHub.$emit("reloadData");
      } else {
        this.$message.error("No se pudo subir el logotipo");
      }
    },
    onDrawerChange() {
      if (this.form.goes_to_cash_drawer) {
        this.form.destination_rule = "any";
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        description: null,
        is_credit: 0,
        number_days: 0,
        // Solo el efectivo entra a la caja; el resto se cuadra fuera.
        goes_to_cash_drawer: true,
        destination_rule: "any",
        // Lo habitual es cobrar; pagar se marca a proposito.
        use_for_income: true,
        use_for_expense: false
      };
    },
    create() {
      this.titleDialog = this.recordId ? "Editar método de pago" : "Nuevo método de pago";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data;
        });
      }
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
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.is_credit } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de pago")]), _c("el-select", { attrs: { "clearable": "", "placeholder": "" }, model: { value: _vm.form.is_credit, callback: function($$v) {
    _vm.$set(_vm.form, "is_credit", $$v);
  }, expression: "form.is_credit" } }, _vm._l(_vm.is_credit_text, function(of) {
    return _c("el-option", { key: of.id, attrs: { "value": of.id, "label": of.name } });
  }), 1), _vm.errors.is_credit ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.is_credit[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.form.is_credit, expression: "!form.is_credit" }], staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("¿Para qué se usa?")]), _c("div", { staticClass: "d-flex gap-4" }, [_c("el-checkbox", { model: { value: _vm.form.use_for_income, callback: function($$v) {
    _vm.$set(_vm.form, "use_for_income", $$v);
  }, expression: "form.use_for_income" } }, [_vm._v("Para cobrar")]), _c("el-checkbox", { model: { value: _vm.form.use_for_expense, callback: function($$v) {
    _vm.$set(_vm.form, "use_for_expense", $$v);
  }, expression: "form.use_for_expense" } }, [_vm._v("Para pagar")])], 1)])]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.form.is_credit, expression: "!form.is_credit" }], staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("¿Entra a la caja?")]), _c("el-select", { on: { "change": _vm.onDrawerChange }, model: { value: _vm.form.goes_to_cash_drawer, callback: function($$v) {
    _vm.$set(_vm.form, "goes_to_cash_drawer", $$v);
  }, expression: "form.goes_to_cash_drawer" } }, [_c("el-option", { attrs: { "value": true, "label": "Sí, es efectivo" } }), _c("el-option", { attrs: { "value": false, "label": "No, llega a una cuenta" } })], 1)], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.form.is_credit && !_vm.form.goes_to_cash_drawer && (_vm.form.use_for_income || _vm.form.use_for_expense), expression: "!form.is_credit && !form.goes_to_cash_drawer && (form.use_for_income || form.use_for_expense)" }], staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(_vm._s(_vm.accountLabel))]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.destination_rule, callback: function($$v) {
    _vm.$set(_vm.form, "destination_rule", $$v);
  }, expression: "form.destination_rule" } }, [_c("el-option", { attrs: { "value": "any", "label": _vm.askLabel } }), _c("el-option-group", { attrs: { "label": "Cualquier cuenta de este tipo" } }, _vm._l(_vm.accountTypes, function(type) {
    return _c("el-option", { key: type.value, attrs: { "value": type.value, "label": type.label } });
  }), 1), _c("el-option-group", { attrs: { "label": "Una cuenta concreta" } }, _vm._l(_vm.accounts, function(account) {
    return _c("el-option", { key: account.id, attrs: { "value": `account:${account.id}`, "label": account.description } });
  }), 1)], 1)], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.is_credit, expression: "form.is_credit" }], staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de dias")]), _c("el-input", { attrs: { "maxlength": 3 }, model: { value: _vm.form.number_days, callback: function($$v) {
    _vm.$set(_vm.form, "number_days", $$v);
  }, expression: "form.number_days" } })], 1), _vm.recordId ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Logotipo")]), _c("div", { staticClass: "d-flex align-items-center gap-3" }, [_vm.form.logo_url ? _c("img", { staticClass: "method-logo", attrs: { "src": _vm.form.logo_url, "alt": "" } }) : _c("span", { staticClass: "method-monogram", style: { backgroundColor: _vm.form.monogram_color } }, [_vm._v(_vm._s(_vm.form.initials))]), _c("el-upload", { attrs: { "action": `/${_vm.resource}/logo/${_vm.recordId}`, "headers": _vm.headers, "show-file-list": false, "on-success": _vm.onLogoUploaded, "accept": "image/*" } }, [_c("el-button", { attrs: { "size": "small" } }, [_vm._v("Subir logotipo")])], 1)], 1)])]) : _vm._e()])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
  "9cf2011c",
  null,
  null
);
const PaymentMethodTypesForm = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_e643d33f_lang = "";
const _sfc_main = {
  mixins: [deletable],
  props: ["typeUser"],
  components: { PaymentMethodTypesForm, draggable },
  data() {
    return {
      showDialog: false,
      resource: "payment-method-types",
      recordId: null,
      records: [],
      isSorting: false
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.$eventHub.$on("paymentMethodTypesCreate", this.openCreate);
    this.getData();
  },
  beforeDestroy() {
    this.$eventHub.$off("paymentMethodTypesCreate", this.openCreate);
  },
  methods: {
    openCreate() {
      this.clickCreate();
    },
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
    },
    clickActive(row) {
      this.$http.post(`/${this.resource}/active`, row).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
          row.is_active = !row.is_active;
        }
      }).catch((error) => {
        this.$message.error("Error al actualizar");
      });
    },
    onRowReorder() {
      const ids = this.records.map((row) => row.id);
      this.isSorting = true;
      this.$http.post(`/${this.resource}/sort-order`, { ids }).then((response) => {
        if (response.data && response.data.success) {
          this.$message.success(response.data.message || "Orden actualizado con éxito");
        } else {
          this.$message.error(response.data.message || "No se pudo guardar el orden");
          this.getData();
        }
      }).catch(() => {
        this.$message.error("Error al actualizar el orden");
        this.getData();
      }).finally(() => {
        this.isSorting = false;
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center mb-2 px-1" }, [_c("small", { staticClass: "text-muted" }, [_c("i", { staticClass: "fa fa-info-circle me-1" }), _vm._v(" Arrastra las filas desde el icono "), _c("svg", { staticStyle: { "vertical-align": "-1px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "currentColor", "stroke": "none" } }, [_c("circle", { attrs: { "cx": "9", "cy": "5", "r": "1.5" } }), _c("circle", { attrs: { "cx": "9", "cy": "12", "r": "1.5" } }), _c("circle", { attrs: { "cx": "9", "cy": "19", "r": "1.5" } }), _c("circle", { attrs: { "cx": "15", "cy": "5", "r": "1.5" } }), _c("circle", { attrs: { "cx": "15", "cy": "12", "r": "1.5" } }), _c("circle", { attrs: { "cx": "15", "cy": "19", "r": "1.5" } })]), _vm._v(" para elegir el orden en que aparecerán al registrar pagos. ")])]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("draggable", { attrs: { "tag": "tbody", "handle": ".drag-handle", "animation": "150", "ghost-class": "sortable-ghost" }, on: { "change": _vm.onRowReorder }, model: { value: _vm.records, callback: function($$v) {
    _vm.records = $$v;
  }, expression: "records" } }, _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: row.id }, [_c("td", { staticClass: "text-nowrap" }, [_c("div", { staticClass: "d-flex align-items-center gap-2" }, [_c("span", { staticClass: "drag-handle", attrs: { "title": "Arrastrar para cambiar el orden" } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "currentColor", "stroke": "none" } }, [_c("circle", { attrs: { "cx": "9", "cy": "5", "r": "1.5" } }), _c("circle", { attrs: { "cx": "9", "cy": "12", "r": "1.5" } }), _c("circle", { attrs: { "cx": "9", "cy": "19", "r": "1.5" } }), _c("circle", { attrs: { "cx": "15", "cy": "5", "r": "1.5" } }), _c("circle", { attrs: { "cx": "15", "cy": "12", "r": "1.5" } }), _c("circle", { attrs: { "cx": "15", "cy": "19", "r": "1.5" } })])]), _c("span", { staticClass: "text-muted fw-semibold" }, [_vm._v(_vm._s(index2 + 1))])])]), _c("td", [_c("div", { staticClass: "d-flex align-items-center gap-2" }, [row.logo_url ? _c("img", { staticClass: "method-logo", attrs: { "src": row.logo_url, "alt": "" } }) : _c("span", { staticClass: "method-monogram", style: { backgroundColor: row.monogram_color } }, [_vm._v(_vm._s(row.initials))]), _c("span", [_vm._v(_vm._s(row.description))])])]), _c("td", [_vm._v(_vm._s(row.is_credit == 1 ? "Crédito" : "Contado"))]), _c("td", [_vm._v(_vm._s(row.uses_label))]), _c("td", [_vm._v(_vm._s(row.destination_label))]), _c("td", [_c("el-tooltip", { attrs: { "disabled": !row.has_no_use, "content": "Marca al menos un uso (cobrar o pagar) para activarlo", "placement": "top" } }, [_c("span", [_c("el-switch", { attrs: { "disabled": row.has_no_use }, on: { "change": function($event) {
      return _vm.clickActive(row);
    } }, model: { value: row.is_active, callback: function($$v) {
      _vm.$set(row, "is_active", $$v);
    }, expression: "row.is_active" } })], 1)])], 1), _c("td", { staticClass: "text-end" }, [row.show_actions ? [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _vm.typeUser === "admin" ? [row.can_delete ? _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()] : _vm._e()] : _vm._e()], 2)]);
  }), 0)], 1)])]), _c("payment-method-types-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "80px" } }, [_vm._v("#")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Condición de pago")]), _c("th", [_vm._v("Uso")]), _c("th", [_vm._v("Cuenta")]), _c("th", [_vm._v("Estado")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "e643d33f",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
