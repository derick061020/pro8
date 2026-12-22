import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      tab: "machines",
      machines: [],
      events: [],
      meta: { total: 0, per_page: 20, current_page: 1 },
      filters: { machine_id: null, type: null, status: null },
      stats: { pending: 0, error: 0, accepted: 0, discarded: 0 },
      working: null,
      loadingMachines: false,
      loadingEvents: false
    };
  },
  created() {
    this.load();
  },
  methods: {
    load() {
      this.loadMachines();
      if (this.tab === "events")
        this.loadEvents(this.meta.current_page);
    },
    loadMachines() {
      this.loadingMachines = true;
      this.$http.post("/sync/machines/records").then((res) => {
        this.machines = res.data.data;
      }).finally(() => {
        this.loadingMachines = false;
      });
    },
    loadEvents(page = 1) {
      this.loadingEvents = true;
      this.$http.post(`/sync/events/records?page=${page}`, this.filters).then((res) => {
        this.events = res.data.data;
        this.meta = res.data.meta;
      }).finally(() => {
        this.loadingEvents = false;
      });
      this.$http.post("/sync/events/stats").then((res) => {
        this.stats = res.data.data;
      });
    },
    revoke(row) {
      this.$confirm(
        `Se revocará la máquina "${row.name}" y su acceso quedará deshabilitado. Recomendación: la máquina debe SINCRONIZAR sus comprobantes (cerrar caja y enviar) antes de esta acción. ¿Continuar?`,
        "Revocar máquina",
        { type: "warning", confirmButtonText: "Revocar", cancelButtonText: "Cancelar" }
      ).then(() => {
        this.$http.post(`/sync/machines/${row.id}/revoke`).then((res) => {
          this.$message[res.data.success ? "success" : "error"](res.data.message);
          this.loadMachines();
        });
      }).catch(() => {
      });
    },
    releaseSeries(row) {
      this.$confirm(
        `Las series de "${row.name}" quedarán libres para asignarse a otra máquina. ¿Continuar?`,
        "Liberar series",
        { type: "warning", confirmButtonText: "Liberar", cancelButtonText: "Cancelar" }
      ).then(() => {
        this.$http.post(`/sync/machines/${row.id}/release-series`).then((res) => {
          this.$message[res.data.success ? "success" : "error"](res.data.message);
          this.loadMachines();
        });
      }).catch(() => {
      });
    },
    retry(row) {
      this.working = row.id;
      this.$http.post(`/sync/events/${row.id}/retry`).then((res) => {
        this.$message[res.data.success ? "success" : "warning"](res.data.message);
      }).finally(() => {
        this.working = null;
        this.loadEvents(this.meta.current_page);
        this.loadMachines();
      });
    },
    discard(row) {
      this.$confirm(
        "El evento quedará registrado como descartado y saldrá de la bandeja. ¿Continuar?",
        "Descartar evento",
        { type: "warning", confirmButtonText: "Descartar", cancelButtonText: "Cancelar" }
      ).then(() => {
        this.$http.post(`/sync/events/${row.id}/discard`).then((res) => {
          this.$message[res.data.success ? "success" : "error"](res.data.message);
          this.loadEvents(this.meta.current_page);
          this.loadMachines();
        });
      }).catch(() => {
      });
    },
    typeLabel(type) {
      return {
        sale: "Venta",
        sale_note: "Nota de venta",
        void: "Anulación",
        cash_open: "Apertura de caja",
        cash_close: "Cierre de caja"
      }[type] || type;
    },
    statusLabel(status) {
      return {
        accepted: "Aceptado",
        pending: "Pendiente",
        error: "Con error",
        discarded: "Descartado"
      }[status] || status;
    },
    statusTag(status) {
      return { accepted: "success", pending: "warning", error: "danger", discarded: "info" }[status] || "";
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": _vm.direccionUrl } }, [_c("svg", { staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "#2b2b2d", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M21 15h-2.5c-.398 0 -.779 .158 -1.061 .439c-.281 .281 -.439 .663 -.439 1.061c0 .398 .158 .779 .439 1.061c.281 .281 .663 .439 1.061 .439h1c.398 0 .779 .158 1.061 .439c.281 .281 .439 .663 .439 1.061c0 .398 -.158 .779 -.439 1.061c-.281 .281 -.663 .439 -1.061 .439h-2.5" } }), _c("path", { attrs: { "d": "M19 21v1m0 -8v1" } }), _c("path", { attrs: { "d": "M13 21h-7c-.53 0 -1.039 -.211 -1.414 -.586c-.375 -.375 -.586 -.884 -.586 -1.414v-10c0 -.53 .211 -1.039 .586 -1.414c.375 -.375 .884 -.586 1.414 -.586h2m12 3.12v-1.12c0 -.53 -.211 -1.039 -.586 -1.414c-.375 -.375 -.884 -.586 -1.414 -.586h-2" } }), _c("path", { attrs: { "d": "M16 10v-6c0 -.53 -.211 -1.039 -.586 -1.414c-.375 -.375 -.884 -.586 -1.414 -.586h-4c-.53 0 -1.039 .211 -1.414 .586c-.375 .375 -.586 .884 -.586 1.414v6m8 0h-8m8 0h1m-9 0h-1" } }), _c("path", { attrs: { "d": "M8 14v.01" } }), _c("path", { attrs: { "d": "M8 17v.01" } }), _c("path", { attrs: { "d": "M12 13.99v.01" } }), _c("path", { attrs: { "d": "M12 17v.01" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-body pt-2" }, [_c("el-tabs", { on: { "tab-click": _vm.load }, model: { value: _vm.tab, callback: function($$v) {
    _vm.tab = $$v;
  }, expression: "tab" } }, [_c("el-tab-pane", { attrs: { "label": "Máquinas", "name": "machines" } }, [_c("el-table", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingMachines, expression: "loadingMachines" }], staticStyle: { "width": "100%" }, attrs: { "data": _vm.machines, "size": "small" } }, [_c("el-table-column", { attrs: { "prop": "name", "label": "Máquina", "width": "160" } }), _c("el-table-column", { attrs: { "label": "Series" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return _vm._l(scope.row.series, function(s) {
      return _c("div", { key: s }, [_vm._v(_vm._s(s))]);
    });
  } }]) }), _c("el-table-column", { attrs: { "label": "Eventos", "width": "200" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": "success" } }, [_vm._v(_vm._s(scope.row.accepted) + " ok")]), _c("el-tag", { attrs: { "size": "mini", "type": "warning" } }, [_vm._v(_vm._s(scope.row.pending) + " pend.")]), _c("el-tag", { attrs: { "size": "mini", "type": "danger" } }, [_vm._v(_vm._s(scope.row.error) + " error")])];
  } }]) }), _c("el-table-column", { attrs: { "prop": "created_at", "label": "Enrolada", "width": "130" } }), _c("el-table-column", { attrs: { "label": "Estado", "width": "100" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": scope.row.status === "active" ? "success" : "info" } }, [_vm._v(" " + _vm._s(scope.row.status === "active" ? "Activa" : "Revocada") + " ")])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Acciones", "width": "110", "align": "center" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [scope.row.status === "active" ? _c("el-tooltip", { attrs: { "content": "Revocar máquina", "placement": "top" } }, [_c("el-button", { attrs: { "size": "mini", "type": "danger", "plain": "", "circle": "", "icon": "el-icon-remove-outline" }, on: { "click": function($event) {
      return _vm.revoke(scope.row);
    } } })], 1) : _vm._e(), scope.row.status !== "active" && scope.row.has_group ? _c("el-tooltip", { attrs: { "content": "Liberar series para otra máquina", "placement": "top" } }, [_c("el-button", { attrs: { "size": "mini", "type": "warning", "plain": "", "circle": "", "icon": "el-icon-unlock" }, on: { "click": function($event) {
      return _vm.releaseSeries(scope.row);
    } } })], 1) : _vm._e()];
  } }]) })], 1)], 1), _c("el-tab-pane", { attrs: { "label": "Bandeja de eventos", "name": "events" } }, [_c("div", { staticClass: "row mb-3" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "border rounded p-2 text-center", class: _vm.stats.pending ? "border-warning" : "" }, [_c("h4", { staticClass: "mb-0", class: _vm.stats.pending ? "text-warning" : "" }, [_vm._v(_vm._s(_vm.stats.pending))]), _c("small", { staticClass: "text-muted" }, [_vm._v("Pendientes de continuar (tarea programada o Reintentar)")])])]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "border rounded p-2 text-center", class: _vm.stats.error ? "border-danger" : "" }, [_c("h4", { staticClass: "mb-0", class: _vm.stats.error ? "text-danger" : "" }, [_vm._v(_vm._s(_vm.stats.error))]), _c("small", { staticClass: "text-muted" }, [_vm._v("Con error (requieren revisión)")])])]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "border rounded p-2 text-center" }, [_c("h4", { staticClass: "mb-0 text-success" }, [_vm._v(_vm._s(_vm.stats.accepted))]), _c("small", { staticClass: "text-muted" }, [_vm._v("Aceptados")])])])]), _c("div", { staticClass: "row mb-2" }, [_c("div", { staticClass: "col-md-3" }, [_c("el-select", { attrs: { "placeholder": "Máquina", "clearable": "", "size": "small" }, on: { "change": function($event) {
    return _vm.loadEvents(1);
  } }, model: { value: _vm.filters.machine_id, callback: function($$v) {
    _vm.$set(_vm.filters, "machine_id", $$v);
  }, expression: "filters.machine_id" } }, _vm._l(_vm.machines, function(m) {
    return _c("el-option", { key: m.id, attrs: { "value": m.id, "label": m.name } });
  }), 1)], 1), _c("div", { staticClass: "col-md-3" }, [_c("el-select", { attrs: { "placeholder": "Tipo", "clearable": "", "size": "small" }, on: { "change": function($event) {
    return _vm.loadEvents(1);
  } }, model: { value: _vm.filters.type, callback: function($$v) {
    _vm.$set(_vm.filters, "type", $$v);
  }, expression: "filters.type" } }, [_c("el-option", { attrs: { "value": "sale", "label": "Venta" } }), _c("el-option", { attrs: { "value": "sale_note", "label": "Nota de venta" } }), _c("el-option", { attrs: { "value": "void", "label": "Anulación" } }), _c("el-option", { attrs: { "value": "cash_open", "label": "Apertura de caja" } }), _c("el-option", { attrs: { "value": "cash_close", "label": "Cierre de caja" } })], 1)], 1), _c("div", { staticClass: "col-md-3" }, [_c("el-select", { attrs: { "placeholder": "Estado", "clearable": "", "size": "small" }, on: { "change": function($event) {
    return _vm.loadEvents(1);
  } }, model: { value: _vm.filters.status, callback: function($$v) {
    _vm.$set(_vm.filters, "status", $$v);
  }, expression: "filters.status" } }, [_c("el-option", { attrs: { "value": "error", "label": "Con error" } }), _c("el-option", { attrs: { "value": "pending", "label": "Pendiente" } }), _c("el-option", { attrs: { "value": "accepted", "label": "Aceptado" } }), _c("el-option", { attrs: { "value": "discarded", "label": "Descartado" } })], 1)], 1)]), _c("el-table", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingEvents, expression: "loadingEvents" }], staticStyle: { "width": "100%" }, attrs: { "data": _vm.events, "size": "small" } }, [_c("el-table-column", { attrs: { "prop": "machine", "label": "Máquina", "width": "120" } }), _c("el-table-column", { attrs: { "prop": "seq", "label": "#", "width": "60" } }), _c("el-table-column", { attrs: { "label": "Evento", "width": "150" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_vm._v(" " + _vm._s(_vm.typeLabel(scope.row.type)) + " "), scope.row.detail && scope.row.detail !== scope.row.type ? _c("div", [_c("b", [_vm._v(_vm._s(scope.row.detail))])]) : _vm._e()];
  } }]) }), _c("el-table-column", { attrs: { "prop": "occurred_at", "label": "Fecha", "width": "140" } }), _c("el-table-column", { attrs: { "label": "Estado", "width": "100" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": _vm.statusTag(scope.row.status) } }, [_vm._v(_vm._s(_vm.statusLabel(scope.row.status)))])];
  } }]) }), _c("el-table-column", { attrs: { "prop": "message", "label": "Detalle" } }), _c("el-table-column", { attrs: { "label": "Acciones", "width": "190" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [scope.row.can_retry ? _c("el-button", { staticClass: "me-1", attrs: { "size": "mini", "type": "primary", "plain": "", "loading": _vm.working === scope.row.id }, on: { "click": function($event) {
      return _vm.retry(scope.row);
    } } }, [_vm._v("Reintentar")]) : _vm._e(), scope.row.can_discard ? _c("el-button", { attrs: { "size": "mini", "plain": "" }, on: { "click": function($event) {
      return _vm.discard(scope.row);
    } } }, [_vm._v("Descartar")]) : _vm._e()];
  } }]) })], 1), _c("div", { staticClass: "mt-2 text-center" }, [_c("el-pagination", { attrs: { "layout": "prev, pager, next", "total": _vm.meta.total, "page-size": _vm.meta.per_page, "current-page": _vm.meta.current_page }, on: { "current-change": _vm.loadEvents } })], 1)], 1)], 1)], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Vendeya Escritorio ")])])]);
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
