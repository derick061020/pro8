import { a as mapState } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["colClass", "wsPhone", "wsFile", "wsFileA4", "wsDocument", "wsMessage", "wsData", "wsConfig"],
  data() {
    return {
      form: {},
      errors: {},
      loading_submit: false,
      resource: "qrapi"
    };
  },
  computed: {
    ...mapState(["config"]),
    effectiveConfig() {
      return this.wsConfig && Object.keys(this.wsConfig).length ? this.wsConfig : this.config;
    },
    effectiveInstance() {
      const c = this.effectiveConfig;
      return c.qr_api_use_bot_instance ? c.evolution_instance : c.qr_api_instance;
    },
    canSend() {
      return !!this.effectiveConfig.qr_api_enable_ws && !!this.effectiveInstance;
    },
    pdfFormat() {
      return this.effectiveConfig.qr_api_pdf_format === "a4" ? "a4" : "ticket";
    },
    resolvedWsFile() {
      if (this.pdfFormat === "a4" && this.wsFileA4) {
        return this.wsFileA4;
      }
      return this.wsFile;
    },
    resolvedWsMessage() {
      if (!this.wsMessage)
        return this.wsMessage;
      return String(this.wsMessage).replace(/\/print\/document\/([^/\s]+)\/(?:ticket(?:_\d+)?|a4|a5)\b/g, `/print/document/$1/${this.pdfFormat}`).replace(/\/sale-notes\/print\/([^/\s]+)\/(?:ticket(?:_\d+)?|a4|a5)\b/g, `/sale-notes/print/$1/${this.pdfFormat}`);
    },
    disabledReason() {
      if (!this.effectiveConfig.qr_api_enable_ws) {
        return "El envío por QR Api está deshabilitado. Actívalo en Configuración → WhatsApp.";
      }
      if (!this.effectiveInstance) {
        return "No hay un WhatsApp conectado para QR Api. Conecta uno en Configuración → WhatsApp.";
      }
      return "Enviar comprobante por WhatsApp";
    }
  },
  methods: {
    async sendQrChat() {
      this.loading_submit = true;
      if (this.wsPhone == "") {
        return this.$message.error("El número es obligatorio");
      }
      const { extension_only, filename_only } = this.wsData;
      this.convertFileToBase64(this.resolvedWsFile).then((file_encode64) => {
        this.setForm(file_encode64, `${filename_only}.${extension_only}`);
        return this.$http.post("/qrapi/send-message", this.form).then((response) => {
          if (response.status == 200) {
            return this.$message.success("Documento enviado con exito");
          }
        }).catch((error) => {
          var _a, _b;
          const message = ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "No se puede enviar";
          return this.$message.error(message);
        }).finally(() => {
          this.loading_submit = false;
        });
      });
    },
    setForm(base64file, full_filename) {
      this.form = {
        file: base64file,
        number: `51${this.wsPhone}`,
        message: this.resolvedWsMessage,
        filename: full_filename
      };
    },
    async convertFileToBase64(url) {
      try {
        const response = await fetch(url);
        const blob = await response.blob();
        return await this.blobToBase64(blob);
      } catch (error) {
        console.error(error);
        return this.$message.error("Error al convertir el archivo a base64:");
      }
    },
    blobToBase64(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result.split(",")[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { class: _vm.colClass ? _vm.colClass : "col-12" }, [_c("el-input", { model: { value: _vm.wsPhone, callback: function($$v) {
    _vm.wsPhone = $$v;
  }, expression: "wsPhone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("template", { slot: "append" }, [_c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.disabledReason, "effect": "dark", "placement": "top-start", "disabled": !_vm.canSend ? false : true } }, [_c("el-button", { attrs: { "disabled": !_vm.canSend, "loading": _vm.loading_submit }, on: { "click": _vm.sendQrChat } }, [_vm._v(" Enviar "), _c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 1)], 2), _vm.errors.customer_telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_telephone[0]) } }) : _vm._e()], 1);
};
var _sfc_staticRenderFns = [];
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
const QrApi = __component__.exports;
export {
  QrApi as Q
};
