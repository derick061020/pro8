import { D as DataTable } from "./DataTableKardex-c43a9069.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-9013fab9.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
import "./base-f17dfd72.js";
import "./vuex-5d38ee4a.js";
import "./variation_chips-24466956.js";
import "./item-variations-4a4d39d0.js";
const index_vue_vue_type_style_index_0_lang = "";
const index_vue_vue_type_style_index_1_scoped_ecfdaf7d_lang = "";
const _sfc_main = {
  components: { DataTable },
  data() {
    return {
      resource: "reports/kardex",
      form: {},
      item_id: null
    };
  },
  created() {
    this.$eventHub.$on("emitItemID", (item_id) => {
      this.item_id = item_id;
    });
  },
  methods: {
    stockMovementDisplay(row, column) {
      if (!this.isStockDiscounted(row, column))
        return row[column];
      const match = String(row.stock_discount_reason || "").match(
        /^Stock (?:descontado|reingresado) en (?:la nota de venta|el pedido|la guía|el comprobante)\s+(.+)$/
      );
      return match ? match[1].trim() || "—" : "—";
    },
    isStockDiscounted(row, column) {
      return !!row.stock_already_discounted && row.stock_discount_column === column;
    },
    hasVoidLabel(typeTransaction) {
      return typeof typeTransaction === "string" && typeTransaction.includes("(Anulación)");
    },
    voidLabelBase(typeTransaction) {
      return String(typeTransaction).replace(/\s*\(Anulación\)\s*$/, "").trim();
    },
    downloadPdfGuide(guide_id) {
      if (guide_id) {
        window.open(`/${this.resource}/get_pdf_guide/${guide_id}`, "_blank");
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [!_vm.item_id ? _c("td", [_vm._v(_vm._s(row.item_name))]) : _vm._e(), _c("td", [_vm._v(_vm._s(row.date_time))]), _c("td", [_vm.hasVoidLabel(row.type_transaction) ? [_vm._v(" " + _vm._s(_vm.voidLabelBase(row.type_transaction)) + " "), _c("span", { staticClass: "text-danger" }, [_vm._v("(Anulación)")])] : [_vm._v(_vm._s(row.type_transaction))]], 2), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_vm._v(_vm._s(row.sale_note_asoc))]), _c("td", [_vm._v(_vm._s(row.order_note_asoc))]), _c("td", [_vm._v(_vm._s(row.doc_asoc))]), _c("td", [_vm._v(_vm._s(row.date_of_issue))]), _c("td", [_vm._v(_vm._s(row.date_of_register))]), _c("td", [_vm.isStockDiscounted(row, "input") ? _c("el-tag", { staticClass: "ms-0", attrs: { "type": "info", "size": "small", "title": row.stock_discount_reason } }, [_vm._v(" " + _vm._s(row.stock_discount_label) + " "), _c("br"), _vm._v(" " + _vm._s(_vm.stockMovementDisplay(row, "input")) + " ")]) : [_vm._v(_vm._s(row.input))]], 2), _c("td", [_vm.isStockDiscounted(row, "output") ? _c("el-tag", { staticClass: "ms-0", attrs: { "type": "success", "size": "small", "title": row.stock_discount_reason } }, [_vm._v(" " + _vm._s(row.stock_discount_label) + " "), _c("br"), _vm._v(" " + _vm._s(_vm.stockMovementDisplay(row, "output")) + " ")]) : [_vm._v(_vm._s(row.output))]], 2), _vm.item_id ? _c("td", [_vm._v(_vm._s(row.balance))]) : _vm._e(), _c("td", { staticClass: "text-end" }, [row.guide_id ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.downloadPdfGuide(row.guide_id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-type-pdf", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4" } }), _c("path", { attrs: { "d": "M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6" } }), _c("path", { attrs: { "d": "M17 18h2" } }), _c("path", { attrs: { "d": "M20 15h-3v6" } }), _c("path", { attrs: { "d": "M11 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1" } })])]) : _vm._e()])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [!_vm.item_id ? _c("th", [_vm._v("Producto")]) : _vm._e(), _c("th", [_vm._v("Fecha y hora transacción")]), _c("th", [_vm._v("Tipo transacción")]), _c("th", [_vm._v("Número")]), _c("th", [_vm._v("NV. Asociada")]), _c("th", [_vm._v("Pedido")]), _c("th", [_vm._v("Doc. Asociado")]), _c("th", [_vm._v("Fecha emisión")]), _c("th", [_vm._v("Fecha registro")]), _c("th", [_vm._v("Entrada")]), _c("th", [_vm._v("Salida")]), _vm.item_id ? _c("th", [_vm._v("Saldo")]) : _vm._e(), _c("th")])]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "ecfdaf7d",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
