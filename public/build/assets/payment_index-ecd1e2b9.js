import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const payment_index_vue_vue_type_style_index_0_scoped_e9ce9131_lang = "";
const _sfc_main = {
  props: {
    canConfigure: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      resource: "cuenta",
      records: [],
      payments_records: [],
      currentPage: 1,
      pageSize: 10,
      gateway_enabled: false
    };
  },
  computed: {
    sortedPayments() {
      const order = [2, 1, 3, 4];
      return this.payments_records.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    },
    paginatedRecords() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.records.slice(start, start + this.pageSize);
    }
  },
  created() {
    this.getData();
  },
  watch: {
    records() {
      this.currentPage = 1;
    }
  },
  methods: {
    getData() {
      this.$http.get(`/${this.resource}/payment_records`).then((response) => {
        this.records = response.data.data;
        this.payments_records = response.data.pays || [];
        this.gateway_enabled = !!response.data.gateway_enabled;
      });
    },
    canPay(record) {
      const isPayable = record.order_state_id === 1 || record.order_state_id === 3;
      return isPayable && !!record.payment_url && this.gateway_enabled;
    },
    clickPayment(record) {
      window.open(record.payment_url, "_blank", "noopener");
    },
    getStateColor(stateId) {
      switch (stateId) {
        case 1:
          return "var(--warning, #ff8400)";
        case 2:
          return "var(--success, #00c666)";
        case 3:
          return "var(--danger, #ff0066)";
        case 4:
          return "var(--muted, #99abb4)";
      }
    },
    getStateBadgeClass(stateId) {
      switch (stateId) {
        case 1:
          return "badge-warning";
        case 2:
          return "badge-success";
        case 3:
          return "badge-danger";
        case 4:
          return "badge-dark";
      }
    },
    getStateIcon(stateId) {
      switch (stateId) {
        case 1:
          return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" class="icon-transparent"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M17 3.34a10 10 0 1 1 -15 8.66l.005 -.324a10 10 0 0 1 14.995 -8.336m-5 2.66a1 1 0 0 0 -1 1v5.026l.009 .105l.02 .107l.04 .129l.048 .102l.046 .078l.042 .06l.069 .08l.088 .083l.083 .062l3 2a1 1 0 1 0 1.11 -1.664l-2.555 -1.704v-4.464a1 1 0 0 0 -.883 -.993z" /></svg>`;
        case 2:
          return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" class="icon-transparent"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M17 3.34a10 10 0 1 1 -14.995 8.984l-.005 -.324l.005 -.324a10 10 0 0 1 14.995 -8.336zm-1.293 5.953a1 1 0 0 0 -1.32 -.083l-.094 .083l-3.293 3.292l-1.293 -1.292l-.094 -.083a1 1 0 0 0 -1.403 1.403l.083 .094l2 2l.094 .083a1 1 0 0 0 1.226 0l.094 -.083l4 -4l.083 -.094a1 1 0 0 0 -.083 -1.32z" /></svg>`;
        case 3:
          return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" class="icon-transparent"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 1.67c.955 0 1.845 .467 2.39 1.247l.105 .16l8.114 13.548a2.914 2.914 0 0 1 -2.307 4.363l-.195 .008h-16.225a2.914 2.914 0 0 1 -2.582 -4.2l.099 -.185l8.11 -13.538a2.914 2.914 0 0 1 2.491 -1.403zm.01 13.33l-.127 .007a1 1 0 0 0 0 1.986l.117 .007l.127 -.007a1 1 0 0 0 0 -1.986l-.117 -.007zm-.01 -7a1 1 0 0 0 -.993 .883l-.007 .117v4l.007 .117a1 1 0 0 0 1.986 0l.007 -.117v-4l-.007 -.117a1 1 0 0 0 -.993 -.883z" /></svg>`;
        case 4:
          return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-transparent-ban"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M5.7 5.7l12.6 12.6" /></svg>`;
        default:
          return "";
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_vm.canConfigure ? _c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button", "href": "/cuenta/configuration" } }, [_c("i", { staticClass: "fas fa-cogs" }), _vm._v(" Configuración ")]) : _vm._e()])]), _c("div", { staticClass: "col-md-12 container px-0 mb-3" }, [_c("div", { staticClass: "row" }, [_vm._l(_vm.sortedPayments, function(pay) {
    return [_c("div", { key: pay.id, staticClass: "col-12 col-sm-6 col-lg-3 mb-2" }, [_c("div", { staticClass: "status-container p-3 d-flex align-items-center justify-content-between", style: { backgroundColor: _vm.getStateColor(pay.id) } }, [_c("div", [_c("span", { staticClass: "status-price" }, [_vm._v("S/ " + _vm._s(parseFloat(pay.total).toFixed(2)))]), _c("p", { staticClass: "m-0" }, [_vm._v(_vm._s(pay.name))])]), _c("div", { domProps: { "innerHTML": _vm._s(_vm.getStateIcon(pay.id)) } })])])];
  })], 2)]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", [_vm._l(_vm.paginatedRecords, function(record) {
    return _c("tr", { key: record.id }, [_c("td", { staticClass: "text-start fw-bold" }, [_c("span", [_vm._v("#" + _vm._s(record.order))]), _c("br"), _c("span", { staticClass: "badge badge-pill", class: record.created_by === "Manual" ? "badge-info" : "badge-secondary" }, [_vm._v(" " + _vm._s(record.created_by) + " ")])]), _c("td", [_c("span", { staticClass: "text-muted" }, [_vm._v(_vm._s(record.description))])]), _c("td", { staticClass: "text-center" }, [_vm._v("S/ " + _vm._s(parseFloat(record.amount).toFixed(2)))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(record.due_date))]), _c("td", { staticClass: "text-center" }, [_c("span", { staticClass: "badge badge-pill", class: _vm.getStateBadgeClass(record.order_state_id) }, [_vm._v(" " + _vm._s(record.order_state) + " ")]), _c("br"), record.date_of_payment ? _c("span", { staticClass: "text-muted small" }, [_vm._v(" " + _vm._s(record.date_of_payment) + " ")]) : _vm._e()]), _c("td", { staticClass: "text-center" }, [_vm.canPay(record) ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickPayment(record);
    } } }, [_vm._v(" Pagar ")]) : _c("span", { staticClass: "text-muted small" }, [_vm._v("Sin acciones")])])]);
  }), !_vm.records.length ? _c("tr", [_c("td", { staticClass: "text-center text-muted py-4", attrs: { "colspan": "6" } }, [_vm._v(" No tienes órdenes de pago registradas. ")])]) : _vm._e()], 2)])]), _vm.records.length > _vm.pageSize ? _c("div", { staticClass: "mt-3" }, [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.records.length, "page-size": _vm.pageSize, "current-page": _vm.currentPage }, on: { "update:currentPage": function($event) {
    _vm.currentPage = $event;
  }, "update:current-page": function($event) {
    _vm.currentPage = $event;
  } } })], 1) : _vm._e()])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Pagos")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticClass: "text-start" }, [_vm._v("ID de orden")]), _c("th", [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Monto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Fecha de vencimiento")]), _c("th", { staticClass: "text-center" }, [_vm._v("Estado")]), _c("th", { staticClass: "text-center" }, [_vm._v("Acciones")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "e9ce9131",
  null,
  null
);
const payment_index = __component__.exports;
export {
  payment_index as default
};
