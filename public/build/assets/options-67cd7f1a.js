import { d as dispatchCredentialAlert } from "./dispatch-credential-alert-7f00ba76.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "showClose", "isUpdate"],
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "dispatches",
      errors: {},
      form: {},
      company: {},
      locked_emission: {},
      text_button: null
    };
  },
  async created() {
    this.initForm();
    this.text_button = "Nueva guía";
  },
  computed: {
    guideAlert() {
      return this.form.credential_alert || dispatchCredentialAlert(this.form.sunat_error_response);
    }
  },
  methods: {
    clickDownload(format = "a4") {
      if (this.form && this.form.external_id) {
        window.open(`/print/dispatch/${this.form.external_id}/${format}`, "_blank");
      }
    },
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
        download_external_pdf: null,
        external_id: null,
        number: null,
        id: null,
        response_message: null,
        response_type: null,
        customer_telephone: null,
        message_text: null,
        download_cdr: null,
        state_type_id: "05",
        has_cdr: true,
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
    clickDownloadCdr() {
      window.open(this.form.download_cdr, "_blank");
    },
    async create() {
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = "Guía: " + this.form.number;
      });
    },
    clickPrint(format) {
      window.open(`/${this.resource}/print/${this.form.external_id}/${format}`, "_blank");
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
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewDocument() {
      this.clickClose();
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "width": "30%" }, on: { "open": _vm.create } }, [_vm.guideAlert ? _c("el-alert", { staticClass: "mb-3", attrs: { "closable": false, "title": _vm.guideAlert, "type": "warning", "show-icon": "" } }) : _vm._e(), _vm.form.response_message ? _c("div", { staticClass: "row mb-4" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-alert", { attrs: { "title": _vm.form.response_message, "type": _vm.form.response_type, "show-icon": "" } })], 1)]) : _vm._e(), _vm.form.send_to_pse ? _c("div", { staticClass: "row" }, [_vm.form.response_signature_pse ? _c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12" }, [_c("el-alert", { attrs: { "title": `Firma Xml PSE: ${_vm.form.response_signature_pse}`, "show-icon": "", "type": "success" } })], 1) : _vm._e(), _vm.form.response_send_cdr_pse ? _c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 mt-3" }, [_c("el-alert", { attrs: { "title": `Envio CDR PSE: ${_vm.form.response_send_cdr_pse}`, "show-icon": "", "type": "success" } })], 1) : _vm._e()]) : _vm._e(), _c("div", { staticClass: "row" }, [_vm.form && _vm.form.external_id ? _c("div", { staticClass: "col-lg-4 col-md-4 col-sm-6 text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload("a4");
  } } }, [_c("i", { staticClass: "fa fa-file-alt" })]), _c("p", [_vm._v("A4")])]) : _vm._e(), _vm.form && _vm.form.external_id ? _c("div", { staticClass: "col-lg-4 col-md-4 col-sm-6 text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload("ticket");
  } } }, [_c("i", { staticClass: "fa fa-file-alt" })]), _c("p", [_vm._v("80MM")])]) : _vm._e(), _vm.form && _vm.form.external_id ? _c("div", { staticClass: "col-lg-4 col-md-4 col-sm-6 text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload("ticket_58");
  } } }, [_c("i", { staticClass: "fa fa-file-alt" })]), _c("p", [_vm._v("58MM")])]) : _vm._e(), _vm.form.has_cdr && _vm.form.external_id ? _c("div", { staticClass: "col-lg-4 col-md-4 col-sm-6 text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownloadCdr();
  } } }, [_c("i", { staticClass: "fa fa-file-download" })]), _c("p", [_vm._v("Descargar CDR")])]) : _vm._e()]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_email, callback: function($$v) {
    _vm.$set(_vm.form, "customer_email", $$v);
  }, expression: "form.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "loading": _vm.loading, "icon": "el-icon-message" }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar ")])], 1), _vm.errors.customer_email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form, "customer_telephone", $$v);
  }, expression: "form.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Es necesario tener aperturado Whatsapp web", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2), _vm.errors.customer_telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_telephone[0]) } }) : _vm._e()], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { staticClass: "list", on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), !_vm.isUpdate ? _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewDocument } }, [_vm._v(_vm._s(_vm.text_button))]) : _vm._e()]], 2)], 1);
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
const DispatchOptions = __component__.exports;
export {
  DispatchOptions as D
};
