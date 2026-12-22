import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "showClose", "isUpdate"],
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "order-forms",
      errors: {},
      form: {},
      company: {},
      locked_emission: {},
      text_button: null
    };
  },
  async created() {
    this.initForm();
    this.text_button = this.isUpdate ? "Continuar" : "Nueva orden de pedido";
  },
  methods: {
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
        id: null,
        response_message: null,
        response_type: null,
        customer_telephone: null,
        message_text: null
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
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = "O. Pedido " + (this.isUpdate ? "actualizada: " : "registrada: ") + this.form.number;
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
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "30%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "append-to-body": "" }, on: { "open": _vm.create } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _c("span", [_vm._v("Formatos disponibles para la descarga del O. Pedido:")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 text-center font-weight-bold mt-2" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("a4");
  } } }, [_vm._v(" Imprimir A4 ")])])]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_email, callback: function($$v) {
    _vm.$set(_vm.form, "customer_email", $$v);
  }, expression: "form.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "icon": "el-icon-message", "loading": _vm.loading }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar")])], 1), _vm.errors.customer_email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form, "customer_telephone", $$v);
  }, expression: "form.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Es necesario tener aperturado Whatsapp web", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2), _vm.errors.customer_telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_telephone[0]) } }) : _vm._e()], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { staticClass: "list", on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), !_vm.isUpdate ? _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewDocument } }, [_vm._v(_vm._s(_vm.text_button))]) : _vm._e()]], 2)]);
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
const OrderFormOptions = __component__.exports;
export {
  OrderFormOptions as O
};
