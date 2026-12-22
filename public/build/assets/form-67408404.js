import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import PersonForm from "./form-c3726be5.js";
import { f as functions, e as exchangeRate } from "./functions-36dc29db.js";
import { p as paymentOrigins } from "./payment-destinations-2d4c05f4.js";
import "./vuex-5d38ee4a.js";
import "./index-2203e924.js";
import "./functions-fb58c2e1.js";
import "./payment-destinations-65fab7a6.js";
const _sfc_main$2 = {
  props: ["showDialog", "currencyType", "exchangeRateSale"],
  data() {
    return {
      titleDialog: "Agregar Detalle",
      errors: {},
      form: {}
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    handleCloseDialog() {
      if (this.hasUnsavedChanges()) {
        this.$confirm("¿Estás seguro de cerrar el formulario? Se perderán los datos no guardados.", "Confirmar", {
          confirmButtonText: "Cerrar sin guardar",
          cancelButtonText: "Cancelar",
          type: "warning"
        }).then(() => {
          this.forceCloseDialog();
        }).catch(() => {
        });
      } else {
        this.forceCloseDialog();
      }
    },
    forceCloseDialog() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    hasUnsavedChanges() {
      return this.form.description || this.form.total;
    },
    initForm() {
      this.errors = {};
      this.form = {
        description: null,
        total: null,
        total_original: null,
        currency_type_id: null
      };
    },
    clickAddItem() {
      let errors = {};
      if (!this.form.description) {
        errors.description = ["La descripción es obligatoria"];
      }
      if (!this.form.total || parseFloat(this.form.total) <= 0) {
        errors.total = ["El total es obligatorio y debe ser mayor a 0"];
      }
      this.errors = errors;
      if (Object.keys(errors).length > 0) {
        return;
      }
      this.form.currency_type_id = this.currencyType.id;
      this.form.total_original = parseFloat(this.form.total);
      this.$emit("add", this.form);
      this.initForm();
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false }, on: { "close": _vm.handleCloseDialog } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-sm-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Descripción ")]), _c("el-input", { attrs: { "type": "textarea", "autosize": "" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Total ")]), _c("el-input", { model: { value: _vm.form.total, callback: function($$v) {
    _vm.$set(_vm.form, "total", $$v);
  }, expression: "form.total" } }, [_vm.currencyType ? _c("template", { slot: "prepend" }, [_vm._v(_vm._s(_vm.currencyType.symbol))]) : _vm._e()], 2), _vm.errors.total ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.handleCloseDialog();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid } }, [_vm._v("Agregar")])], 1)]);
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
const ExpenseFormItem = __component__$2.exports;
const _sfc_main$1 = {
  props: ["showDialog", "recordId", "showClose", "isUpdate"],
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "expenses",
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
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        external_id: null,
        number: null,
        customer_email: null,
        download_pdf: null
      };
    },
    create() {
      this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = (this.isUpdate ? "Gasto actualizado: " : "Gasto registrado: ") + this.form.number;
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
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "width": "30%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": "" }, on: { "open": _vm.create, "close": _vm.clickClose } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _c("span", [_vm._v("Formatos disponibles para la descarga de la gastos diversos:")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 text-center font-weight-bold mt-2" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("a4");
  } } }, [_vm._v(" Imprimir A4 ")])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewDocument } }, [_vm._v(_vm._s(_vm.isUpdate ? "Continuar" : "Nuevo gasto"))])]], 2)]);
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
const ExpenseOptions = __component__$1.exports;
const _sfc_main = {
  props: ["id"],
  components: { ExpenseFormItem, PersonForm, ExpenseOptions },
  mixins: [functions, exchangeRate, paymentOrigins],
  computed: {
    personFormInput() {
      const term = (this.supplierSearchTerm || "").trim();
      if (!term)
        return "";
      if (/^\d+$/.test(term)) {
        let identity_document_type_id = null;
        if (term.length === 8)
          identity_document_type_id = "1";
        if (term.length === 11)
          identity_document_type_id = "6";
        return {
          number: term,
          ...identity_document_type_id ? { identity_document_type_id } : {}
        };
      }
      return term;
    },
    paymentsBalance() {
      const paid = _.round(_.sumBy(this.form.payments || [], (row) => parseFloat(row.payment) || 0), this.decimal_quantity);
      return {
        paid,
        diff: _.round((parseFloat(this.form.total) || 0) - paid, this.decimal_quantity)
      };
    }
  },
  data() {
    return {
      resource: "expenses",
      showDialogAddItem: false,
      showDialogNewPerson: false,
      personRecordId: null,
      showDialogOptions: false,
      loading_submit: false,
      errors: {},
      form: {},
      aux_supplier_id: null,
      expense_types: [],
      currency_types: [],
      suppliers: [],
      establishment: {},
      currency_type: {},
      payment_method_types: [],
      payment_destinations: [],
      expense_reasons: [],
      expenseNewId: null,
      loading_search: false,
      supplierSearchTerm: "",
      decimal_quantity: 2
    };
  },
  watch: {
    showDialogNewPerson(newVal) {
      if (!newVal) {
        this.supplierSearchTerm = "";
      }
    }
  },
  async created() {
    await this.loadDecimalQuantity();
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.expense_reasons = response.data.expense_reasons;
      this.payment_method_types = response.data.payment_method_types;
      this.expense_types = response.data.expense_types;
      this.currency_types = response.data.currency_types;
      this.establishment = response.data.establishment;
      this.suppliers = response.data.suppliers;
      this.form.currency_type_id = this.currency_types.length > 0 ? this.currency_types[0].id : null;
      this.form.establishment_id = this.establishment.id ? this.establishment.id : null;
      this.form.expense_type_id = this.expense_types.length > 0 ? this.expense_types[0].id : null;
      this.form.expense_reason_id = this.expense_reasons.length > 0 ? this.expense_reasons[0].id : null;
      this.payment_destinations = response.data.payment_destinations;
      this.clickAddPayment();
      this.changeDateOfIssue();
      this.changeCurrencyType();
    });
    await this.$eventHub.$on("reloadDataPersons", (supplier_id) => {
      this.reloadDataSuppliers(supplier_id);
      this.supplierSearchTerm = "";
    });
    await this.isUpdate();
  },
  methods: {
    async loadDecimalQuantity() {
      try {
        const response = await this.$http.get("/configurations/record");
        const decimalQuantity = response.data.data.decimal_quantity;
        this.decimal_quantity = parseInt(decimalQuantity || 2);
      } catch (error) {
        this.decimal_quantity = 2;
      }
    },
    formatDecimal(value) {
      const number = parseFloat(value || 0);
      if (isNaN(number)) {
        return Number(0).toFixed(this.decimal_quantity);
      }
      return number.toFixed(this.decimal_quantity);
    },
    async isUpdate() {
      if (this.id) {
        await this.$http.get(`/${this.resource}/record/${this.id}`).then((response) => {
          this.form = response.data.data.expense;
        });
      }
    },
    selectSupplier() {
      let supplier = _.find(this.suppliers, { "id": this.aux_supplier_id });
      this.form.supplier_id = supplier ? supplier.id : null;
      this.aux_supplier_id = null;
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        establishment_id: null,
        expense_type_id: null,
        expense_reason_id: null,
        number: null,
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        supplier_id: null,
        currency_type_id: null,
        exchange_rate_sale: 0,
        total: 0,
        items: [],
        payments: []
      };
    },
    searchRemoteSuppliers(input) {
      this.supplierSearchTerm = input;
      if (input.length > 1) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        this.$http.get(`/reports/data-table/persons/suppliers?${parameters}`).then((response) => {
          this.suppliers = response.data.persons;
          this.loading_search = false;
        });
      } else {
        this.filterSuppliers();
      }
    },
    resetForm() {
      this.initForm();
      this.form.currency_type_id = this.currency_types.length > 0 ? this.currency_types[0].id : null;
      this.form.establishment_id = this.establishment.id;
      this.form.expense_type_id = this.expense_types.length > 0 ? this.expense_types[0].id : null;
      this.form.expense_reason_id = this.expense_reasons.length > 0 ? this.expense_reasons[0].id : null;
      this.clickAddPayment();
      this.changeDateOfIssue();
      this.changeCurrencyType();
    },
    changeDateOfIssue() {
      this.form.date_of_due = this.form.date_of_issue;
      this.searchExchangeRateByDate(this.form.date_of_issue).then((response) => {
        this.form.exchange_rate_sale = response;
      });
    },
    clickCancel(index) {
      if (this.form.payments.length <= 1) {
        this.$message.warning("Debe quedar al menos un pago");
        return;
      }
      this.form.payments.splice(index, 1);
    },
    clickAddPayment() {
      const row = {
        id: null,
        expense_id: null,
        date_of_payment: moment().format("YYYY-MM-DD"),
        payment_method_type_id: this.defaultPaymentMethodId(),
        payment_destination_id: null,
        reference: null,
        payment: 0
      };
      this.form.payments.push(this.initPaymentOrigin(row));
    },
    defaultPaymentMethodId() {
      const methods = this.payable_payment_methods;
      const cash = methods.find((method) => method.goes_to_cash_drawer);
      return cash ? cash.id : methods.length ? methods[0].id : null;
    },
    addRow(row) {
      this.form.items.push(row);
      this.calculateTotal();
    },
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
      this.calculateTotal();
    },
    changeCurrencyType() {
      this.currency_type = _.find(this.currency_types, { "id": this.form.currency_type_id });
      let items = [];
      this.form.items.forEach((row) => {
        items.push(this.calculateRowItem(row, this.form.currency_type_id, this.form.exchange_rate_sale));
      });
      this.form.items = items;
      this.calculateTotal();
    },
    calculateRowItem(row, currency_type_id, exchange_rate_sale) {
      let currency_type_id_old = row.currency_type_id;
      row.total = row.total_original;
      if (currency_type_id_old === "PEN" && currency_type_id_old !== currency_type_id) {
        row.total = row.total_original / exchange_rate_sale;
      }
      if (currency_type_id === "PEN" && currency_type_id_old !== currency_type_id) {
        row.total = row.total_original * exchange_rate_sale;
      }
      row.total = parseFloat(this.formatDecimal(row.total));
      return row;
    },
    calculateTotal() {
      let total = 0;
      this.form.items.forEach((row) => {
        total += parseFloat(row.total);
      });
      this.form.total = parseFloat(this.formatDecimal(total));
      if (this.form.payments.length > 0) {
        this.form.payments[0].payment = this.form.total;
      }
    },
    submit() {
      let validate = this.validate_payments();
      if (validate.acum_total > parseFloat(this.form.total) || validate.error_by_item > 0) {
        return this.$message.error("Los montos ingresados no coinciden con el monto total o son incorrectos");
      }
      if (validate.empty_payment_destination > 0) {
        return this.$message.error("El destino del pago es requerido");
      }
      if (this.form.expense_type_id != 4) {
        if (!this.form.number) {
          return this.$message.error("El número es obligatorio");
        }
      }
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.resetForm();
          this.expenseNewId = response.data.data.id;
          this.showDialogOptions = true;
          this.isUpdate();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    validate_payments() {
      let error_by_item = 0;
      let empty_payment_destination = 0;
      this.form.payments.forEach((item) => {
        if (item.payment <= 0 || item.payment == null)
          error_by_item++;
        if (item.payment_destination_id == null)
          empty_payment_destination++;
      });
      return {
        error_by_item,
        empty_payment_destination,
        acum_total: this.paymentsBalance.paid
      };
    },
    close() {
      location.href = `/${this.resource}`;
    },
    reloadDataSuppliers(supplier_id) {
      this.$http.get(`/${this.resource}/table/suppliers`).then((response) => {
        this.form.supplier_id = supplier_id;
        this.suppliers = response.data;
      });
    },
    openNewPersonDialog() {
      this.personRecordId = null;
      this.showDialogNewPerson = true;
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/expenses" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })])])]), _vm._m(0)]), _c("div", { staticClass: "tab-content card tab-content-default row-new mb-0 py-2 pt-md-0" }, [_c("div", { staticClass: "invoice p-1 p-md-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-6", class: { "col-lg-4": _vm.currency_types.length > 1, "col-lg-5": _vm.currency_types.length <= 1 } }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.expense_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo comprobante")]), _c("el-select", { model: { value: _vm.form.expense_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "expense_type_id", $$v);
  }, expression: "form.expense_type_id" } }, _vm._l(_vm.expense_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.expense_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.expense_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-3", class: { "col-lg-2": _vm.currency_types.length > 1, "col-lg-3": _vm.currency_types.length <= 1 } }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _vm.form.expense_type_id != 4 ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-input", { model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _vm.currency_types.length > 1 ? _c("div", { staticClass: "col-lg-2 col-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { on: { "change": _vm.changeCurrencyType }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-6", class: { "col-lg-2": _vm.currency_types.length > 1, "col-lg-4": _vm.currency_types.length <= 1 } }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec Emisión")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _vm.currency_types.length > 1 ? _c("div", { staticClass: "col-lg-2 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.exchange_rate_sale } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de cambio "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Tipo de cambio del día, extraído de SUNAT", "placement": "top-end" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.exchange_rate_sale, callback: function($$v) {
    _vm.$set(_vm.form, "exchange_rate_sale", $$v);
  }, expression: "form.exchange_rate_sale" } }), _vm.errors.exchange_rate_sale ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.exchange_rate_sale[0]) } }) : _vm._e()], 1)]) : _vm._e()]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-sm-6 col-12" }, [_c("div", { staticClass: "form-group position-relative", class: { "has-danger": _vm.errors.supplier_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Proveedor "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewPerson = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteSuppliers, "loading": _vm.loading_search }, model: { value: _vm.form.supplier_id, callback: function($$v) {
    _vm.$set(_vm.form, "supplier_id", $$v);
  }, expression: "form.supplier_id" } }, [_vm._l(_vm.suppliers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewPersonDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.supplierSearchTerm ? `Crear proveedor "${_vm.supplierSearchTerm}"` : "Crear proveedor"))])]) : _vm._e()])], 2), _vm.form.supplier_id ? [_c("span", { staticClass: "btn-add-new btn-edit-person expenses", attrs: { "title": "Editar proveedor" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.personRecordId = _vm.form.supplier_id;
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h3.5" } }), _c("path", { attrs: { "d": "M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39" } })])])] : _vm._e(), _c("span", { staticClass: "btn-add-new expenses", attrs: { "title": "Agregar nuevo proveedor" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.personRecordId = null;
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } })])]), _vm.errors.supplier_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.supplier_id[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-sm-6 col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.expense_reason_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Motivo")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.expense_reason_id, callback: function($$v) {
    _vm.$set(_vm.form, "expense_reason_id", $$v);
  }, expression: "form.expense_reason_id" } }, _vm._l(_vm.expense_reasons, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.expense_reason_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.expense_reason_id[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-12 mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAddItem = true;
  } } }, [_vm._v("+ Agregar detalle")])])])]), _vm.form.items.length > 0 ? _c("div", { staticClass: "row mt-2 mx-0" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.description))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total)))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]), _c("div", { staticClass: "col-md-12" }, [_vm.form.total > 0 ? _c("h3", { staticClass: "text-end" }, [_c("b", [_vm._v("TOTAL: ")]), _vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total)))]) : _vm._e()]), _c("div", { staticClass: "col-12 col-lg-8 ms-auto mt-3" }, [_c("div", { staticClass: "checkout-panel__payment" }, [_c("div", { staticClass: "table-overflow-x-auto px-1" }, [_c("div", { staticClass: "payment-lines" }, [_vm.form.payments.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Método de gasto")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Origen del dinero")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Referencia")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.form.payments, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Método de gasto" } }, [_c("el-select", { on: { "change": function($event) {
      return _vm.onPaymentMethodChange(row);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, [_vm.paymentMethodOf(row) ? _c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm.paymentMethodOf(row).logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": _vm.paymentMethodOf(row).logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: _vm.paymentMethodOf(row).monogram_color } }, [_vm._v(_vm._s(_vm.paymentMethodOf(row).initials))])]) : _vm._e(), _vm._l(_vm.payable_payment_methods, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    })], 2)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Origen del dinero" } }, [_c("el-select", { attrs: { "filterable": "", "disabled": _vm.originLockedForRow(row) }, on: { "change": function($event) {
      return _vm.onPaymentDestinationChange(row);
    } }, model: { value: row.payment_destination_id, callback: function($$v) {
      _vm.$set(row, "payment_destination_id", $$v);
    }, expression: "row.payment_destination_id" } }, _vm._l(_vm.originsForRow(row), function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Referencia" } }, [_c("el-input", { attrs: { "placeholder": "Opcional" }, model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.payment, callback: function($$v) {
      _vm.$set(row, "payment", $$v);
    }, expression: "row.payment" } }, [_c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm._v(_vm._s(_vm.currency_type.symbol))])])], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.form.payments.length <= 1 }, attrs: { "type": "button", "title": "Eliminar pago" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddPayment.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar pago ")]), _c("span", { staticClass: "payment-lines__balance" }, [_vm._v(" Pagado "), _c("strong", [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.paymentsBalance.paid)))]), _vm.paymentsBalance.diff > 0 ? _c("span", [_vm._v(" · Por pagar " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.paymentsBalance.diff)) + " ")]) : _vm.paymentsBalance.diff < 0 ? _c("span", { staticClass: "text-danger" }, [_vm._v(" · Excede " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(Math.abs(_vm.paymentsBalance.diff))) + " ")]) : _vm._e()])])], 2)])])])]) : _vm._e()]), _c("div", { staticClass: "form-actions text-end mt-4 footer-card-default p-1" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v(_vm._s(_vm.id ? "Actualizar" : "Generar"))]) : _vm._e()], 1)])]), _c("expense-form-item", { attrs: { "showDialog": _vm.showDialogAddItem, "currency-type": _vm.currency_type, "exchange-rate-sale": _vm.form.exchange_rate_sale, "decimal-quantity": _vm.decimal_quantity }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "add": _vm.addRow } }), _c("person-form", { attrs: { "showDialog": _vm.showDialogNewPerson, "type": "suppliers", "external": true, "recordId": _vm.personRecordId, "input_person": _vm.personFormInput }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("expense-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.expenseNewId, "isUpdate": _vm.id ? true : false, "showClose": false }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Nuevo Gasto ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-end font-weight-bold" }, [_vm._v("Total")]), _c("th")])]);
}];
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
const form = __component__.exports;
export {
  form as default
};
