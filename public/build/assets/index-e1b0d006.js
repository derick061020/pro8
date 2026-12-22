import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
const index_vue_vue_type_style_index_0_scoped_7e135c99_lang = "";
const _sfc_main = {
  props: [
    "configuration"
  ],
  mixins: [],
  components: {},
  computed: {
    ...mapState([
      "config"
    ])
  },
  data() {
    return {};
  },
  created() {
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
  },
  methods: {
    ...mapActions(["loadConfiguration"])
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "col-6 col-md-4 mb-4" }, [_c("div", { staticClass: "card card-dashboard card-reports" }, [_c("div", { staticClass: "card-body" }, [_c("h6", { staticClass: "card-title" }, [_vm._v("Informacion adicion para items "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "No serán utilizados en calculo de SUNAT.", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("ul", { staticClass: "card-report-links" }, [_c("li", [_c("a", { attrs: { "href": `./extra_info_items/item-size` } }, [_vm._v("Tallas/Tamaño")])]), _c("li", [_c("a", { attrs: { "href": `./extra_info_items/colors` } }, [_vm._v("Lista de colores")])]), _c("li", [_c("a", { attrs: { "href": `./extra_info_items/item-units-per-package` } }, [_vm._v("Lista de unidades por paquete")])]), _c("li", [_c("a", { attrs: { "href": `./extra_info_items/item-units-business` } }, [_vm._v("Lista de unidades de negocio")])]), _c("li", [_c("a", { attrs: { "href": `./extra_info_items/item-status` } }, [_vm._v("Lista de status")])]), _c("li", [_c("a", { attrs: { "href": `./extra_info_items/item-package-measurements` } }, [_vm._v("Lista de unidades de medida")])]), _c("li", [_c("a", { attrs: { "href": `./extra_info_items/item-mold-cavities` } }, [_vm._v("Lista de cavidades de molde")])]), _c("li", [_c("a", { attrs: { "href": `./extra_info_items/item-mold-property` } }, [_vm._v("Propiedades de molde")])]), _c("li", [_c("a", { attrs: { "href": `./extra_info_items/item-prodcut-family` } }, [_vm._v("Lista de familia de producto")])])])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Lista de informacion adicional")])])]), _c("div", { staticClass: "right-wrapper pull-right" })]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "7e135c99",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
