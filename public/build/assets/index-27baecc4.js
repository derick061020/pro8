import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  components: {
    // DocumentPayments,
    // ExpenseVoided,
    // ExpensePayments,
    DataTable
  },
  data() {
    return {
      showDialogVoided: false,
      resource: "machine-production",
      showDialogPayments: false,
      showDialogExpensePayments: false,
      recordId: null,
      showDialogOptions: false
    };
  },
  created() {
  },
  methods: {
    clickCreate(id = "") {
      location.href = `/${this.resource}/create/${id}`;
    },
    clickExpensePayment(recordId) {
      this.recordId = recordId;
      this.showDialogExpensePayments = true;
    },
    clickVoided(recordId) {
      this.recordId = recordId;
      this.showDialogVoided = true;
    },
    clickDownload(download) {
      let data = this.$root.$refs.DataTable.getSearch();
      let query = queryString.stringify({
        "column": data.column,
        "value": data.value
      });
      window.open(`/${this.resource}/report/excel/?${query}`, "_blank");
    },
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
    },
    clickPayment(recordId) {
      this.recordId = recordId;
      this.showDialogPayments = true;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/machine-production" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-factory-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-12l5 4v-4l5 4h4" } }), _c("path", { attrs: { "d": "M19 21v-8l-1.436 -9.574a.5 .5 0 0 0 -.495 -.426h-1.145a.5 .5 0 0 0 -.494 .418l-1.43 8.582" } }), _c("path", { attrs: { "d": "M9 17h1" } }), _c("path", { attrs: { "d": "M14 17h1" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right pt-2 me-2" }, [_c("a", { staticClass: "btn btn-custom btn-sm", attrs: { "href": `/machine-type-production/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo tipo de maquina ")])]), _c("div", { staticClass: "right-wrapper pull-right pt-2 me-2" }, [_c("a", { staticClass: "btn btn-custom btn-sm", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nueva maquina ")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(row.name))]), _c("td", [row.machine_type && row.machine_type.name ? _c("div", [_vm._v(" " + _vm._s(row.machine_type.name) + " ")]) : _vm._e()]), _c("td", [_vm._v(_vm._s(row.brand))]), _c("td", [_vm._v(_vm._s(row.model))]), _c("td", [_vm._v(_vm._s(row.closing_force))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Tipo de maquinaria")]), _c("th", [_vm._v("Marca")]), _c("th", [_vm._v("Modelo")]), _c("th", [_vm._v("Fuerza de cierre")]), _c("th")]), _c("tr")])], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Listado de maquinas ")])])]);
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
