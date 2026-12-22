import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { O as OrderFormOptions } from "./options-749a506f.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  components: { DataTable, OrderFormOptions },
  data() {
    return {
      resource: "order-forms",
      showDialogOptions: false,
      recordId: null
    };
  },
  created() {
  },
  methods: {
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
    },
    clickDownload(external_id, format) {
      window.open(`/${this.resource}/download/${external_id}/${format}`, "_blank");
    },
    clickPrint(external_id) {
      window.open(`/print/dispatch/${external_id}/a4`, "_blank");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/order-forms" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-clipboard-text", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" } }), _c("path", { attrs: { "d": "M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M9 12h6" } }), _c("path", { attrs: { "d": "M9 16h6" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { "text-danger": row.state_type_id === "11" } }, [_c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.date_of_issue))]), _c("td", [_vm._v(_vm._s(row.customer_name) + " "), _c("br"), _vm._v(" "), _c("small", [_vm._v(_vm._s(row.customer_number))])]), _c("td", [_vm._v(_vm._s(row.driver_name))]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.date_of_shipping))]), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.external_id, "a4");
    } } }, [_vm._v("PDF")])]), _c("td", { staticClass: "text-end" }, [row.btn_dispatch ? _c("a", { staticClass: "btn btn-xs btn-primary btn-shad btn-shad-text m-1__2 me-1", attrs: { "href": `/order-forms/dispatch-create/${row.id}` } }, [_vm._v("Generar Guía")]) : _vm._e(), row.btn_dispatch ? _c("a", { staticClass: "btn btn-xs btn-warning btn-shad btn-shad-text m-1__2 me-1", attrs: { "href": `/order-forms/create/${row.id}` } }, [_vm._v("Editar")]) : _vm._e(), _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickOptions(row.id);
    } } }, [_vm._v("Opciones")])])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v("Fecha Emisión")]), _c("th", [_vm._v("Cliente")]), _c("th", [_vm._v("Conductor")]), _c("th", [_vm._v("Número")]), _c("th", { staticClass: "text-center" }, [_vm._v("Fecha Envío")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descargas")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])]), _c("tr")])], 1), _c("order-form-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Ordenes de pedido")])])]);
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
