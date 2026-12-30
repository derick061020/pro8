import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const OccupancyReport_vue_vue_type_style_index_0_scoped_2718ec72_lang = "";
const _sfc_main = {
  data() {
    const now = /* @__PURE__ */ new Date();
    return {
      loading: false,
      month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
      monthText: "",
      range: null,
      isAdmin: false,
      establishments: [],
      establishmentId: null,
      totalRooms: 0,
      totals: {},
      days: [],
      rooms: [],
      categories: []
    };
  },
  computed: {
    establishmentName() {
      const e = this.establishments.find((x) => x.id === this.establishmentId);
      return e ? e.description : "";
    }
  },
  mounted() {
    this.load();
  },
  methods: {
    params() {
      const p = { month: this.month };
      if (Array.isArray(this.range) && this.range.length === 2) {
        p.date_start = this.range[0];
        p.date_end = this.range[1];
      }
      if (this.establishmentId)
        p.establishment_id = this.establishmentId;
      return p;
    },
    onMonth() {
      this.range = null;
      this.load();
    },
    async load() {
      this.loading = true;
      try {
        const { data } = await this.$http.get("/hotels/occupancy-report/data", { params: this.params() });
        this.monthText = data.monthText;
        this.isAdmin = !!data.is_admin;
        this.establishments = data.establishments || [];
        this.establishmentId = data.establishment_id;
        this.totalRooms = data.total_rooms || 0;
        this.totals = data.totals || {};
        this.days = data.days || [];
        this.rooms = data.rooms || [];
        this.categories = data.categories || [];
      } catch (e) {
        this.$message.error(e.response && e.response.data && e.response.data.message || "No se pudo cargar el reporte");
      } finally {
        this.loading = false;
      }
    },
    download(format) {
      const q = new URLSearchParams(Object.assign({ format }, this.params()));
      window.open(`/hotels/occupancy-report/export?${q.toString()}`, "_blank");
    },
    money(v) {
      return Number(v || 0).toFixed(2);
    },
    fmtPct(v) {
      return `${Number(v || 0).toFixed(1)}%`;
    },
    barClass(p) {
      return p >= 70 ? "high" : p >= 40 ? "mid" : "low";
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "occ" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_c("svg", { staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 3v18h18" } }), _c("path", { attrs: { "d": "M7 16v-4" } }), _c("path", { attrs: { "d": "M11 16v-8" } }), _c("path", { attrs: { "d": "M15 16v-6" } }), _c("path", { attrs: { "d": "M19 16v-10" } })])]), _vm._v(" Reporte de ocupación ")]), _vm._m(0)]), _c("div", { staticClass: "occ-filters" }, [_c("div", { staticClass: "occ-filter-group" }, [_c("label", { staticClass: "occ-field" }, [_c("span", [_vm._v("Mes")]), _c("el-date-picker", { staticStyle: { "width": "160px" }, attrs: { "type": "month", "size": "small", "format": "MMMM yyyy", "value-format": "yyyy-MM", "clearable": false, "placeholder": "Mes" }, on: { "change": _vm.onMonth }, model: { value: _vm.month, callback: function($$v) {
    _vm.month = $$v;
  }, expression: "month" } })], 1), _c("label", { staticClass: "occ-field" }, [_c("span", [_vm._v("o entre fechas")]), _c("el-date-picker", { staticStyle: { "width": "250px" }, attrs: { "type": "daterange", "size": "small", "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd", "range-separator": "–", "start-placeholder": "Desde", "end-placeholder": "Hasta" }, on: { "change": _vm.load }, model: { value: _vm.range, callback: function($$v) {
    _vm.range = $$v;
  }, expression: "range" } })], 1), _vm.isAdmin && _vm.establishments.length > 1 ? _c("label", { staticClass: "occ-field" }, [_c("span", [_vm._v("Sucursal")]), _c("el-select", { staticStyle: { "width": "220px" }, attrs: { "size": "small" }, on: { "change": _vm.load }, model: { value: _vm.establishmentId, callback: function($$v) {
    _vm.establishmentId = $$v;
  }, expression: "establishmentId" } }, _vm._l(_vm.establishments, function(e) {
    return _c("el-option", { key: e.id, attrs: { "value": e.id, "label": e.description } });
  }), 1)], 1) : _vm.establishmentName ? _c("span", { staticClass: "occ-branch" }, [_vm._v(_vm._s(_vm.establishmentName))]) : _vm._e()]), _c("div", { staticClass: "occ-filter-group" }, [_c("button", { staticClass: "occ-btn occ-btn-pdf", attrs: { "disabled": _vm.loading }, on: { "click": function($event) {
    return _vm.download("pdf");
  } } }, [_vm._v("Exportar PDF")]), _c("button", { staticClass: "occ-btn occ-btn-xls", attrs: { "disabled": _vm.loading }, on: { "click": function($event) {
    return _vm.download("xlsx");
  } } }, [_vm._v("Exportar Excel")])])]), _c("p", { staticClass: "occ-note" }, [_vm._v(" Cuenta las estadías (no las reservas pendientes). Una habitación ocupa la noche de cada día desde su ingreso hasta el día anterior a su salida; los alquileres por horas cuentan una vez el día de ingreso. El ingreso de habitaciones de cada estadía se reparte en partes iguales por noche, así una estadía entre dos meses se divide entre ambos. Los adelantos no se suman. ")]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_c("div", { staticClass: "occ-cards" }, [_c("div", { staticClass: "occ-card occ-card-main" }, [_c("span", { staticClass: "occ-card-label" }, [_vm._v("% Ocupación del periodo")]), _c("span", { staticClass: "occ-card-value" }, [_vm._v(_vm._s(_vm.fmtPct(_vm.totals.percent)))]), _c("span", { staticClass: "occ-card-sub" }, [_vm._v(_vm._s(_vm.totals.nights || 0) + " de " + _vm._s(_vm.totals.available || 0) + " noches · " + _vm._s(_vm.totalRooms) + " hab.")])]), _c("div", { staticClass: "occ-card" }, [_c("span", { staticClass: "occ-card-label" }, [_vm._v("Noches vendidas")]), _c("span", { staticClass: "occ-card-value" }, [_vm._v(_vm._s(_vm.totals.nights || 0))]), _c("span", { staticClass: "occ-card-sub" }, [_vm._v(_vm._s(_vm.totals.avg_rooms || 0) + " hab. por día · " + _vm._s(_vm.totals.stays || 0) + " ingresos")])]), _c("div", { staticClass: "occ-card" }, [_c("span", { staticClass: "occ-card-label" }, [_vm._v("Tarifa promedio (ADR)")]), _c("span", { staticClass: "occ-card-value" }, [_vm._v("S/ " + _vm._s(_vm.money(_vm.totals.adr)))]), _c("span", { staticClass: "occ-card-sub" }, [_vm._v("Ingreso hab. / noches vendidas")])]), _c("div", { staticClass: "occ-card" }, [_c("span", { staticClass: "occ-card-label" }, [_vm._v("RevPAR")]), _c("span", { staticClass: "occ-card-value" }, [_vm._v("S/ " + _vm._s(_vm.money(_vm.totals.revpar)))]), _c("span", { staticClass: "occ-card-sub" }, [_vm._v("Ingreso hab. / noches disponibles")])]), _c("div", { staticClass: "occ-card" }, [_c("span", { staticClass: "occ-card-label" }, [_vm._v("Ingreso habitaciones")]), _c("span", { staticClass: "occ-card-value" }, [_vm._v("S/ " + _vm._s(_vm.money(_vm.totals.room_revenue)))]), _c("span", { staticClass: "occ-card-sub" }, [_vm._v("Mejor día: " + _vm._s(_vm.totals.best || "-"))])]), _c("div", { staticClass: "occ-card" }, [_c("span", { staticClass: "occ-card-label" }, [_vm._v("Ingreso productos")]), _c("span", { staticClass: "occ-card-value" }, [_vm._v("S/ " + _vm._s(_vm.money(_vm.totals.product_revenue)))]), _c("span", { staticClass: "occ-card-sub" }, [_vm._v("Consumos cargados en el periodo")])])]), _c("div", { staticClass: "card occ-block" }, [_c("div", { staticClass: "card-body" }, [_c("h5", { staticClass: "occ-title" }, [_vm._v("Ocupación por día · " + _vm._s(_vm.monthText))]), _vm.days.length ? _c("div", { staticClass: "occ-chart" }, [_vm._m(1), _c("div", { staticClass: "occ-chart-bars" }, _vm._l(_vm.days, function(d) {
    return _c("div", { key: d.date, staticClass: "occ-bar-col", attrs: { "title": `${d.weekday} ${d.label}: ${d.occupied} de ${_vm.totalRooms} hab. (${_vm.fmtPct(d.percent)}) · S/ ${_vm.money(d.revenue)}` } }, [_c("div", { staticClass: "occ-bar-track" }, [_c("div", { staticClass: "occ-bar", class: _vm.barClass(d.percent), style: { height: d.percent + "%" } })]), _c("span", { staticClass: "occ-bar-label", class: { weekend: d.weekday === "Sáb" || d.weekday === "Dom" } }, [_vm._v(_vm._s(d.day))])]);
  }), 0)]) : _vm._e(), _vm._m(2)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-5 occ-block" }, [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("h5", { staticClass: "occ-title" }, [_vm._v("Por categoría")]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm table-bordered occ-table mb-0" }, [_vm._m(3), _c("tbody", [_vm._l(_vm.categories, function(c) {
    return _c("tr", { key: c.category }, [_c("td", [_vm._v(_vm._s(c.category))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(c.rooms))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(c.nights))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(_vm.fmtPct(c.percent)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(c.revenue)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(c.adr)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(c.revpar)))])]);
  }), !_vm.categories.length ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "7" } }, [_vm._v("Sin habitaciones")])]) : _vm._e()], 2)])])])])]), _c("div", { staticClass: "col-lg-7 occ-block" }, [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("h5", { staticClass: "occ-title" }, [_vm._v("Ranking por habitación")]), _c("div", { staticClass: "table-responsive occ-scroll" }, [_c("table", { staticClass: "table table-sm table-bordered occ-table mb-0" }, [_vm._m(4), _c("tbody", [_vm._l(_vm.rooms, function(r, i) {
    return _c("tr", { key: r.id }, [_c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(i + 1))]), _c("td", [_c("b", [_vm._v(_vm._s(r.name))])]), _c("td", [_vm._v(_vm._s(r.category))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(r.stays))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(r.nights))]), _c("td", [_c("div", { staticClass: "occ-mini" }, [_c("div", { staticClass: "occ-mini-fill", class: _vm.barClass(r.percent), style: { width: r.percent + "%" } })]), _c("small", [_vm._v(_vm._s(_vm.fmtPct(r.percent)))])]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(r.revenue)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(r.adr)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(r.products)))])]);
  }), !_vm.rooms.length ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "9" } }, [_vm._v("Sin habitaciones")])]) : _vm._e()], 2)])])])])])]), _c("div", { staticClass: "card occ-block" }, [_c("div", { staticClass: "card-body" }, [_c("h5", { staticClass: "occ-title" }, [_vm._v("Detalle por día")]), _c("div", { staticClass: "table-responsive occ-scroll" }, [_c("table", { staticClass: "table table-sm table-bordered occ-table mb-0" }, [_vm._m(5), _c("tbody", _vm._l(_vm.days, function(d) {
    return _c("tr", { key: d.date }, [_c("td", [_vm._v(_vm._s(d.weekday) + " " + _vm._s(d.label))]), _c("td", { staticClass: "text-center" }, [_c("b", [_vm._v(_vm._s(d.occupied))])]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(d.free))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(_vm.fmtPct(d.percent)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(d.revenue)))])]);
  }), 0)])])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", [_c("span", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_vm._v("Hoteles")])])]), _c("li", { staticClass: "active" }, [_c("span", [_vm._v("Reporte de ocupación")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "occ-chart-axis" }, [_c("span", [_vm._v("100%")]), _c("span", [_vm._v("50%")]), _c("span", [_vm._v("0%")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "occ-legend" }, [_c("span", [_c("i", { staticClass: "occ-dot high" }), _vm._v(" 70% o más")]), _c("span", [_c("i", { staticClass: "occ-dot mid" }), _vm._v(" 40% a 69%")]), _c("span", [_c("i", { staticClass: "occ-dot low" }), _vm._v(" menos de 40%")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Categoría")]), _c("th", { staticClass: "text-center" }, [_vm._v("Hab.")]), _c("th", { staticClass: "text-center" }, [_vm._v("Noches")]), _c("th", { staticClass: "text-center" }, [_vm._v("% Ocup.")]), _c("th", { staticClass: "text-end" }, [_vm._v("Ingreso")]), _c("th", { staticClass: "text-end" }, [_vm._v("ADR")]), _c("th", { staticClass: "text-end" }, [_vm._v("RevPAR")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("#")]), _c("th", [_vm._v("Habitación")]), _c("th", [_vm._v("Categoría")]), _c("th", { staticClass: "text-center" }, [_vm._v("Estadías")]), _c("th", { staticClass: "text-center" }, [_vm._v("Noches")]), _c("th", [_vm._v("% Ocup.")]), _c("th", { staticClass: "text-end" }, [_vm._v("Ingreso")]), _c("th", { staticClass: "text-end" }, [_vm._v("ADR")]), _c("th", { staticClass: "text-end" }, [_vm._v("Productos")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Día")]), _c("th", { staticClass: "text-center" }, [_vm._v("Ocupadas")]), _c("th", { staticClass: "text-center" }, [_vm._v("Libres")]), _c("th", { staticClass: "text-center" }, [_vm._v("% Ocup.")]), _c("th", { staticClass: "text-end" }, [_vm._v("Ingreso hab. S/")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "2718ec72",
  null,
  null
);
const OccupancyReport = __component__.exports;
export {
  OccupancyReport as default
};
