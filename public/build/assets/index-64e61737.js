import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const index_vue_vue_type_style_index_0_scoped_46f44c19_lang = "";
const index_vue_vue_type_style_index_1_lang = "";
const _sfc_main = {
  props: ["typeUser"],
  mixins: [deletable],
  components: { DataTable },
  data() {
    return {
      resource: "devolutions",
      recordId: null,
      showDialogOptions: false,
      showDialogOptionsPdf: false
    };
  },
  created() {
  },
  methods: {
    clickDownload(external_id) {
      window.open(`${this.resource}/download/${external_id}/a4`, "_blank");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/devolutions" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-warehouse", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21v-13l9 -4l9 4v13" } }), _c("path", { attrs: { "d": "M13 13h4v8h-10v-6h6" } }), _c("path", { attrs: { "d": "M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "data-table-visible-columns" }), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.date_of_issue))]), _c("td", [_vm._v(_vm._s(row.user_name))]), _c("td", [_vm._v(_vm._s(row.number_full))]), _c("td", [_vm._v(_vm._s(row.supplier_name)), row.supplier_number ? _c("small", { staticClass: "d-block text-muted" }, [_vm._v(_vm._s(row.supplier_number))]) : _vm._e()]), _c("td", [_vm._v(_vm._s(row.purchase_number))]), _c("td", [_vm._v(_vm._s(row.devolution_reason_description))]), _c("td", [_vm._v(_vm._s(row.observation))]), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.external_id);
    } } }, [_vm._v("PDF")])])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v("Fecha Emisión")]), _c("th", [_vm._v("Usuario")]), _c("th", [_vm._v("Devolución")]), _c("th", [_vm._v("Proveedor")]), _c("th", [_vm._v("Compra")]), _c("th", [_vm._v("Motivo")]), _c("th", [_vm._v("Observación")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descargas")])]), _c("tr")])], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Devoluciones")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "46f44c19",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
