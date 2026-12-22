import { h as hooks } from "./index-9013fab9.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const products_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: {
    "data_products": {
      required: true
    },
    "item_selected": {
      required: true
    },
    "data_d": {
      required: false,
      default: ""
    },
    "data_a": {
      required: false,
      default: ""
    }
  },
  data() {
    return {
      product: null,
      d: "",
      a: ""
    };
  },
  created() {
    this.product = this.item_selected ? parseInt(this.item_selected) : null;
    this.d = this.data_d != "" ? hooks(this.data_d) : "";
    this.a = this.data_a != "" ? hooks(this.data_a) : "";
  },
  methods: {
    getItemDescription(item) {
      return item.internal_id ? `${item.internal_id} - ${item.description}` : item.description;
    },
    setProduct() {
      this.$refs.item_selected.value = this.product;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "box m-custom" }, [_c("input", { ref: "item_selected", attrs: { "name": "item_selected", "type": "hidden", "id": "item_selected" } }), _c("div", { staticClass: "box-body no-padding m-custom row" }, [_c("div", { staticClass: "col-md-8 m-custom" }, [_c("div", [_c("span", [_vm._v("Producto")]), _c("el-select", { staticClass: "m-custom", attrs: { "filterable": "", "clearable": false, "placeholder": "Productos" }, on: { "change": _vm.setProduct }, model: { value: _vm.product, callback: function($$v) {
    _vm.product = $$v;
  }, expression: "product" } }, _vm._l(_vm.data_products, function(item) {
    return _c("el-option", { key: item.id, staticClass: "m-custom", attrs: { "label": _vm.getItemDescription(item), "value": item.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-2" }, [_c("div", {}, [_c("span", [_vm._v("Fecha inicio")]), _c("el-date-picker", { attrs: { "inline": true, "type": "date", "name": "d", "placeholder": "Inicio" }, model: { value: _vm.d, callback: function($$v) {
    _vm.d = $$v;
  }, expression: "d" } })], 1)]), _c("div", { staticClass: "col-md-2" }, [_c("div", {}, [_c("span", [_vm._v("Fecha término")]), _c("el-date-picker", { attrs: { "inline": true, "type": "date", "name": "a", "placeholder": "Término" }, model: { value: _vm.a, callback: function($$v) {
    _vm.a = $$v;
  }, expression: "a" } })], 1)])])]);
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
const products = __component__.exports;
export {
  products as default
};
