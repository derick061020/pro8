import { S as SaleOpportunityOptions } from "./options-7d0a9d1c.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { a as axios } from "./index-2203e924.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-9013fab9.js";
const index_vue_vue_type_style_index_0_scoped_cc5b6e0d_lang = "";
const _sfc_main = {
  props: ["typeUser", "canGenerate"],
  mixins: [deletable],
  components: { DataTable, SaleOpportunitiesOptions: SaleOpportunityOptions },
  data() {
    return {
      resource: "sale-opportunities",
      recordId: null,
      showDialogOptions: false,
      state_types: [],
      columns: {
        date_of_issue: { title: "Fecha Emisión", visible: true, order: 0 },
        sale: { title: "Vendedor", visible: false, order: 1 },
        customer: { title: "Cliente", visible: true, order: 2 },
        state_type: { title: "Estado", visible: true, order: 3 },
        number: { title: "O. Venta", visible: true, order: 4 },
        quotation: { title: "Cotización", visible: true, order: 5 },
        purchase_order: { title: "O. Compra", visible: true, order: 6 },
        currency_type: { title: "Moneda", visible: true, order: 7 },
        files: { title: "Archivos", visible: true, order: 8 },
        total_exportation: { title: "T.Exportación", visible: false, order: 9 },
        total_unaffected: { title: "T.Inafecto", visible: false, order: 10 },
        total_exonerated: { title: "T.Exonerado", visible: false, order: 11 },
        total_taxed: { title: "T.Gravado", visible: false, order: 12 },
        total_igv: { title: "T.IGV", visible: false, order: 13 },
        total: { title: "Total", visible: true, order: 14 },
        actions: { title: "Acciones", visible: true, order: 15 }
      },
      decimal_quantity: 2
    };
  },
  computed: {
    canGenerarte() {
      return this.typeUser == "admin" || this.canGenerate == true;
    },
    orderedColumns() {
      return Object.entries(this.columns).map(([key, col]) => ({ key, ...col })).sort((a, b) => a.order - b.order);
    }
  },
  created() {
    this.$store.dispatch("loadConfiguration");
    this.loadColumnVisibility();
    this.filter();
  },
  mounted() {
    axios.get("/configurations/record").then((response) => {
      if (response.data && response.data.data && response.data.data.decimal_quantity) {
        this.decimal_quantity = response.data.data.decimal_quantity;
      }
    });
  },
  methods: {
    formatDecimal(value) {
      if (value === void 0 || value === null || value === "")
        return "";
      let cleanValue = value;
      if (typeof cleanValue === "string") {
        cleanValue = cleanValue.replace(/,/g, "").trim();
      }
      if (isNaN(Number(cleanValue)))
        return "";
      const num = Number(cleanValue);
      return num.toLocaleString("en-US", { minimumFractionDigits: this.decimal_quantity, maximumFractionDigits: this.decimal_quantity });
    },
    money(row) {
      return row.currency_type_id === "PEN" ? "S/" : "$";
    },
    async changeStateType(row) {
      await this.updateStateType(
        `/${this.resource}/state-type/${row.state_type_id}/${row.id}`
      ).then(() => this.$eventHub.$emit("reloadData"));
    },
    filter() {
      this.$http.get(`/${this.resource}/filter`).then((response) => {
        this.state_types = response.data.state_types;
      });
    },
    saveColumnVisibility() {
      const columns = {};
      Object.keys(this.columns).forEach((key) => {
        columns[key] = {
          title: this.columns[key].title,
          visible: this.columns[key].visible,
          order: this.columns[key].order
        };
      });
      this.$http.post("/column-visibility/sale_opportunities_index", { columns }).catch(() => {
      });
    },
    loadColumnVisibility() {
      this.$http.get("/column-visibility/sale_opportunities_index").then((response) => {
        if (response.data.success && response.data.data) {
          const data = response.data.data;
          Object.keys(data).forEach((key) => {
            if (this.columns[key] !== void 0) {
              this.columns[key].visible = data[key].visible;
              if (data[key].order !== void 0) {
                this.columns[key].order = data[key].order;
              }
            }
          });
        }
      }).catch(() => {
      });
    },
    async clickDownloadFile(filename) {
      try {
        const response = await axios.head(`/${this.resource}/download-file/${filename}`);
        if (response.status === 200) {
          window.open(`/${this.resource}/download-file/${filename}`, "_blank");
        } else {
          this.$message.warning("El archivo no está disponible.");
        }
      } catch (error) {
        this.$message.warning("El archivo no está disponible.");
      }
    },
    clickDownload(external_id) {
      window.open(`/${this.resource}/download/${external_id}`, "_blank");
    },
    clickEdit(id) {
      this.recordId = id;
      this.showDialogFormEdit = true;
    },
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
    },
    handleCommand(command) {
      switch (command.action) {
        case "generateOC":
          window.location.href = `/purchase-orders/sale-opportunity/${command.id}`;
          break;
        case "generateQuotation":
          window.location.href = `/quotations/create/${command.id}/sale_opportunity`;
          break;
        case "edit":
          window.location.href = `/${this.resource}/create/${command.id}`;
          break;
        case "options":
          this.clickOptions(command.id);
          break;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/sale-opportunities" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.orderedColumns, function(col) {
    return _c("el-dropdown-item", { key: col.key }, [_c("el-checkbox", { on: { "change": _vm.saveColumnVisibility }, model: { value: _vm.columns[col.key].visible, callback: function($$v) {
      _vm.$set(_vm.columns[col.key], "visible", $$v);
    }, expression: "columns[col.key].visible" } }, [_vm._v(" " + _vm._s(col.title) + " ")])], 1);
  }), 1)], 1)], 1), _c("div", { staticClass: "card-body" }, [_c("data-table", { ref: "dt", attrs: { "resource": _vm.resource }, on: { "success": _vm.onTableLoaded }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { anulate_color: row.state_type_id == "11" } }, [_vm._l(_vm.orderedColumns, function(col) {
      return [col.visible && col.key === "date_of_issue" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(_vm._f("toDate")(row.date_of_issue)))]) : _vm._e(), col.visible && col.key === "sale" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.user_name))]) : _vm._e(), col.visible && col.key === "customer" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.customer_name)), _c("br"), _c("small", [_vm._v(_vm._s(row.customer_number))])]) : _vm._e(), col.visible && col.key === "state_type" ? _c("td", { key: col.key }, [row.state_type_id == "11" ? [_vm._v(" " + _vm._s(row.state_type_description) + " ")] : [_c("el-select", { staticStyle: { "width": "120px !important" }, on: { "change": function($event) {
        return _vm.changeStateType(row);
      } }, model: { value: row.state_type_id, callback: function($$v) {
        _vm.$set(row, "state_type_id", $$v);
      }, expression: "row.state_type_id" } }, _vm._l(_vm.state_types, function(option) {
        return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
      }), 1)]], 2) : _vm._e(), col.visible && col.key === "number" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.number_full))]) : _vm._e(), col.visible && col.key === "quotation" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.quotation_number_full))]) : _vm._e(), col.visible && col.key === "purchase_order" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.purchase_order_number_full))]) : _vm._e(), col.visible && col.key === "currency_type" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.currency_type_id))]) : _vm._e(), col.visible && col.key === "files" ? _c("td", { key: col.key, staticClass: "text-center" }, [_c("el-popover", { attrs: { "placement": "right", "width": "400", "trigger": "click" } }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Descarga")])])]), _c("tbody", _vm._l(row.files, function(rowFile, i) {
        return _c("tr", { key: i }, [_c("td", [_vm._v(_vm._s(i + 1))]), _c("td", [_vm._v(_vm._s(rowFile.filename))]), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad", on: { "click": function($event) {
          $event.preventDefault();
          return _vm.clickDownloadFile(rowFile.filename);
        } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-download", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } }), _c("path", { attrs: { "d": "M12 17v-6" } }), _c("path", { attrs: { "d": "M9.5 14.5l2.5 2.5l2.5 -2.5" } })])])])]);
      }), 0)])])]), _c("el-button", { staticClass: "second-buton", attrs: { "slot": "reference" }, slot: "reference" }, [_c("i", { staticClass: "fa fa-eye" })])], 1)], 1) : _vm._e(), col.visible && col.key === "total_exportation" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exportation)))]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_unaffected)))]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exonerated)))]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + _vm._s(_vm.formatDecimal(row.total_taxed)))]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_igv)))]) : _vm._e(), col.visible && col.key === "total" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total)))]) : _vm._e(), col.visible && col.key === "actions" ? _c("td", { key: col.key, staticClass: "text-end" }, [_c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": _vm.handleCommand } }, [_c("el-button", { staticClass: "btn-dropdown" }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [row.btn_generate_oc && _vm.canGenerarte ? _c("el-dropdown-item", { attrs: { "command": { action: "generateOC", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-cart me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17h-11v-14h-2" } }), _c("path", { attrs: { "d": "M6 5l14 1l-1 7h-13" } })]), _vm._v(" Generar O. Compra ")]) : _vm._e(), row.btn_generate && _vm.canGenerarte ? _c("el-dropdown-item", { attrs: { "command": { action: "generateQuotation", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-text me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 9l1 0" } }), _c("path", { attrs: { "d": "M9 13l6 0" } }), _c("path", { attrs: { "d": "M9 17l6 0" } })]), _vm._v(" Generar Cotización ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "divided": "" } }), row.state_type_id != "11" && (row.btn_generate && row.btn_generate_oc) ? _c("el-dropdown-item", { attrs: { "command": { action: "edit", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "command": { action: "options", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-settings me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } })]), _vm._v(" Opciones ")])], 1)], 1)], 1) : _vm._e()];
    })], 2);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_vm._l(_vm.orderedColumns, function(col) {
    return [col.visible && col.key === "date_of_issue" ? _c("th", { key: col.key, staticClass: "text-left" }, [_vm._v("Fecha Emisión")]) : _vm._e(), col.visible && col.key === "sale" ? _c("th", { key: col.key }, [_vm._v("Vendedor")]) : _vm._e(), col.visible && col.key === "customer" ? _c("th", { key: col.key }, [_vm._v("Cliente")]) : _vm._e(), col.visible && col.key === "state_type" ? _c("th", { key: col.key }, [_vm._v("Estado")]) : _vm._e(), col.visible && col.key === "number" ? _c("th", { key: col.key }, [_vm._v("O. Venta")]) : _vm._e(), col.visible && col.key === "quotation" ? _c("th", { key: col.key }, [_vm._v("Cotización")]) : _vm._e(), col.visible && col.key === "purchase_order" ? _c("th", { key: col.key }, [_vm._v("O. Compra")]) : _vm._e(), col.visible && col.key === "currency_type" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Moneda")]) : _vm._e(), col.visible && col.key === "files" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Archivos")]) : _vm._e(), col.visible && col.key === "total_exportation" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exportación")]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Inafecta")]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exonerado")]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gravado")]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Igv")]) : _vm._e(), col.visible && col.key === "total" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Total")]) : _vm._e(), col.visible && col.key === "actions" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Acciones")]) : _vm._e()];
  })], 2)])], 1), _c("sale-opportunities-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId, "showGenerate": true, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Oportunidad de venta")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "cc5b6e0d",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
