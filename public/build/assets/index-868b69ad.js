import { D as DataTable } from "./DataTable-1e9ca940.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./base-f17dfd72.js";
const _sfc_main = {
  components: { DataTable },
  data() {
    return {
      showDialog: false,
      showDialogOptions: false,
      open_cash: true,
      resource: "system-activity-logs/transactions",
      recordId: null,
      cash: null
    };
  },
  async created() {
  },
  methods: {
    formatDateTime(date, time = null) {
      if (!date)
        return null;
      if (!time) {
        const parsed = moment(date, ["YYYY-MM-DD HH:mm:ss", "YYYY-MM-DD"]);
        return parsed.isValid() ? parsed.format("DD-MM-YYYY h:mmA") : null;
      }
      const dateTimeString = `${date} ${time}`;
      const parsedDate = moment(dateTimeString, ["YYYY-MM-DD HH:mm:ss", "YYYY-MM-DD HH:mm:ss.SSSSSS"]);
      return parsedDate.isValid() ? parsedDate.format("DD-MM-YYYY h:mmA") : null;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card mb-0 tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index2))]), _c("td", { staticClass: "text-left" }, [_vm._v(" " + _vm._s(_vm.formatDateTime(row.date_of_issue, row.time_of_issue)) + " ")]), _c("td", [_vm._v(_vm._s(row.user_name))]), _c("td", [_vm._v(_vm._s(row.document_type_description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.number_full))]), _c("td", { staticClass: "text-left" }, [_vm._v(" " + _vm._s(_vm.formatDateTime(row.created_at)) + " ")]), _c("td", { staticClass: "text-left" }, [_vm._v(" " + _vm._s(_vm.formatDateTime(row.updated_at)) + " ")])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", { staticClass: "text-left" }, [_vm._v("Fecha y hora emisión")]), _c("th", [_vm._v("Usuario asociado")]), _c("th", [_vm._v("Tipo Documento")]), _c("th", { staticClass: "text-center" }, [_vm._v("Documento")]), _c("th", { staticClass: "text-left" }, [_vm._v("Fecha y hora registro")]), _c("th", { staticClass: "text-left" }, [_vm._v("Fecha y hora actualización")])]), _c("tr")])], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-file-alt" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Transacciones de documentos electrónicos")])])]), _c("div", { staticClass: "right-wrapper pull-right" })]);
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
