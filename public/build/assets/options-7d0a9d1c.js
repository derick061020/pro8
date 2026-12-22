import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "showClose", "showGenerate", "type", "typeUser"],
  data() {
    return {
      customer_email: "",
      titleDialog: null,
      loading: false,
      resource: "sale-opportunities",
      errors: {},
      form: {},
      document: {},
      document_types: [],
      all_document_types: [],
      all_series: [],
      series: [],
      customers: [],
      generate: false,
      loading_submit: false,
      documentNewId: null,
      is_document_type_invoice: true,
      loading_search: false,
      payment_destinations: [],
      payment_method_types: []
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        number_full: null,
        external_id: null,
        date_of_issue: null,
        sale_opportunity: null
      };
    },
    async create() {
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        let type = this.type == "edit" ? "actualizada" : "registrada";
        this.titleDialog = `O. Venta ${type}: ` + this.form.number_full;
      });
    },
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewOrderNote() {
      this.clickClose();
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    clickToPrint(format) {
      window.open(
        `/${this.resource}/print/${this.form.external_id}/${format}`,
        "_blank"
      );
    },
    clickSendEmail() {
      this.loading = true;
      this.$http.post(`/${this.resource}/email`, {
        customer_email: this.customer_email,
        id: this.form.id,
        customer_id: this.form.sale_opportunity.customer_id
      }).then((response) => {
        if (response.data.success) {
          this.$message.success("El correo fue enviado satisfactoriamente");
        } else {
          this.$message.error("Error al enviar el correo");
        }
      }).catch((error) => {
        this.$message.error("Error al enviar el correo");
      }).then(() => {
        this.loading = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "visible": _vm.showDialog, "width": "30%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": "" }, on: { "open": _vm.create, "close": _vm.clickClose } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _c("span", [_vm._v("Formatos disponibles para la descarga de la venta:")]), _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickToPrint("a4");
  } } }, [_vm._v(" Imprimir A4 ")])])]), _c("br"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.customer_email, callback: function($$v) {
    _vm.customer_email = $$v;
  }, expression: "customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "icon": "el-icon-message", "loading": _vm.loading }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar")])], 1)], 1)]), _c("br"), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")]), _vm.generate ? _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": _vm.submit } }, [_vm._v("Generar")]) : _vm._e()] : [_vm.generate ? _c("el-button", { attrs: { "type": "primary", "plain": "", "loading": _vm.loading_submit }, on: { "click": _vm.submit } }, [_vm._v("Generar comprobante")]) : _c("el-button", { on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewOrderNote } }, [_vm._v(_vm._s(this.type !== "edit" ? "Nueva oportunidad venta" : "Continuar"))])]], 2)])], 1);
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
const SaleOpportunityOptions = __component__.exports;
export {
  SaleOpportunityOptions as S
};
