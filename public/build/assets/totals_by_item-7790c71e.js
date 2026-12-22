import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: [
    "resource",
    "showDialog",
    "parameters"
  ],
  data() {
    return {
      loading: false,
      titleDialog: "Totales por productos",
      // resource: 'reports/sales-consolidated',
      records: []
    };
  },
  computed: {
    canDownloadTicket() {
      return this.resource === "reports/sales-consolidated";
    },
    canGenerateGuide() {
      if (this.resource === "reports/order-notes-consolidated" || this.resource === "reports/guides") {
        return false;
      }
      return true;
    }
  },
  methods: {
    onGenerateGuide() {
      const items = [];
      Object.keys(this.records).forEach((r) => {
        items.push({
          id: this.records[r].item_id,
          quantity: this.records[r].quantity
        });
      });
      localStorage.setItem("items", JSON.stringify(items));
      const tab = window.open("/dispatches/create", "_BLANK");
      tab.focus();
    },
    async clickDownload(type) {
      const routes = {
        pdf: "pdf-totals",
        ticket: "ticket-totals",
        ticket80: "ticket80-totals",
        excel: "excel-totals"
      };
      const mimeTypes = {
        pdf: "application/pdf",
        ticket: "application/pdf",
        ticket80: "application/pdf",
        excel: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      };
      const extensions = {
        pdf: "pdf",
        ticket: "pdf",
        ticket80: "pdf",
        excel: "xlsx"
      };
      try {
        const response = await this.$http.get(
          `/${this.resource}/${routes[type]}/?${this.parameters}`,
          { responseType: "blob" }
        );
        if (response.data.type === "application/json") {
          const text = await response.data.text();
          const data = JSON.parse(text);
          this.$message.success(
            data.message || "El reporte se está procesando; revísalo en la bandeja de descargas."
          );
          return;
        }
        const blob = new Blob([response.data], { type: mimeTypes[type] || response.data.type });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Reporte_Consolidado_Totales_${Date.now()}.${extensions[type]}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => window.URL.revokeObjectURL(url), 1e4);
      } catch (error) {
        console.log(error);
        this.$message.error("Ocurrió un error al generar el reporte");
      }
    },
    close() {
      this.$emit("update:showDialog", false);
    },
    create() {
      this.getRecords();
    },
    getRecords() {
      this.loading = true;
      this.$http.get(`/${this.resource}/totals-by-item?${this.parameters}`).then((response) => {
        this.records = response.data;
      }).then(() => {
        this.loading = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "btn-group flex-wrap dropdown" }, [_c("button", { staticClass: "btn btn-sm btn-primary dropdown-toggle", attrs: { "type": "button", "data-bs-toggle": "dropdown", "aria-expanded": "false" } }, [_vm._v("Reporte "), _c("span", { staticClass: "caret" })]), _c("div", { staticClass: "dropdown-menu", staticStyle: { "position": "absolute", "will-change": "transform", "top": "0px", "left": "0px", "transform": "translate3d(0px, 42px, 0px)" }, attrs: { "role": "menu", "x-placement": "bottom-start" } }, [_c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v("PDF A4")]), _vm.canDownloadTicket ? [_c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("ticket");
  } } }, [_vm._v("PDF Ticket")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("ticket80");
  } } }, [_vm._v("PDF Ticket 80")])] : _vm._e(), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_vm._v("Excel")])], 2)]), _vm.canGenerateGuide ? [_c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.onGenerateGuide.apply(null, arguments);
  } } }, [_vm._v("Generar guía ")])] : _vm._e()], 2), _c("div", { staticClass: "col-md-12 mt-2" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("Cod. Interno")]), _c("th", { staticClass: "text-left" }, [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cantidad Total")])])]), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", { key: index }, [_c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.item_internal_id))]), _c("td", { staticClass: "text-left" }, [_vm._v(_vm._s(row.item_description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.item_unit_type_id))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.quantity))])]);
  }), 0)])])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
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
const TotalsByItemForm = __component__.exports;
export {
  TotalsByItemForm as T
};
