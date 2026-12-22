import { D as DataTable } from "./DataTable-7f5ab393.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { c as columnVisibility } from "./column-visibility-8b525c63.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./base-f17dfd72.js";
const _sfc_main = {
  mixins: [deletable, columnVisibility("fixed_asset_purchases_index", { legacyKey: "columnVisibilityFixedpurchases" })],
  components: { DataTable },
  computed: {
    availableColumns() {
      return this.orderedColumns;
    },
    visibleColumns() {
      return this.availableColumns.filter((col) => col.visible);
    }
  },
  data() {
    return {
      showDialogVoided: false,
      resource: "fixed-asset/purchases",
      recordId: null,
      showDialogOptions: false,
      showDialogPurchasePayments: false,
      showImportDialog: false,
      decimal_quantity: 2,
      columns: {
        date_of_issue: { title: "F. Emisión", visible: true, order: 0 },
        date_of_due: { title: "F. Vencimiento", visible: false, order: 1 },
        supplier: { title: "Proveedor", visible: true, order: 2 },
        state_type: { title: "Estado", visible: true, order: 3 },
        number: { title: "Número", visible: true, order: 4 },
        items: { title: "Productos", visible: true, order: 5 },
        currency_type: { title: "Moneda", visible: true, order: 6 },
        total_free: { title: "T.Gratuita", visible: false, order: 7 },
        total_unaffected: { title: "T.Inafecta", visible: false, order: 8 },
        total_exonerated: { title: "T.Exonerado", visible: false, order: 9 },
        total_taxed: { title: "T.Gravado", visible: false, order: 10 },
        total_igv: { title: "T.Igv", visible: false, order: 11 },
        total: { title: "Total", visible: true, order: 12 },
        actions: { title: "Acciones", visible: true, order: 13 }
      }
    };
  },
  created() {
    this.loadDecimalQuantity();
    this.loadColumnVisibility();
  },
  methods: {
    async loadDecimalQuantity() {
      try {
        const response = await this.$http.get("/configurations/record");
        const decimalQuantity = response.data.data.decimal_quantity;
        this.decimal_quantity = parseInt(decimalQuantity || 2);
      } catch (error) {
        this.decimal_quantity = 2;
      }
    },
    formatDecimal(value) {
      const number = parseFloat(value || 0);
      if (isNaN(number)) {
        return Number(0).toFixed(this.decimal_quantity);
      }
      return number.toFixed(this.decimal_quantity);
    },
    clickDownload(download) {
      window.open(download, "_blank");
    },
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
    },
    clickVoided(id) {
      this.anular(`/${this.resource}/voided/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/delete/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/fixed-asset/purchases" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.availableColumns, function(col) {
    return _c("el-dropdown-item", { key: col.key }, [_c("el-checkbox", { on: { "change": _vm.saveColumnVisibility }, model: { value: _vm.columns[col.key].visible, callback: function($$v) {
      _vm.$set(_vm.columns[col.key], "visible", $$v);
    }, expression: "columns[col.key].visible" } }, [_vm._v(_vm._s(col.title))])], 1);
  }), 1)], 1)], 1), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_vm._l(_vm.visibleColumns, function(col) {
      return [col.key === "date_of_issue" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.date_of_issue))]) : _vm._e(), col.key === "date_of_due" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.date_of_due))]) : _vm._e(), col.key === "supplier" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.supplier_name)), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.supplier_number) } })]) : _vm._e(), col.key === "state_type" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.state_type_description))]) : _vm._e(), col.key === "number" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.number)), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.document_type_description) } }), _c("br")]) : _vm._e(), col.key === "items" ? _c("td", { key: col.key }, [_c("el-popover", { attrs: { "placement": "right", "width": "400", "trigger": "click" } }, [_c("el-table", { attrs: { "data": row.items } }, [_c("el-table-column", { attrs: { "width": "80", "property": "key", "label": "#" } }), _c("el-table-column", { attrs: { "width": "220", "property": "description", "label": "Nombre" } }), _c("el-table-column", { attrs: { "width": "90", "property": "quantity", "label": "Cantidad" } })], 1), _c("el-button", { staticClass: "btn btn-sm", attrs: { "slot": "reference" }, slot: "reference" }, [_c("i", { staticClass: "fa fa-eye" })])], 1)], 1) : _vm._e(), col.key === "currency_type" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.currency_type_id))]) : _vm._e(), col.key === "total_free" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_free)))]) : _vm._e(), col.key === "total_unaffected" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_unaffected)))]) : _vm._e(), col.key === "total_exonerated" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exonerated)))]) : _vm._e(), col.key === "total_taxed" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_taxed)))]) : _vm._e(), col.key === "total_igv" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_igv)))]) : _vm._e(), col.key === "total" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total)))]) : _vm._e(), col.key === "actions" ? _c("td", { key: col.key, staticClass: "text-end" }, [row.state_type_id != "11" ? _c("a", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "href": `/${_vm.resource}/create/${row.id}`, "type": "button", "title": "Editar" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]) : _vm._e(), row.state_type_id != "11" ? _c("button", { staticClass: "btn btn-xs btn-danger btn-shad me-1", attrs: { "type": "button", "title": "Anular" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickVoided(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M10 10l4 4m0 -4l-4 4" } })])]) : _vm._e(), row.state_type_id == "11" ? _c("button", { staticClass: "btn btn-xs btn-danger btn-shad me-1", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickDelete(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()]) : _vm._e()];
    })], 2);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_vm._l(_vm.visibleColumns, function(col) {
    return [col.key === "date_of_issue" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("F. Emisión")]) : _vm._e(), col.key === "date_of_due" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("F. Vencimiento")]) : _vm._e(), col.key === "supplier" ? _c("th", { key: col.key }, [_vm._v("Proveedor")]) : _vm._e(), col.key === "state_type" ? _c("th", { key: col.key }, [_vm._v("Estado")]) : _vm._e(), col.key === "number" ? _c("th", { key: col.key }, [_vm._v("Número")]) : _vm._e(), col.key === "items" ? _c("th", { key: col.key }, [_vm._v("Productos")]) : _vm._e(), col.key === "currency_type" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Moneda")]) : _vm._e(), col.key === "total_free" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gratuita")]) : _vm._e(), col.key === "total_unaffected" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Inafecta")]) : _vm._e(), col.key === "total_exonerated" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exonerado")]) : _vm._e(), col.key === "total_taxed" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gravado")]) : _vm._e(), col.key === "total_igv" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Igv")]) : _vm._e(), col.key === "total" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Total")]) : _vm._e(), col.key === "actions" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Acciones")]) : _vm._e()];
  })], 2)])], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Compras - Activos fijos")])])]);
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
