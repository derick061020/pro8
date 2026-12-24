import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { Q as QrApi } from "./QrApiTemplate-9f0b1137.js";
import { W as WhatsappEvolutionSend } from "./WhatsappEvolutionSend-28af4a51.js";
import { l as loadEvolutionState, e as evolutionState } from "./whatsappEvolution-04beb65a.js";
import { K as Keypress } from "./index-bb6ed83d.js";
import { S as SaleNoteGenerate } from "./option_documents-f7cd1512.js";
import { b as buhoprinter } from "./buhoprinter-2113fb80.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const options_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: ["showDialog", "recordId", "statusDocument", "resource", "fromPos", "isPrint"],
  components: {
    Keypress,
    SaleNoteGenerate,
    QrApi,
    WhatsappEvolutionSend
  },
  mixins: [buhoprinter],
  data() {
    return {
      titleDialog: null,
      loading: false,
      errors: {},
      form: {},
      company: {},
      configuration: {},
      activeName: "first",
      showDialogGenerate: false,
      button_convert_cpe_pos: true
    };
  },
  created() {
    loadEvolutionState(this.$http);
    this.initForm();
    this.loadConfiguration();
  },
  mounted() {
  },
  computed: {
    useEvolution() {
      return evolutionState.enabled;
    },
    ...mapState(["config"]),
    isNrus() {
      return !!(this.config && this.config.is_nrus);
    },
    applyConvertCpePos() {
      if (this.configuration && this.configuration.show_convert_cpe_pos)
        return this.configuration.show_convert_cpe_pos;
      return false;
    },
    showButtonConvertCpePos() {
      return this.applyConvertCpePos && this.resource === "sale-notes" && this.button_convert_cpe_pos;
    },
    isFromPos() {
      return this.fromPos != void 0 && this.fromPos;
    },
    sunatStatus() {
      const status = this.statusDocument || {};
      const hasCode = status.code !== void 0 && status.code !== null && status.code !== "";
      const code = Number(status.code);
      if (status.pending) {
        return {
          ok: false,
          label: "Consultando SUNAT",
          description: status.description || "Comprobante registrado. Esperando respuesta de SUNAT."
        };
      }
      if (hasCode && code === 0) {
        return {
          ok: true,
          label: "Aceptado por SUNAT",
          description: status.description || ""
        };
      }
      if (hasCode && code >= 2e3 && code < 4e3) {
        return {
          ok: false,
          label: "Rechazado por SUNAT",
          description: status.description || "SUNAT rechazó el comprobante."
        };
      }
      if (hasCode && code >= 4e3) {
        return {
          ok: false,
          label: "Aceptado con observaciones",
          description: status.description || ""
        };
      }
      return {
        ok: false,
        label: status.sent ? "Enviado a SUNAT" : "No enviado a SUNAT",
        description: status.description || ""
      };
    }
  },
  methods: {
    hasGeneratedDocument() {
      this.button_convert_cpe_pos = false;
    },
    clickConvertCpe() {
      this.showDialogGenerate = true;
    },
    ...mapActions(["loadConfiguration"]),
    clickSendWhatsapp() {
      if (!this.form.customer_telephone) {
        return this.$message.error("El número es obligatorio");
      }
      window.open(
        `https://wa.me/51${this.form.customer_telephone}?text=${this.form.message_text}`,
        "_blank"
      );
    },
    someMethod(response) {
      if (!this.showDialog) {
        return;
      }
      const external_id = this.form.external_id;
      let format = "a4";
      switch (this.activeName) {
        case "first":
          format = "ticket";
          break;
        case "second":
          format = "ticket_58";
          break;
        case "quarter":
          format = "a4";
          break;
        case "fifth":
          format = "a5";
          break;
      }
      if (this.resource == "sale-notes") {
        window.open(
          `/sale-notes/downloadExternal/${external_id}/${format}`,
          "_blank"
        );
      } else if (this.resource == "documents") {
        window.open(
          `/downloads/document/pdf/${external_id}/${format}`,
          "_blank"
        );
      }
    },
    keyupCustomerEmail(e) {
      if (e.keyCode === 9) {
        this.clickNewSale();
      }
    },
    initFocus() {
      this.$refs.ref_customer_email.$el.getElementsByTagName("input")[0].focus();
    },
    async clickNewSale() {
      await this.initForm();
      await this.$eventHub.$emit("cancelSale");
      await this.$eventHub.$emit("cancelSaleGarage");
      this.$emit("update:showDialog", false);
    },
    initForm() {
      this.errors = {};
      this.configuration = {};
      this.form = {
        customer_email: null,
        download_pdf: null,
        print_a4: null,
        print_a5: null,
        print_ticket: null,
        print_ticket_58: null,
        external_id: null,
        number: null,
        customer_telephone: null,
        message_text: null,
        id: null
      };
      this.changeActiveName();
      this.button_convert_cpe_pos = true;
    },
    create() {
      this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = "Comprobante: " + this.form.number;
        this.$nextTick(() => {
          this.autoPrint();
        });
      });
      this.$http.get(`/pos/status_configuration`).then((response) => {
        this.configuration = response.data;
      });
    },
    opened() {
      this.initFocus();
    },
    clickSendEmail() {
      if (this.form.customer_email == null || this.form.customer_email == "")
        return this.$message.error("Ingrese el correo");
      this.loading = true;
      this.$http.post(`/${this.resource}/email`, {
        customer_email: this.form.customer_email,
        id: this.form.id
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(
            "El correo fue enviado satisfactoriamente"
          );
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
    clickPrint(url) {
      window.open(`${url}`, "_blank");
    },
    changeActiveName() {
      this.loadConfiguration();
      if (this.config !== null && this.config.show_ticket_80) {
        this.activeName = "first";
      } else if (this.config !== null && this.config.show_ticket_58) {
        this.activeName = "second";
      } else {
        this.activeName = "quarter";
      }
    },
    async autoPrint() {
      var _a;
      if (!this.isPrint)
        return;
      if (!this.form || !this.form.print_ticket)
        return;
      try {
        await this.printDocument(this.form.print_ticket, (_a = this.configuration) == null ? void 0 : _a.printer_name_documents);
      } catch (e) {
        console.error("options autoPrint error", e);
      }
    }
    // clickConsultCdr(document_id) {
    //     this.$http.get(`/${this.resource}/consult_cdr/${document_id}`)
    //         .then(response => {
    //             if (response.data.success) {
    //                 this.$message.success(response.data.message)
    //                 this.$eventHub.$emit('reloadData')
    //             } else {
    //                 this.$message.error(response.data.message)
    //             }
    //         })
    //         .catch(error => {
    //             this.$message.error(error.response.data.message)
    //         })
    // },
    // clickFinalize() {
    //     location.href = (this.isContingency) ? `/contingencies` : `/${this.resource}`
    // },
    // clickNewDocument() {
    //     this.clickClose()
    // },
    // clickClose() {
    //     this.$emit('update:showDialog', false)
    //     this.initForm()
    // },
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "width": "75%", "top": "4vh", "custom-class": "pos-success", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create, "opened": _vm.opened } }, [_c("Keypress", { attrs: { "key-event": "keyup", "key-code": 13 }, on: { "success": _vm.someMethod } }), _c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "pos-success__header" }, [_c("div", { staticClass: "pos-success__icon" }, [_c("i", { staticClass: "fas fa-check" })]), _c("div", { staticClass: "pos-success__heading" }, [_c("span", { staticClass: "pos-success__eyebrow" }, [_vm._v("Venta registrada")]), _c("h4", { staticClass: "pos-success__title" }, [_vm._v(_vm._s(_vm.form.number))])]), _c("div", { staticClass: "pos-success__badges" }, [_c("span", { staticClass: "pos-chip", class: _vm.sunatStatus.ok ? "is-ok" : "is-warn" }, [_c("i", { class: _vm.sunatStatus.ok ? "fas fa-cloud-upload-alt" : "fas fa-exclamation-circle" }), _vm._v(" " + _vm._s(_vm.sunatStatus.label) + " ")]), _c("span", { staticClass: "pos-chip is-muted" }, [_vm._v(" Envío automático: " + _vm._s(_vm.configuration.send_auto ? "activado" : "desactivado") + " ")])]), _vm.sunatStatus.description ? _c("p", { staticClass: "pos-success__sunat" }, [_vm._v(" " + _vm._s(_vm.sunatStatus.description) + " ")]) : _vm._e()])]), _c("div", { staticClass: "pos-success__body" }, [_c("div", { staticClass: "pos-success__preview" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_vm.config !== null && _vm.config.show_ticket_80 ? _c("el-tab-pane", { attrs: { "label": "Ticket 80mm", "name": "first" } }, [_vm.config !== null && _vm.config.show_ticket_80 ? _c("embed", { staticClass: "pos-ticket-embed", attrs: { "id": "nemo", "src": _vm.form.print_ticket, "type": "application/pdf", "width": "100%" } }) : _vm._e()]) : _vm._e(), _vm.config && _vm.config.show_ticket_58 ? _c("el-tab-pane", { attrs: { "label": "Ticket 58mm", "name": "second" } }, [_vm.config && _vm.config.show_ticket_58 ? _c("embed", { staticClass: "pos-ticket-embed", attrs: { "src": _vm.form.print_ticket_58, "type": "application/pdf", "width": "100%" } }) : _vm._e()]) : _vm._e(), !_vm.isNrus ? _c("el-tab-pane", { attrs: { "label": "A4", "name": "quarter" } }, [_c("embed", { staticClass: "pos-ticket-embed", attrs: { "src": _vm.form.print_a4, "type": "application/pdf", "width": "100%" } })]) : _vm._e(), !_vm.isNrus ? _c("el-tab-pane", { attrs: { "label": "A5", "name": "fifth" } }, [_c("embed", { staticClass: "pos-ticket-embed", attrs: { "src": _vm.form.print_a5, "type": "application/pdf", "width": "100%" } })]) : _vm._e()], 1)], 1), _c("aside", { staticClass: "pos-success__side" }, [_c("section", { staticClass: "pos-success__block" }, [_c("h5", { staticClass: "pos-success__block-title" }, [_vm._v("Enviar comprobante")]), _c("label", { staticClass: "pos-success__label" }, [_vm._v("Correo electrónico")]), _c("el-input", { ref: "ref_customer_email", attrs: { "placeholder": "correo@ejemplo.com" }, nativeOn: { "keyup": function($event) {
    return _vm.keyupCustomerEmail.apply(null, arguments);
  } }, model: { value: _vm.form.customer_email, callback: function($$v) {
    _vm.$set(_vm.form, "customer_email", $$v);
  }, expression: "form.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "icon": "el-icon-message", "loading": _vm.loading }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar")])], 1), _c("label", { staticClass: "pos-success__label" }, [_vm._v("WhatsApp")]), _vm.useEvolution ? _c("WhatsappEvolutionSend", { attrs: { "colClass": "pos-success__qr", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.pdf_a4_filename || _vm.form.print_a4, "wsDocument": _vm.form.number, "wsMessage": _vm.form.message_text, "wsData": _vm.form.pdf_a4_data } }) : !_vm.config || !_vm.config.qr_api_enable_ws ? _c("div", [_c("el-input", { attrs: { "placeholder": "999 999 999" }, model: { value: _vm.form.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form, "customer_telephone", $$v);
  }, expression: "form.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Es necesario tener aperturado Whatsapp web", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2)], 1) : [_c("QrApi", { attrs: { "colClass": "pos-success__qr", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.print_ticket, "wsFileA4": _vm.form.print_a4, "wsDocument": _vm.form.number, "wsMessage": _vm.form.message_text, "wsData": _vm.form.pdf_a4_data } })]], 2), _c("section", { staticClass: "pos-success__block" }, [_c("h5", { staticClass: "pos-success__block-title" }, [_vm._v("Imprimir o descargar")]), _c("div", { staticClass: "pos-success__formats" }, [_vm.config !== null && _vm.config.show_ticket_80 ? _c("button", { staticClass: "pos-success__format", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint(_vm.form.print_ticket);
  } } }, [_c("i", { staticClass: "fa fa-receipt" }), _vm._v(" Ticket 80 ")]) : _vm._e(), _vm.config && _vm.config.show_ticket_58 ? _c("button", { staticClass: "pos-success__format", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint(_vm.form.print_ticket_58);
  } } }, [_c("i", { staticClass: "fa fa-receipt" }), _vm._v(" Ticket 58 ")]) : _vm._e(), !_vm.isNrus ? _c("button", { staticClass: "pos-success__format", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint(_vm.form.print_a4);
  } } }, [_c("i", { staticClass: "fa fa-file-alt" }), _vm._v(" A4 ")]) : _vm._e(), !_vm.isNrus ? _c("button", { staticClass: "pos-success__format", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint(_vm.form.print_a5);
  } } }, [_c("i", { staticClass: "fa fa-file-alt" }), _vm._v(" A5 ")]) : _vm._e()])]), _c("div", { staticClass: "pos-success__actions" }, [_c("button", { staticClass: "pos-success__new", attrs: { "type": "button" }, on: { "click": _vm.clickNewSale } }, [_c("i", { staticClass: "fas fa-plus" }), _vm._v(" Nueva venta ")]), _vm.showButtonConvertCpePos && _vm.isFromPos ? _c("button", { staticClass: "pos-success__convert", attrs: { "type": "button" }, on: { "click": _vm.clickConvertCpe } }, [_vm._v(" Convertir a CPE ")]) : _vm._e()])])]), _c("sale-note-generate", { attrs: { "show": _vm.showDialogGenerate, "recordId": _vm.recordId, "showGenerate": true, "showClose": false }, on: { "update:show": function($event) {
    _vm.showDialogGenerate = $event;
  }, "hasGeneratedDocument": _vm.hasGeneratedDocument } })], 1);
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
const OptionsForm = __component__.exports;
export {
  OptionsForm as O
};
