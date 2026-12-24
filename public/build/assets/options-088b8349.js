import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { K as Keypress } from "./index-bb6ed83d.js";
import { Q as QrApi } from "./QrApiTemplate-9f0b1137.js";
import { W as WhatsappEvolutionSend } from "./WhatsappEvolutionSend-28af4a51.js";
import { l as loadEvolutionState, e as evolutionState } from "./whatsappEvolution-04beb65a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: ["colClass", "wsPhone", "wsFile", "wsDocument", "wsMessage"],
  data() {
    return {
      form: {},
      errors: {},
      button_disable: true,
      loading_submit: false
      // text: 'Su comprobante de pago electrónico F001-4 ha sido generado correctamente',
    };
  },
  computed: {
    ...mapState([
      "config"
    ])
  },
  created() {
    this.enableSend();
  },
  methods: {
    enableSend() {
      if (this.config.qrchat_url != "" && this.config.qrchat_app_key != "" && this.config.qrchat_auth_key != "") {
        this.button_disable = false;
      }
    },
    sendQrChat() {
      this.loading_submit = true;
      if (this.wsPhone == "") {
        return this.$message.error("El número es obligatorio");
      }
      this.convertFileToBase64(this.wsFile).then((base64File) => {
        this.setForm(base64File);
        return this.$http.post(this.config.qrchat_url, this.form, {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${this.config.qrchat_app_key}`
          }
        });
      }).then((response) => {
        if (response.status == 200) {
          return this.$message.success("Documento enviado con exito");
        }
      }).catch((error) => {
        console.log(error);
        return this.$message.error("No se puede enviar");
      }).finally(() => {
        this.loading_submit = false;
      });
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
    },
    setForm(base64File) {
      this.form = {
        // appkey: this.config.qrchat_app_key,
        // authkey: this.config.qrchat_auth_key,
        number: `51${this.wsPhone}`,
        message: this.wsMessage,
        file: base64File,
        filename: "file.pdf"
      };
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { class: _vm.colClass ? _vm.colClass : "col-12" }, [_c("el-input", { model: { value: _vm.wsPhone, callback: function($$v) {
    _vm.wsPhone = $$v;
  }, expression: "wsPhone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("template", { slot: "append" }, [_c("el-tooltip", { staticClass: "item", attrs: { "content": "Requiere configuración de tokens en módulo de empresa", "effect": "dark", "placement": "top-start" } }, [_c("el-button", { attrs: { "disabled": _vm.button_disable, "loading": _vm.loading_submit }, on: { "click": _vm.sendQrChat } }, [_vm._v(" Enviar "), _c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 1)], 2), _vm.errors.customer_telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_telephone[0]) } }) : _vm._e()], 1);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  null,
  null,
  null
);
const QrChatWsapp = __component__$1.exports;
const _sfc_main = {
  props: ["showDialog", "recordId", "showClose", "isContingency", "generatDispatch", "dispatchId", "isUpdate", "configuration", "table", "failsInSend", "failsMessage", "fallbackPhone"],
  components: {
    Keypress,
    QrApi,
    QrChatWsapp,
    WhatsappEvolutionSend
  },
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "documents",
      errors: {},
      form: {},
      multiple: [
        {
          keyCode: 78,
          // N
          modifiers: ["altKey"],
          preventDefault: true
        },
        {
          keyCode: 80,
          // P
          modifiers: ["altKey"],
          preventDefault: true
        }
      ],
      company: {},
      locked_emission: {}
    };
  },
  created() {
    loadEvolutionState(this.$http);
    this.loadConfiguration(this.$store);
    this.$store.commit("setConfiguration", this.configuration);
  },
  mounted() {
    this.initForm();
  },
  computed: {
    useEvolution() {
      return evolutionState.enabled;
    },
    ...mapState([
      "config"
    ]),
    isNrus: function() {
      return !!(this.config && this.config.is_nrus);
    },
    ShowTicket58: function() {
      if (this.config === void 0)
        return false;
      if (this.config == null)
        return false;
      if (this.config.show_ticket_58 === void 0)
        return false;
      if (this.config.show_ticket_58 == null)
        return false;
      if (this.config.show_ticket_58 !== void 0 && this.config.show_ticket_58 !== null) {
        return this.config.show_ticket_58;
      }
      return false;
    },
    ShowTicket80: function() {
      if (this.config === void 0)
        return false;
      if (this.config == null)
        return false;
      if (this.config.show_ticket_80 === void 0)
        return false;
      if (this.config.show_ticket_80 == null)
        return false;
      if (this.config.show_ticket_80 !== void 0 && this.config.show_ticket_80 !== null) {
        return this.config.show_ticket_80;
      }
      return false;
    },
    chooseServiceApiWsp() {
      return !this.useEvolution && !this.config.qrchat_enable && !this.config.qr_api_enable_ws;
    }
  },
  methods: {
    ...mapActions(["loadConfiguration"]),
    clickSendWhatsapp() {
      if (!this.form.customer_telephone) {
        return this.$message.error("El número es obligatorio");
      }
      window.open(`https://wa.me/51${this.form.customer_telephone}?text=${this.form.message_text}`, "_blank");
    },
    initForm() {
      this.errors = {};
      this.form = {
        customer_email: null,
        download_pdf: null,
        external_id: null,
        number: null,
        image_detraction: null,
        id: null,
        response_message: null,
        response_type: null,
        customer_telephone: null,
        message_text: null,
        group_id: null,
        send_to_pse: false,
        response_signature_pse: null,
        response_send_cdr_pse: null
      };
      this.locked_emission = {
        success: true,
        message: null
      };
      this.company = {
        soap_type_id: null
      };
    },
    async create() {
      console.error(this.failsInSend);
      console.error(this.failsMessage);
      await this.getCompany();
      await this.getRecord();
      this.loading = true;
      await this.$http.get(`/${this.resource}/locked_emission`).then((response) => {
        this.locked_emission = response.data;
      }).finally(() => this.loading = false);
    },
    async getCompany() {
      this.loading = true;
      await this.$http.get(`/companies/record`).then((response) => {
        if (response.data !== "") {
          this.company = response.data.data;
        }
      }).finally(() => this.loading = false);
    },
    async getRecord() {
      this.loading = true;
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        if (!this.form.customer_telephone && this.fallbackPhone) {
          this.form.customer_telephone = String(this.fallbackPhone).replace(/\D/g, "").slice(-9);
        }
        this.titleDialog = "Comprobante Generado: " + this.form.number;
        if (this.generatDispatch)
          window.open(`/dispatches/create/${this.form.id}/i/${this.dispatchId}`);
      }).finally(() => {
        this.loading = false;
      });
    },
    clickPrint(format) {
      window.open(`/print/document/${this.form.external_id}/${format}`, "_blank");
    },
    clickDownloadImage() {
      window.open(`${this.form.image_detraction}`, "_blank");
    },
    clickDownload(format) {
      window.open(`${this.form.download_pdf}/${format}`, "_blank");
    },
    clickSendEmail() {
      this.loading = true;
      this.$http.post(`/${this.resource}/email`, {
        customer_email: this.form.customer_email,
        id: this.form.id
      }).then((response) => {
        if (response.data.success) {
          this.$message.success("El correo fue enviado satisfactoriamente");
        } else {
          this.$message.error("Error al enviar el correo");
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading = false;
      });
    },
    clickConsultCdr(document_id) {
      this.$http.get(`/${this.resource}/consult_cdr/${document_id}`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getRecord();
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.$message.error(error.response.data.message);
      });
    },
    clickFinalize() {
      if (this.table) {
        location.href = `/${this.table}`;
      } else {
        location.href = this.isContingency ? `/contingencies` : `/${this.resource}`;
      }
    },
    clickNewDocument() {
      if (this.table) {
        location.href = `/${this.table}/create`;
      } else {
        this.clickClose();
      }
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    checkKey(e) {
      e.event.code;
    },
    checkKeyWithAlt(e) {
      let code = e.event.code;
      if (
        // this.showDialogOptions === true &&
        code === "KeyN"
      ) {
        this.clickClose();
      }
    },
    getConfigQRApi() {
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "visible": _vm.showDialog, "append-to-body": "", "width": "30%" }, on: { "open": _vm.create } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _c("div", { staticClass: "dialog-close-btn", staticStyle: { "position": "absolute", "top": "10px", "right": "10px" } }, [_c("el-button", { staticClass: "close-btn", attrs: { "type": "text", "icon": "el-icon-close" }, on: { "click": _vm.clickClose } })], 1), _c("Keypress", { attrs: { "key-event": "keyup", "multiple-keys": _vm.multiple }, on: { "success": _vm.checkKeyWithAlt } }), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_vm.form.response_message ? _c("div", { staticClass: "row mb-4" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-alert", { attrs: { "title": _vm.form.response_message, "type": _vm.form.response_type, "show-icon": "" } })], 1)]) : _vm._e(), _c("div", { staticClass: "row" }, [_vm.failsInSend ? [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 text-center font-weight-bold" }, [_c("el-alert", { attrs: { "title": _vm.failsMessage, "show-icon": "", "type": "warning" } })], 1)] : [!_vm.locked_emission.success ? _c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 text-center font-weight-bold" }, [_c("el-alert", { attrs: { "title": _vm.locked_emission.message, "show-icon": "", "type": "warning" } })], 1) : _vm._e()]], 2), _vm.form.send_to_pse ? _c("div", { staticClass: "row" }, [_vm.form.response_signature_pse ? _c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12" }, [_c("el-alert", { attrs: { "title": `Firma Xml PSE: ${_vm.form.response_signature_pse}`, "show-icon": "", "type": "success" } })], 1) : _vm._e(), _vm.form.response_send_cdr_pse ? _c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 mt-3" }, [_c("el-alert", { attrs: { "title": `Envio CDR PSE: ${_vm.form.response_send_cdr_pse}`, "show-icon": "", "type": "success" } })], 1) : _vm._e()]) : _vm._e(), _c("span", [_vm._v("Formatos disponibles para la descarga del comprobante:")]), _c("div", { staticClass: "row print-buttons-container" }, [!_vm.isNrus ? _c("div", { staticClass: "col text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("a4");
  } } }, [_vm._v(" A4 ")])]) : _vm._e(), _vm.ShowTicket80 ? _c("div", { staticClass: "col text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("ticket");
  } } }, [_vm._v(" 80MM ")])]) : _vm._e(), _vm.ShowTicket58 ? _c("div", { staticClass: "col text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("ticket_58");
  } } }, [_vm._v(" 58MM ")])]) : _vm._e(), !_vm.isNrus ? _c("div", { staticClass: "col text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("a5");
  } } }, [_vm._v(" A5 ")])]) : _vm._e()]), _c("div", { staticClass: "row" }, [_vm.form.image_detraction ? _c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 text-center font-weight-bold mt-3" }, [_c("a", { staticClass: "text-center font-weight-bold text-dark", attrs: { "href": `${this.form.image_detraction}`, "download": "" } }, [_vm._v("Descargar constancia de pago - detracción")])]) : _vm._e()]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_email, callback: function($$v) {
    _vm.$set(_vm.form, "customer_email", $$v);
  }, expression: "form.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "loading": _vm.loading, "icon": "el-icon-message" }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar ")])], 1), _vm.errors.customer_email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row mt-3" }, [_vm.useEvolution ? _c("WhatsappEvolutionSend", { attrs: { "colClass": "col-12", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.pdf_a4_filename, "wsDocument": _vm.form.number, "wsMessage": _vm.form.message_text, "wsData": _vm.form.pdf_a4_data } }) : _vm._e(), _vm.chooseServiceApiWsp ? _c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form, "customer_telephone", $$v);
  }, expression: "form.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Requier tener abierta la sesión de Whatsapp web", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2), _vm.errors.customer_telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_telephone[0]) } }) : _vm._e()], 1) : _vm._e(), _vm.config.qrchat_enable && !_vm.useEvolution ? _c("QrChatWsapp", { attrs: { "colClass": "col-12", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.print_ticket, "wsDocument": _vm.form.number, "wsMessage": _vm.form.message_text } }) : _vm.config.qr_api_enable_ws && !_vm.useEvolution ? _c("QrApi", { attrs: { "colClass": "col-12", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.print_ticket, "wsFileA4": _vm.form.print_a4, "wsDocument": _vm.form.number, "wsMessage": _vm.form.message_text, "wsData": _vm.form.pdf_a4_data } }) : _vm._e()], 1), _vm.company.soap_type_id == "02" && _vm.form.group_id == "01" ? _c("div", { staticClass: "row mt-4" }, [_c("div", { staticClass: "col-md-12 text-center" }, [_c("button", { staticClass: "btn btn-outline-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickConsultCdr(_vm.form.id);
  } } }, [_vm._v("Consultar CDR ")])])]) : _vm._e()]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { staticClass: "list", on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-popover", { attrs: { "open-delay": 1e3, "placement": "top-start", "width": "145", "trigger": "hover", "content": "Presiona ALT + N" } }, [!_vm.isUpdate ? _c("el-button", { attrs: { "slot": "reference", "type": "primary" }, on: { "click": _vm.clickNewDocument }, slot: "reference" }, [_vm._v(" Nuevo comprobante ")]) : _vm._e()], 1)]], 2)], 1);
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
const DocumentOptions = __component__.exports;
export {
  DocumentOptions as D
};
