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
      resource: "system-activity-logs/generals",
      recordId: null,
      cash: null
    };
  },
  async created() {
  },
  methods: {
    formatDateTime(dateTime) {
      if (!dateTime)
        return null;
      const parsedDate = moment(dateTime, "YYYY-MM-DD - HH:mm:ss");
      return parsedDate.isValid() ? parsedDate.format("DD-MM-YYYY h:mmA") : null;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card mb-0 tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index2))]), _c("td", { staticClass: "text-left" }, [_vm._v(" " + _vm._s(_vm.formatDateTime(row.date_time)) + " ")]), _c("td", [_vm._v(_vm._s(row.user_name))]), _c("td", { staticClass: "text-justify" }, [_vm._v(" " + _vm._s(row.system_activity_log_type_description) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.ip))]), _c("td", { staticClass: "text-center" }, [row.location ? [_c("el-popover", { attrs: { "placement": "right", "width": "300", "trigger": "click" } }, [_c("div", [_c("p", [_c("b", [_vm._v("País: ")]), _vm._v(" " + _vm._s(row.location.country_code) + " - " + _vm._s(row.location.country_name) + " ")]), _c("p", [_c("b", [_vm._v("Región: ")]), _vm._v(" " + _vm._s(row.location.region_code) + " - " + _vm._s(row.location.region_name) + " ")]), _c("p", [_c("b", [_vm._v("Ciudad: ")]), _vm._v(" " + _vm._s(row.location.city_name) + " ")]), _c("p", [_c("b", [_vm._v("Zona horaria: ")]), _vm._v(" " + _vm._s(row.location.timezone) + " ")])]), _c("el-button", { attrs: { "slot": "reference" }, slot: "reference" }, [_c("i", { staticClass: "fa fa-eye" })])], 1)] : _vm._e()], 2), _c("td", [_vm._v(_vm._s(row.device_name))]), _c("td", [_vm._v(_vm._s(row.device_type_description))]), _c("td", [_vm._v(_vm._s(row.platform_description))]), _c("td", [_vm._v(_vm._s(row.browser_description))])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", { staticClass: "text-left" }, [_vm._v("Fecha y Hora")]), _c("th", [_vm._v("Usuario")]), _c("th", [_vm._v("Transacción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Ip")]), _c("th", { staticClass: "text-center" }, [_vm._v("Ubicación")]), _c("th", [_vm._v("Dispositivo")]), _c("th", [_vm._v("Tipo dispositivo")]), _c("th", [_vm._v("Plataforma")]), _c("th", [_vm._v("Navegador")])]), _c("tr")])], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-list" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Transacciones generales")])])]), _c("div", { staticClass: "right-wrapper pull-right" })]);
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
