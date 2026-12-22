import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: [
    "form"
  ],
  computed: {
    ...mapState([
      "colors",
      "CatItemSize",
      "CatItemUnitsPerPackage",
      "CatItemMoldProperty",
      "CatItemUnitBusiness",
      "CatItemStatus",
      "CatItemPackageMeasurement",
      "CatItemMoldCavity",
      "CatItemProductFamily",
      "config"
    ]),
    canShowExtraData: function() {
      if (this.config && this.config.show_extra_info_to_item !== void 0) {
        return this.config.show_extra_info_to_item;
      }
      return false;
    }
  },
  data() {
    return {
      errors: {}
    };
  },
  created() {
    this.loadConfiguration();
  },
  mounted() {
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    close() {
      this.$emit("update:form", this.form);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.canShowExtraData ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_vm.CatItemSize.length > 0 ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tamaños")]), _c("el-select", { attrs: { "multiple": true }, model: { value: _vm.form.CatItemSize, callback: function($$v) {
    _vm.$set(_vm.form, "CatItemSize", $$v);
  }, expression: "form.CatItemSize" } }, _vm._l(_vm.CatItemSize, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1) : _c("div", { staticClass: "row col-12" }, [_vm._v(" No hay Tamaños, puedes gestionarlos en "), _c("a", { attrs: { "href": `/extra_info_items/item-size` } }, [_vm._v("Pagina de propiedades")])])]), _c("div", { staticClass: "col-md-4" }, [_vm.colors.length > 0 ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Colores")]), _c("el-select", { attrs: { "multiple": true }, model: { value: _vm.form.colors, callback: function($$v) {
    _vm.$set(_vm.form, "colors", $$v);
  }, expression: "form.colors" } }, _vm._l(_vm.colors, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1) : _c("div", { staticClass: "row col-12" }, [_vm._v(" No hay colores, puedes gestionarlos en "), _c("a", { attrs: { "href": `/extra_info_items/colors` } }, [_vm._v("Pagina de propiedades")])])]), _c("div", { staticClass: "col-md-4" }, [_vm.CatItemUnitsPerPackage.length > 0 ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad de unidades por empaque")]), _c("el-select", { attrs: { "multiple": true }, model: { value: _vm.form.CatItemUnitsPerPackage, callback: function($$v) {
    _vm.$set(_vm.form, "CatItemUnitsPerPackage", $$v);
  }, expression: "form.CatItemUnitsPerPackage" } }, _vm._l(_vm.CatItemUnitsPerPackage, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1) : _c("div", { staticClass: "row col-12" }, [_vm._v(" No hay Unidades por empaque, puedes gestionarlos en "), _c("a", { attrs: { "href": `/extra_info_items/item-units-per-package` } }, [_vm._v("Pagina de propiedades")])])]), _c("div", { staticClass: "col-md-4" }, [_vm.CatItemMoldProperty.length > 0 ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Propiedades del molde")]), _c("el-select", { attrs: { "multiple": true }, model: { value: _vm.form.CatItemMoldProperty, callback: function($$v) {
    _vm.$set(_vm.form, "CatItemMoldProperty", $$v);
  }, expression: "form.CatItemMoldProperty" } }, _vm._l(_vm.CatItemMoldProperty, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1) : _c("div", { staticClass: "row col-12" }, [_vm._v(" No hay propiedades de molde, puedes gestionarlos en "), _c("a", { attrs: { "href": `/extra_info_items/item-mold-property` } }, [_vm._v("Pagina de propiedades")])])]), _c("div", { staticClass: "col-md-4" }, [_vm.CatItemUnitBusiness.length > 0 ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Unidades de negocio")]), _c("el-select", { attrs: { "multiple": true }, model: { value: _vm.form.CatItemUnitBusiness, callback: function($$v) {
    _vm.$set(_vm.form, "CatItemUnitBusiness", $$v);
  }, expression: "form.CatItemUnitBusiness" } }, _vm._l(_vm.CatItemUnitBusiness, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1) : _c("div", { staticClass: "row col-12" }, [_vm._v(" No hay Unidades de negocio, puedes gestionarlos en "), _c("a", { attrs: { "href": `/extra_info_items/item-units-business` } }, [_vm._v("Pagina de propiedades")])])]), _c("div", { staticClass: "col-md-4" }, [_vm.CatItemStatus.length > 0 ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Status del item")]), _c("el-select", { attrs: { "multiple": true }, model: { value: _vm.form.CatItemStatus, callback: function($$v) {
    _vm.$set(_vm.form, "CatItemStatus", $$v);
  }, expression: "form.CatItemStatus" } }, _vm._l(_vm.CatItemStatus, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1) : _c("div", { staticClass: "row col-12" }, [_vm._v(" No hay Status, puedes gestionarlos en "), _c("a", { attrs: { "href": `/extra_info_items/item-status` } }, [_vm._v("Pagina de propiedades")])])]), _c("div", { staticClass: "col-md-4" }, [_vm.CatItemPackageMeasurement.length > 0 ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Unidades de medida")]), _c("el-select", { attrs: { "multiple": true }, model: { value: _vm.form.CatItemPackageMeasurement, callback: function($$v) {
    _vm.$set(_vm.form, "CatItemPackageMeasurement", $$v);
  }, expression: "form.CatItemPackageMeasurement" } }, _vm._l(_vm.CatItemPackageMeasurement, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1) : _c("div", { staticClass: "row col-12" }, [_vm._v(" No hay Unidades de medida, puedes gestionarlos en "), _c("a", { attrs: { "href": `/extra_info_items/item-package-measurements` } }, [_vm._v("Pagina de propiedades")])])]), _c("div", { staticClass: "col-md-4" }, [_vm.CatItemMoldCavity.length > 0 ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cavidades del molde")]), _c("el-select", { attrs: { "multiple": true }, model: { value: _vm.form.CatItemMoldCavity, callback: function($$v) {
    _vm.$set(_vm.form, "CatItemMoldCavity", $$v);
  }, expression: "form.CatItemMoldCavity" } }, _vm._l(_vm.CatItemMoldCavity, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1) : _c("div", { staticClass: "row col-12" }, [_vm._v(" No hay Cavidades del molde, puedes gestionarlos en "), _c("a", { attrs: { "href": `/extra_info_items/item-mold-cavities` } }, [_vm._v("Pagina de propiedades")])])]), _c("div", { staticClass: "col-md-4" }, [_vm.CatItemProductFamily.length > 0 ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Familia de productos")]), _c("el-select", { attrs: { "multiple": true }, model: { value: _vm.form.CatItemProductFamily, callback: function($$v) {
    _vm.$set(_vm.form, "CatItemProductFamily", $$v);
  }, expression: "form.CatItemProductFamily" } }, _vm._l(_vm.CatItemProductFamily, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1) : _c("div", { staticClass: "row col-12" }, [_vm._v(" No hay Familia de productos, puedes gestionarlos en "), _c("a", { attrs: { "href": `/extra_info_items/item-prodcut-family` } }, [_vm._v("Pagina de propiedades")])])])]) : _vm._e();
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
const ExtraInfo = __component__.exports;
export {
  ExtraInfo as E
};
