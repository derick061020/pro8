import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const CompanyInvoices_vue_vue_type_style_index_0_scoped_9d68c43a_lang = "";
const _sfc_main = {
  name: "CompanyInvoices",
  data() {
    const now = /* @__PURE__ */ new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const first = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`;
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      loading: false,
      range: [first, `${last.getFullYear()}-${pad(last.getMonth() + 1)}-${pad(last.getDate())}`],
      status: "all",
      establishmentId: null,
      establishments: [],
      isAdmin: false,
      rows: [],
      byCompany: [],
      totals: {}
    };
  },
  mounted() {
    this.load();
  },
  methods: {
    params() {
      const p = { date_start: this.range[0], date_end: this.range[1], status: this.status };
      if (this.establishmentId !== null)
        p.establishment_id = this.establishmentId;
      return p;
    },
    async load() {
      this.loading = true;
      try {
        const { data } = await this.$http.get("/hotels/company-invoices/data", { params: this.params() });
        this.rows = data.rows || [];
        this.byCompany = data.by_company || [];
        this.totals = data.totals || {};
        this.isAdmin = !!data.is_admin;
        this.establishments = data.establishments || [];
        this.establishmentId = data.establishment_id;
      } catch (e) {
        this.$message.error("No se pudo cargar el reporte.");
      } finally {
        this.loading = false;
      }
    },
    download(format) {
      const q = new URLSearchParams(Object.assign({ format }, this.params()));
      window.open(`/hotels/company-invoices/export?${q.toString()}`, "_blank");
    },
    money(v) {
      return Number(v || 0).toFixed(2);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ci-page" }, [_vm._m(0), _c("div", { staticClass: "card mb-3" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "d-flex flex-wrap align-items-end", staticStyle: { "gap": "12px" } }, [_c("div", [_c("small", { staticClass: "d-block text-muted" }, [_vm._v("Ingresos entre")]), _c("el-date-picker", { staticStyle: { "width": "250px" }, attrs: { "type": "daterange", "size": "small", "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd", "range-separator": "–", "start-placeholder": "Desde", "end-placeholder": "Hasta", "clearable": false }, on: { "change": _vm.load }, model: { value: _vm.range, callback: function($$v) {
    _vm.range = $$v;
  }, expression: "range" } })], 1), _vm.isAdmin && _vm.establishments.length > 1 ? _c("div", [_c("small", { staticClass: "d-block text-muted" }, [_vm._v("Sucursal")]), _c("el-select", { staticStyle: { "width": "220px" }, attrs: { "size": "small" }, on: { "change": _vm.load }, model: { value: _vm.establishmentId, callback: function($$v) {
    _vm.establishmentId = $$v;
  }, expression: "establishmentId" } }, [_c("el-option", { attrs: { "value": 0, "label": "Todas" } }), _vm._l(_vm.establishments, function(e) {
    return _c("el-option", { key: e.id, attrs: { "value": e.id, "label": e.description } });
  })], 2)], 1) : _vm._e(), _c("div", [_c("small", { staticClass: "d-block text-muted" }, [_vm._v("Estado")]), _c("el-radio-group", { attrs: { "size": "small" }, on: { "change": _vm.load }, model: { value: _vm.status, callback: function($$v) {
    _vm.status = $$v;
  }, expression: "status" } }, [_c("el-radio-button", { attrs: { "label": "all" } }, [_vm._v("Todas")]), _c("el-radio-button", { attrs: { "label": "pending" } }, [_vm._v("Pendientes")]), _c("el-radio-button", { attrs: { "label": "invoiced" } }, [_vm._v("Facturadas")])], 1)], 1), _c("div", { staticClass: "ml-auto" }, [_c("el-button", { attrs: { "size": "small", "type": "danger", "plain": "", "icon": "el-icon-document" }, on: { "click": function($event) {
    return _vm.download("pdf");
  } } }, [_vm._v("PDF")]), _c("el-button", { attrs: { "size": "small", "type": "success", "plain": "", "icon": "el-icon-download" }, on: { "click": function($event) {
    return _vm.download("xlsx");
  } } }, [_vm._v("Excel")])], 1)]), _c("div", { staticClass: "ci-cards" }, [_c("div", { staticClass: "ci-card" }, [_c("span", [_vm._v("Estadías")]), _c("b", [_vm._v(_vm._s(_vm.totals.stays || 0))])]), _c("div", { staticClass: "ci-card is-warn" }, [_c("span", [_vm._v("Pendientes de facturar")]), _c("b", [_vm._v(_vm._s(_vm.totals.pending || 0))])]), _c("div", { staticClass: "ci-card is-ok" }, [_c("span", [_vm._v("Facturadas")]), _c("b", [_vm._v(_vm._s(_vm.totals.invoiced || 0))])]), _c("div", { staticClass: "ci-card" }, [_c("span", [_vm._v("Monto acordado")]), _c("b", [_vm._v("S/ " + _vm._s(_vm.money(_vm.totals.amount)))])]), _c("div", { staticClass: "ci-card" }, [_c("span", [_vm._v("Facturado")]), _c("b", [_vm._v("S/ " + _vm._s(_vm.money(_vm.totals.invoiced_total)))])])])])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "card mb-3" }, [_c("div", { staticClass: "card-body p-0" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0 ci-table" }, [_vm._m(1), _c("tbody", [_vm._l(_vm.rows, function(r) {
    return _c("tr", { key: r.rent_id }, [_c("td", [_vm._v(_vm._s(r.n))]), _c("td", [_c("b", [_vm._v(_vm._s(r.room))]), _c("br"), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(r.branch))])]), _c("td", [_vm._v(_vm._s(r.input)), _c("br"), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(r.output) + " · " + _vm._s(r.stay))])]), _c("td", [_vm._v(_vm._s(r.guest))]), _c("td", [_vm._v(_vm._s(r.company))]), _c("td", [_vm._v(_vm._s(r.ruc))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(r.amount !== null ? _vm.money(r.amount) : "-"))]), _c("td", [_vm._v(_vm._s(r.phone))]), _c("td", [_vm._v(_vm._s(r.note))]), _c("td", [r.invoiced ? _c("el-tag", { attrs: { "type": "success", "size": "mini" } }, [_vm._v("Facturado")]) : _c("el-tag", { attrs: { "type": "warning", "size": "mini" } }, [_vm._v("Pendiente")]), r.documents ? _c("div", [_c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(r.documents))])]) : _vm._e()], 1)]);
  }), !_vm.rows.length && !_vm.loading ? _c("tr", [_c("td", { staticClass: "text-center text-muted py-4", attrs: { "colspan": "10" } }, [_vm._v('No hay estadías con "Factura a empresa" en este periodo.')])]) : _vm._e()], 2)])])])]), _vm.byCompany.length ? _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("h5", { staticClass: "mb-2" }, [_vm._v("Resumen por empresa")]), _c("table", { staticClass: "table table-sm mb-0 ci-table" }, [_vm._m(2), _c("tbody", _vm._l(_vm.byCompany, function(c) {
    return _c("tr", { key: c.ruc }, [_c("td", [_vm._v(_vm._s(c.company))]), _c("td", [_vm._v(_vm._s(c.ruc))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(c.stays))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.money(c.amount)))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.money(c.invoiced)))]), _c("td", { staticClass: "text-right" }, [_c("b", { class: c.pending ? "text-warning" : "" }, [_vm._v(_vm._s(c.pending))])])]);
  }), 0)])])]) : _vm._e()]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("i", { staticClass: "el-icon-office-building" }), _vm._v(" Facturas a empresas")]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Hoteles")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Facturas a empresas")])])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Hab.")]), _c("th", [_vm._v("Ingreso / salida")]), _c("th", [_vm._v("Huésped")]), _c("th", [_vm._v("Empresa")]), _c("th", [_vm._v("RUC")]), _c("th", { staticClass: "text-right" }, [_vm._v("Monto S/")]), _c("th", [_vm._v("Celular")]), _c("th", [_vm._v("Observación")]), _c("th", [_vm._v("Estado")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Empresa")]), _c("th", [_vm._v("RUC")]), _c("th", { staticClass: "text-right" }, [_vm._v("Estadías")]), _c("th", { staticClass: "text-right" }, [_vm._v("Monto acordado S/")]), _c("th", { staticClass: "text-right" }, [_vm._v("Facturado S/")]), _c("th", { staticClass: "text-right" }, [_vm._v("Pendientes")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "9d68c43a",
  null,
  null
);
const CompanyInvoices = __component__.exports;
export {
  CompanyInvoices as default
};
