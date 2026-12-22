import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { Q as QrApi } from "./QrApiTemplate-9f0b1137.js";
import { W as WhatsappEvolutionSend } from "./WhatsappEvolutionSend-28af4a51.js";
import { l as loadEvolutionState, e as evolutionState } from "./whatsappEvolution-04beb65a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "showClose", "configuration"],
  components: {
    QrApi,
    WhatsappEvolutionSend
  },
  data() {
    return {
      serviceUrl: "https://ej2services.syncfusion.com/production/web-services/api/pdfviewer",
      titleDialog: null,
      loading: false,
      resource: "sale-notes",
      resource_documents: "documents",
      errors: {},
      form: {},
      document: {},
      document_types: [],
      all_series: [],
      series: [],
      loading_submit: false,
      showDialogOptions: false,
      documentNewId: null,
      activeName: "first",
      isSafari: false
    };
  },
  created() {
    loadEvolutionState(this.$http);
    this.initForm();
    this.loadConfiguration(this.$store);
    this.configuration = this.$store.state.config;
    if (this.configuration) {
      this.$store.commit("setConfiguration", this.configuration);
    }
  },
  mounted() {
    if (navigator.userAgent.indexOf("Safari") != -1) {
      this.isSafari = true;
    }
  },
  computed: {
    useEvolution() {
      return evolutionState.enabled;
    },
    ...mapState([
      "config"
    ]),
    isNrus() {
      return !!(this.config && this.config.is_nrus);
    },
    ShowTicket58() {
      const value = this.config && this.config.show_ticket_58 !== void 0 && this.config.show_ticket_58 !== null ? this.config.show_ticket_58 : false;
      console.log("ShowTicket58:", value);
      return value;
    },
    ShowTicket80() {
      const value = this.config && this.config.show_ticket_80 !== void 0 && this.config.show_ticket_80 !== null ? this.config.show_ticket_80 : false;
      console.log("ShowTicket80:", value);
      return value;
    }
  },
  methods: {
    ...mapActions(["loadConfiguration"]),
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        external_id: null,
        identifier: null,
        date_of_issue: null,
        print_ticket: null,
        print_ticket_58: null,
        print_a4: null,
        print_a5: null,
        series: null,
        number: null
      };
    },
    create() {
      if (this.isNrus) {
        this.activeName = this.ShowTicket80 ? "fourth" : this.ShowTicket58 ? "third" : "first";
      }
      this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = `Nota de venta registrada:  ${this.form.serie}-${this.form.number}`;
      });
    },
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewSaleNote() {
      this.clickClose();
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    clickDownload() {
      window.open(`/downloads/saleNote/sale_note/${this.form.external_id}`, "_blank");
    },
    clickToPrint(format) {
      window.open(`/${this.resource}/print/${this.form.id}/${format}`, "_blank");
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
    clickSendWhatsapp() {
      if (!this.form.customer_telephone) {
        return this.$message.error("El número es obligatorio");
      }
      window.open(`https://wa.me/51${this.form.customer_telephone}?text=${this.form.message_text}`, "_blank");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "width": "800px", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "dialog-close-btn", staticStyle: { "position": "absolute", "top": "10px", "right": "10px" } }, [_c("el-button", { staticClass: "close-btn", attrs: { "type": "text", "icon": "el-icon-close" }, on: { "click": _vm.clickClose } })], 1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 container-tabs" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [!_vm.isNrus ? _c("el-tab-pane", { attrs: { "label": "A4", "name": "first" } }, [_vm.form.print_a4 ? _c("iframe", { attrs: { "src": `${_vm.form.print_a4}?cache_bust=${Date.now()}`, "width": "100%", "height": "400px" } }) : _vm._e()]) : _vm._e(), _vm.ShowTicket80 ? _c("el-tab-pane", { attrs: { "label": "Ticket 80mm", "name": "fourth" } }, [_vm.form.print_ticket ? _c("iframe", { attrs: { "src": `${_vm.form.print_ticket}?cache_bust=${Date.now()}`, "type": "application/pdf", "width": "100%", "height": "400px" } }) : _vm._e()]) : _vm._e(), _vm.ShowTicket58 ? _c("el-tab-pane", { attrs: { "label": "Ticket 58mm", "name": "third" } }, [_vm.form.print_ticket_58 ? _c("iframe", { attrs: { "src": `${_vm.form.print_ticket_58}?cache_bust=${Date.now()}`, "type": "application/pdf", "width": "100%", "height": "400px" } }) : _vm._e()]) : _vm._e(), !_vm.isNrus ? _c("el-tab-pane", { attrs: { "label": "A5", "name": "second" } }, [_vm.form.print_a5 ? _c("iframe", { attrs: { "src": `${_vm.form.print_a5}?cache_bust=${Date.now()}`, "type": "application/pdf", "width": "100%", "height": "400px" } }) : _vm._e()]) : _vm._e()], 1)], 1), _c("div", { staticClass: "col-12 container-btns text-center d-none" }, [_c("br"), _c("br"), !_vm.isNrus ? _c("a", { staticClass: "btn mx-3 btn-primary btn-lg", attrs: { "href": `https://docs.google.com/viewer?url=${_vm.form.print_a4}?format=pdf`, "target": "_BLANK" } }, [_c("i", { staticClass: "far fa-file-pdf" }), _c("br"), _c("span", [_vm._v("PDF A4")])]) : _vm._e(), !_vm.isNrus ? _c("a", { staticClass: "btn btn-primary mx-3 btn-lg", attrs: { "href": `https://docs.google.com/viewer?url=${_vm.form.print_a5}?format=pdf`, "target": "_BLANK" } }, [_c("i", { staticClass: "far fa-file-pdf" }), _c("br"), _c("span", [_vm._v("PDF A5")])]) : _vm._e(), _c("a", { staticClass: "btn mx-3 btn-primary btn-lg", attrs: { "href": `https://docs.google.com/viewer?url=${_vm.form.print_ticket_58}?format=pdf`, "target": "_BLANK" } }, [_c("i", { staticClass: "far fa-file-pdf" }), _c("br"), _c("span", [_vm._v("PDF TICKET 58mm")])]), _c("a", { staticClass: "btn mx-3 btn-primary btn-lg", attrs: { "href": `https://docs.google.com/viewer?url=${_vm.form.print_ticket}?format=pdf`, "target": "_BLANK" } }, [_c("i", { staticClass: "far fa-file-pdf" }), _c("br"), _c("span", [_vm._v("PDF TICKET")])])])]), _c("span", { staticClass: "dialog-footer row", attrs: { "slot": "footer" }, slot: "footer" }, [_c("div", { staticClass: "col-md-6" }, [_c("el-input", { model: { value: _vm.form.customer_email, callback: function($$v) {
    _vm.$set(_vm.form, "customer_email", $$v);
  }, expression: "form.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "icon": "el-icon-message", "loading": _vm.loading }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar")])], 1)], 1), _vm.useEvolution ? _c("WhatsappEvolutionSend", { attrs: { "colClass": "col-md-6", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.pdf_a4_filename, "wsDocument": _vm.form.number, "wsMessage": _vm.form.message_text, "wsData": _vm.form.pdf_a4_data } }) : !_vm.config || !_vm.config.qr_api_enable_ws ? _c("div", { staticClass: "col-md-6" }, [_c("el-input", { model: { value: _vm.form.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form, "customer_telephone", $$v);
  }, expression: "form.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se recomienda tener abierta la sesión de Whatsapp web", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2), _vm.errors.customer_telephone ? _c("small", { staticClass: "invalid-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.customer_telephone[0]) } }) : _vm._e()], 1) : [_c("QrApi", { attrs: { "colClass": "col-md-6", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.print_ticket, "wsFileA4": _vm.form.print_a4, "wsDocument": _vm.form.number, "wsMessage": _vm.form.message_text, "wsData": _vm.form.pdf_a4_data } })], _c("div", { staticClass: "form-actions text-end pt-2" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { staticClass: "me-2", on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-popover", { attrs: { "open-delay": 1e3, "placement": "top-start", "width": "145", "trigger": "hover", "content": "Presiona ALT + N" } }, [_c("el-button", { ref: "new_note", attrs: { "slot": "reference", "type": "primary" }, on: { "click": _vm.clickNewSaleNote }, slot: "reference" }, [_vm._v(" Nueva nota de venta ")])], 1)]], 2)], 2)])], 1);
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
const SaleNoteOptions = __component__.exports;
export {
  SaleNoteOptions as S
};
