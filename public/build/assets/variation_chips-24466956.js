import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const variation_chips_vue_vue_type_style_index_0_scoped_111edb7c_lang = "";
const _sfc_main = {
  props: {
    attributes: {
      type: Array,
      default: () => []
    },
    code: {
      type: String,
      default: null
    },
    barcode: {
      type: String,
      default: null
    }
  },
  methods: {
    label(attribute) {
      if (attribute.color || !attribute.variable) {
        return attribute.value;
      }
      return `${attribute.variable} ${attribute.value}`;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.attributes.length || _vm.code ? _c("span", { staticClass: "variation-chips" }, [_vm._l(_vm.attributes, function(attribute, index) {
    return _c("span", { key: index, staticClass: "variation-chip" }, [attribute.color ? _c("span", { staticClass: "variation-chip__dot", style: { background: attribute.color } }) : _vm._e(), _vm._v(" " + _vm._s(_vm.label(attribute)) + " ")]);
  }), _vm.code ? _c("small", { staticClass: "variation-chips__code text-muted" }, [_vm._v(" " + _vm._s(_vm.code)), _vm.barcode ? [_vm._v(" · " + _vm._s(_vm.barcode))] : _vm._e()], 2) : _vm._e()], 2) : _vm._e();
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "111edb7c",
  null,
  null
);
const VariationChips = __component__.exports;
export {
  VariationChips as V
};
