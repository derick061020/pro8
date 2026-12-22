import { D as DataTable } from "./DataTableKardex-c43a9069.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-9013fab9.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
import "./base-f17dfd72.js";
import "./vuex-5d38ee4a.js";
import "./variation_chips-24466956.js";
import "./item-variations-4a4d39d0.js";
const _sfc_main = {
  components: { DataTable },
  data() {
    return {
      resource: "reports/kardex_lots",
      form: {},
      item_id: "",
      records: [],
      items: []
    };
  },
  created() {
    this.$eventHub.$on("emitItemID", (item_id) => {
      this.item_id = item_id;
    });
  },
  methods: {}
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(row.code_item))]), _c("td", [_vm._v(_vm._s(row.name_item))]), _c("td", [_vm._v(_vm._s(row.und_item))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.quantity))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.code))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.date_of_due))]), _c("td", { staticClass: "text-center", class: {
      "text-danger": row.diff_days < 0
    } }, [_vm._v(_vm._s(row.diff_days < 0 ? "Producto vencido" : row.diff_days))])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("Código")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Und")]), _c("th", { staticClass: "text-center" }, [_vm._v("Stock")]), _c("th", { staticClass: "text-center" }, [_vm._v("Lote")]), _c("th", { staticClass: "text-center" }, [_vm._v("Vcto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Días x vencer")])])]);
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
const lots = __component__.exports;
export {
  lots as default
};
