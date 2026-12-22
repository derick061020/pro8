import { _ } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const izipay_vue_vue_type_style_index_0_scoped_23b49e57_lang = "";
const _sfc_main = {
  props: {
    form: {
      type: Object,
      required: true
    },
    isTenant: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    endpointPrefix: {
      type: String,
      default: "/payment-gateway/izipay"
    }
  },
  data() {
    return {
      publicKey: null,
      loading: true,
      paying: false,
      // los callbacks de KR se registran una sola vez, KR es un singleton global
      events_registered: false
    };
  },
  computed: {
    resource() {
      return this.endpointPrefix;
    },
    formattedAmount() {
      const amount = Number(this.form.amount || 0) / 100;
      const symbol = this.form.currency === "USD" ? "$" : "S/";
      return `${symbol} ${amount.toLocaleString("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;
    }
  },
  // computed: {
  //     resource() {
  //         return this.isTenant ? '/payment-gateway/izipay' : '/payment_configurations';
  //     }
  // },
  async created() {
    if (_.isNil(this.form)) {
      this.$message.error("No se han cargado información para crear pago con Izipay");
      return;
    }
    await this.loadConfiguration();
    if (!this.publicKey) {
      this.$message.error("No se encontró la llave pública de Izipay configurada");
      return;
    }
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = "https://static.micuentaweb.pe/static/js/krypton-client/V4.0/stable/kr-payment-form.min.js";
    script.setAttribute("kr-public-key", this.publicKey);
    script.setAttribute("kr-popin", true);
    script.setAttribute("kr-language", "es-Es");
    document.head.appendChild(script);
    const link = document.createElement("link");
    const script_style = document.createElement("script");
    link.rel = "stylesheet";
    link.href = "https://static.micuentaweb.pe/static/js/krypton-client/V4.0/ext/classic.css";
    document.head.appendChild(link);
    script_style.type = "text/javascript";
    script_style.src = "https://static.micuentaweb.pe/static/js/krypton-client/V4.0/ext/classic.js";
    document.head.appendChild(script_style);
    try {
      await this.waitForKR();
      this.loading = false;
    } catch (error) {
      this.$message.error("No se pudo cargar el formulario de pago de Izipay");
    }
  },
  methods: {
    async loadConfiguration() {
      await this.$http.get(`${this.resource}/record?isTenant=${this.isTenant}`).then((response) => {
        this.publicKey = response.data.publickey_izipay;
      }).catch(() => {
        this.$message.error("No se pudo obtener la configuración de Izipay");
      });
    },
    submit() {
      if (this.paying)
        return;
      this.paying = true;
      this.$http.post(`${this.resource}/payment?isTenant=${this.isTenant}`, this.form).then(async (response) => {
        let formToken = response.data.formToken;
        if (response.data.success && formToken) {
          await this.renderForm(formToken);
        } else {
          this.$message.error(response.data.message || "No se pudo iniciar el pago con Izipay. Verifica que las credenciales configuradas sean válidas.");
        }
      }).catch(() => {
        this.$message.error("Ocurrió un error al iniciar el pago con Izipay. Intenta nuevamente.");
      }).finally(() => {
        this.paying = false;
      });
    },
    /**
     * Monta el formulario de Izipay y abre el popin
     *
     * El formulario debe estar adjunto y visible antes de abrir el popin,
     * de lo contrario el cliente de Izipay falla al montar sus componentes
     */
    async renderForm(formToken) {
      const selector = ".kr-izipay-container-inner";
      const container = document.querySelector(selector);
      container.innerHTML = "";
      try {
        const { KR: kr } = await KR.setFormConfig({
          formToken
        });
        await this.registerEvents(kr);
        const { result } = await kr.attachForm(selector);
        await kr.showForm(result.formId);
        await kr.openPopin();
      } catch (error) {
        container.innerHTML = "";
        this.$message.error("No se pudo mostrar el formulario de pago de Izipay.");
      }
    },
    /**
     * KR es un singleton global, registrar los callbacks una sola vez
     */
    async registerEvents(kr) {
      if (this.events_registered)
        return;
      await kr.onSubmit(this.onSubmit);
      await kr.onError(this.onError);
      this.events_registered = true;
    },
    /**
     * onSubmit solo se dispara cuando el pago se procesó correctamente,
     * los rechazos llegan por onError
     */
    onSubmit(event) {
      const uuid = _.get(event, "clientAnswer.transactions[0].uuid");
      if (!uuid) {
        this.$message.error("No se pudo obtener la transacción de Izipay");
        return false;
      }
      this.$http.post(`${this.resource}/transaction?isTenant=${this.isTenant}`, { uuid }).then((response) => {
        if (response.data.success) {
          this.$emit("submit", {
            status: response.data.result.answer.status,
            customer: this.form._customer,
            data: response.data
          });
          this.$message.success("Pago realizado con éxito");
        } else {
          this.$message.error(response.data.message || "No se pudo verificar el pago");
        }
      }).catch(() => {
        this.$message.error("No se pudo verificar el pago");
      }).finally(() => {
        KR.closePopin();
        this.clearForm();
      });
      return false;
    },
    onError(error) {
      this.$message.error(_.get(error, "errorMessage") || "No se pudo procesar el pago con Izipay");
    },
    clearForm() {
      const container = document.querySelector(".kr-izipay-container-inner");
      if (container)
        container.innerHTML = "";
    },
    /**
     * Espera a que el cliente de Izipay termine de cargar, rechaza si no llega
     * para no dejar el botón deshabilitado indefinidamente
     */
    waitForKR(timeout = 15e3) {
      return new Promise((resolve, reject) => {
        const started = Date.now();
        const check = setInterval(() => {
          if (window.KR) {
            clearInterval(check);
            return resolve(window.KR);
          }
          if (Date.now() - started > timeout) {
            clearInterval(check);
            reject(new Error("Izipay client timeout"));
          }
        }, 100);
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "kr-izipay-container checkout-pay" }, [_c("button", { staticClass: "checkout-pay__btn checkout-pay__btn--izipay", attrs: { "type": "button", "disabled": _vm.disabled || _vm.loading || _vm.paying }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("span", { staticClass: "checkout-pay__label" }, [_vm.loading || _vm.paying ? _c("span", { staticClass: "checkout-pay__spinner" }) : _vm._e(), _vm._v(" " + _vm._s(_vm.loading || _vm.paying ? "Cargando…" : "Pagar con izipay") + " ")]), !_vm.loading && !_vm.paying ? _c("span", { staticClass: "checkout-pay__amount" }, [_vm._v(_vm._s(_vm.formattedAmount))]) : _vm._e()]), _c("div", { staticClass: "kr-izipay-container-inner" })]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "23b49e57",
  null,
  null
);
const CheckoutIzipay = __component__.exports;
export {
  CheckoutIzipay as default
};
