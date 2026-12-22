import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "external", "input_item"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "fixed-asset/items",
      errors: {},
      form: {},
      unit_types: [],
      currency_types: [],
      system_isc_types: [],
      affectation_igv_types: [],
      decimal_quantity: 2
    };
  },
  watch: {
    input_item(newVal) {
      if (newVal && !this.recordId) {
        this.form.name = newVal;
      }
    }
  },
  async created() {
    await this.initForm();
    await this.loadDecimalQuantity();
    await this.reloadTables();
    this.$eventHub.$on("reloadTables", () => {
      this.reloadTables();
    });
  },
  methods: {
    async loadDecimalQuantity() {
      try {
        const response = await this.$http.get("/configurations/record");
        const decimalQuantity = response.data.data.decimal_quantity;
        this.decimal_quantity = parseInt(decimalQuantity || 2);
      } catch (error) {
        this.decimal_quantity = 2;
      }
    },
    formatDecimal(value) {
      if (value === void 0 || value === null || value === "")
        return "";
      const stringValue = value.toString();
      const prefix = stringValue.replace(/[0-9.,\-\s]/g, "");
      const cleanValue = stringValue.replace(/[^0-9.\-]/g, "");
      const number = Number(cleanValue);
      if (isNaN(number))
        return value;
      return `${prefix ? prefix + " " : ""}${number.toLocaleString("en-US", { minimumFractionDigits: this.decimal_quantity, maximumFractionDigits: this.decimal_quantity })}`;
    },
    async reloadTables() {
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.unit_types = response.data.unit_types;
        this.currency_types = response.data.currency_types;
        this.affectation_igv_types = response.data.affectation_igv_types;
        this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
      });
    },
    initForm() {
      this.loading_submit = false, this.errors = {};
      this.form = {
        id: null,
        item_type_id: "01",
        internal_id: null,
        description: null,
        name: null,
        unit_type_id: "NIU",
        currency_type_id: "PEN",
        purchase_unit_price: 0,
        purchase_affectation_igv_type_id: null
      };
    },
    resetForm() {
      this.initForm();
      this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Ítem" : "Nuevo Ítem";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.form.purchase_unit_price = this.form.purchase_unit_price ? this.formatDecimal(this.form.purchase_unit_price) : 0;
        });
      } else if (this.input_item) {
        this.form.name = this.input_item;
      }
    },
    loadRecord() {
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.form.purchase_unit_price = this.form.purchase_unit_price ? this.formatDecimal(this.form.purchase_unit_price) : 0;
        });
      }
    },
    async submit() {
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          if (this.external) {
            this.$eventHub.$emit("reloadDataFixedAssetItems", response.data.id);
          } else {
            this.$eventHub.$emit("reloadData");
          }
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
      this.resetForm();
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "width": "65%", "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "append-to-body": "", "top": "7vh" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre"), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación (Compra)")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.purchase_affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_affectation_igv_type_id", $$v);
  }, expression: "form.purchase_affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.purchase_affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_affectation_igv_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-9" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { attrs: { "dusk": "description" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Unidad")]), _c("el-select", { attrs: { "dusk": "unit_type_id" }, model: { value: _vm.form.unit_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_id", $$v);
  }, expression: "form.unit_type_id" } }, _vm._l(_vm.unit_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.internal_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código Interno "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Código interno de la empresa para el control de sus ítems", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "dusk": "internal_id" }, model: { value: _vm.form.internal_id, callback: function($$v) {
    _vm.$set(_vm.form, "internal_id", $$v);
  }, expression: "form.internal_id" } }), _vm.errors.internal_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.internal_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario (Compra)")]), _c("el-input", { attrs: { "dusk": "purchase_unit_price" }, model: { value: _vm.form.purchase_unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_unit_price", $$v);
  }, expression: "form.purchase_unit_price" } }), _vm.errors.purchase_unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_unit_price[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { attrs: { "dusk": "currency_type_id" }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns = [];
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
const FaItemForm = __component__.exports;
export {
  FaItemForm as F
};
