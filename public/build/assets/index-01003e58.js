import { m as mapActions } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
const index_vue_vue_type_style_index_0_scoped_5c6bd097_lang = "";
const _sfc_main = {
  props: ["configuration"],
  components: {},
  data() {
    return {
      activeName: "first"
    };
  },
  created() {
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ])
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/reports/kardex" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-warehouse", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21v-13l9 -4l9 4v13" } }), _c("path", { attrs: { "d": "M13 13h4v8h-10v-6h6" } }), _c("path", { attrs: { "d": "M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "invoice p-0" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "label": "General", "name": "first" } }, [_c("tenant-report-kardex-index")], 1), _c("el-tab-pane", { attrs: { "label": "Por Lotes", "name": "second" } }, [_c("tenant-report-kardex-lots")], 1), _c("el-tab-pane", { attrs: { "label": "Por series", "name": "third" } }, [_c("tenant-report-kardex-series")], 1)], 1)], 1)])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Consulta kardex ")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "5c6bd097",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
