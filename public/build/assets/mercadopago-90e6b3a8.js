import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const mercadopago_vue_vue_type_style_index_0_scoped_5aa6c157_lang = "";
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
      default: "/payment-gateway/mercadopago"
    }
  },
  data() {
    return {
      publicKey: null,
      scriptLoaded: false,
      dialogVisible: false,
      brickLoading: true,
      mp: null,
      brickController: null
    };
  },
  created() {
    this.loadConfiguration();
    this.loadScript();
  },
  computed: {
    resource() {
      return this.endpointPrefix;
    },
    isReady() {
      return this.scriptLoaded && !!this.publicKey;
    },
    containerId() {
      return `mp-brick-container-${this._uid}`;
    },
    amountInUnits() {
      return Number(this.form.amount || 0) / 100;
    },
    formattedAmount() {
      const symbol = this.form.currency === "USD" ? "$" : "S/";
      return `${symbol} ${this.amountInUnits.toLocaleString("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;
    }
  },
  beforeDestroy() {
    this.unmountBrick();
  },
  methods: {
    loadConfiguration() {
      this.$http.get(`${this.resource}/record?isTenant=${this.isTenant}`).then((response) => {
        this.publicKey = response.data.public_key_mp;
      });
    },
    loadScript() {
      if (window.MercadoPago) {
        this.scriptLoaded = true;
        return;
      }
      const existing = document.querySelector('script[src="https://sdk.mercadopago.com/js/v2"]');
      if (existing) {
        existing.addEventListener("load", () => {
          this.scriptLoaded = true;
        });
        if (window.MercadoPago)
          this.scriptLoaded = true;
        return;
      }
      const script = document.createElement("script");
      script.src = "https://sdk.mercadopago.com/js/v2";
      script.async = true;
      script.addEventListener("load", () => {
        this.scriptLoaded = true;
      });
      script.addEventListener("error", () => {
        this.$message.error("No se pudo cargar el procesador de pagos. Verifique su conexión.");
      });
      document.head.appendChild(script);
    },
    openDialog() {
      if (!this.isReady) {
        this.$message.warning("El procesador de pagos aún se está cargando, espere un momento.");
        return;
      }
      this.brickLoading = true;
      this.dialogVisible = true;
    },
    async mountBrick() {
      if (!this.mp) {
        this.mp = new window.MercadoPago(this.publicKey, { locale: "es-PE" });
      }
      const bricksBuilder = this.mp.bricks();
      const payerEmail = this.form.customer ? this.form.customer.email : "";
      const settings = {
        initialization: {
          amount: this.amountInUnits,
          payer: {
            email: payerEmail || ""
          }
        },
        customization: {
          visual: {
            style: { theme: "default" }
          },
          paymentMethods: {
            creditCard: "all",
            debitCard: "all"
          }
        },
        callbacks: {
          onReady: () => {
            this.brickLoading = false;
          },
          onSubmit: ({ formData }) => {
            return this.createPayment(formData);
          },
          onError: (error) => {
            console.error("MercadoPago Brick error", error);
            this.$message.error("Ocurrió un error con el formulario de pago.");
          }
        }
      };
      try {
        this.brickController = await bricksBuilder.create("payment", this.containerId, settings);
      } catch (error) {
        console.error("MercadoPago Brick create error", error);
        this.brickLoading = false;
        this.$message.error("No se pudo iniciar el formulario de pago.");
      }
    },
    createPayment(formData) {
      return new Promise((resolve, reject) => {
        this.$http.post(`${this.resource}/payment`, {
          isTenant: this.isTenant,
          order_id: this.form.orderId,
          email: this.form.customer ? this.form.customer.email : null,
          form_data: formData
        }).then((response) => {
          const data = response.data;
          if (!data.success) {
            const msg = data.details ? "El pago fue rechazado." : data.message || "No se pudo procesar el pago.";
            this.$message.error(msg);
            reject();
            return;
          }
          this.$emit("submit", {
            status: data.result ? data.result.status : data.paid ? "approved" : "rejected",
            customer: this.form._customer,
            data
          });
          if (data.paid) {
            this.$message.success("Pago realizado con éxito");
          } else {
            this.$message.warning("El pago no pudo ser confirmado.");
          }
          resolve();
          this.dialogVisible = false;
        }).catch(() => {
          this.$message.error("Ocurrió un error al procesar el pago. Intente nuevamente.");
          reject();
        });
      });
    },
    unmountBrick() {
      if (this.brickController) {
        try {
          this.brickController.unmount();
        } catch (e) {
        }
        this.brickController = null;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "checkout-pay" }, [_c("button", { staticClass: "checkout-pay__btn checkout-pay__btn--mercadopago", attrs: { "type": "button", "disabled": _vm.disabled || !_vm.isReady }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openDialog.apply(null, arguments);
  } } }, [_c("span", { staticClass: "checkout-pay__label" }, [!_vm.isReady ? _c("span", { staticClass: "checkout-pay__spinner" }) : _vm._e(), _vm._v(" " + _vm._s(_vm.isReady ? "Pagar con Mercado Pago" : "Cargando...") + " ")]), _vm.isReady ? _c("span", { staticClass: "checkout-pay__amount" }, [_vm._v(_vm._s(_vm.formattedAmount))]) : _vm._e()]), _c("el-dialog", { attrs: { "title": "Pagar con Mercado Pago", "visible": _vm.dialogVisible, "close-on-click-modal": false, "append-to-body": true, "width": "640px", "custom-class": "checkout-mp-dialog" }, on: { "update:visible": function($event) {
    _vm.dialogVisible = $event;
  }, "opened": _vm.mountBrick, "closed": _vm.unmountBrick } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.brickLoading, expression: "brickLoading" }], staticClass: "checkout-mp-brick" }, [_c("div", { attrs: { "id": _vm.containerId } })])])], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "5aa6c157",
  null,
  null
);
const CheckoutMercadopago = __component__.exports;
export {
  CheckoutMercadopago as default
};
