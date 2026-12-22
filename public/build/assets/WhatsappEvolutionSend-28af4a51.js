import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  name: "WhatsappEvolutionSend",
  props: ["colClass", "wsPhone", "wsFile", "wsDocument", "wsMessage", "wsData"],
  data() {
    return {
      phone: this.wsPhone || "",
      loading: false
    };
  },
  watch: {
    wsPhone(value) {
      this.phone = value || "";
    }
  },
  computed: {
    caption() {
      let text = String(this.wsMessage || "");
      text = text.replace(/,?\s*puede\s+revisarl[oa]\s+en\s+el\s+siguiente\s+enlace:?\s*\S*/i, "").trim();
      text = text.replace(/\s*https?:\/\/\S+/g, "").trim();
      if (!text && this.wsDocument)
        text = `Su comprobante ${this.wsDocument}`;
      return text ? `${text.replace(/[.,]$/, "")}. Le adjuntamos el PDF.` : "";
    },
    filename() {
      if (this.wsDocument) {
        return `${String(this.wsDocument).replace(/[^\w-]+/g, "_")}.pdf`;
      }
      if (this.wsData && this.wsData.filename_only) {
        return `${this.wsData.filename_only}.${this.wsData.extension_only || "pdf"}`;
      }
      return "comprobante.pdf";
    }
  },
  methods: {
    async send() {
      const phone = String(this.phone || "").replace(/\D/g, "");
      if (!phone) {
        return this.$message.error("El número es obligatorio");
      }
      this.loading = true;
      try {
        let file = null;
        if (this.wsFile) {
          file = await this.toBase64(this.wsFile);
        }
        const { data } = await this.$http.post("/whatsapp-evolution/send", {
          number: phone,
          message: this.caption,
          file,
          filename: this.filename,
          // El texto lo arma el servidor con el mensaje de Configuración → WhatsApp
          document_number: this.wsDocument || null
        });
        data.success ? this.$message.success(data.message) : this.$message.error(data.message);
      } catch (e) {
        this.$message.error("No se pudo enviar por WhatsApp.");
      } finally {
        this.loading = false;
      }
    },
    async toBase64(url) {
      const response = await fetch(url, { credentials: "same-origin" });
      if (!response.ok)
        throw new Error("pdf");
      const blob = await response.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { class: _vm.colClass || "col-12" }, [_c("el-input", { attrs: { "placeholder": "Celular del cliente" }, model: { value: _vm.phone, callback: function($$v) {
    _vm.phone = $$v;
  }, expression: "phone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append", "loading": _vm.loading }, on: { "click": _vm.send }, slot: "append" }, [_vm._v(" Enviar PDF "), _c("i", { staticClass: "fab fa-whatsapp" })])], 2), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v("Se envía el PDF adjunto desde el WhatsApp de la empresa.")])], 1);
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
const WhatsappEvolutionSend = __component__.exports;
export {
  WhatsappEvolutionSend as W
};
