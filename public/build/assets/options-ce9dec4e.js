import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "showClose", "type", "isUpdate"],
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "purchase-orders",
      button_text: "Nueva OC",
      errors: {},
      form: {}
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    clickPrint(format) {
      window.open(`/${this.resource}/print/${this.form.external_id}/${format}`, "_blank");
    },
    clickDownload() {
      window.open(`/${this.resource}/download-attached/${this.form.external_id}`, "_blank");
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        external_id: null,
        number: null,
        customer_email: null,
        upload_filename: null,
        download_pdf: null
      };
    },
    create() {
      this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        var _a, _b;
        const record = response.data.data;
        this.form = {
          ...record,
          customer_email: ((_b = (_a = record.purchase_order) == null ? void 0 : _a.supplier) == null ? void 0 : _b.email) ?? null
        };
        let typei = this.type == "edit" ? "editada" : "registrada";
        this.titleDialog = `Orden de Compra ${typei}: ` + this.form.number_full;
      });
      this.button_text = this.isUpdate ? "Continuar" : "Nueva OC";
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
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "width": "30%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _c("span", [_vm._v("Formatos disponibles para la descarga de la orden de compra:")]), _c("div", { staticClass: "row print-buttons-container" }, [_vm.form.upload_filename ? [_c("div", { staticClass: "col text-center font-weight-bold mt-2" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("a4");
  } } }, [_vm._v(" Imprimir A4 ")])]), _c("div", { staticClass: "col text-center font-weight-bold mt-2" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload();
  } } }, [_vm._v(" Descargar Archivo ")])])] : [_c("div", { staticClass: "col text-center font-weight-bold mt-2" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("a4");
  } } }, [_vm._v(" Imprimir A4 ")])])]], 2), _c("div", { staticClass: "row form-actions mt-3" }, [_c("div", { staticClass: "col-12" }, [_c("el-input", { model: { value: _vm.form.customer_email, callback: function($$v) {
    _vm.$set(_vm.form, "customer_email", $$v);
  }, expression: "form.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "icon": "el-icon-message", "loading": _vm.loading }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar")])], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewDocument } }, [_vm._v(_vm._s(_vm.button_text))])]], 2)]);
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
const PurchaseOptions = __component__.exports;
export {
  PurchaseOptions as P
};
