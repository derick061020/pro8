import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main = {
  components: { DataTable },
  data() {
    return {
      title: null,
      showDialog: false,
      showDialogMove: false,
      showDialogRemove: false,
      resource: "moves",
      recordId: null,
      typeTransaction: null
    };
  },
  created() {
    this.title = "Traslados";
  },
  methods: {
    clickRemove() {
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_vm._m(0), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _c("div", { staticClass: "right-wrapper pull-right" })]), _c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Listado de " + _vm._s(_vm.title))])]), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index2))]), _c("td", [_vm._v(_vm._s(row.created_at))]), _c("td", [_vm._v(_vm._s(row.item_description))]), _c("td", [_vm._v(_vm._s(row.quantity))]), _c("td", [_vm._v(_vm._s(row.warehouse))]), _c("td", [_vm._v(_vm._s(row.warehouse_destination))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-warning btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemove(row.id);
    } } }, [_vm._v("Remover")])])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Fecha")]), _c("th", [_vm._v("Producto")]), _c("th", [_vm._v("Cantidad")]), _c("th", [_vm._v("Almacén Inicial")]), _c("th", [_vm._v("Almacén Destino")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])]), _c("tr")])], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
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
