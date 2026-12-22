import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const index_vue_vue_type_style_index_0_scoped_58cd3a16_lang = "";
const IZIPAY_CULQI_EXCLUSIVITY_MESSAGE = "No puedes activar Izipay y Culqi simultáneamente";
const GATEWAY_LOGO_BASE = "/porto-ecommerce/assets/images/payment-gateways";
const _sfc_main = {
  data() {
    return {
      resource: "ecommerce",
      errors: {},
      form: {},
      loading_submit: false,
      bank_accounts: [],
      gatewayLogos: {
        yape: `${GATEWAY_LOGO_BASE}/yape.svg`,
        transfer: `${GATEWAY_LOGO_BASE}/bank-transfer.svg`,
        izipay: `${GATEWAY_LOGO_BASE}/izipay-official.svg?v=5`,
        mercadopago: `${GATEWAY_LOGO_BASE}/mercado-pago.svg`,
        culqi: `${GATEWAY_LOGO_BASE}/culqi.svg?v=2`,
        cash: `${GATEWAY_LOGO_BASE}/cash-delivery.svg`
      },
      gateway_availability: {
        yape: false,
        mercadopago: false,
        culqi: false,
        izipay: false
      }
    };
  },
  computed: {
    hasAvailableGateways() {
      return Object.values(this.gateway_availability).some(Boolean);
    }
  },
  async created() {
    await this.initForm();
    await this.loadRecord();
  },
  methods: {
    async loadRecord() {
      const response = await this.$http.get(`/${this.resource}/record`);
      if (response.data !== "") {
        this.applyServerState(response.data);
      }
    },
    applyServerState(payload) {
      const data = payload.data || {};
      const prefs = data.preferences || {};
      this.gateway_availability = payload.gateway_availability || this.gateway_availability;
      this.bank_accounts = payload.bank_accounts !== void 0 ? payload.bank_accounts : this.bank_accounts;
      this.form.id = data.id;
      this.form.enable_yape = this.gateway_availability.yape && data.enable_yape ? 1 : 0;
      this.form.enable_transfer = data.enable_transfer ? 1 : 0;
      this.form.ecommerce_bank_account_ids = prefs.ecommerce_bank_account_ids || [];
      this.form.enable_cash = prefs.enable_cash ? parseInt(prefs.enable_cash) : 0;
      this.form.cash_title = prefs.cash_title || "Pago contra entrega";
      this.form.cash_description = prefs.cash_description || "";
      this.form.cash_pickup_only = prefs.cash_pickup_only ? 1 : 0;
      this.form.enable_izipay = this.gateway_availability.izipay && prefs.enable_izipay ? parseInt(prefs.enable_izipay) : 0;
      this.form.title_izipay = prefs.title_izipay || "Pago con Izipay";
      this.form.description_izipay = prefs.description_izipay || "";
      this.form.enable_mp = this.gateway_availability.mercadopago && prefs.enable_mp ? parseInt(prefs.enable_mp) : 0;
      this.form.title_mp = prefs.title_mp || "Mercado Pago";
      this.form.description_mp = prefs.description_mp || "";
      this.form.enable_culqi = this.gateway_availability.culqi && prefs.enable_culqi ? parseInt(prefs.enable_culqi) : 0;
      this.form.title_culqi = prefs.title_culqi || "Pago con Tarjeta (Culqi)";
      this.form.description_culqi = prefs.description_culqi || "";
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        enable_yape: 0,
        enable_transfer: 0,
        enable_cash: 0,
        cash_title: "Pago contra entrega",
        cash_description: "",
        cash_pickup_only: 0,
        ecommerce_bank_account_ids: [],
        enable_izipay: 0,
        title_izipay: "Pago con Izipay",
        description_izipay: "",
        enable_mp: 0,
        title_mp: "Mercado Pago",
        description_mp: "",
        enable_culqi: 0,
        title_culqi: "Pago con Tarjeta (Culqi)",
        description_culqi: ""
      };
    },
    hasExclusiveGatewayConflict(gateway, newValue) {
      if (newValue !== 1) {
        return false;
      }
      if (gateway === "izipay") {
        return this.form.enable_culqi === 1;
      }
      if (gateway === "culqi") {
        return this.form.enable_izipay === 1;
      }
      return false;
    },
    showExclusiveGatewayToast() {
      this.$message({
        message: IZIPAY_CULQI_EXCLUSIVITY_MESSAGE,
        type: "error",
        duration: 5e3,
        showClose: true
      });
    },
    /**
     * Exclusividad Izipay/Culqi solo en estado local; no persiste hasta Guardar.
     */
    onExclusiveGatewayToggle(gateway, newValue) {
      if (!this.hasExclusiveGatewayConflict(gateway, newValue)) {
        return;
      }
      if (gateway === "izipay") {
        this.form.enable_culqi = 0;
      } else if (gateway === "culqi") {
        this.form.enable_izipay = 0;
      }
      this.$message({
        message: "Se deshabilitó la pasarela en conflicto automáticamente.",
        type: "warning",
        duration: 3e3
      });
    },
    isExclusiveGatewayError(error) {
      if (!error.response || error.response.status !== 422) {
        return false;
      }
      const data = error.response.data || {};
      const errors = data.errors || {};
      const messages = [
        data.message,
        ...errors.enable_izipay || [],
        ...errors.enable_culqi || []
      ].filter(Boolean);
      return messages.some((message) => message.includes("Izipay y Culqi"));
    },
    getErrorMessage(error) {
      const data = error.response && error.response.data ? error.response.data : {};
      if (data.message) {
        return data.message;
      }
      const errors = data.errors || {};
      const firstKey = Object.keys(errors)[0];
      if (firstKey && errors[firstKey] && errors[firstKey][0]) {
        return errors[firstKey][0];
      }
      return "No se pudo guardar la configuración";
    },
    async submit() {
      if (this.loading_submit)
        return;
      this.loading_submit = true;
      try {
        const response = await this.$http.post(`/${this.resource}/configuration_culqui`, this.form);
        if (response.data.success) {
          this.applyServerState({
            ...response.data,
            bank_accounts: this.bank_accounts
          });
          this.$message.success("Configuración guardada correctamente");
        } else {
          this.$message.error(response.data.message || "No se pudo guardar la configuración");
        }
      } catch (error) {
        if (this.isExclusiveGatewayError(error)) {
          this.showExclusiveGatewayToast();
        } else {
          this.$message.error(this.getErrorMessage(error));
        }
      } finally {
        this.loading_submit = false;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.gateway_availability.yape ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group form-modern mb-3" }, [_c("div", { staticClass: "gateway-switch__control" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0, "disabled": _vm.loading_submit }, model: { value: _vm.form.enable_yape, callback: function($$v) {
    _vm.$set(_vm.form, "enable_yape", $$v);
  }, expression: "form.enable_yape" } }), _c("span", { staticClass: "gateway-switch__brand gateway-switch__brand--wide" }, [_c("img", { staticClass: "gateway-switch__logo", attrs: { "src": _vm.gatewayLogos.yape, "alt": "Yape" } })]), _c("label", { staticClass: "mb-0 gateway-switch__label" }, [_vm._v("Habilitar pago con Yape")])], 1), _c("small", { staticClass: "d-block text-muted gateway-switch__hint" }, [_vm._v(" Muestra la opción “Pagar con YAPE” en el checkout. ")])])]) : _vm._e(), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group form-modern mb-3" }, [_c("div", { staticClass: "gateway-switch__control" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0, "disabled": _vm.loading_submit }, model: { value: _vm.form.enable_transfer, callback: function($$v) {
    _vm.$set(_vm.form, "enable_transfer", $$v);
  }, expression: "form.enable_transfer" } }), _c("span", { staticClass: "gateway-switch__brand gateway-switch__brand--square" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-bank", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M3 10l18 0" } }), _c("path", { attrs: { "d": "M5 6l7 -3l7 3" } }), _c("path", { attrs: { "d": "M4 10l0 11" } }), _c("path", { attrs: { "d": "M20 10l0 11" } }), _c("path", { attrs: { "d": "M8 14l0 3" } }), _c("path", { attrs: { "d": "M12 14l0 3" } }), _c("path", { attrs: { "d": "M16 14l0 3" } })])]), _c("label", { staticClass: "mb-0 gateway-switch__label" }, [_vm._v("Habilitar transferencia bancaria")])], 1), _c("small", { staticClass: "d-block text-muted gateway-switch__hint" }, [_vm._v(" Muestra la opción “Transferencia Bancaria” en el checkout. ")])]), _vm.form.enable_transfer === 1 ? _c("div", { staticClass: "payment-gateway-panel bank-accounts-panel" }, [_c("label", { staticClass: "mb-2", staticStyle: { "font-weight": "600" } }, [_vm._v("Cuentas Bancarias Disponibles")]), _c("small", { staticClass: "d-block text-muted mb-3", staticStyle: { "line-height": "1.5" } }, [_vm._v(" Seleccione qué cuentas bancarias se mostrarán a los clientes en el checkout público de la tienda virtual. ")]), _vm.bank_accounts.length > 0 ? _c("div", [_c("el-checkbox-group", { attrs: { "disabled": _vm.loading_submit }, model: { value: _vm.form.ecommerce_bank_account_ids, callback: function($$v) {
    _vm.$set(_vm.form, "ecommerce_bank_account_ids", $$v);
  }, expression: "form.ecommerce_bank_account_ids" } }, _vm._l(_vm.bank_accounts, function(bank) {
    return _c("el-checkbox", { key: bank.id, staticStyle: { "display": "block", "margin-bottom": "8px" }, attrs: { "label": bank.id } }, [_vm._v(" " + _vm._s(bank.description) + " ")]);
  }), 1)], 1) : _c("div", [_c("el-alert", { attrs: { "title": "No se encontraron cuentas bancarias registradas en el sistema. Registre una primero.", "type": "warning", "show-icon": "", "closable": false } })], 1)]) : _vm._e()]), _vm.gateway_availability.izipay ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group form-modern mb-3" }, [_c("div", { staticClass: "gateway-switch__control" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0, "disabled": _vm.loading_submit }, on: { "change": (val) => _vm.onExclusiveGatewayToggle("izipay", val) }, model: { value: _vm.form.enable_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "enable_izipay", $$v);
  }, expression: "form.enable_izipay" } }), _c("span", { staticClass: "gateway-switch__brand gateway-switch__brand--wide" }, [_c("img", { staticClass: "gateway-switch__logo", attrs: { "src": _vm.gatewayLogos.izipay, "alt": "Izipay" } })]), _c("label", { staticClass: "mb-0 gateway-switch__label" }, [_vm._v("Habilitar Izipay en Ecommerce")])], 1)]), _vm.form.enable_izipay === 1 ? _c("div", { staticClass: "payment-gateway-panel" }, [_c("div", { staticClass: "form-group mb-3" }, [_c("label", { staticClass: "mb-2", staticStyle: { "font-weight": "600" } }, [_vm._v("Título del método")]), _c("el-input", { attrs: { "placeholder": "Ej: Pago con Tarjeta (Izipay)", "disabled": _vm.loading_submit }, model: { value: _vm.form.title_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "title_izipay", $$v);
  }, expression: "form.title_izipay" } })], 1), _c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "mb-2", staticStyle: { "font-weight": "600" } }, [_vm._v("Descripción")]), _c("el-input", { attrs: { "type": "textarea", "rows": 2, "placeholder": "Texto explicativo para el checkout...", "disabled": _vm.loading_submit }, model: { value: _vm.form.description_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "description_izipay", $$v);
  }, expression: "form.description_izipay" } })], 1)]) : _vm._e()]) : _vm._e(), _vm.gateway_availability.mercadopago ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group form-modern mb-3" }, [_c("div", { staticClass: "gateway-switch__control" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0, "disabled": _vm.loading_submit }, model: { value: _vm.form.enable_mp, callback: function($$v) {
    _vm.$set(_vm.form, "enable_mp", $$v);
  }, expression: "form.enable_mp" } }), _c("span", { staticClass: "gateway-switch__brand gateway-switch__brand--wide" }, [_c("img", { staticClass: "gateway-switch__logo", attrs: { "src": _vm.gatewayLogos.mercadopago, "alt": "Mercado Pago" } })]), _c("label", { staticClass: "mb-0 gateway-switch__label" }, [_vm._v("Habilitar Mercado Pago en Ecommerce")])], 1)]), _vm.form.enable_mp === 1 ? _c("div", { staticClass: "payment-gateway-panel" }, [_c("div", { staticClass: "form-group mb-3" }, [_c("label", { staticClass: "mb-2", staticStyle: { "font-weight": "600" } }, [_vm._v("Título del método")]), _c("el-input", { attrs: { "placeholder": "Ej: Paga con Mercado Pago", "disabled": _vm.loading_submit }, model: { value: _vm.form.title_mp, callback: function($$v) {
    _vm.$set(_vm.form, "title_mp", $$v);
  }, expression: "form.title_mp" } })], 1), _c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "mb-2", staticStyle: { "font-weight": "600" } }, [_vm._v("Descripción")]), _c("el-input", { attrs: { "type": "textarea", "rows": 2, "placeholder": "Texto explicativo para el checkout...", "disabled": _vm.loading_submit }, model: { value: _vm.form.description_mp, callback: function($$v) {
    _vm.$set(_vm.form, "description_mp", $$v);
  }, expression: "form.description_mp" } })], 1)]) : _vm._e()]) : _vm._e(), _vm.gateway_availability.culqi ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group form-modern mb-3" }, [_c("div", { staticClass: "gateway-switch__control" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0, "disabled": _vm.loading_submit }, on: { "change": (val) => _vm.onExclusiveGatewayToggle("culqi", val) }, model: { value: _vm.form.enable_culqi, callback: function($$v) {
    _vm.$set(_vm.form, "enable_culqi", $$v);
  }, expression: "form.enable_culqi" } }), _c("span", { staticClass: "gateway-switch__brand gateway-switch__brand--wide" }, [_c("img", { staticClass: "gateway-switch__logo", attrs: { "src": _vm.gatewayLogos.culqi, "alt": "Culqi" } })]), _c("label", { staticClass: "mb-0 gateway-switch__label" }, [_vm._v("Habilitar Culqi en Ecommerce")])], 1)]), _vm.form.enable_culqi === 1 ? _c("div", { staticClass: "payment-gateway-panel" }, [_c("div", { staticClass: "form-group mb-3" }, [_c("label", { staticClass: "mb-2", staticStyle: { "font-weight": "600" } }, [_vm._v("Título del método")]), _c("el-input", { attrs: { "placeholder": "Ej: Pago con Tarjeta", "disabled": _vm.loading_submit }, model: { value: _vm.form.title_culqi, callback: function($$v) {
    _vm.$set(_vm.form, "title_culqi", $$v);
  }, expression: "form.title_culqi" } })], 1), _c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "mb-2", staticStyle: { "font-weight": "600" } }, [_vm._v("Descripción")]), _c("el-input", { attrs: { "type": "textarea", "rows": 2, "placeholder": "Texto explicativo para el checkout...", "disabled": _vm.loading_submit }, model: { value: _vm.form.description_culqi, callback: function($$v) {
    _vm.$set(_vm.form, "description_culqi", $$v);
  }, expression: "form.description_culqi" } })], 1)]) : _vm._e()]) : _vm._e(), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group form-modern mb-3" }, [_c("div", { staticClass: "gateway-switch__control" }, [_c("el-switch", { attrs: { "active-value": 1, "inactive-value": 0, "disabled": _vm.loading_submit }, model: { value: _vm.form.enable_cash, callback: function($$v) {
    _vm.$set(_vm.form, "enable_cash", $$v);
  }, expression: "form.enable_cash" } }), _c("span", { staticClass: "gateway-switch__brand gateway-switch__brand--square" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck-delivery", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } }), _c("path", { attrs: { "d": "M3 9l4 0" } })])]), _c("label", { staticClass: "mb-0 gateway-switch__label" }, [_vm._v("Habilitar pago contra entrega")])], 1), _c("small", { staticClass: "d-block text-muted gateway-switch__hint" }, [_vm._v(" Muestra la opción “Pago contra entrega” en el checkout. ")])]), _vm.form.enable_cash === 1 ? _c("div", { staticClass: "payment-gateway-panel" }, [_c("div", { staticClass: "form-group mb-3" }, [_c("label", { staticClass: "control-label", staticStyle: { "font-weight": "600" } }, [_vm._v("Título")]), _c("el-input", { attrs: { "placeholder": "Ej: Pago contra entrega", "disabled": _vm.loading_submit }, model: { value: _vm.form.cash_title, callback: function($$v) {
    _vm.$set(_vm.form, "cash_title", $$v);
  }, expression: "form.cash_title" } })], 1), _c("div", { staticClass: "form-group mb-3" }, [_c("label", { staticClass: "control-label", staticStyle: { "font-weight": "600" } }, [_vm._v("Descripción")]), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "placeholder": "Instrucciones para el cliente...", "disabled": _vm.loading_submit }, model: { value: _vm.form.cash_description, callback: function($$v) {
    _vm.$set(_vm.form, "cash_description", $$v);
  }, expression: "form.cash_description" } })], 1), _c("div", { staticClass: "form-group mb-0" }, [_c("el-checkbox", { attrs: { "true-label": 1, "false-label": 0, "disabled": _vm.loading_submit }, model: { value: _vm.form.cash_pickup_only, callback: function($$v) {
    _vm.$set(_vm.form, "cash_pickup_only", $$v);
  }, expression: "form.cash_pickup_only" } }, [_vm._v("Solo aplicar en recojo en tienda")]), _c("small", { staticClass: "d-block text-muted mt-1", staticStyle: { "line-height": "1.5" } }, [_vm._v(" Si está marcado, este método de pago no aparecerá si el cliente elige envío a domicilio. ")])], 1)]) : _vm._e()]), _c("div", { staticClass: "col-md-12 mt-4" }, [_c("el-alert", { staticClass: "mb-4", attrs: { "title": "Configuración de Credenciales", "show-icon": "", "type": "info", "closable": false } }, [_vm._v(" Las credenciales de Izipay, Mercado Pago y Culqi se obtienen automáticamente desde la configuración central (Empresa > Configuración de pagos). Aquí puedes habilitar cuáles mostrar en la tienda virtual y personalizar su título y descripción. ")]), !_vm.hasAvailableGateways ? _c("el-alert", { staticClass: "mb-4", attrs: { "title": "No hay pasarelas de pago disponibles. Actívelas y complete sus credenciales en Empresa > Configuración de pagos.", "show-icon": "", "type": "warning", "closable": false } }) : _vm._e()], 1)]), _c("div", { staticClass: "form-actions text-end mt-4" }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)])]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "58cd3a16",
  null,
  null
);
const PaymentGateways = __component__.exports;
export {
  PaymentGateways as default
};
