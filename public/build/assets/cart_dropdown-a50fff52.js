import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      records: []
    };
  },
  created() {
    console.log("cargado");
  },
  methods: {
    //getData() {}
  }
};
var _sfc_render = function render() {
  var _vm = this;
  _vm._self._c;
  return _vm._m(0);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "dropdown-cart-products" }, [_c("div", { staticClass: "product" }, [_c("div", { staticClass: "product-details" }, [_c("h4", { staticClass: "product-title" }, [_c("a", { attrs: { "href": "product.html" } }, [_vm._v("Woman Ring")])]), _c("span", { staticClass: "cart-product-info" }, [_c("span", { staticClass: "cart-product-qty" }, [_vm._v("1")]), _vm._v(" x $99.00 ")])]), _c("figure", { staticClass: "product-image-container" }, [_c("a", { staticClass: "product-image", attrs: { "href": "product.html" } }, [_c("img", { attrs: { "alt": "product" } })]), _c("a", { staticClass: "btn-remove", attrs: { "href": "#", "title": "Remove Product" } }, [_c("i", { staticClass: "icon-cancel" })])])])]);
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
const cart_dropdown = __component__.exports;
export {
  cart_dropdown as default
};
