import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "showClose", "isUpdate"],
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "purchase-quotations",
      errors: {},
      form: {},
      company: {},
      locked_emission: {},
      button_text: "Nuevo documento"
    };
  },
  async created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        external_id: null,
        identifier: null,
        external_id: null,
        date_of_issue: null,
        id: null
      };
    },
    async create() {
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = "Documento generado: " + this.form.identifier;
      });
      this.button_text = this.isUpdate ? "Continuar" : "Nuevo documento";
    },
    clickPrint(format) {
      window.open(`/${this.resource}/print/${this.form.external_id}/${format}`, "_blank");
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
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "width": "30%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "append-to-body": "" }, on: { "open": _vm.create } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 text-center font-weight-bold" }, [_c("el-alert", { attrs: { "title": "Documento enviado a proveedores", "type": "success", "show-icon": "" } })], 1), _c("span", { staticClass: "mt-2 col" }, [_vm._v("Formatos disponibles para la descarga de la cotización:")]), _c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 text-center font-weight-bold mt-2" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("a4");
  } } }, [_vm._v(" Imprimir A4 ")])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { staticClass: "list second-buton", on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewDocument } }, [_vm._v(_vm._s(_vm.button_text))])]], 2)]);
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
const PurchaseQuotationOptions = __component__.exports;
export {
  PurchaseQuotationOptions as P
};
