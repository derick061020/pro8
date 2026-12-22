import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main = {
  props: [
    "errors",
    "form"
  ],
  data() {
    return {};
  },
  created() {
    this.loadConfiguration();
  },
  computed: {
    ...mapState([
      "config"
    ])
  },
  methods: {
    submitConfigPurchase() {
      this.$emit("submitConfigPurchase");
    },
    ...mapActions([
      "loadConfiguration"
    ]),
    ChangeEnabledGlobalIgvToPurchase() {
      let conf = this.config.enabled_global_igv_to_purchase;
      this.$store.commit("setEnabledGlobalIgvToPurchase", conf);
      this.$emit("EmitChange", conf);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-12 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_vm._m(0), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Poder cambiar el IGV global de los items en la compra. ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_global_igv_to_purchase } }, [_c("el-switch", { on: { "change": _vm.ChangeEnabledGlobalIgvToPurchase }, model: { value: _vm.config.enabled_global_igv_to_purchase, callback: function($$v) {
    _vm.$set(_vm.config, "enabled_global_igv_to_purchase", $$v);
  }, expression: "config.enabled_global_igv_to_purchase" } }), _vm.errors.enabled_global_igv_to_purchase ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_global_igv_to_purchase[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Seleccionar por defecto "), _c("b", [_vm._v("Poder cambiar el IGV global de los items en la compra")]), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Solo aplica si la configuración 'Poder cambiar el IGV global de los items en la compra' se encuentra habilitada", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.checked_global_igv_to_purchase } }, [_c("el-switch", { on: { "change": _vm.submitConfigPurchase }, model: { value: _vm.form.checked_global_igv_to_purchase, callback: function($$v) {
    _vm.$set(_vm.form, "checked_global_igv_to_purchase", $$v);
  }, expression: "form.checked_global_igv_to_purchase" } }), _vm.errors.checked_global_igv_to_purchase ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.checked_global_igv_to_purchase[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Seleccionar por defecto "), _c("b", [_vm._v("Actualizar precio de compra")]), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en compras", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.checked_update_purchase_price } }, [_c("el-switch", { on: { "change": _vm.submitConfigPurchase }, model: { value: _vm.form.checked_update_purchase_price, callback: function($$v) {
    _vm.$set(_vm.form, "checked_update_purchase_price", $$v);
  }, expression: "form.checked_update_purchase_price" } }), _vm.errors.checked_update_purchase_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.checked_update_purchase_price[0]) } }) : _vm._e()], 1)]), _vm._e(), _c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar costo ponderado "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Al agregar un producto a la compra, muestra su costo ponderado", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_weighted_cost_purchase } }, [_c("el-switch", { on: { "change": _vm.submitConfigPurchase }, model: { value: _vm.form.show_weighted_cost_purchase, callback: function($$v) {
    _vm.$set(_vm.form, "show_weighted_cost_purchase", $$v);
  }, expression: "form.show_weighted_cost_purchase" } }), _vm.errors.show_weighted_cost_purchase ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_weighted_cost_purchase[0]) } }) : _vm._e()], 1)])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Configuración de Compras")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Reglas y valores por defecto al registrar una compra: IGV global, precio y moneda aplicados a los items. ")])])]);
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
const purchases = __component__.exports;
export {
  purchases as default
};
