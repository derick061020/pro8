import { d as deletable } from "./deletable-6ac5d5f2.js";
import { c as collectableMethods, d as destinationIsLocked, a as destinationsFor, b as destinationAfterMethodChange } from "./payment-destinations-65fab7a6.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { D as DocumentOptions } from "./options-92095151.js";
const dialog_link_payment_vue_vue_type_style_index_0_lang = "";
const _sfc_main$2 = {
  props: [
    "documentPaymentId",
    "currencyTypeId",
    "exchangeRateSale",
    "payment",
    "showDialog",
    "documentPayment"
  ],
  data() {
    return {
      loading: false,
      titleDialog: "Link de Pago",
      activeTab: "01",
      payment_configuration: {},
      titleDialog: null,
      loading_generate_link: false,
      loading_email: false,
      resource: "payment-links",
      errors: {},
      form: {},
      has_payment_link: false,
      copyTextValue: null,
      show_input_whatsapp: false,
      show_input_email: false,
      form_utilities: {},
      headers: headers_token,
      fileList: []
    };
  },
  async created() {
    await this.initForm();
    await this.getConfiguration();
  },
  methods: {
    errorUpload(error) {
      this.$message({ message: "Error al subir el archivo", type: "error" });
    },
    clickQueryStatusMP() {
      this.loading = true;
      this.$http.post(`/${this.resource}/query-transaction-state`, {
        id: this.form.id
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getData();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading = false;
      });
    },
    getPayment() {
      if (this.currencyTypeId === "PEN")
        return this.payment;
      return _.round(this.payment * this.exchangeRateSale, 2);
    },
    onSuccess(response, file, fileList) {
      this.fileList = fileList;
      if (response.success) {
        this.getData();
      } else {
        this.cleanFileList();
        this.$message.error(response.message);
      }
    },
    cleanFileList() {
      this.fileList = [];
    },
    handleRemove(file, fileList) {
      this.form.filename = null;
      this.form.temp_path = null;
      this.fileList = [];
    },
    clickSendEmail() {
      if (!this.form_utilities.customer_email)
        return this.$message.error("El correo electrónico es obligatorio");
      this.loading_email = true;
      this.$http.post(`/${this.resource}/email`, {
        customer_email: this.form_utilities.customer_email,
        user_payment_link: this.form.user_payment_link
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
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
        this.loading_email = false;
      });
    },
    clickSendWhatsapp() {
      if (!this.form_utilities.customer_telephone) {
        return this.$message.error("El número es obligatorio");
      }
      const text = `Su link de pago ha sido generado correctamente, puede revisarlo en: ${this.form.user_payment_link}`;
      window.open(`https://wa.me/51${this.form_utilities.customer_telephone}?text=${text}`, "_blank");
    },
    showInputEmail() {
      this.show_input_email = !this.show_input_email;
    },
    showInputWhatsapp() {
      this.show_input_whatsapp = !this.show_input_whatsapp;
    },
    onCopy: function(e) {
      this.$message.success("Texto copiado al portapapeles");
    },
    onError: function(e) {
      this.$message.error("No se pudo copiar el texto al portapapeles");
      console.log(e);
    },
    handleClick() {
      this.form.payment_link_type_id = this.activeTab;
      this.show_input_whatsapp = false;
      this.show_input_email = false;
      this.getData();
    },
    async create() {
      this.form.payment_id = this.documentPaymentId;
      this.form.total = this.payment;
      await this.setDataPaymentLink();
      await this.getData();
    },
    setDataPaymentLink() {
      if (!this.form.payment_id) {
        this.form.date_of_payment = this.documentPayment.date_of_payment;
        this.form.payment_method_type_id = this.documentPayment.payment_method_type_id;
        this.form.payment_destination_id = this.documentPayment.payment_destination_id;
        this.form.payment = this.documentPayment.payment;
        this.form.document_id = this.documentPayment.document_id;
        this.form.payment_received = this.documentPayment.payment_received;
      }
    },
    clickGenerateLink() {
      this.loading_generate_link = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        const data = response.data;
        if (data.success) {
          this.$message.success(data.message);
          this.form.payment_id = data.data.document_payment_id;
          this.getData();
          this.$eventHub.$emit("reloadDataPayments");
        } else {
          this.$message.error(data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_generate_link = false;
      });
    },
    initForm() {
      this.form = {
        id: null,
        payment_link_type_id: this.activeTab,
        payment_id: null,
        total: 0,
        instance_type: "document",
        user_payment_link: null,
        image_url_uploaded_filename: null,
        query_transaction: false,
        transaction: null
      };
      this.form_utilities = {
        customer_telephone: null,
        customer_email: null
      };
      this.titleDialog = "Link de pago";
      this.fileList = [];
    },
    async getData() {
      this.loading = true;
      await this.$http.get(`/${this.resource}/record/${this.form.payment_id}/${this.form.instance_type}/${this.form.payment_link_type_id}`).then((response) => {
        this.has_payment_link = response.data.has_payment_link;
        if (this.has_payment_link)
          this.form = response.data.data;
      }).then(() => {
        this.loading = false;
      });
    },
    async getConfiguration() {
      await this.$http.get(`/payment-configurations/record-permissions`).then((response) => {
        this.payment_configuration = response.data.data;
      });
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "pt-2" }, [_c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("el-tabs", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], on: { "tab-click": _vm.handleClick }, model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "Yape", "name": "01" } }, [_vm.payment_configuration.enabled_yape ? [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-7 col-lg-5 bg-yape text-center pr-0" }, [_c("img", { staticClass: "my-1", staticStyle: { "max-width": "80px" }, attrs: { "src": "/logo/yape.svg", "alt": "Yape" } }), _c("div", { staticClass: "card mx-4" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "p-2" }, [_c("img", { staticClass: "img-fluid", attrs: { "src": _vm.payment_configuration.qrcode_yape, "alt": "qr_yape" } })])])]), _c("p", { staticClass: "text-white" }, [_vm._v(_vm._s(_vm.payment_configuration.name_yape))]), _c("div", { staticClass: "payment-links-yape" }, [_vm.has_payment_link ? [_c("el-button", { directives: [{ name: "clipboard", rawName: "v-clipboard:copy", value: _vm.form.user_payment_link, expression: "form.user_payment_link", arg: "copy" }, { name: "clipboard", rawName: "v-clipboard:success", value: _vm.onCopy, expression: "onCopy", arg: "success" }, { name: "clipboard", rawName: "v-clipboard:error", value: _vm.onError, expression: "onError", arg: "error" }], staticClass: "mt-2 me-2", attrs: { "type": "primary", "icon": "el-icon-share" } }, [_vm._v(" Copiar Link ")]), _c("el-button", { staticClass: "mt-2 me-2", attrs: { "type": "primary", "icon": "fas fa-envelope fa-fw" }, on: { "click": _vm.showInputEmail } }, [_vm._v("Enviar Correo")]), _c("el-button", { staticClass: "my-2", attrs: { "type": "primary", "icon": "fab fa-whatsapp fa-fw" }, on: { "click": _vm.showInputWhatsapp } }, [_vm._v("Enviar Whatsapp")])] : [_c("el-button", { staticClass: "mt-2 mb-2", attrs: { "type": "primary", "icon": "el-icon-link", "loading": _vm.loading_generate_link }, on: { "click": _vm.clickGenerateLink } }, [_vm._v("Generar Link")])]], 2), _vm.show_input_whatsapp || _vm.show_input_email ? _c("div", { staticClass: "m-3" }, [_vm.show_input_whatsapp ? [_c("el-input", { model: { value: _vm.form_utilities.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form_utilities, "customer_telephone", $$v);
  }, expression: "form_utilities.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se recomienda tener abierta la sesión de Whatsapp web", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2)] : _vm._e(), _vm.show_input_email ? [_c("el-input", { staticClass: "mt-2", model: { value: _vm.form_utilities.customer_email, callback: function($$v) {
    _vm.$set(_vm.form_utilities, "customer_email", $$v);
  }, expression: "form_utilities.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "loading": _vm.loading_email, "icon": "el-icon-message" }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar ")])], 1)] : _vm._e()], 2) : _vm._e()]), _c("div", { staticClass: "col-md-5 col-lg-7 pt-2 d-flex justify-content-center" }, [_vm.has_payment_link ? [_c("el-upload", { attrs: { "data": { "id": _vm.form.id }, "headers": _vm.headers, "multiple": false, "on-remove": _vm.handleRemove, "action": `/${_vm.resource}/uploaded-file`, "show-file-list": true, "file-list": _vm.fileList, "on-success": _vm.onSuccess, "on-error": _vm.errorUpload, "limit": 1 } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Adjuntar pago")])], 1), _vm.form.image_url_uploaded_filename ? _c("img", { staticClass: "img-fluid pt-3", staticStyle: { "width": "100%", "max-height": "300px" }, attrs: { "src": _vm.form.image_url_uploaded_filename, "alt": "Yape" } }) : _vm._e()] : _vm._e()], 2)])] : [_c("el-alert", { attrs: { "title": "Configuración deshabilitada", "type": "info", "description": "Disponible en configuración/empresa", "show-icon": "" } })]], 2), _c("el-tab-pane", { attrs: { "label": "Mercado Pago", "name": "02" } }, [_vm.payment_configuration.enabled_mp ? [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-7 bg-mercadopago text-center pr-0" }, [_c("img", { staticClass: "img-fluid", attrs: { "src": "/logo/logo_mercadopago.jpg", "alt": "Yape" } }), _c("div", { staticClass: "payment-links-mp" }, [_vm.has_payment_link ? [_c("el-button", { directives: [{ name: "clipboard", rawName: "v-clipboard:copy", value: _vm.form.user_payment_link, expression: "form.user_payment_link", arg: "copy" }, { name: "clipboard", rawName: "v-clipboard:success", value: _vm.onCopy, expression: "onCopy", arg: "success" }, { name: "clipboard", rawName: "v-clipboard:error", value: _vm.onError, expression: "onError", arg: "error" }], staticClass: "mt-2 me-2", attrs: { "type": "primary", "icon": "el-icon-share" } }, [_vm._v(" Copiar Link ")]), _c("el-button", { staticClass: "mt-2 me-2", attrs: { "type": "primary", "icon": "fas fa-envelope fa-fw" }, on: { "click": _vm.showInputEmail } }, [_vm._v("Enviar Correo")]), _c("el-button", { staticClass: "my-2", attrs: { "type": "primary", "icon": "fab fa-whatsapp fa-fw" }, on: { "click": _vm.showInputWhatsapp } }, [_vm._v("Enviar Whatsapp")])] : [_c("el-button", { staticClass: "mt-2", attrs: { "type": "primary", "icon": "el-icon-link", "loading": _vm.loading_generate_link }, on: { "click": _vm.clickGenerateLink } }, [_vm._v("Generar Link")])], _vm.show_input_whatsapp || _vm.show_input_email ? _c("div", { staticClass: "m-3" }, [_vm.show_input_whatsapp ? [_c("el-input", { model: { value: _vm.form_utilities.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form_utilities, "customer_telephone", $$v);
  }, expression: "form_utilities.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se recomienda tener abierta la sesión de Whatsapp web", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2)] : _vm._e(), _vm.show_input_email ? [_c("el-input", { staticClass: "mt-2", model: { value: _vm.form_utilities.customer_email, callback: function($$v) {
    _vm.$set(_vm.form_utilities, "customer_email", $$v);
  }, expression: "form_utilities.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "loading": _vm.loading_email, "icon": "el-icon-message" }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar ")])], 1)] : _vm._e()], 2) : _vm._e()], 2)]), _c("div", { staticClass: "col-md-5 pt-2" }, [_vm.has_payment_link ? [_vm.form.query_transaction ? [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("h4", [_c("b", [_vm._v("Tiene un pago aceptado.")])])]), _vm.form.transaction ? _c("div", { staticClass: "col-12 text-center" }, [_c("h1", { staticClass: "display-3 color--success pt-5" }, [_c("i", { staticClass: "fas fa-check" })]), _c("p", [_c("b", [_vm._v(_vm._s(_vm.form.transaction.transaction_state_message))])]), _c("p", [_c("b", [_vm._v("Total pagado: S/ " + _vm._s(_vm.form.transaction.transaction_total))])])]) : _vm._e()])] : [_c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickQueryStatusMP } }, [_vm._v("Consultar estado")])]] : _vm._e()], 2)])] : [_c("el-alert", { attrs: { "title": "Configuración deshabilitada", "type": "info", "description": "Disponible en configuración/empresa", "show-icon": "" } })]], 2)], 1), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("h4", { staticClass: "text-left" }, [_c("b", [_vm._v("Total a pagar: S/ " + _vm._s(_vm.getPayment()))])])])])], 1)], 1);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  null,
  null,
  null
);
const DialogLinkPayment = __component__$2.exports;
const _sfc_main$1 = {
  props: ["visible", "preview", "loading"],
  data() {
    return {
      action: "credit",
      methodId: null,
      options: [
        { value: "credit", label: "Pasar a crédito" },
        { value: "delete", label: "Mantener al contado" }
      ]
    };
  },
  computed: {
    credit() {
      return this.preview.credit;
    },
    payment() {
      return this.preview.payment;
    },
    method() {
      return this.credit.methods.find((m) => String(m.id) === String(this.methodId));
    },
    paymentDetail() {
      return [
        this.payment.date_of_payment,
        this.payment.cash ? `Caja #${this.payment.cash.id}` : null
      ].filter(Boolean).join(" · ");
    }
  },
  methods: {
    init() {
      this.action = "credit";
      this.methodId = this.credit.methods[0].id;
    },
    money(value) {
      const symbol = this.credit.currency_type_id === "USD" ? "$" : "S/";
      return `${symbol} ${parseFloat(value).toFixed(2)}`;
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Eliminar pago", "visible": _vm.visible, "width": "520px", "append-to-body": "" }, on: { "close": function($event) {
    return _vm.$emit("close");
  }, "open": _vm.init } }, [_vm.preview ? _c("div", { staticClass: "dialog-stack" }, [_c("div", [_c("div", { staticClass: "dialog-stack__title" }, [_vm._v("Pago que se elimina")]), _c("div", { staticClass: "soft-panel" }, [_c("div", { staticClass: "summary-list summary-list--full" }, [_c("div", { staticClass: "summary-list__row" }, [_c("div", [_c("div", [_vm._v(_vm._s(_vm.payment.method || "Pago"))]), _vm.paymentDetail ? _c("small", { staticClass: "text-soft" }, [_vm._v(_vm._s(_vm.paymentDetail))]) : _vm._e()]), _c("span", { staticClass: "summary-list__value font-weight-bold" }, [_vm._v(_vm._s(_vm.money(_vm.payment.amount)))])]), _c("div", { staticClass: "summary-list__row summary-list__row--divided" }, [_c("span", { staticClass: "summary-list__label" }, [_vm._v("Saldo pendiente de " + _vm._s(_vm.credit.number_full))]), _c("span", { staticClass: "summary-list__value font-weight-bold" }, [_vm._v(_vm._s(_vm.money(_vm.credit.balance)))])])])])]), _c("div", [_c("div", { staticClass: "dialog-stack__title" }, [_vm._v("¿Qué hacer con el saldo?")]), _c("div", { staticClass: "segmented-block", attrs: { "role": "radiogroup" } }, _vm._l(_vm.options, function(option) {
    return _c("el-button", { key: option.value, attrs: { "type": _vm.action === option.value ? "primary" : "default", "role": "radio", "aria-checked": String(_vm.action === option.value) }, on: { "click": function($event) {
      _vm.action = option.value;
    } } }, [_vm._v(_vm._s(option.label))]);
  }), 1)]), _vm.action === "credit" ? [_c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Método de pago (crédito)")]), _c("el-select", { staticClass: "w-100", model: { value: _vm.methodId, callback: function($$v) {
    _vm.methodId = $$v;
  }, expression: "methodId" } }, _vm._l(_vm.credit.methods, function(m) {
    return _c("el-option", { key: m.id, attrs: { "value": m.id, "label": `${m.description} (${m.number_days} días)` } });
  }), 1)], 1), _c("ul", { staticClass: "change-list" }, [_c("li", [_vm._v("Condición de pago: "), _c("b", [_vm._v("Contado → Crédito")])]), _c("li", [_vm._v("Una cuota de "), _c("b", [_vm._v(_vm._s(_vm.money(_vm.credit.balance)))]), _vm._v(" que vence el "), _c("b", [_vm._v(_vm._s(_vm.method ? _vm.method.date_of_due : "-"))])]), _vm.credit.has_fees ? _c("li", [_vm._v("Se reemplazan las cuotas que tenía registradas")]) : _vm._e(), _vm.credit.target_cash ? _c("li", [_vm._v("Se registra en créditos de la caja #" + _vm._s(_vm.credit.target_cash.id))]) : _vm._e()]), !_vm.credit.target_cash ? _c("div", { staticClass: "inline-notice inline-notice--warning" }, [_c("i", { staticClass: "el-icon-warning" }), _c("span", [_vm._v("No tienes una caja abierta: el crédito no aparecerá en los créditos de ninguna caja.")])]) : _vm._e(), _vm.credit.sale_cash && _vm.credit.sale_cash.closed ? _c("div", { staticClass: "inline-notice inline-notice--warning" }, [_c("i", { staticClass: "el-icon-warning" }), _c("span", [_vm._v("La caja #" + _vm._s(_vm.credit.sale_cash.id) + ", donde se emitió, ya está cerrada: su arqueo no cambia, pero su reporte de ventas al crédito mostrará este comprobante.")])]) : _vm._e()] : _c("div", { staticClass: "text-soft" }, [_vm._v(" " + _vm._s(_vm.credit.number_full) + " sigue al contado con un saldo pendiente de " + _vm._s(_vm.money(_vm.credit.balance)) + " y no figura en los créditos de caja. ")])], 2) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading }, on: { "click": function($event) {
    return _vm.$emit("submit", { action: _vm.action, method_id: _vm.methodId });
  } } }, [_vm._v(" " + _vm._s(_vm.action === "credit" ? "Eliminar y pasar a crédito" : "Eliminar pago") + " ")])], 1)]);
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
const DialogDeletePayment = __component__$1.exports;
const payments_vue_vue_type_style_index_0_scoped_5037496b_lang = "";
const _sfc_main = {
  props: ["showDialog", "documentId", "external", "configuration"],
  filters: {
    formatFeeDate(value) {
      return value ? moment(value, "YYYY-MM-DD").format("DD/MM/YYYY") : "";
    }
  },
  mixins: [deletable],
  components: {
    DialogLinkPayment,
    DialogDeletePayment,
    DocumentOptions
  },
  computed: {
    // Registrar un cobro no admite condiciones de credito: el cliente
    // esta pagando, no pidiendo plazo.
    // Sobre una nota de credito se registra dinero devuelto. Vuelve por
    // donde entro el cobro (la pasarela reversa la tarjeta, el Yape
    // vuelve al Yape): los metodos y cuentas son los de cobro.
    collectable_methods() {
      return collectableMethods(this.payment_method_types, this.payment_destinations, this.document.currency_type_id);
    },
    // Cuotas con lo pagado y lo que falta de cada una. Los cobros no se asocian a una
    // cuota: lo ya cubierto (cuotas - pendiente) se reparte desde la primera, igual que
    // calcula la fecha límite de Cuentas por cobrar.
    fees() {
      const raw = Array.isArray(this.document.fees) ? this.document.fees : [];
      if (!raw.length || this.document.document_type_id === "07")
        return [];
      const round = (n) => Math.round(n * 100) / 100;
      const amounts = raw.map((f) => parseFloat(f.amount) || 0);
      const diff = round(parseFloat(this.document.total) - amounts.reduce((a, b) => a + b, 0));
      if (Math.abs(diff) > 0 && Math.abs(diff) < 1) {
        amounts[amounts.length - 1] = round(amounts[amounts.length - 1] + diff);
      }
      const pending = Math.max(0, parseFloat(this.document.total_difference) || 0);
      let covered = Math.max(0, round(amounts.reduce((a, b) => a + b, 0) - pending));
      const today = moment().format("YYYY-MM-DD");
      let nextFound = false;
      return raw.map((fee, i) => {
        const amount = amounts[i];
        const paid = round(Math.min(amount, covered));
        covered = round(covered - paid);
        const missing = round(amount - paid);
        let status = "paid";
        if (missing > 0) {
          if (fee.date && fee.date < today)
            status = "overdue";
          else if (paid > 0)
            status = "partial";
          else
            status = nextFound ? "pending" : "next";
          nextFound = true;
        }
        return { number: fee.number, date: fee.date, amount, paid, missing, status };
      });
    },
    nextFee() {
      return this.fees.find((f) => f.missing > 0) || null;
    }
  },
  data() {
    return {
      title: null,
      resource: "document_payments",
      records: [],
      payment_destinations: [],
      headers: headers_token,
      fileList: [],
      payment_method_types: [],
      showAddButton: true,
      loadingFetch: false,
      document: {},
      loadedDocumentId: null,
      permissions: {},
      index_file: null,
      documentPayment: {},
      showDialogLink: false,
      showDialogOptions: false,
      showDialogClose: false,
      type: "document",
      deleting: null,
      deleteVisible: false,
      deletingLoading: false
    };
  },
  async created() {
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.payment_method_types = response.data.payment_method_types;
      this.payment_destinations = response.data.payment_destinations;
      this.permissions = response.data.permissions;
    });
    await this.events();
  },
  // watch: 
  // {
  //     showDialog(val) {
  //         if (val) {
  //             this.initForm()
  //             this.getData()
  //         }
  //     }
  // },
  methods: {
    destinationLockedForRow(row) {
      return destinationIsLocked(this.methodOf(row));
    },
    destinationsForRow(row) {
      return destinationsFor(this.payment_destinations, this.methodOf(row), this.document.currency_type_id);
    },
    methodOf(row) {
      return this.payment_method_types.find((method) => method.id === row.payment_method_type_id);
    },
    // El destino sigue al metodo: si el metodo nuevo tiene uno fijo,
    // manda ese. Solo se conserva lo que el usuario eligio a mano.
    onMethodChange(row) {
      row.payment_destination_id = destinationAfterMethodChange(
        row.payment_destination_id,
        this.payment_destinations,
        this.methodOf(row),
        row.payment_destination_chosen === true,
        this.document.currency_type_id
      );
      this.$set(row, "payment_destination_chosen", false);
    },
    markDestinationChosen(row) {
      this.$set(row, "payment_destination_chosen", true);
    },
    events() {
      this.$eventHub.$on("reloadDataPayments", () => {
        this.getData();
      });
    },
    getObjectResponse(success, message = null) {
      return {
        success,
        message
      };
    },
    validateDataPayment(row) {
      if (!row.payment_destination_id)
        return this.getObjectResponse(false, "El campo destino es obligatorio.");
      if (!row.payment_method_type_id)
        return this.getObjectResponse(false, "El campo método de pago es obligatorio.");
      if (!row.payment || row.payment <= 0 || isNaN(row.payment))
        return this.getObjectResponse(false, "El campo monto es obligatorio y debe ser mayor que 0.");
      return this.getObjectResponse(true);
    },
    showDialogLinkPayment(row) {
      if (!row.id) {
        const validate_data_payment = this.validateDataPayment(row);
        if (!validate_data_payment.success)
          return this.$message.error(validate_data_payment.message);
      }
      this.showDialogLink = true;
      this.documentPayment = row;
      this.documentPayment.document_id = this.documentId;
    },
    clickDownloadFile(filename) {
      window.open(
        `/finances/payment-file/download-file/${filename}/documents`,
        "_blank"
      );
    },
    onSuccess(response, file, fileList) {
      this.fileList = fileList;
      if (response.success) {
        this.index_file = response.data.index;
        this.records[this.index_file].filename = response.data.filename;
        this.records[this.index_file].temp_path = response.data.temp_path;
      } else {
        this.cleanFileList();
        this.$message.error(response.message || "No se pudo cargar el archivo.");
      }
    },
    onUploadError(error, file, fileList) {
      this.cleanFileList();
      this.$message.error(this.getRequestErrorMessage(error));
    },
    getRequestErrorMessage(error) {
      const data = error && error.response ? error.response.data : null;
      if (typeof data === "string" && data.trim()) {
        return data;
      }
      if (data && data.message) {
        return data.message;
      }
      if (error && error.message) {
        return error.message;
      }
      return "Ocurrió un error al procesar la solicitud.";
    },
    cleanFileList() {
      this.fileList = [];
    },
    handleRemove(file, fileList) {
      this.records[this.index_file].filename = null;
      this.records[this.index_file].temp_path = null;
      this.fileList = [];
      this.index_file = null;
    },
    initForm() {
      this.records = [];
      this.fileList = [];
      this.showAddButton = true;
      this.document = {};
      this.title = null;
    },
    async getData() {
      const documentId = this.documentId;
      const draftingSameDocument = this.loadedDocumentId === documentId && this.records.some((r) => !r.id);
      if (draftingSameDocument)
        return;
      this.loadingFetch = true;
      this.loadedDocumentId = documentId;
      this.initForm();
      await this.$http.get(`/${this.resource}/document/${documentId}`).then((response) => {
        if (this.documentId !== documentId)
          return;
        this.document = response.data;
        this.title = (this.document.document_type_id === "07" ? "Devoluciones · " : "") + ("Pagos del comprobante: " + this.document.number_full);
      });
      await this.$http.get(`/${this.resource}/records/${documentId}`).then((response) => {
        if (this.documentId !== documentId)
          return;
        this.records = response.data.data;
      });
      this.loadingFetch = false;
    },
    clickAddRow() {
      const next = this.nextFee;
      const payment = next ? next.missing : parseFloat(this.document.total_difference);
      this.records.push({
        id: null,
        date_of_payment: moment().format("YYYY-MM-DD"),
        payment_method_type_id: null,
        payment_destination_id: null,
        reference: null,
        filename: null,
        temp_path: null,
        payment,
        fee_number: next ? next.number : null,
        // payment: 0,
        errors: {},
        loading: false,
        payment_received: "1"
      });
      this.showAddButton = false;
    },
    clickPayFee(fee) {
      let row = this.records.find((r) => !r.id);
      if (!row) {
        this.clickAddRow();
        row = this.records[this.records.length - 1];
      }
      row.payment = fee.missing;
      this.$set(row, "fee_number", fee.number);
    },
    clickCancel(index) {
      this.records.splice(index, 1);
      this.fileList = [];
      this.showAddButton = true;
    },
    clickSubmit(index) {
      if (this.records[index].payment > parseFloat(this.document.total_difference)) {
        this.$message.error("El monto ingresado supera al monto pendiente de pago, verifique.");
        return;
      }
      let form = {
        id: this.records[index].id,
        document_id: this.documentId,
        date_of_payment: this.records[index].date_of_payment,
        payment_method_type_id: this.records[index].payment_method_type_id,
        payment_destination_id: this.records[index].payment_destination_id,
        reference: this.records[index].reference,
        filename: this.records[index].filename,
        temp_path: this.records[index].temp_path,
        payment: this.records[index].payment,
        payment_received: this.records[index].payment_received
      };
      this.$http.post(`/${this.resource}`, form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.initForm();
          this.getData();
          this.showAddButton = true;
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.cashRuleShown)
          return;
        if (error.response && error.response.status === 422 && error.response.data && !error.response.data.message) {
          this.records[index].errors = error.response.data;
        } else {
          this.$message.error(this.getRequestErrorMessage(error));
        }
      });
    },
    // filterDocumentType(row){
    //
    //     if(row.contingency){
    //         this.document_types = _.filter(this.all_document_types, item => (item.id == '01' || item.id =='03'))
    //         row.document_type_id = (this.document_types.length > 0)?this.document_types[0].id:null
    //     }else{
    //         row.document_type_id = null
    //         this.document_types = this.all_document_types
    //     }
    // },
    // initDocumentTypes(){
    //     this.document_types = (this.all_document_types.length > 0) ? this.all_document_types : []
    // },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
      this.loadedDocumentId = null;
    },
    async clickDelete(id) {
      let preview = null;
      try {
        preview = (await this.$http.get(`/${this.resource}/delete-preview/${id}`)).data;
      } catch (e) {
        preview = null;
      }
      if (preview && preview.blocked) {
        this.$message.error(preview.blocked);
        return;
      }
      if (preview && preview.leaves_empty && preview.credit && preview.credit.methods.length) {
        this.deleting = { id, preview };
        this.deleteVisible = true;
        return;
      }
      this.destroy(`/${this.resource}/${id}`).then(() => this.afterPaymentChange());
    },
    async afterPaymentChange() {
      this.loadedDocumentId = null;
      await this.getData();
      this.$eventHub.$emit("reloadData");
    },
    async deleteWithAction({ action, method_id }) {
      const id = this.deleting.id;
      this.deletingLoading = true;
      try {
        const deleted = await this.$http.delete(`/${this.resource}/${id}`);
        if (!deleted.data.success) {
          this.$message.error(deleted.data.message);
          return;
        }
        if (action === "delete") {
          this.$message.success(deleted.data.message);
          return;
        }
        const response = await this.$http.post(`/${this.resource}/convert-to-credit/${this.documentId}`, {
          payment_method_type_id: method_id
        });
        if (response.data.success) {
          this.$message.success(`Pago eliminado. ${response.data.message}`);
        } else {
          this.$message.error(`Pago eliminado, pero no pasó a crédito: ${response.data.message}`);
        }
      } catch (error) {
        if (!error.cashRuleShown)
          this.$message.error(this.getRequestErrorMessage(error));
      } finally {
        this.deletingLoading = false;
        this.deleteVisible = false;
        await this.afterPaymentChange();
      }
    },
    clickDownloadReport(id) {
      window.open(`/${this.resource}/report/${this.documentId}`, "_blank");
    },
    clickPrint(external_id) {
      window.open(`/finances/unpaid/print/${external_id}/document`, "_blank");
    },
    clickOptionsPrint() {
      this.showDialogOptions = true;
      this.showDialogClose = true;
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title || "Cargando pagos...", "visible": _vm.showDialog, "width": "80%" }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.records && _vm.records.length >= 0 ? _c("div", { staticClass: "col-md-12" }, [_vm.fees.length ? _c("div", { staticClass: "table-responsive mb-3 fees-block" }, [_c("h5", { staticClass: "separator-title mt-0" }, [_vm._v("Cuotas")]), _c("table", { staticClass: "table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Cuota")]), _c("th", [_vm._v("Fecha")]), _c("th", { staticClass: "text-end" }, [_vm._v("Monto")]), _c("th", { staticClass: "text-end" }, [_vm._v("Pagado")]), _c("th", { staticClass: "text-end" }, [_vm._v("Falta")]), _c("th", { staticClass: "text-center" }, [_vm._v("Estado")]), _c("th")])]), _c("tbody", _vm._l(_vm.fees, function(fee) {
    return _c("tr", { key: "fee-" + fee.number, class: { "fee-next": _vm.nextFee && _vm.nextFee.number === fee.number, "fee-paid": fee.status === "paid" } }, [_c("td", [_vm._v(_vm._s(fee.number))]), _c("td", [_vm._v(_vm._s(_vm._f("formatFeeDate")(fee.date)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(fee.amount.toFixed(2)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(fee.paid.toFixed(2)))]), _c("td", { staticClass: "text-end font-weight-bold" }, [_vm._v(_vm._s(fee.missing.toFixed(2)))]), _c("td", { staticClass: "text-center" }, [fee.status === "paid" ? _c("span", { staticClass: "fee-badge fee-badge-paid" }, [_vm._v("Pagada ✓")]) : fee.status === "overdue" ? _c("span", { staticClass: "fee-badge fee-badge-overdue" }, [_vm._v("Vencida")]) : fee.status === "partial" ? _c("span", { staticClass: "fee-badge fee-badge-partial" }, [_vm._v("Parcial")]) : fee.status === "next" ? _c("span", { staticClass: "fee-badge fee-badge-next" }, [_vm._v("Próxima")]) : _c("span", { staticClass: "fee-badge" }, [_vm._v("Pendiente")])]), _c("td", { staticClass: "text-end" }, [fee.missing > 0 && _vm.permissions.create_payment && !_vm.document.is_voided ? _c("el-button", { attrs: { "size": "mini", "type": _vm.nextFee && _vm.nextFee.number === fee.number ? "primary" : "default" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickPayFee(fee);
    } } }, [_vm._v(" " + _vm._s(fee.paid > 0 ? "Pagar " + fee.missing.toFixed(2) : "Pagar cuota") + " ")]) : _vm._e()], 1)]);
  }), 0)])]) : _vm._e(), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Fecha de pago")]), _c("th", [_vm._v("Método de pago "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("th", [_vm._v("Destino "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("th", { staticClass: "text-center" }, [_vm._v("Monto "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("th", [_vm._v("¿Pago recibido?")]), _vm.external ? [_c("th", [_vm._v("Imprimir")])] : _vm._e(), _c("th")], 2)]), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", { key: index }, [row.id ? [_c("td", [_vm._v("PAGO-" + _vm._s(row.id))]), _c("td", [_vm._v(_vm._s(row.date_of_payment))]), _c("td", [_vm._v(_vm._s(row.payment_method_type_description))]), _c("td", [_vm._v(_vm._s(row.destination_description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.payment))]), _c("td", { staticClass: "text-left" }, [row.payment_received === null ? [row.reference ? _c("span", { staticClass: "d-block" }, [_c("b", [_vm._v("Referencia:")]), _vm._v(" " + _vm._s(row.reference))]) : _vm._e(), row.filename ? _c("button", { staticClass: "btn btn-xs btn-primary btn-shad btn-shad-text mb-2 mt-2", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadFile(row.filename);
    } } }, [_c("i", { staticClass: "fas fa-fw fa-file-download" }), _vm._v(" Descargar voucher ")]) : _vm._e()] : [_c("span", { staticClass: "d-block mb-2 font-bold" }, [_vm._v(_vm._s(row.payment_received_description))]), row.payment_received ? [row.reference ? _c("span", { staticClass: "d-block" }, [_c("b", [_vm._v("Referencia:")]), _vm._v(" " + _vm._s(row.reference))]) : _vm._e(), row.filename ? _c("button", { staticClass: "btn btn-sm btn-primary mb-2 mt-2", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadFile(row.filename);
    } } }, [_c("i", { staticClass: "fas fa-fw fa-file-download" }), _vm._v(" Descargar voucher ")]) : _vm._e()] : [_c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.showDialogLinkPayment(row);
    } } }, [_c("i", { staticClass: "fas fa-fw fa-link" }), _vm._v(" Link de pago ")])]]], 2), _vm.external ? [_c("td", { staticClass: "series-table-actions text-center" }, [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickOptionsPrint();
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-upload", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } }), _c("path", { attrs: { "d": "M12 11v6" } }), _c("path", { attrs: { "d": "M9.5 13.5l2.5 -2.5l2.5 2.5" } })])])])] : _vm._e(), _c("td", { staticClass: "series-table-actions text-end" }, [_vm.permissions.delete_payment ? [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "title": "Eliminar", "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])] : _vm._e()], 2)] : [_c("td"), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.date_of_payment } }, [_c("el-date-picker", { attrs: { "type": "date", "clearable": false, "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd" }, model: { value: row.date_of_payment, callback: function($$v) {
      _vm.$set(row, "date_of_payment", $$v);
    }, expression: "row.date_of_payment" } }), row.errors.date_of_payment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.date_of_payment[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.payment_method_type_id } }, [_c("el-select", { on: { "change": function($event) {
      return _vm.onMethodChange(row);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, _vm._l(_vm.collectable_methods, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    }), 1), row.errors.payment_method_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.payment_method_type_id[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.payment_destination_id } }, [_c("el-select", { attrs: { "filterable": "", "disabled": row.payment_destination_disabled || _vm.destinationLockedForRow(row) }, on: { "change": function($event) {
      return _vm.markDestinationChosen(row);
    } }, model: { value: row.payment_destination_id, callback: function($$v) {
      _vm.$set(row, "payment_destination_id", $$v);
    }, expression: "row.payment_destination_id" } }, _vm._l(_vm.destinationsForRow(row), function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1), row.errors.payment_destination_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.payment_destination_id[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.payment } }, [_c("el-input", { on: { "focus": function($event) {
      return $event.target.select();
    } }, model: { value: row.payment, callback: function($$v) {
      _vm.$set(row, "payment", $$v);
    }, expression: "row.payment" } }), row.fee_number ? _c("small", { staticClass: "text-muted d-block" }, [_vm._v("Cuota " + _vm._s(row.fee_number) + " · puedes cambiar el monto")]) : _vm._e(), row.errors.payment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.payment[0]) } }) : _vm._e()], 1)]), _c("td", { staticClass: "row no-gutters px-0" }, [_c("div", { staticClass: "col-md-7" }, [_c("div", { staticClass: "row no-gutters" }, [_c("div", { staticClass: "col-12 mb-2 payment-received-options" }, [_c("el-radio-group", { attrs: { "size": "mini" }, model: { value: row.payment_received, callback: function($$v) {
      _vm.$set(row, "payment_received", $$v);
    }, expression: "row.payment_received" } }, [_c("el-radio-button", { attrs: { "label": "1" } }, [_vm._v("SI")]), _c("el-radio-button", { attrs: { "label": "0" } }, [_vm._v("NO")])], 1)], 1), _c("div", { staticClass: "col-12" }, [_c("el-upload", { staticClass: "pb-1", attrs: { "data": { "index": index }, "headers": _vm.headers, "multiple": false, "on-remove": _vm.handleRemove, "action": `/finances/payment-file/upload`, "show-file-list": true, "file-list": _vm.fileList, "on-success": _vm.onSuccess, "on-error": _vm.onUploadError, "limit": 1, "disabled": row.payment_received == "0" } }, [row.payment_received == "0" ? [_c("el-button", { staticClass: "btn btn-sm", attrs: { "type": "info" } }, [_c("i", { staticClass: "fas fa-fw fa-upload" }), _vm._v(" Cargar voucher ")])] : [_c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "slot": "trigger", "type": "button" }, slot: "trigger" }, [_c("i", { staticClass: "fas fa-fw fa-upload" }), _vm._v(" Cargar voucher ")])]], 2), row.payment_received == "1" ? [_c("el-button", { staticClass: "btn btn-sm", attrs: { "type": "info" } }, [_c("i", { staticClass: "fas fa-fw fa-link" }), _vm._v(" Link de pago ")])] : [_c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.showDialogLinkPayment(row);
    } } }, [_c("i", { staticClass: "fas fa-fw fa-link" }), _vm._v(" Link de pago ")])]], 2)])]), _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.reference } }, [_c("el-input", { attrs: { "placeholder": "Referencia y/o N° Operación", "disabled": row.payment_received == "0" }, on: { "focus": function($event) {
      return $event.target.select();
    } }, model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } }), row.errors.reference ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.reference[0]) } }) : _vm._e()], 1)])]), _c("td", { staticClass: "series-table-actions text-end px-0" }, [_c("button", { staticClass: "btn btn-sm btn-info me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickSubmit(index);
    } } }, [_c("i", { staticClass: "fa fa-check d-block" })]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]], 2);
  }), 0), _c("tfoot", [_c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("TOTAL PAGADO")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.total_paid))])]), _vm.document.credit_notes_total ? _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("TOTAL NOTA CRÉDITO")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.credit_notes_total))])]) : _vm._e(), _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("TOTAL A PAGAR")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.total))])]), _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("PENDIENTE DE PAGO")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.total_difference))])])])])])]) : _vm._e(), _vm.showAddButton && _vm.document.total_difference > 0 ? _c("div", { staticClass: "col-md-12 text-center pt-2" }, [_vm.permissions.create_payment ? [_c("el-button", { attrs: { "loading": _vm.loadingFetch, "type": "primary", "icon": "el-icon-plus" }, on: { "click": _vm.clickAddRow } }, [_vm._v("Nuevo")])] : _vm._e()], 2) : _vm._e()])]), _c("dialog-link-payment", { attrs: { "documentPaymentId": _vm.documentPayment.id, "currencyTypeId": _vm.document.currency_type_id, "exchangeRateSale": _vm.document.exchange_rate_sale, "payment": _vm.documentPayment.payment, "showDialog": _vm.showDialogLink, "documentPayment": _vm.documentPayment }, on: { "update:showDialog": function($event) {
    _vm.showDialogLink = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLink = $event;
  } } }), _c("document-options", { attrs: { "recordId": this.documentId, "showDialogOptions": _vm.showDialogOptions, "showClose": _vm.showDialogClose, "type": this.type, "configuration": this.configuration }, on: { "update:showDialogOptions": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog-options": function($event) {
    _vm.showDialogOptions = $event;
  } } }), _c("dialog-delete-payment", { attrs: { "visible": _vm.deleteVisible, "preview": _vm.deleting && _vm.deleting.preview, "loading": _vm.deletingLoading }, on: { "close": function($event) {
    _vm.deleteVisible = false;
  }, "submit": _vm.deleteWithAction } })], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "5037496b",
  null,
  null
);
const DocumentPayments = __component__.exports;
export {
  DialogLinkPayment as D,
  DocumentPayments as a
};
