import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      loading_submit: false,
      resource: "inventories/configuration",
      errors: {},
      form: {}
    };
  },
  async created() {
    await this.initForm();
    await this.getRecord();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        stock_control: false,
        inventory_review: false,
        validate_stock_add_item: false
      };
    },
    async getRecord() {
      await this.$http.get(`/${this.resource}/record`).then((response) => {
        if (response.data !== "")
          this.form = response.data.data;
      });
    },
    changeStockControl() {
      if (!this.form.stock_control) {
        this.form.validate_stock_add_item = false;
      }
      this.submit();
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
          this.getRecord();
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card tab-content tab-content-default row-new" }, [_c("div", { staticClass: "card-body invoice p-3" }, [_c("form", { attrs: { "autocomplete": "off" } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Venta con restricción de stock "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Valida el stock de los productos al finalizar la transacción", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock_control } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.changeStockControl }, model: { value: _vm.form.stock_control, callback: function($$v) {
    _vm.$set(_vm.form, "stock_control", $$v);
  }, expression: "form.stock_control" } }), _vm.errors.stock_control ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock_control[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Generar automáticamente codigo interno del producto")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.generate_internal_id } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.generate_internal_id, callback: function($$v) {
    _vm.$set(_vm.form, "generate_internal_id", $$v);
  }, expression: "form.generate_internal_id" } }), _vm.errors.generate_internal_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.generate_internal_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Revisión de inventario "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Revisión del inventario del sistema con el escaneado/registrado de forma manual - Disponible en módulo Inventario", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.inventory_review } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.inventory_review, callback: function($$v) {
    _vm.$set(_vm.form, "inventory_review", $$v);
  }, expression: "form.inventory_review" } }), _vm.errors.inventory_review ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.inventory_review[0]) } }) : _vm._e()], 1)]), _vm.form.stock_control ? _c("div", { staticClass: "col-md-6 mt-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Validar stock al agregar producto "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en Nuevo CPE", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.validate_stock_add_item } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.validate_stock_add_item, callback: function($$v) {
    _vm.$set(_vm.form, "validate_stock_add_item", $$v);
  }, expression: "form.validate_stock_add_item" } }), _vm.errors.validate_stock_add_item ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.validate_stock_add_item[0]) } }) : _vm._e()], 1)]) : _vm._e()])])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Configuraciones ")])])])]);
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
