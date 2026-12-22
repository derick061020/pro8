import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const client_vue_vue_type_style_index_0_scoped_8e0bd7f6_lang = "";
const _sfc_main = {
  props: {
    publicKey: { type: String, required: true },
    planId: { type: String, required: true },
    initialPlan: { type: Object, required: true },
    company: { type: Object, required: true }
  },
  data() {
    return {
      isChecking: false,
      plan: this.initialPlan,
      form: {
        amount: this.initialPlan.total * 100,
        order_id: this.initialPlan.id + "-" + Date.now(),
        currency: "PEN",
        description: this.initialPlan.name,
        customer: {
          name: "",
          lastName: "",
          email: "",
          phone: "",
          identity_document_type_id: "",
          number: ""
        }
      },
      ordenId: "",
      paymentResult: null,
      isSubmitting: false
    };
  },
  computed: {
    customerComplete() {
      const c = this.form.customer;
      return !!(c.email && c.identity_document_type_id && c.number && c.phone);
    }
  },
  methods: {
    /**
     * 
     * @param data -> {
     *  status: 0,
     * }
     */
    async submit(data) {
      this.isSubmitting = true;
      try {
        await this.$http.post(`/full_suscription/plans/create-suscription`, {
          status: data.status,
          plan_id: this.planId,
          customer: data.customer
        });
        this.paymentResult = { paid: data.paid };
      } catch (e) {
        this.paymentResult = { paid: false };
      } finally {
        this.isSubmitting = false;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "sub-page" }, [_vm.isChecking ? _c("div", { staticClass: "sub-loading" }, [_c("div", { staticClass: "sub-spinner" }), _c("p", { staticClass: "sub-loading__text" }, [_vm._v("Cargando información del plan...")])]) : _c("div", { staticClass: "sub-center" }, [_c("div", { staticClass: "company-header" }, [_vm.company.logo ? _c("img", { staticClass: "company-logo", attrs: { "src": _vm.company.logo, "alt": _vm.company.name } }) : _vm._e(), _c("p", { staticClass: "company-name" }, [_vm._v(_vm._s(_vm.company.name))]), _vm.company.ruc ? _c("p", { staticClass: "company-ruc" }, [_vm._v("RUC " + _vm._s(_vm.company.ruc))]) : _vm._e()]), _c("div", { staticClass: "pricing-card" }, [_c("div", { staticClass: "pricing-accent" }), _c("div", { staticClass: "pricing-header" }, [_c("span", { staticClass: "pricing-badge" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "11", "height": "11", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12" } }), _c("path", { attrs: { "d": "M20 12v4h-4a2 2 0 0 1 0 -4h4" } })]), _vm._v(" Nueva suscripción ")]), _c("h1", { staticClass: "pricing-name" }, [_vm._v(_vm._s(_vm.plan.name))]), _vm.plan.description ? _c("p", { staticClass: "pricing-desc" }, [_vm._v(_vm._s(_vm.plan.description))]) : _vm._e()]), _c("div", { staticClass: "pricing-price" }, [_c("div", { staticClass: "pricing-amount-row" }, [_c("span", { staticClass: "pricing-currency" }, [_vm._v("S/")]), _c("span", { staticClass: "pricing-amount" }, [_vm._v(_vm._s(_vm.plan.total))])]), _c("span", { staticClass: "pricing-period" }, [_vm._v(" por " + _vm._s(_vm.plan.quantity_period > 1 ? _vm.plan.quantity_period + " " : "") + _vm._s(_vm.plan.cat_period ? _vm.plan.cat_period.name : "período") + " ")])]), _vm.plan.trial_days && _vm.plan.trial_days > 0 ? _c("div", { staticClass: "pricing-trial" }, [_c("svg", { staticStyle: { "flex-shrink": "0" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M12 7v5l3 3" } })]), _vm._v(" " + _vm._s(_vm.plan.trial_days) + " días de prueba gratis ")]) : _vm._e(), _vm.plan.items && _vm.plan.items.length ? _c("ul", { staticClass: "pricing-items" }, _vm._l(_vm.plan.items, function(item, i) {
    return _c("li", { key: i }, [_c("svg", { staticClass: "item-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })]), _c("span", [_vm._v(_vm._s(item.description || item.name || item))])]);
  }), 0) : _vm._e(), _c("ul", { staticClass: "pricing-features" }, [_c("li", [_c("svg", { staticClass: "feature-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })]), _vm._v(" Acceso completo al plan ")]), _c("li", [_c("svg", { staticClass: "feature-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" } }), _c("path", { attrs: { "d": "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" } })]), _vm._v(" Renovación automática ")]), _c("li", [_c("svg", { staticClass: "feature-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M3 10h18" } }), _c("path", { attrs: { "d": "M7 15h.01" } }), _c("path", { attrs: { "d": "M11 15h2" } })]), _vm._v(" Pago seguro con MercadoPago ")])]), _c("div", { staticClass: "pricing-divider" }), _vm.paymentResult !== null ? _c("div", { staticClass: "payment-result" }, [_vm.paymentResult.paid ? [_c("div", { staticClass: "result-icon result-icon--success" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })])]), _c("h2", { staticClass: "result-title result-title--success" }, [_vm._v("¡Recibimos tu solicitud!")]), _c("p", { staticClass: "result-desc" }, [_vm._v("Confirmaremos tu pago y activaremos tu suscripción al plan "), _c("strong", [_vm._v(_vm._s(_vm.plan.name))]), _vm._v(". Recibirás la confirmación en tu correo.")])] : [_c("div", { staticClass: "result-icon result-icon--pending" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M12 7v5l3 3" } })])]), _c("h2", { staticClass: "result-title result-title--pending" }, [_vm._v("Pago en proceso")]), _c("p", { staticClass: "result-desc" }, [_vm._v("Tu pago está siendo procesado por la entidad financiera. Una vez confirmado, tu suscripción quedará activa. Revisa tu correo para más detalles.")])]], 2) : [_c("div", { staticClass: "pricing-checkout" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico")]), _c("el-input", { attrs: { "type": "email", "placeholder": "tu@correo.com" }, model: { value: _vm.form.customer.email, callback: function($$v) {
    _vm.$set(_vm.form.customer, "email", $$v);
  }, expression: "form.customer.email" } })], 1), _c("div", { staticClass: "form-group col-5" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo doc.")]), _c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.form.customer.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form.customer, "identity_document_type_id", $$v);
  }, expression: "form.customer.identity_document_type_id" } }, [_c("el-option", { attrs: { "label": "DNI", "value": "1" } }), _c("el-option", { attrs: { "label": "RUC", "value": "6" } })], 1)], 1), _c("div", { staticClass: "form-group col-7" }, [_c("label", { staticClass: "control-label" }, [_vm._v("N.° de documento")]), _c("el-input", { attrs: { "placeholder": "12345678" }, model: { value: _vm.form.customer.number, callback: function($$v) {
    _vm.$set(_vm.form.customer, "number", $$v);
  }, expression: "form.customer.number" } })], 1), _c("div", { staticClass: "form-group col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { attrs: { "type": "tel", "placeholder": "999 999 999" }, model: { value: _vm.form.customer.phone, callback: function($$v) {
    _vm.$set(_vm.form.customer, "phone", $$v);
  }, expression: "form.customer.phone" } })], 1)]), _c("checkout-tenant", { attrs: { "form": _vm.form, "disabled": !_vm.customerComplete || _vm.isSubmitting }, on: { "submit": _vm.submit } })], 1), _c("p", { staticClass: "pricing-secure" }, [_c("svg", { staticStyle: { "flex-shrink": "0" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3" } })]), _vm._v(" Transacción 100% segura y encriptada ")])]], 2)])]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "8e0bd7f6",
  null,
  null
);
const client = __component__.exports;
export {
  client as default
};
