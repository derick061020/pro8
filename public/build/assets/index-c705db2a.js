import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  data() {
    return {
      loading_submit: false,
      // headers: headers_token,
      resource: "ecommerce",
      errors: {},
      form: {},
      soap_sends: [],
      soap_types: []
    };
  },
  async created() {
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        let data = response.data.data;
        let preferences = { show_description: 1, show_stock: 0, only_available_products: 0, full_width_banner: 0 };
        if (data.preferences) {
          const prefs = typeof data.preferences === "string" ? JSON.parse(data.preferences) : data.preferences;
          preferences = prefs;
        }
        this.form = {
          id: data.id,
          color_ecommerce: data.color_ecommerce,
          show_description: parseInt(preferences.show_description) || 0,
          show_stock: parseInt(preferences.show_stock) || 0,
          only_available_products: parseInt(preferences.only_available_products) || 0,
          full_width_banner: parseInt(preferences.full_width_banner) || 0
        };
      } else {
        this.initForm();
      }
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        color_ecommerce: null,
        show_description: 1,
        show_stock: 0,
        only_available_products: 0,
        full_width_banner: 0
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/configuration_color`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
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
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-6 col-md-12 0" }, [_c("div", { staticClass: "card card-config" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group form-modern", class: { "has-danger": _vm.errors.script_paypal } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Color Principal de la Tienda ")]), _c("el-color-picker", { staticClass: "col-12 px-0", attrs: { "size": "medium" }, model: { value: _vm.form.color_ecommerce, callback: function($$v) {
    _vm.$set(_vm.form, "color_ecommerce", $$v);
  }, expression: "form.color_ecommerce" } })], 1)]), _c("div", { staticClass: "col-12 mt-3 mb-0" }, [_c("h5", { staticClass: "mb-3 text-muted" }, [_vm._v("Preferencias del Banner Principal")]), _c("div", { staticClass: "form-group form-modern mb-3" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0 }, model: { value: _vm.form.full_width_banner, callback: function($$v) {
    _vm.$set(_vm.form, "full_width_banner", $$v);
  }, expression: "form.full_width_banner" } }), _c("label", { staticClass: "ms-2 mb-0" }, [_vm._v("Activar ancho completo del banner")]), _c("small", { staticClass: "d-block text-muted ms-5", staticStyle: { "padding": "0 !important", "line-height": "1.5" } }, [_vm._v("Las imágenes del carrusel ocuparán el 100% del ancho de la pantalla. Aseguresé que sus imágenes tenga la proporción 5:2 ")])], 1)]), _c("div", { staticClass: "col-12 my-3" }, [_c("h5", { staticClass: "mb-3 text-muted" }, [_vm._v("Preferencias de Visualización")]), _c("div", { staticClass: "form-group form-modern mb-3" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0 }, model: { value: _vm.form.show_description, callback: function($$v) {
    _vm.$set(_vm.form, "show_description", $$v);
  }, expression: "form.show_description" } }), _c("label", { staticClass: "ms-2 mb-0" }, [_vm._v("Mostrar descripción del producto")]), _c("small", { staticClass: "d-block text-muted ms-5", staticStyle: { "padding": "0 !important", "line-height": "1.5" } }, [_vm._v("Muestra el nombre adicional o descripción corta debajo del título del producto")])], 1), _c("div", { staticClass: "form-group form-modern mb-3" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0 }, model: { value: _vm.form.show_stock, callback: function($$v) {
    _vm.$set(_vm.form, "show_stock", $$v);
  }, expression: "form.show_stock" } }), _c("label", { staticClass: "ms-2 mb-0" }, [_vm._v("Mostrar stock disponible")]), _c("small", { staticClass: "d-block text-muted ms-5", staticStyle: { "padding": "0 !important", "line-height": "1.5" } }, [_vm._v("Muestra la cantidad disponible en inventario de cada producto")])], 1), _c("div", { staticClass: "form-group form-modern mb-3" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0 }, model: { value: _vm.form.only_available_products, callback: function($$v) {
    _vm.$set(_vm.form, "only_available_products", $$v);
  }, expression: "form.only_available_products" } }), _c("label", { staticClass: "ms-2 mb-0" }, [_vm._v("Ocultar productos sin stock")]), _c("small", { staticClass: "d-block text-muted ms-5", staticStyle: { "padding": "0 !important", "line-height": "1.5" } }, [_vm._v("Los productos agotados no aparecerán en el catálogo de la tienda")])], 1)])])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Configuración de Tienda Virtual y Restaurante")])]);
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
const index = __component__.exports;
export {
  index as default
};
