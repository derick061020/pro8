import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const viewOrder_vue_vue_type_style_index_0_scoped_4aaea46f_lang = "";
const viewOrder_vue_vue_type_style_index_1_lang = "";
const _sfc_main = {
  props: ["order", "company", "suscription", "person"],
  data() {
    return {
      resource: "/full-suscription/pending-payments",
      paymentReceived: false
    };
  },
  created() {
    this.form = {
      order_id: this.order.id + "-" + Date.now(),
      amount: this.order.amount * 100,
      currency: "PEN",
      description: this.order.number,
      customer: {
        email: this.person.email
      }
    };
  },
  computed: {
    planName() {
      return this.order.suscription && this.order.suscription.suscription_plan ? this.order.suscription.suscription_plan.name : "Pago pendiente";
    },
    customerName() {
      const suscription = this.order.suscription;
      if (!suscription)
        return null;
      const c = suscription.customer;
      if (!c)
        return null;
      const parsed = typeof c === "string" ? JSON.parse(c) : c;
      return parsed && parsed.name ? parsed.name : null;
    },
    formattedDueDate() {
      return this.formatDate(this.order.date_of_due);
    },
    dueDateClass() {
      if (!this.order.date_of_due)
        return "";
      const due = new Date(this.order.date_of_due);
      const now = /* @__PURE__ */ new Date();
      const diff = Math.ceil((due - now) / (1e3 * 60 * 60 * 24));
      if (diff < 0)
        return "dd--overdue";
      if (diff <= 3)
        return "dd--soon";
      return "";
    }
  },
  methods: {
    formatDate(raw) {
      if (!raw)
        return "—";
      const d = new Date(raw);
      if (isNaN(d))
        return raw;
      return d.toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
    },
    statusClass(status) {
      const map = {
        pending: "status--pending",
        rejected: "status--rejected",
        expired: "status--expired",
        cancelled: "status--expired",
        paid: "status--paid"
      };
      return map[status] || "status--default";
    },
    statusLabel(status) {
      const map = {
        pending: "Pendiente",
        rejected: "Rechazado",
        expired: "Vencido",
        cancelled: "Cancelado",
        paid: "Pagado"
      };
      return map[status] || status;
    },
    changeStatus(data) {
      if (["venta_exitosa", "PAID", "approved"].includes(data.status)) {
        this.paymentReceived = true;
      }
      this.$http.post(`${this.resource}/${this.order.id}/change-status-orders`, {
        status: data.status,
        order_id: this.form.order_id,
        customer: data.customer
      }).then((response) => {
      }).catch(() => {
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "order-page" }, [_c("div", { staticClass: "company-header" }, [_vm.company.logo ? _c("img", { staticClass: "company-logo", attrs: { "src": _vm.company.logo, "alt": _vm.company.name } }) : _vm._e(), _c("p", { staticClass: "company-name" }, [_vm._v(_vm._s(_vm.company.name))]), _vm.company.ruc ? _c("p", { staticClass: "company-ruc" }, [_vm._v("RUC " + _vm._s(_vm.company.ruc))]) : _vm._e()]), _c("div", { staticClass: "order-card" }, [_c("div", { staticClass: "order-accent" }), _c("div", { staticClass: "order-header" }, [_c("span", { staticClass: "order-badge" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "11", "height": "11", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6" } }), _c("path", { attrs: { "d": "M9 17v1a3 3 0 0 0 6 0v-1" } })]), _vm._v(" Recordatorio de pago · #" + _vm._s(_vm.order.id) + " ")]), _c("h1", { staticClass: "order-plan" }, [_vm._v(_vm._s(_vm.planName))])]), _c("div", { staticClass: "order-amount-section" }, [_c("div", { staticClass: "order-amount" }, [_c("span", { staticClass: "order-amount__currency" }, [_vm._v("S/")]), _c("span", { staticClass: "order-amount__value" }, [_vm._v(_vm._s(_vm.order.amount))])]), _c("span", { class: ["order-status", _vm.statusClass(_vm.order.status)] }, [_c("span", { staticClass: "order-status__dot" }), _vm._v(" " + _vm._s(_vm.statusLabel(_vm.order.status)) + " ")])]), _c("dl", { staticClass: "order-details" }, [_c("div", { staticClass: "order-details__row" }, [_c("dt", [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" } }), _c("path", { attrs: { "d": "M16 3v4" } }), _c("path", { attrs: { "d": "M8 3v4" } }), _c("path", { attrs: { "d": "M4 11h16" } }), _c("path", { attrs: { "d": "M11 15h1" } }), _c("path", { attrs: { "d": "M12 15v3" } })]), _vm._v(" Vencimiento ")]), _c("dd", { class: _vm.dueDateClass }, [_vm._v(_vm._s(_vm.formattedDueDate))])]), _vm.customerName ? _c("div", { staticClass: "order-details__row" }, [_c("dt", [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" } })]), _vm._v(" Cliente ")]), _c("dd", [_vm._v(_vm._s(_vm.customerName))])]) : _vm._e(), _vm.order.date_of_issue ? _c("div", { staticClass: "order-details__row" }, [_c("dt", [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M12 7v5l3 3" } })]), _vm._v(" Emitido ")]), _c("dd", [_vm._v(_vm._s(_vm.formatDate(_vm.order.date_of_issue)))])]) : _vm._e()]), _c("div", { staticClass: "order-divider" }), _c("div", { staticClass: "order-checkout" }, [_vm.order.status === "paid" ? _c("div", { staticClass: "order-alert order-alert--success" }, [_c("svg", { staticStyle: { "flex-shrink": "0" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "17", "height": "17", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" Este pago ya fue procesado correctamente ")]) : [_c("checkout-tenant", { attrs: { "form": _vm.form }, on: { "submit": _vm.changeStatus } }), _c("div", { staticClass: "order-alert order-alert--warning" }, [_c("svg", { staticStyle: { "flex-shrink": "0" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9v4" } }), _c("path", { attrs: { "d": "M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" } }), _c("path", { attrs: { "d": "M12 16h.01" } })]), _vm._v(" " + _vm._s(_vm.paymentReceived ? "Recibimos tu pago; lo confirmaremos en breve." : "Pago pendiente de procesar") + " ")])]], 2)])]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "4aaea46f",
  null,
  null
);
const viewOrder = __component__.exports;
export {
  viewOrder as default
};
