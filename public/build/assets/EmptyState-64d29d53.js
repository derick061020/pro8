import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const EmptyState_vue_vue_type_style_index_0_scoped_2d747df2_lang = "";
const _sfc_main = {
  name: "EmptyState",
  props: {
    message: {
      type: String,
      default: "No hay datos disponibles"
    }
  },
  computed: {
    formattedMessage() {
      return this.message.replace(/-/g, " ");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "empty-state-container" }, [_c("div", { staticClass: "empty-state-icon" }, [_c("svg", { staticClass: "icon-cloud-exclamation", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "64", "height": "64", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M15 18.004h-8.343c-2.572 -.004 -4.657 -2.011 -4.657 -4.487c0 -2.475 2.085 -4.482 4.657 -4.482c.393 -1.762 1.794 -3.2 3.675 -3.773c1.88 -.572 3.956 -.193 5.444 1c1.488 1.19 2.162 3.007 1.77 4.769h.99c1.374 0 2.562 .805 3.121 1.972" } }), _c("path", { attrs: { "d": "M19 16v3" } }), _c("path", { attrs: { "d": "M19 22v.01" } })])]), _c("div", { staticClass: "empty-state-message" }, [_vm._v(" " + _vm._s(_vm.formattedMessage) + " ")])]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "2d747df2",
  null,
  null
);
const EmptyState = __component__.exports;
export {
  EmptyState as default
};
