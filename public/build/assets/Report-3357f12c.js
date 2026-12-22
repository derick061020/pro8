import { h as hooks } from "./index-9013fab9.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const Report_vue_vue_type_style_index_0_scoped_8b366dea_lang = "";
const _sfc_main = {
  props: {
    establishment: { type: Object, default: null }
  },
  data() {
    return {
      loading: false,
      records: [],
      totals: {},
      byDay: [],
      byCategory: [],
      // El rótulo del resumen diario depende del criterio de fecha
      // (ingresos, salidas o registros): lo decide el servidor.
      byDayTitle: "Ingresos por día",
      byDayHint: "cuánta gente entra cada fecha",
      categories: [],
      rooms: [],
      origins: [
        { value: "whatsapp", label: "WhatsApp" },
        { value: "correo", label: "Correo" },
        { value: "celular", label: "Celular" },
        { value: "presencial", label: "Presencial" },
        { value: "web", label: "Web" }
      ],
      presets: [
        { key: "today", label: "Hoy" },
        { key: "tomorrow", label: "Mañana" },
        { key: "week", label: "Esta semana" },
        { key: "month", label: "Este mes" },
        { key: "next7", label: "Próximos 7 días" }
      ],
      activePreset: "today",
      range: [],
      search: "",
      page: 1,
      pageSize: 25,
      filters: {
        date_field: "input",
        category_id: null,
        room_id: null,
        status: null,
        payment_state: null,
        origin: null,
        reservation_type: null
      }
    };
  },
  computed: {
    criterionHint() {
      return {
        input: "Reservas que INGRESAN en el periodo.",
        output: "Reservas que SALEN en el periodo.",
        stay: "Reservas alojadas durante el periodo (aunque entraran antes).",
        created: "Reservas REGISTRADAS en el periodo."
      }[this.filters.date_field] || "";
    },
    paidPct() {
      const total = parseFloat(this.totals.total) || 0;
      if (total <= 0)
        return 0;
      return Math.round(100 * (parseFloat(this.totals.paid) || 0) / total);
    },
    peakGuests() {
      return this.byDay.reduce((max, d) => Math.max(max, d.guests || 0), 0);
    },
    // La búsqueda filtra en el navegador sobre lo ya traído: es instantánea
    // y no vuelve a pegarle al servidor por cada tecla.
    filteredRecords() {
      const term = this.search.trim().toLowerCase();
      if (!term)
        return this.records;
      return this.records.filter((r) => [
        r.customer,
        r.customer_number,
        r.room,
        r.category,
        r.license_plate,
        r.customer_telephone,
        r.document_number
      ].some((v) => (v || "").toString().toLowerCase().includes(term)));
    },
    pagedRecords() {
      const from = (this.page - 1) * this.pageSize;
      return this.filteredRecords.slice(from, from + this.pageSize);
    }
  },
  watch: {
    search() {
      this.page = 1;
    },
    pageSize() {
      this.page = 1;
    }
  },
  async mounted() {
    this.applyPreset("today", false);
    await Promise.all([this.loadCategories(), this.loadRooms()]);
    await this.fetchReport();
  },
  methods: {
    applyPreset(key, fetch = true) {
      const fmt = "YYYY-MM-DD";
      let start = hooks();
      let end = hooks();
      if (key === "tomorrow") {
        start = hooks().add(1, "day");
        end = start.clone();
      } else if (key === "week") {
        start = hooks().startOf("isoWeek");
        end = hooks().endOf("isoWeek");
      } else if (key === "month") {
        start = hooks().startOf("month");
        end = hooks().endOf("month");
      } else if (key === "next7") {
        end = hooks().add(6, "days");
      }
      this.activePreset = key;
      this.range = [start.format(fmt), end.format(fmt)];
      if (fetch)
        this.fetchReport();
    },
    onRangeChange() {
      this.activePreset = null;
      this.fetchReport();
    },
    resetFilters() {
      this.filters = {
        date_field: "input",
        category_id: null,
        room_id: null,
        status: null,
        payment_state: null,
        origin: null,
        reservation_type: null
      };
      this.search = "";
      this.applyPreset("today");
    },
    queryParams() {
      const [start, end] = this.range && this.range.length === 2 ? this.range : [hooks().format("YYYY-MM-DD"), hooks().format("YYYY-MM-DD")];
      const params = new URLSearchParams({ start, end, date_field: this.filters.date_field });
      Object.keys(this.filters).forEach((key) => {
        if (key === "date_field")
          return;
        const value = this.filters[key];
        if (value !== null && value !== "" && value !== void 0) {
          params.append(key, value);
        }
      });
      return params;
    },
    async fetchReport() {
      if (!this.range || this.range.length !== 2)
        return;
      this.loading = true;
      try {
        const { data } = await this.$http.get(
          `/hotels/reservations/report/data?${this.queryParams().toString()}`
        );
        this.records = data.records || [];
        this.totals = data.totals || {};
        this.byDay = data.by_day || [];
        this.byCategory = data.by_category || [];
        this.byDayTitle = data.by_day_title || "Ingresos por día";
        this.byDayHint = data.by_day_hint || "";
        this.page = 1;
      } catch (e) {
        this.$message.error("No se pudo cargar el reporte.");
      } finally {
        this.loading = false;
      }
    },
    async loadCategories() {
      try {
        const { data } = await this.$http.get("/hotels/reservations/calendar/categories");
        this.categories = data.data || [];
      } catch (e) {
        this.categories = [];
      }
    },
    async loadRooms() {
      try {
        const { data } = await this.$http.get("/hotels/reservations/calendar/rooms");
        this.rooms = data.data || [];
      } catch (e) {
        this.rooms = [];
      }
    },
    download(format) {
      const params = this.queryParams();
      if (format === "pdf")
        params.append("format", "pdf");
      window.open(`/hotels/reservations/calendar/export?${params.toString()}`, "_blank");
    },
    sum(field) {
      return Math.round(
        this.filteredRecords.reduce((acc, r) => acc + (parseFloat(r[field]) || 0), 0) * 100
      ) / 100;
    },
    barWidth(guests) {
      if (!this.peakGuests)
        return "2%";
      return `${Math.max(3, Math.round(100 * guests / this.peakGuests))}%`;
    },
    categoryPct(cat) {
      const total = parseFloat(this.totals.total) || 0;
      if (total <= 0)
        return 0;
      return Math.round(1e3 * cat.total / total) / 10;
    },
    money(value) {
      const amount = parseFloat(value);
      return `S/ ${(isNaN(amount) ? 0 : amount).toFixed(2)}`;
    },
    num(value) {
      const amount = parseFloat(value);
      return (isNaN(amount) ? 0 : amount).toFixed(2);
    },
    shortDate(value) {
      if (!value)
        return "";
      const d = hooks(String(value).substring(0, 10), "YYYY-MM-DD");
      return d.isValid() ? d.format("DD/MM/YYYY") : value;
    },
    weekDay(value) {
      if (!value)
        return "";
      const d = hooks(String(value).substring(0, 10), "YYYY-MM-DD");
      return d.isValid() ? ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][d.day()] : "";
    },
    hhmm(value) {
      return value ? String(value).substring(0, 5) : "";
    },
    statusClass(status) {
      return {
        "Reserva": "pill-blue",
        "En curso": "pill-teal",
        "Finalizado": "pill-slate"
      }[status] || "pill-slate";
    },
    paymentClass(key) {
      return { paid: "pill-ok", partial: "pill-warn", unpaid: "pill-bad" }[key] || "pill-slate";
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "hrep" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels" } }, [_c("svg", { staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])]), _vm._v(" Reporte de Reservas ")]), _vm._m(0)]), _c("div", { staticClass: "hrep-filters" }, [_c("div", { staticClass: "hrep-row hrep-row-top" }, [_c("div", { staticClass: "hrep-presets" }, _vm._l(_vm.presets, function(p) {
    return _c("button", { key: p.key, staticClass: "hrep-preset", class: { active: _vm.activePreset === p.key }, on: { "click": function($event) {
      return _vm.applyPreset(p.key);
    } } }, [_vm._v(_vm._s(p.label))]);
  }), 0), _c("div", { staticClass: "hrep-actions" }, [_c("button", { staticClass: "hrep-btn hrep-btn-ghost", attrs: { "title": "Quitar todos los filtros" }, on: { "click": _vm.resetFilters } }, [_c("svg", { attrs: { "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M3 6h18" } }), _c("path", { attrs: { "d": "M19 6l-.9 12.1a2 2 0 0 1-2 1.9H7.9a2 2 0 0 1-2-1.9L5 6" } }), _c("path", { attrs: { "d": "M10 11v6" } }), _c("path", { attrs: { "d": "M14 11v6" } })]), _vm._v(" Limpiar ")]), _c("button", { staticClass: "hrep-btn hrep-btn-excel", attrs: { "disabled": !_vm.records.length }, on: { "click": function($event) {
    return _vm.download("xlsx");
  } } }, [_c("svg", { attrs: { "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" } }), _c("polyline", { attrs: { "points": "14 2 14 8 20 8" } }), _c("line", { attrs: { "x1": "9", "y1": "13", "x2": "15", "y2": "19" } }), _c("line", { attrs: { "x1": "15", "y1": "13", "x2": "9", "y2": "19" } })]), _vm._v(" Excel ")]), _c("button", { staticClass: "hrep-btn hrep-btn-pdf", attrs: { "disabled": !_vm.records.length }, on: { "click": function($event) {
    return _vm.download("pdf");
  } } }, [_c("svg", { attrs: { "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" } }), _c("polyline", { attrs: { "points": "14 2 14 8 20 8" } }), _c("line", { attrs: { "x1": "12", "y1": "18", "x2": "12", "y2": "12" } }), _c("polyline", { attrs: { "points": "9 15 12 18 15 15" } })]), _vm._v(" Descargar PDF ")])])]), _c("div", { staticClass: "hrep-row hrep-row-fields" }, [_c("div", { staticClass: "hrep-field hrep-field-dates" }, [_c("label", [_vm._v("Periodo")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "daterange", "size": "small", "unlink-panels": "", "range-separator": "a", "start-placeholder": "Desde", "end-placeholder": "Hasta", "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.onRangeChange }, model: { value: _vm.range, callback: function($$v) {
    _vm.range = $$v;
  }, expression: "range" } })], 1), _c("div", { staticClass: "hrep-field hrep-field-criterion" }, [_c("label", [_vm._v("Criterio de fecha")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small" }, on: { "change": _vm.fetchReport }, model: { value: _vm.filters.date_field, callback: function($$v) {
    _vm.$set(_vm.filters, "date_field", $$v);
  }, expression: "filters.date_field" } }, [_c("el-option", { attrs: { "value": "input", "label": "Fecha de ingreso" } }), _c("el-option", { attrs: { "value": "output", "label": "Fecha de salida" } }), _c("el-option", { attrs: { "value": "stay", "label": "Alojados en la fecha" } }), _c("el-option", { attrs: { "value": "created", "label": "Fecha de registro" } })], 1), _c("small", { staticClass: "hrep-hint" }, [_vm._v(_vm._s(_vm.criterionHint))])], 1), _c("div", { staticClass: "hrep-field" }, [_c("label", [_vm._v("Tipo de habitación")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, on: { "change": _vm.fetchReport }, model: { value: _vm.filters.category_id, callback: function($$v) {
    _vm.$set(_vm.filters, "category_id", $$v);
  }, expression: "filters.category_id" } }, _vm._l(_vm.categories, function(c) {
    return _c("el-option", { key: c.id, attrs: { "value": c.id, "label": c.description } });
  }), 1)], 1), _c("div", { staticClass: "hrep-field" }, [_c("label", [_vm._v("Habitación")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "filterable": "", "placeholder": "Todas" }, on: { "change": _vm.fetchReport }, model: { value: _vm.filters.room_id, callback: function($$v) {
    _vm.$set(_vm.filters, "room_id", $$v);
  }, expression: "filters.room_id" } }, _vm._l(_vm.rooms, function(r) {
    return _c("el-option", { key: r.id, attrs: { "value": r.id, "label": r.name } });
  }), 1)], 1), _c("div", { staticClass: "hrep-field" }, [_c("label", [_vm._v("Estado")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, on: { "change": _vm.fetchReport }, model: { value: _vm.filters.status, callback: function($$v) {
    _vm.$set(_vm.filters, "status", $$v);
  }, expression: "filters.status" } }, [_c("el-option", { attrs: { "value": "INICIADO", "label": "En curso" } }), _c("el-option", { attrs: { "value": "FINALIZADO", "label": "Finalizado" } })], 1)], 1), _c("div", { staticClass: "hrep-field" }, [_c("label", [_vm._v("Estado de pago")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, on: { "change": _vm.fetchReport }, model: { value: _vm.filters.payment_state, callback: function($$v) {
    _vm.$set(_vm.filters, "payment_state", $$v);
  }, expression: "filters.payment_state" } }, [_c("el-option", { attrs: { "value": "paid", "label": "Pagado" } }), _c("el-option", { attrs: { "value": "partial", "label": "Adelanto / parcial" } }), _c("el-option", { attrs: { "value": "unpaid", "label": "Sin pagar" } })], 1)], 1), _c("div", { staticClass: "hrep-field" }, [_c("label", [_vm._v("Medio de reserva")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, on: { "change": _vm.fetchReport }, model: { value: _vm.filters.origin, callback: function($$v) {
    _vm.$set(_vm.filters, "origin", $$v);
  }, expression: "filters.origin" } }, _vm._l(_vm.origins, function(o) {
    return _c("el-option", { key: o.value, attrs: { "value": o.value, "label": o.label } });
  }), 1)], 1), _c("div", { staticClass: "hrep-field" }, [_c("label", [_vm._v("Tipo")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, on: { "change": _vm.fetchReport }, model: { value: _vm.filters.reservation_type, callback: function($$v) {
    _vm.$set(_vm.filters, "reservation_type", $$v);
  }, expression: "filters.reservation_type" } }, [_c("el-option", { attrs: { "value": "reserve", "label": "Reservas" } }), _c("el-option", { attrs: { "value": "direct", "label": "Check-in directo" } })], 1)], 1), _c("div", { staticClass: "hrep-field hrep-field-search" }, [_c("label", [_vm._v("Buscar")]), _c("el-input", { attrs: { "size": "small", "clearable": "", "placeholder": "Huésped, documento, habitación o placa" }, model: { value: _vm.search, callback: function($$v) {
    _vm.search = $$v;
  }, expression: "search" } }, [_c("i", { staticClass: "el-input__icon el-icon-search", attrs: { "slot": "prefix" }, slot: "prefix" })])], 1)])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "hrep-body" }, [_c("div", { staticClass: "hrep-kpis" }, [_c("div", { staticClass: "hrep-kpi" }, [_c("span", { staticClass: "hrep-kpi-label" }, [_vm._v("Reservas")]), _c("span", { staticClass: "hrep-kpi-value" }, [_vm._v(_vm._s(_vm.totals.count || 0))]), _c("span", { staticClass: "hrep-kpi-hint" }, [_vm._v("registros en el periodo")])]), _c("div", { staticClass: "hrep-kpi hrep-kpi-accent" }, [_c("span", { staticClass: "hrep-kpi-label" }, [_vm._v("Huéspedes")]), _c("span", { staticClass: "hrep-kpi-value" }, [_vm._v(_vm._s(_vm.totals.guests || 0))]), _c("span", { staticClass: "hrep-kpi-hint" }, [_vm._v(_vm._s(_vm.totals.adults || 0) + " adultos · " + _vm._s(_vm.totals.children || 0) + " niños")])]), _c("div", { staticClass: "hrep-kpi" }, [_c("span", { staticClass: "hrep-kpi-label" }, [_vm._v("Habitaciones")]), _c("span", { staticClass: "hrep-kpi-value" }, [_vm._v(_vm._s(_vm.totals.rooms || 0))]), _c("span", { staticClass: "hrep-kpi-hint" }, [_vm._v("distintas ocupadas")])]), _c("div", { staticClass: "hrep-kpi" }, [_c("span", { staticClass: "hrep-kpi-label" }, [_vm._v("Noches")]), _c("span", { staticClass: "hrep-kpi-value" }, [_vm._v(_vm._s(_vm.totals.nights || 0))]), _c("span", { staticClass: "hrep-kpi-hint" }, [_vm._v("suma de estadías")])]), _c("div", { staticClass: "hrep-kpi" }, [_c("span", { staticClass: "hrep-kpi-label" }, [_vm._v("Importe")]), _c("span", { staticClass: "hrep-kpi-value hrep-kpi-money" }, [_vm._v(_vm._s(_vm.money(_vm.totals.total)))]), _c("span", { staticClass: "hrep-kpi-hint" }, [_vm._v("total facturable")])]), _c("div", { staticClass: "hrep-kpi" }, [_c("span", { staticClass: "hrep-kpi-label" }, [_vm._v("Pagado")]), _c("span", { staticClass: "hrep-kpi-value hrep-kpi-money hrep-ok" }, [_vm._v(_vm._s(_vm.money(_vm.totals.paid)))]), _c("span", { staticClass: "hrep-kpi-hint" }, [_vm._v(_vm._s(_vm.paidPct) + "% cobrado")])]), _c("div", { staticClass: "hrep-kpi hrep-kpi-debt" }, [_c("span", { staticClass: "hrep-kpi-label" }, [_vm._v("Por cobrar")]), _c("span", { staticClass: "hrep-kpi-value hrep-kpi-money hrep-bad" }, [_vm._v(_vm._s(_vm.money(_vm.totals.debt)))]), _c("span", { staticClass: "hrep-kpi-hint" }, [_vm._v("saldo pendiente")])])]), _vm.records.length ? _c("div", { staticClass: "hrep-panels" }, [_c("div", { staticClass: "hrep-panel" }, [_c("div", { staticClass: "hrep-panel-title" }, [_vm._v(" " + _vm._s(_vm.byDayTitle) + " "), _c("small", [_vm._v(_vm._s(_vm.byDayHint))])]), _c("div", { staticClass: "hrep-panel-body" }, [_c("table", { staticClass: "hrep-mini" }, [_vm._m(1), _c("tbody", _vm._l(_vm.byDay, function(d) {
    return _c("tr", { key: d.date, class: { peak: d.guests === _vm.peakGuests } }, [_c("td", [_c("strong", [_vm._v(_vm._s(_vm.shortDate(d.date)))]), _c("span", { staticClass: "hrep-dim" }, [_vm._v(_vm._s(_vm.weekDay(d.date)))])]), _c("td", { staticClass: "ctr" }, [_vm._v(_vm._s(d.count))]), _c("td", { staticClass: "ctr" }, [_vm._v(_vm._s(d.rooms))]), _c("td", { staticClass: "ctr" }, [_c("strong", [_vm._v(_vm._s(d.guests))])]), _c("td", { staticClass: "bar-col" }, [_c("div", { staticClass: "hrep-bar-track" }, [_c("div", { staticClass: "hrep-bar-fill", style: { width: _vm.barWidth(d.guests) } })])]), _c("td", { staticClass: "num" }, [_vm._v(_vm._s(_vm.money(d.total)))])]);
  }), 0)])])]), _c("div", { staticClass: "hrep-panel" }, [_vm._m(2), _c("div", { staticClass: "hrep-panel-body" }, [_c("table", { staticClass: "hrep-mini" }, [_vm._m(3), _c("tbody", _vm._l(_vm.byCategory, function(c) {
    return _c("tr", { key: c.category }, [_c("td", [_c("strong", [_vm._v(_vm._s(c.category))])]), _c("td", { staticClass: "ctr" }, [_vm._v(_vm._s(c.count))]), _c("td", { staticClass: "ctr" }, [_vm._v(_vm._s(c.guests))]), _c("td", { staticClass: "num" }, [_vm._v(_vm._s(_vm.money(c.total)))]), _c("td", { staticClass: "num hrep-dim" }, [_vm._v(_vm._s(_vm.categoryPct(c)) + "%")])]);
  }), 0)])])])]) : _vm._e(), _c("div", { staticClass: "hrep-panel hrep-panel-wide" }, [_c("div", { staticClass: "hrep-panel-title" }, [_vm._v(" Detalle de reservas "), _vm.search ? _c("small", [_vm._v(_vm._s(_vm.filteredRecords.length) + " de " + _vm._s(_vm.records.length) + " registros")]) : _c("small", [_vm._v(_vm._s(_vm.records.length) + " " + _vm._s(_vm.records.length === 1 ? "registro" : "registros"))])]), _c("el-table", { staticStyle: { "width": "100%" }, attrs: { "data": _vm.pagedRecords, "size": "mini", "stripe": "", "empty-text": "No se encontraron reservas con los filtros seleccionados" } }, [_c("el-table-column", { attrs: { "label": "Hab.", "width": "88", "sortable": "", "sort-by": "room" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_c("strong", [_vm._v(_vm._s(s.row.room))]), _c("div", { staticClass: "hrep-dim" }, [_vm._v(_vm._s(s.row.category))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Huésped", "min-width": "190" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_c("strong", [_vm._v(_vm._s(s.row.customer || "—"))]), s.row.customer_number ? _c("div", { staticClass: "hrep-dim" }, [_vm._v("Doc. " + _vm._s(s.row.customer_number))]) : _vm._e()];
  } }]) }), _c("el-table-column", { attrs: { "label": "Teléfono", "width": "105", "prop": "customer_telephone" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_vm._v(_vm._s(s.row.customer_telephone || "—"))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Pax", "width": "62", "align": "center" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_vm._v(" " + _vm._s((s.row.adults || 0) + (s.row.children || 0)) + " "), s.row.children > 0 ? _c("div", { staticClass: "hrep-dim" }, [_vm._v(_vm._s(s.row.adults) + "A·" + _vm._s(s.row.children) + "N")]) : _vm._e()];
  } }]) }), _c("el-table-column", { attrs: { "label": "Ingreso", "width": "112", "sortable": "", "sort-by": "input_date" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_c("strong", [_vm._v(_vm._s(_vm.shortDate(s.row.input_date)))]), _c("div", { staticClass: "hrep-dim" }, [_vm._v(_vm._s(_vm.weekDay(s.row.input_date)) + " " + _vm._s(_vm.hhmm(s.row.input_time)))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Salida", "width": "112", "sortable": "", "sort-by": "output_date" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_vm._v(" " + _vm._s(_vm.shortDate(s.row.output_date)) + " "), _c("div", { staticClass: "hrep-dim" }, [_vm._v(_vm._s(_vm.weekDay(s.row.output_date)) + " " + _vm._s(_vm.hhmm(s.row.output_time)))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Nt", "width": "50", "align": "center", "prop": "duration", "sortable": "" } }), _c("el-table-column", { attrs: { "label": "Medio", "width": "100" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_vm._v(" " + _vm._s(s.row.origin || "—") + " "), _c("div", [_c("span", { staticClass: "hrep-pill", class: _vm.statusClass(s.row.status) }, [_vm._v(_vm._s(s.row.status))])])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Pago", "width": "118" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_c("span", { staticClass: "hrep-pill", class: _vm.paymentClass(s.row.payment_key) }, [_vm._v(_vm._s(s.row.payment_state))]), s.row.document_number ? _c("div", { staticClass: "hrep-dim" }, [_vm._v(_vm._s(s.row.document_number))]) : _vm._e()];
  } }]) }), _c("el-table-column", { attrs: { "label": "Total", "width": "88", "align": "right", "prop": "total", "sortable": "" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_c("strong", [_vm._v(_vm._s(_vm.num(s.row.total)))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Pagado", "width": "88", "align": "right", "prop": "paid", "sortable": "" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_c("span", { staticClass: "hrep-ok" }, [_vm._v(_vm._s(_vm.num(s.row.paid)))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Deuda", "width": "88", "align": "right", "prop": "debt", "sortable": "" }, scopedSlots: _vm._u([{ key: "default", fn: function(s) {
    return [_c("span", { class: s.row.debt > 0 ? "hrep-bad" : "hrep-dim" }, [_vm._v(_vm._s(_vm.num(s.row.debt)))])];
  } }]) })], 1), _vm.filteredRecords.length ? _c("div", { staticClass: "hrep-tfoot" }, [_c("div", { staticClass: "hrep-tfoot-label" }, [_vm._v(" Totales" + _vm._s(_vm.search ? " (filtrados)" : "") + " · " + _vm._s(_vm.filteredRecords.length) + " reservas ")]), _c("div", { staticClass: "hrep-tfoot-nums" }, [_c("span", [_vm._v("Huéspedes "), _c("b", [_vm._v(_vm._s(_vm.sum("adults") + _vm.sum("children")))])]), _c("span", [_vm._v("Noches "), _c("b", [_vm._v(_vm._s(_vm.sum("duration")))])]), _c("span", [_vm._v("Importe "), _c("b", [_vm._v(_vm._s(_vm.money(_vm.sum("total"))))])]), _c("span", [_vm._v("Pagado "), _c("b", { staticClass: "hrep-ok" }, [_vm._v(_vm._s(_vm.money(_vm.sum("paid"))))])]), _c("span", [_vm._v("Deuda "), _c("b", { staticClass: "hrep-bad" }, [_vm._v(_vm._s(_vm.money(_vm.sum("debt"))))])])])]) : _vm._e(), _vm.filteredRecords.length > _vm.pageSize ? _c("div", { staticClass: "hrep-pager" }, [_c("el-pagination", { attrs: { "background": "", "layout": "prev, pager, next, sizes, total", "page-sizes": [25, 50, 100, 200], "page-size": _vm.pageSize, "current-page": _vm.page, "total": _vm.filteredRecords.length }, on: { "update:pageSize": function($event) {
    _vm.pageSize = $event;
  }, "update:page-size": function($event) {
    _vm.pageSize = $event;
  }, "update:currentPage": function($event) {
    _vm.page = $event;
  }, "update:current-page": function($event) {
    _vm.page = $event;
  } } })], 1) : _vm._e()], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", [_c("span", [_c("a", { attrs: { "href": "/hotels" } }, [_vm._v("Hoteles")])])]), _c("li", { staticClass: "active" }, [_c("span", [_vm._v("Reporte de Reservas")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Fecha")]), _c("th", { staticClass: "ctr" }, [_vm._v("Res.")]), _c("th", { staticClass: "ctr" }, [_vm._v("Hab.")]), _c("th", { staticClass: "ctr" }, [_vm._v("Huésp.")]), _c("th", { staticClass: "bar-col" }, [_vm._v("Ocupación")]), _c("th", { staticClass: "num" }, [_vm._v("Importe")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "hrep-panel-title" }, [_vm._v(" Por tipo de habitación "), _c("small", [_vm._v("cómo se reparte el periodo")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Tipo")]), _c("th", { staticClass: "ctr" }, [_vm._v("Res.")]), _c("th", { staticClass: "ctr" }, [_vm._v("Huésp.")]), _c("th", { staticClass: "num" }, [_vm._v("Importe")]), _c("th", { staticClass: "num" }, [_vm._v("%")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "8b366dea",
  null,
  null
);
const Report = __component__.exports;
export {
  Report as default
};
