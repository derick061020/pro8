import { h as hooks } from "./index-9013fab9.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const DailyIncome_vue_vue_type_style_index_0_scoped_c7f40235_lang = "";
const _sfc_main = {
  data() {
    return {
      loading: false,
      dateFrom: hooks().format("YYYY-MM-DD"),
      dateTo: hooks().format("YYYY-MM-DD"),
      activePreset: "today",
      presets: [
        { key: "today", label: "Hoy" },
        { key: "yesterday", label: "Ayer" },
        { key: "week", label: "Esta semana" },
        { key: "month", label: "Este mes" }
      ],
      methods: [],
      days: [],
      turns: [],
      totals: { by_method: {}, total: 0 },
      expanded: {},
      expandedDays: {},
      showRoomsNow: false,
      roomsNow: { occupied: 0, total: 0, names: [] },
      establishments: [],
      establishmentId: null
    };
  },
  computed: {
    cashMethodId() {
      const cash = this.methods.find((m) => (m.description || "").toLowerCase().includes("efectivo"));
      return cash ? cash.id : null;
    },
    cashLabel() {
      const cash = this.methods.find((m) => m.id === this.cashMethodId);
      return cash ? cash.description : "Efectivo";
    }
  },
  created() {
    this.load();
  },
  methods: {
    applyPreset(key) {
      this.activePreset = key;
      const today = hooks();
      const ranges = {
        today: [today.clone(), today.clone()],
        yesterday: [today.clone().subtract(1, "day"), today.clone().subtract(1, "day")],
        week: [today.clone().startOf("isoWeek"), today.clone()],
        month: [today.clone().startOf("month"), today.clone()]
      };
      [this.dateFrom, this.dateTo] = ranges[key].map((d) => d.format("YYYY-MM-DD"));
      this.load();
    },
    beforeFrom(date) {
      return this.dateFrom ? hooks(date).format("YYYY-MM-DD") < this.dateFrom : false;
    },
    onFromChange() {
      if (this.dateTo < this.dateFrom)
        this.dateTo = this.dateFrom;
      this.activePreset = null;
      this.load();
    },
    onToChange() {
      if (this.dateTo < this.dateFrom)
        this.dateFrom = this.dateTo;
      this.activePreset = null;
      this.load();
    },
    removePayment(d) {
      const text = `¿Quitar el pago de S/ ${this.money(d.amount)} (${d.concept}${d.customer ? " · " + d.customer : ""})? Úselo sólo si se registró por error: se borra el pago y sale también de la caja. No se puede deshacer.`;
      this.$confirm(text, "Quitar pago", { confirmButtonText: "Sí, quitar", cancelButtonText: "Cancelar", type: "warning" }).then(async () => {
        var _a, _b;
        try {
          const { data } = await this.$http.post(`/hotels/income-report/payments/${d.id}/remove`);
          this.$message.success(data.message || "Pago quitado.");
          this.load();
        } catch (e) {
          this.$message.error(((_b = (_a = e.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "No se pudo quitar el pago.");
        }
      }).catch(() => {
      });
    },
    toggleDay(date) {
      this.$set(this.expandedDays, date, !this.expandedDays[date]);
    },
    async load() {
      var _a;
      if (!this.dateFrom || !this.dateTo)
        return;
      this.loading = true;
      try {
        const params = { from: this.dateFrom, to: this.dateTo };
        if (this.establishmentId !== null)
          params.establishment_id = this.establishmentId;
        const { data } = await this.$http.get("/hotels/income-report/data", { params });
        this.establishments = data.establishments || [];
        this.establishmentId = data.establishment_id;
        this.methods = data.methods || [];
        this.days = data.days || [];
        this.turns = data.turns || [];
        this.totals = data.totals || { by_method: {}, total: 0 };
        this.roomsNow = data.rooms_now || { occupied: 0, total: 0, names: [] };
        this.expandedDays = {};
        if (data.from && data.to && (data.from !== this.dateFrom || data.to !== this.dateTo)) {
          this.dateFrom = data.from;
          this.dateTo = data.to;
          this.$message.info("El periodo se limitó a 2 meses.");
        }
      } catch (e) {
        this.$message.error(((_a = e.response) == null ? void 0 : _a.status) === 403 ? "Sólo un administrador puede ver este reporte." : "No se pudo cargar el reporte.");
      } finally {
        this.loading = false;
      }
    },
    exportExcel() {
      if (!this.dateFrom || !this.dateTo)
        return;
      const q = new URLSearchParams({ from: this.dateFrom, to: this.dateTo, establishment_id: this.establishmentId ?? "all" });
      window.open(`/hotels/income-report/export?${q.toString()}`, "_blank");
    },
    selectBranch(id) {
      if (this.establishmentId === id)
        return;
      this.establishmentId = id;
      this.expanded = {};
      this.load();
    },
    toggle(id) {
      this.$set(this.expanded, id, !this.expanded[id]);
    },
    methodName(id) {
      const m = this.methods.find((x) => String(x.id) === String(id));
      return m ? m.description : "Otros";
    },
    money(value) {
      const n = Number(value) || 0;
      return n === 0 ? "—" : n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    dayLabel(date) {
      const [y, m, d] = date.split("-").map(Number);
      return new Intl.DateTimeFormat("es-PE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(y, m - 1, d));
    },
    dateTime(value) {
      if (!value)
        return "—";
      const m = hooks(value, ["YYYY-MM-DD HH:mm:ss", "YYYY-MM-DD HH:mm", "YYYY-MM-DD"]);
      return m.isValid() ? m.format("DD/MM HH:mm") : value;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "dinc" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_c("svg", { staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12" } }), _c("path", { attrs: { "d": "M20 12v4h-4a2 2 0 0 1 0 -4h4" } })])]), _vm._v(" Ingresos diarios ")]), _vm._m(0)]), _vm.establishments.length > 1 ? _c("div", { staticClass: "dinc-branches" }, [_vm._l(_vm.establishments, function(e) {
    return _c("button", { key: e.id, staticClass: "dinc-branch", class: { active: _vm.establishmentId === e.id }, on: { "click": function($event) {
      return _vm.selectBranch(e.id);
    } } }, [_vm._v(" " + _vm._s(e.description) + " ")]);
  }), _c("button", { staticClass: "dinc-branch", class: { active: _vm.establishmentId === "all" }, on: { "click": function($event) {
    return _vm.selectBranch("all");
  } } }, [_vm._v("Todas")])], 2) : _vm._e(), _c("div", { staticClass: "dinc-filters" }, [_c("div", { staticClass: "dinc-presets" }, _vm._l(_vm.presets, function(p) {
    return _c("button", { key: p.key, staticClass: "dinc-preset", class: { active: _vm.activePreset === p.key }, on: { "click": function($event) {
      return _vm.applyPreset(p.key);
    } } }, [_vm._v(" " + _vm._s(p.label) + " ")]);
  }), 0), _c("div", { staticClass: "dinc-range" }, [_c("button", { staticClass: "dinc-export", attrs: { "disabled": _vm.loading || !_vm.turns.length }, on: { "click": _vm.exportExcel } }, [_c("svg", { attrs: { "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" } }), _c("polyline", { attrs: { "points": "14 2 14 8 20 8" } }), _c("line", { attrs: { "x1": "9", "y1": "13", "x2": "15", "y2": "19" } }), _c("line", { attrs: { "x1": "15", "y1": "13", "x2": "9", "y2": "19" } })]), _vm._v(" Exportar Excel ")]), _c("label", { staticClass: "dinc-date" }, [_c("span", [_vm._v("Desde")]), _c("el-date-picker", { staticStyle: { "width": "140px" }, attrs: { "type": "date", "size": "small", "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd", "clearable": false, "placeholder": "Desde" }, on: { "change": _vm.onFromChange }, model: { value: _vm.dateFrom, callback: function($$v) {
    _vm.dateFrom = $$v;
  }, expression: "dateFrom" } })], 1), _c("label", { staticClass: "dinc-date" }, [_c("span", [_vm._v("Hasta")]), _c("el-date-picker", { staticStyle: { "width": "140px" }, attrs: { "type": "date", "size": "small", "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd", "clearable": false, "placeholder": "Hasta", "picker-options": { disabledDate: _vm.beforeFrom } }, on: { "change": _vm.onToChange }, model: { value: _vm.dateTo, callback: function($$v) {
    _vm.dateTo = $$v;
  }, expression: "dateTo" } })], 1)])]), _c("p", { staticClass: "dinc-note" }, [_vm._v(' "Ocupadas" son las habitaciones con huésped ese día y "Cobradas" las que pagaron ese día (una estadía de varias noches pagada al entrar sólo se cobra el primer día). Dinero que entró a caja cada día y en cada turno, por método de pago. Un turno es una apertura de caja hasta su cierre (puede durar varios días); aquí sólo se suman sus pagos dentro del periodo elegido. No depende de los comprobantes: cuenta los pagos registrados (habitaciones, notas de venta, comprobantes y otros ingresos). No descuenta gastos. ')]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_c("div", { staticClass: "dinc-cards" }, [_c("div", { staticClass: "dinc-card dinc-card-total" }, [_c("span", { staticClass: "dinc-card-label" }, [_vm._v("Total del periodo")]), _c("span", { staticClass: "dinc-card-value" }, [_vm._v("S/ " + _vm._s(_vm.money(_vm.totals.total)))])]), _c("div", { staticClass: "dinc-card dinc-card-click", class: { active: _vm.showRoomsNow }, attrs: { "title": "Ver qué habitaciones están ocupadas ahora" }, on: { "click": function($event) {
    _vm.showRoomsNow = !_vm.showRoomsNow;
  } } }, [_c("span", { staticClass: "dinc-card-label" }, [_vm._v("Ocupadas ahora "), _c("span", { staticClass: "dinc-caret", class: { open: _vm.showRoomsNow } }, [_vm._v("▸")])]), _c("span", { staticClass: "dinc-card-value" }, [_vm._v(_vm._s(_vm.roomsNow.occupied) + " "), _c("small", { staticClass: "text-muted" }, [_vm._v("de " + _vm._s(_vm.roomsNow.total))])])]), _vm._l(_vm.methods, function(m) {
    return _c("div", { key: m.id, staticClass: "dinc-card" }, [_c("span", { staticClass: "dinc-card-label" }, [_vm._v(_vm._s(m.description))]), _c("span", { staticClass: "dinc-card-value" }, [_vm._v("S/ " + _vm._s(_vm.money(_vm.totals.by_method[m.id])))])]);
  })], 2), _vm.showRoomsNow ? _c("div", { staticClass: "card dinc-block dinc-rooms-now" }, [_c("div", { staticClass: "card-body py-2" }, [_c("b", [_vm._v("Habitaciones ocupadas ahora (" + _vm._s(_vm.roomsNow.occupied) + ")")]), _c("div", { staticClass: "dinc-chips" }, [_vm._l(_vm.roomsNow.names || [], function(r) {
    return _c("span", { key: r, staticClass: "dinc-chip" }, [_vm._v(_vm._s(r))]);
  }), !(_vm.roomsNow.names || []).length ? _c("span", { staticClass: "text-muted" }, [_vm._v("Ninguna.")]) : _vm._e()], 2)])]) : _vm._e(), _c("div", { staticClass: "card dinc-block" }, [_vm._m(1), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0 dinc-table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Fecha")]), _c("th", { staticClass: "text-center" }, [_vm._v("Turnos")]), _c("th", { staticClass: "text-center", attrs: { "title": "Habitaciones con huésped ese día, hayan pagado ese día o no" } }, [_vm._v("Ocupadas")]), _c("th", { staticClass: "text-center", attrs: { "title": "Habitaciones que pagaron ese día" } }, [_vm._v("Cobradas")]), _vm._l(_vm.methods, function(m) {
    return _c("th", { key: m.id, staticClass: "text-end" }, [_vm._v(_vm._s(m.description))]);
  }), _c("th", { staticClass: "text-end" }, [_vm._v("Total")])], 2)]), _c("tbody", [_vm._l(_vm.days, function(d) {
    return [_c("tr", { key: d.date, staticClass: "dinc-turn", on: { "click": function($event) {
      return _vm.toggleDay(d.date);
    } } }, [_c("td", { staticClass: "text-nowrap" }, [_c("span", { staticClass: "dinc-caret", class: { open: _vm.expandedDays[d.date] } }, [_vm._v("▸")]), _vm._v(" " + _vm._s(_vm.dayLabel(d.date)))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(d.turns))]), _c("td", { staticClass: "text-center fw-bold", attrs: { "title": (d.occupied || []).join(", ") } }, [_vm._v(_vm._s((d.occupied || []).length || "—"))]), _c("td", { staticClass: "text-center", attrs: { "title": (d.rooms || []).join(", ") } }, [_vm._v(_vm._s((d.rooms || []).length || "—"))]), _vm._l(_vm.methods, function(m) {
      return _c("td", { key: m.id, staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(d.by_method[m.id])))]);
    }), _c("td", { staticClass: "text-end fw-bold" }, [_vm._v(_vm._s(_vm.money(d.total)))])], 2), _vm.expandedDays[d.date] ? _c("tr", { key: d.date + "-rooms", staticClass: "dinc-detail-row" }, [_c("td", { attrs: { "colspan": _vm.methods.length + 5 } }, [_c("div", { staticClass: "dinc-day-rooms" }, [_c("b", [_vm._v("Ocupadas (" + _vm._s((d.occupied || []).length) + "):")]), _vm._l(d.occupied || [], function(r) {
      return _c("span", { key: "o" + r, staticClass: "dinc-chip", class: { paid: (d.rooms || []).includes(r) } }, [_vm._v(_vm._s(r))]);
    }), !(d.occupied || []).length ? _c("span", { staticClass: "text-muted" }, [_vm._v("ninguna")]) : _vm._e()], 2), _c("div", { staticClass: "dinc-day-rooms" }, [_c("b", [_vm._v("Cobradas ese día (" + _vm._s((d.rooms || []).length) + "):")]), _vm._l(d.rooms || [], function(r) {
      return _c("span", { key: "c" + r, staticClass: "dinc-chip paid" }, [_vm._v(_vm._s(r))]);
    }), !(d.rooms || []).length ? _c("span", { staticClass: "text-muted" }, [_vm._v("ninguna")]) : _vm._e()], 2)])]) : _vm._e()];
  }), !_vm.days.length ? _c("tr", [_c("td", { staticClass: "text-center text-muted py-4", attrs: { "colspan": _vm.methods.length + 5 } }, [_vm._v("No hay ingresos en este periodo.")])]) : _vm._e()], 2)])])]), _c("div", { staticClass: "card dinc-block" }, [_vm._m(2), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0 dinc-table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "28px" } }), _c("th", [_vm._v("Cajero")]), _vm.establishmentId === "all" ? _c("th", [_vm._v("Sucursal")]) : _vm._e(), _c("th", [_vm._v("Apertura")]), _c("th", [_vm._v("Cierre")]), _c("th", { staticClass: "text-end" }, [_vm._v("Abrió con")]), _vm._l(_vm.methods, function(m) {
    return _c("th", { key: m.id, staticClass: "text-end" }, [_vm._v(_vm._s(m.description))]);
  }), _c("th", { staticClass: "text-end" }, [_vm._v("Total ingresos")]), _c("th", { staticClass: "text-end", attrs: { "title": "Abrió con + " + _vm.cashLabel } }, [_vm._v("Efectivo en caja")]), _c("th", [_vm._v("Habitaciones")])], 2)]), _c("tbody", [_vm._l(_vm.turns, function(t) {
    return [_c("tr", { key: t.id, staticClass: "dinc-turn", on: { "click": function($event) {
      return _vm.toggle(t.id);
    } } }, [_c("td", { staticClass: "text-center" }, [_c("span", { staticClass: "dinc-caret", class: { open: _vm.expanded[t.id] } }, [_vm._v("▸")])]), _c("td", [_vm._v(_vm._s(t.cashier || "—"))]), _vm.establishmentId === "all" ? _c("td", [_vm._v(_vm._s(t.establishment || "—"))]) : _vm._e(), _c("td", { staticClass: "text-nowrap" }, [_vm._v(_vm._s(_vm.dateTime(t.opened_at)))]), _c("td", { staticClass: "text-nowrap" }, [t.open ? _c("span", { staticClass: "badge bg-success" }, [_vm._v("Abierta")]) : _c("span", [_vm._v(_vm._s(_vm.dateTime(t.closed_at)))])]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(t.beginning_balance)))]), _vm._l(_vm.methods, function(m) {
      return _c("td", { key: m.id, staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(t.by_method[m.id])))]);
    }), _c("td", { staticClass: "text-end fw-bold" }, [_vm._v(_vm._s(_vm.money(t.total)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(t.beginning_balance + (_vm.cashMethodId ? t.by_method[_vm.cashMethodId] || 0 : 0))))]), _c("td", [t.rooms.length ? _c("span", [_vm._v(_vm._s(t.rooms.length) + " · " + _vm._s(t.rooms.join(", ")))]) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])])], 2), _vm.expanded[t.id] ? _c("tr", { key: t.id + "-detail", staticClass: "dinc-detail-row" }, [_c("td"), _c("td", { attrs: { "colspan": _vm.methods.length + 7 } }, [_c("table", { staticClass: "table table-sm mb-0 dinc-detail" }, [_vm._m(3, true), _c("tbody", [_vm._l(t.detail, function(d, i) {
      return _c("tr", { key: i }, [_c("td", { staticClass: "text-nowrap" }, [_vm._v(_vm._s(_vm.dateTime(d.created_at || d.time)))]), _c("td", { staticClass: "fw-bold" }, [_vm._v(_vm._s(d.room || "—"))]), _c("td", [_vm._v(_vm._s(d.concept))]), _c("td", [_vm._v(_vm._s(d.customer || "—"))]), _c("td", [_vm._v(_vm._s(_vm.methodName(d.method_id)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.money(d.amount)))]), _c("td", { staticClass: "text-end", staticStyle: { "width": "70px" } }, [d.removable ? _c("button", { staticClass: "dinc-remove", attrs: { "title": "Quitar este pago (registrado por error)" }, on: { "click": function($event) {
        $event.stopPropagation();
        return _vm.removePayment(d);
      } } }, [_vm._v("Quitar")]) : _vm._e()])]);
    }), !t.detail.length ? _c("tr", [_c("td", { staticClass: "text-muted text-center", attrs: { "colspan": "7" } }, [_vm._v("Sin ingresos en este turno.")])]) : _vm._e()], 2)])])]) : _vm._e()];
  }), !_vm.turns.length ? _c("tr", [_c("td", { staticClass: "text-center text-muted py-4", attrs: { "colspan": _vm.methods.length + 8 } }, [_vm._v("No hay turnos de caja en este periodo.")])]) : _vm._e()], 2)])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", [_c("span", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_vm._v("Hoteles")])])]), _c("li", { staticClass: "active" }, [_c("span", [_vm._v("Ingresos diarios")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header" }, [_c("b", [_vm._v("Por día")]), _vm._v(" "), _c("small", { staticClass: "text-muted" }, [_vm._v("· haga clic en un día para ver qué habitaciones estuvieron ocupadas")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header" }, [_c("b", [_vm._v("Por turno de caja")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Hora")]), _c("th", [_vm._v("Habitación")]), _c("th", [_vm._v("Concepto")]), _c("th", [_vm._v("Huésped / cliente")]), _c("th", [_vm._v("Método")]), _c("th", { staticClass: "text-end" }, [_vm._v("Monto")]), _c("th")])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "c7f40235",
  null,
  null
);
const DailyIncome = __component__.exports;
export {
  DailyIncome as default
};
