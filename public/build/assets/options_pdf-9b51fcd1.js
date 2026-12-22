import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "contractNewId", "showClose"],
  data() {
    return {
      titleDialog: null,
      resource: "contracts",
      form: {},
      loading: false
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.form = {
        id: null,
        external_id: null,
        customer_email: null,
        customer_id: null
      };
    },
    create() {
      this.$http.get(`/${this.resource}/record/${this.contractNewId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = `Contrato registrado: ${this.form.identifier}`;
      });
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    clickToPrint(format) {
      window.open(`/${this.resource}/print/${this.form.external_id}/${format}`, "_blank");
    },
    clickDownload(format) {
      window.open(`/${this.resource}/download/${this.form.external_id}/${format}`, "_blank");
    },
    clickSendEmail() {
      this.loading = true;
      this.$http.post(`/${this.resource}/email`, {
        customer_id: this.form.customer_id,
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
  return _c("div", [_c("el-dialog", { attrs: { "visible": _vm.showDialog, "close-on-click-modal": false, "width": "30%" }, on: { "open": _vm.create, "close": _vm.clickClose } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _c("span", [_vm._v("Formatos disponibles para la descarga del contrato:")]), _c("div", { staticClass: "row print-buttons-container mt-2" }, [_c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickToPrint("a4");
  } } }, [_vm._v(" Imprimir A4 ")])]), _c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload("a4");
  } } }, [_vm._v(" Descargar A4 ")])])]), _c("br"), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_email, callback: function($$v) {
    _vm.$set(_vm.form, "customer_email", $$v);
  }, expression: "form.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "icon": "el-icon-message", "loading": _vm.loading }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar")])], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])], 1)])], 1);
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
const ContractOptionsPdf = __component__.exports;
export {
  ContractOptionsPdf as C
};
