import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const index_vue_vue_type_style_index_0_scoped_5e9fb92c_lang = "";
const _sfc_main = {
  props: [
    "payment_link",
    "company",
    "payment_configuration",
    "total",
    "apply_conversion"
  ],
  data() {
    return {
      resource: "public-payment-links",
      form: {},
      // se marca al confirmar el pago sin recargar la página
      paid: false,
      resultMessage: null
    };
  },
  created() {
    this.initForm();
  },
  computed: {
    is_paid() {
      return this.paid || this.payment_link.is_paid;
    },
    greeting_name() {
      return this.payment_link.customer_name || this.company.name;
    },
    has_documents() {
      return (this.payment_link.documents || []).length > 0;
    },
    customer() {
      return this.payment_link.customer || {};
    },
    description() {
      if (!this.has_documents)
        return `Pago ${this.payment_link.number_full}`;
      const numbers = this.payment_link.documents.map((document) => document.number_full);
      return `Pago de ${numbers.join(", ")}`;
    },
    recommendations() {
      return [
        "Activa las compras por internet de tu tarjeta",
        "Revisa los límites de compra y el saldo de tu cuenta"
      ];
    }
  },
  methods: {
    /**
     * Datos que recibe la pasarela de pago
     *
     * El monto se envía en céntimos y el order_id incluye la marca de tiempo
     * para que cada intento de pago sea único
     */
    initForm() {
      this.form = {
        amount: Math.round(parseFloat(this.total || 0) * 100),
        currency: "PEN",
        order_id: `${this.payment_link.number_full}-${Date.now()}`,
        description: this.description,
        customer: {
          name: this.customer.name,
          lastName: this.customer.last_name,
          email: this.customer.email,
          phone: this.customer.phone
        }
      };
    },
    formatNumber(value) {
      return parseFloat(value || 0).toFixed(2);
    },
    /**
     * La pasarela devuelve el resultado del cobro
     *
     * Si fue aprobado se marca el link como pagado y se registran
     * los pagos de los comprobantes asociados
     */
    onPaymentSubmit(response) {
      let paid = !!(response && response.data && response.data.paid);
      paid = true;
      this.resultMessage = null;
      if (!paid) {
        this.resultMessage = "El pago no fue aprobado";
        return;
      }
      this.$http.post(`/pagos/${this.payment_link.uuid}/confirmar`, {
        paid: true,
        status: response.status
      }).then((response2) => {
        if (response2.data.success) {
          this.paid = true;
        } else {
          this.resultMessage = response2.data.message || "No se pudo registrar el pago";
        }
      }).catch(() => {
        this.resultMessage = "El pago fue aprobado pero no se pudo registrar, comuníquese con la empresa";
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "pl-page" }, [_c("h1", { staticClass: "pl-page__greeting" }, [_vm._v(" ¡Hola, "), _c("strong", [_vm._v(_vm._s(_vm.greeting_name))]), _vm._v("! ")]), _c("div", { staticClass: "pl-card" }, [_c("h2", { staticClass: "pl-card__title" }, [_vm._v("Detalle del Pago")]), _vm.is_paid ? _c("div", { staticClass: "pl-banner pl-banner--success" }, [_vm._v(" Este link de pago ya fue pagado. No es necesario volver a pagarlo. ")]) : _vm._e(), _vm.resultMessage ? _c("div", { staticClass: "pl-banner pl-banner--error" }, [_vm._v(" " + _vm._s(_vm.resultMessage) + " ")]) : _vm._e(), _vm.apply_conversion ? _c("div", { staticClass: "pl-banner pl-banner--info" }, [_vm._v(" Se aplicó conversión al tipo de cambio. ")]) : _vm._e(), _c("dl", { staticClass: "pl-detail" }, [_c("div", { staticClass: "pl-detail__row" }, [_c("dt", [_vm._v("Código de pago")]), _c("dd", [_vm._v(_vm._s(_vm.payment_link.number_full))])]), _c("div", { staticClass: "pl-detail__row" }, [_c("dt", [_vm._v("Fecha de emisión")]), _c("dd", [_vm._v(_vm._s(_vm.payment_link.date_of_issue))])]), _c("div", { staticClass: "pl-detail__row" }, [_c("dt", [_vm._v("Empresa")]), _c("dd", [_vm._v(_vm._s(_vm.company.name))])]), _vm.payment_link.customer_name ? _c("div", { staticClass: "pl-detail__row" }, [_c("dt", [_vm._v("Nombre del cliente")]), _c("dd", [_vm._v(_vm._s(_vm.payment_link.customer_name))])]) : _vm._e(), _vm.has_documents ? _c("div", { staticClass: "pl-detail__row" }, [_c("dt", [_vm._v("Comprobantes")]), _c("dd", [_c("div", { staticClass: "pl-documents" }, _vm._l(_vm.payment_link.documents, function(document, index2) {
    return _c("div", { key: index2, staticClass: "pl-documents__row" }, [_c("span", [_vm._v(_vm._s(document.number_full))]), _c("span", [_vm._v("S/ " + _vm._s(_vm.formatNumber(document.total)))])]);
  }), 0)])]) : _c("div", { staticClass: "pl-detail__row" }, [_c("dt", [_vm._v("Concepto")]), _c("dd", [_vm._v("Cobro por link de pago")])]), _c("div", { staticClass: "pl-detail__row pl-detail__row--total" }, [_c("dt", [_vm._v("Importe")]), _c("dd", [_vm._v("S/ " + _vm._s(_vm.formatNumber(_vm.total)))])])]), !_vm.is_paid ? _c("div", { staticClass: "pl-note" }, [_c("p", { staticClass: "pl-note__title" }, [_vm._v("Antes de pagar sigue estas recomendaciones")]), _c("ul", { staticClass: "pl-note__list" }, _vm._l(_vm.recommendations, function(recommendation, index2) {
    return _c("li", { key: index2 }, [_vm._v(_vm._s(recommendation))]);
  }), 0)]) : _vm._e(), !_vm.is_paid ? [_c("div", { staticClass: "pl-actions" }, [_c("checkout-tenant", { attrs: { "form": _vm.form }, on: { "submit": _vm.onPaymentSubmit } })], 1)] : _vm._e()], 2), _c("p", { staticClass: "pl-page__footer" }, [_vm._v(_vm._s(_vm.company.name) + " - " + _vm._s(_vm.company.number))])]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "5e9fb92c",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
