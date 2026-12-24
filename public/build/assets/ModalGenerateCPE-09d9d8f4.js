import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { $ } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { a as paymentDestinations } from "./payment-destinations-2d4c05f4.js";
import { D as DocumentOptions } from "./options-088b8349.js";
import { S as SaleNoteOptions } from "./options-60c378da.js";
import { g as getRetentionBase, c as calculateRowItem } from "./functions-fb58c2e1.js";
import { e as exchangeRate, f as functions } from "./functions-0f200c6c.js";
const DataTableDispatch_vue_vue_type_style_index_0_lang = "";
const _sfc_main$2 = {
  props: {
    resource: String
  },
  data() {
    return {
      loading_submit: false,
      columns: [],
      records: [],
      customers: [],
      all_customers: [],
      items: [],
      all_items: [],
      loading_search: false,
      pagination: {},
      search: {},
      series: [],
      see_more: false,
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM-DD");
          return this.search.d_start > time;
        }
      },
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  computed: {},
  created() {
    this.initForm();
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
  },
  async mounted() {
    await this.$http.get(`/${this.resource}/data_table`).then((response) => {
      this.all_customers = response.data.customers;
      this.series = response.data.series;
    });
    await this.getRecords();
    await this.filterCustomers();
    await this.loadScroll();
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  methods: {
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      this.showLeftShadow = scrollLeft > 1;
      this.showRightShadow = scrollRight > 1;
    },
    searchRemoteCustomers(input) {
      if (input.length > 0) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        this.$http.get(`/documents/data-table/customers?${parameters}`).then((response) => {
          this.customers = response.data.customers;
          this.loading_search = false;
          if (this.customers.length == 0) {
            this.filterCustomers();
          }
        });
      } else {
        this.filterCustomers();
      }
    },
    filterCustomers() {
      this.customers = this.all_customers;
    },
    clickSeeMore() {
      this.see_more = this.see_more ? false : true;
    },
    initForm() {
      this.search = {
        date_of_issue: null,
        customer_id: null,
        series: null,
        number: null,
        d_start: null,
        d_end: null
      };
    },
    changeDocumentType() {
      this.filterSeries();
    },
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    async getRecordsByFilter() {
      this.loading_submit = await true;
      await this.getRecords();
      this.loading_submit = await false;
    },
    getRecords() {
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = (response.data.data || []).map((row) => {
          let customFieldsData = {};
          if (typeof row.custom_fields_data === "object" && row.custom_fields_data !== null) {
            customFieldsData = row.custom_fields_data;
          } else if (typeof row.custom_fields_data === "string") {
            try {
              customFieldsData = JSON.parse(row.custom_fields_data) || {};
            } catch (e) {
              customFieldsData = {};
            }
          }
          return {
            ...row,
            custom_fields_data: customFieldsData
          };
        });
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.search
      });
    },
    changeClearInput() {
      this.search.value = "";
    },
    changeDisabledDates() {
      this.search.date_of_issue = null;
      if (this.search.d_end < this.search.d_start) {
        this.search.d_end = this.search.d_start;
      }
    },
    changeDateOfIssue() {
      this.search.d_start = null;
      this.search.d_end = null;
    },
    changeEndDate() {
      this.search.date_of_issue = null;
    },
    cleanInputs() {
      this.initForm();
    },
    loadScroll() {
      $("#scroll1 div").width($(".table").width());
      $("#scroll1").on("scroll", function() {
        $("#scroll2").scrollLeft($(this).scrollLeft());
      });
      $("#scroll2").on("scroll", function() {
        $("#scroll1").scrollLeft($(this).scrollLeft());
      });
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-8 col-md-8 mb-2" }, [_c("div", { staticClass: "form-group filter-content" }, [_c("el-button", { staticClass: "btn-show-filter mb-2", class: { shift: _vm.see_more }, attrs: { "type": "secondary" }, on: { "click": _vm.clickSeeMore } }, [_vm._v(" " + _vm._s(_vm.see_more ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1)])]), _vm.see_more ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Clientes")]), _c("el-select", { attrs: { "filterable": "", "remote": "", "popper-class": "el-select-customers", "clearable": "", "placeholder": "Nombre o número de documento", "remote-method": _vm.searchRemoteCustomers, "loading": _vm.loading_search }, model: { value: _vm.search.customer_id, callback: function($$v) {
    _vm.$set(_vm.search, "customer_id", $$v);
  }, expression: "search.customer_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Serie")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, model: { value: _vm.search.series, callback: function($$v) {
    _vm.$set(_vm.search, "series", $$v);
  }, expression: "search.series" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.number, attrs: { "value": option.number, "label": option.number } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número")]), _c("el-input", { attrs: { "placeholder": "Ingresar" }, model: { value: _vm.search.number, callback: function($$v) {
    _vm.$set(_vm.search, "number", $$v);
  }, expression: "search.number" } })], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2 pb-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha inicio ")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.search.d_start, callback: function($$v) {
    _vm.$set(_vm.search, "d_start", $$v);
  }, expression: "search.d_start" } })], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2 pb-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha término")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd", "picker-options": _vm.pickerOptionsDates }, on: { "change": _vm.changeEndDate }, model: { value: _vm.search.d_end, callback: function($$v) {
    _vm.$set(_vm.search, "d_end", $$v);
  }, expression: "search.d_end" } })], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4 col-md-4 col-sm-12 d-flex", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { staticClass: "me-2", attrs: { "type": "primary", "loading": _vm.loading_submit, "icon": "el-icon-search" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar")]), _c("el-button", { attrs: { "type": "info", "icon": "el-icon-delete" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.cleanInputs.apply(null, arguments);
  } } }, [_vm._v("Limpiar ")])], 1)]) : _vm._e()]), _c("div", { staticClass: "col-md-12" }, [_vm._m(0), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive", staticStyle: { "overflow-x": "auto" }, attrs: { "id": "scroll2" } }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index) });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])])]);
};
var _sfc_staticRenderFns$2 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticStyle: { "overflow-x": "auto" }, attrs: { "id": "scroll1" } }, [_c("div", { staticStyle: { "height": "20px" } })]);
}];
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
const DataTable = __component__$2.exports;
const _sfc_main$1 = {
  components: {
    DocumentOptions,
    SaleNoteOptions
  },
  mixins: [
    exchangeRate,
    functions,
    paymentDestinations
  ],
  props: [
    "showDialog",
    "recordId",
    "showClose",
    "showGenerate",
    "type",
    "typeUser",
    "configuration"
  ],
  computed: {
    paymentsBalance() {
      const paid = _.round(_.sumBy(this.document.payments || [], (row) => parseFloat(row.payment) || 0), 2);
      return {
        paid,
        diff: _.round((parseFloat(this.document.total) || 0) - paid, 2)
      };
    }
  },
  data() {
    return {
      customer_email: "",
      titleDialog: null,
      loading: false,
      resource: "dispatches",
      resource_documents: "documents",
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
      showDialogDocumentOptions: false,
      showDialogSaleNoteOptions: false,
      documentNewId: null,
      is_document_type_invoice: true,
      loading_search: false,
      payment_destinations: [],
      payment_conditions: [],
      form_cash_document: {},
      payment_method_types: [],
      items: [],
      affectation_igv_types: [],
      affectation_igv_type: null,
      currencyTypeIdActive: "PEN",
      exchangeRateSale: 1,
      show_has_retention: true,
      currency_type: {}
    };
  },
  created() {
    this.initForm();
    this.initDocument();
  },
  methods: {
    clickRemoveFee(index) {
      if (this.document.fee.length <= 1) {
        this.$message.warning("Debe quedar al menos una cuota");
        return;
      }
      this.document.fee.splice(index, 1);
      this.calculateFee();
    },
    clickAddFee() {
      this.document.fee.push({
        id: null,
        document_id: null,
        date: hooks().format("YYYY-MM-DD"),
        currency_type_id: this.document.currency_type_id,
        amount: 0
      });
      this.calculateFee();
    },
    calculateFee() {
      let total = this.document.total;
      let accumulated = 0;
      let amount = _.round(total / this.document.fee.length, 2);
      _.forEach(this.document.fee, (row) => {
        accumulated += amount;
        if (total - accumulated < 0) {
          amount = _.round(total - accumulated + amount, 2);
        }
        row.amount = amount;
      });
    },
    calculatePayments() {
      let total = this.document.total;
      let payment = 0;
      let amount = _.round(total / this.document.payments.length, 2);
      _.forEach(this.document.payments, (row) => {
        payment += amount;
        if (total - payment < 0) {
          amount = _.round(total - payment + amount, 2);
        }
        row.payment = amount;
      });
    },
    changePaymentCondition() {
      this.document.fee = [];
      this.document.payments = [];
      if (this.document.payment_condition_id === "01") {
        this.clickAddPayment();
      }
      if (this.document.payment_condition_id === "02") {
        this.clickAddFee();
      }
    },
    clickCancel(index) {
      if (this.document.payments.length <= 1) {
        this.$message.warning("Debe quedar al menos un pago");
        return;
      }
      this.document.payments.splice(index, 1);
    },
    async clickAddPayment() {
      let payment = this.document.payments.length == 0 ? this.form.dispatch.total : 0;
      const methods = this.collectable_payment_methods;
      const cash = methods.find((method) => method.goes_to_cash_drawer);
      await this.document.payments.push(this.initPaymentDestination({
        id: null,
        document_id: null,
        date_of_payment: hooks().format("YYYY-MM-DD"),
        payment_method_type_id: cash ? cash.id : methods.length ? methods[0].id : "01",
        payment_destination_id: null,
        reference: null,
        payment
      }));
      this.calculatePayments();
    },
    initForm() {
      this.generate = this.showGenerate ? true : false;
      this.errors = {};
      this.form = {
        id: null,
        external_id: null,
        identifier: null,
        date_of_issue: null
      };
      this.form_cash_document = {
        document_id: null,
        sale_note_id: null
      };
    },
    async getCustomer() {
      await this.$http.get(
        `/${this.resource_documents}/search/customer/${this.form.dispatch.customer_id}`
      ).then((response) => {
        this.customers = response.data.customers;
        this.document.customer_id = this.form.dispatch.customer_id;
        this.changeCustomer();
      });
    },
    async changeCustomer() {
      await this.validateIdentityDocumentType();
      this.validateCustomerRetention(this.form.dispatch.customer.identity_document_type_id);
    },
    validateCustomerRetention(identity_document_type_id) {
      if (identity_document_type_id != "6") {
        if (this.document.has_retention) {
          this.document.has_retention = false;
          this.changeRetention();
        }
        this.show_has_retention = false;
      } else {
        this.show_has_retention = true;
      }
    },
    changeRetention() {
      if (this.document.has_retention) {
        let base = getRetentionBase(this.document);
        let percentage = _.round(parseFloat(this.configuration.igv_retention_percentage) / 100, 5);
        let amount = _.round(base * percentage, 2);
        let exchange_rate = parseFloat(this.document.exchange_rate_sale) || 1;
        let amount_pen = amount;
        let amount_usd = _.round(amount / exchange_rate, 2);
        if (this.document.currency_type_id === "USD") {
          amount_usd = amount;
          amount_pen = _.round(amount * exchange_rate, 2);
        }
        this.document.retention = {
          base,
          code: "62",
          //Código de Retención del IGV
          amount,
          percentage,
          currency_type_id: this.document.currency_type_id,
          exchange_rate: this.document.exchange_rate_sale,
          amount_pen,
          amount_usd
        };
        this.setTotalPendingAmountRetention(amount);
      } else {
        this.document.retention = {};
        this.document.total_pending_payment = 0;
        this.calculateAmountToPayments();
      }
    },
    calculateAmountToPayments() {
      this.calculatePayments();
      this.calculateFee();
    },
    setTotalPendingAmountRetention(amount) {
      this.form.total_pending_payment = ["02", "03"].includes(this.form.payment_condition_id) ? this.form.total - amount : 0;
      this.calculateAmountToPayments();
    },
    searchRemoteCustomers(input) {
      if (input.length > 0) {
        this.loading_search = true;
        let parameters = `input=${input}&document_type_id=${this.form.document_type_id}&operation_type_id=${this.form.operation_type_id}`;
        this.$http.get(`/${this.resource}/search/customers?${parameters}`).then((response) => {
          this.customers = response.data.customers;
          this.loading_search = false;
        });
      }
    },
    initDocument() {
      this.document = {
        document_type_id: null,
        series_id: null,
        establishment_id: null,
        number: "#",
        date_of_issue: hooks().format("YYYY-MM-DD"),
        time_of_issue: null,
        customer_id: null,
        currency_type_id: "PEN",
        purchase_order: null,
        exchange_rate_sale: 0,
        total_prepayment: 0,
        total_charge: 0,
        total_discount: 0,
        total_exportation: 0,
        total_free: 0,
        total_taxed: 0,
        total_unaffected: 0,
        total_exonerated: 0,
        total_igv: 0,
        total_base_isc: 0,
        total_isc: 0,
        total_base_other_taxes: 0,
        total_other_taxes: 0,
        total_taxes: 0,
        total_value: 0,
        total: 0,
        operation_type_id: null,
        date_of_due: hooks().format("YYYY-MM-DD"),
        delivery_date: hooks().format("YYYY-MM-DD"),
        items: [],
        charges: [],
        discounts: [],
        attributes: [],
        guides: [],
        additional_information: null,
        actions: {
          format_pdf: "a4"
        },
        dispatch_id: null,
        dispatch: null,
        is_receivable: false,
        payments: [],
        hotel: {},
        fee: [],
        payment_condition_id: "01",
        has_retention: false,
        retention: {}
      };
      this.prepareDataRetention();
      this.currency_type = _.find(this.configuration.currency_types, { "id": this.document.currency_type_id });
    },
    prepareDataRetention() {
      this.form.has_retention = !_.isEmpty(this.form.retention);
      if (this.form.has_retention) {
        this.setTotalPendingAmountRetention(this.form.retention.amount);
      }
    },
    changeDateOfIssue() {
      this.document.date_of_due = this.document.date_of_issue;
    },
    resetDocument() {
      this.generate = this.showGenerate ? true : false;
      this.initDocument();
      this.document.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      this.changeDocumentType();
    },
    async validatePaymentDestination() {
      let error_by_item = 0;
      await this.document.payments.forEach((item) => {
        if (item.payment_destination_id == null)
          error_by_item++;
      });
      return {
        error_by_item
      };
    },
    onCalculateTotals() {
      let total_exportation = 0;
      let total_taxed = 0;
      let total_exonerated = 0;
      let total_unaffected = 0;
      let total_free = 0;
      let total_igv = 0;
      let total_value = 0;
      let total = 0;
      let total_plastic_bag_taxes = 0;
      let total_discount = 0;
      let total_charge = 0;
      this.document.items.forEach((row) => {
        total_discount += parseFloat(row.total_discount);
        total_charge += parseFloat(row.total_charge);
        if (row.affectation_igv_type_id === "10") {
          total_taxed += parseFloat(row.total_value);
        }
        if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) < 0) {
          total_free += parseFloat(row.total_value);
        }
        if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) > -1) {
          total_igv += parseFloat(row.total_igv);
          total += parseFloat(row.total);
        }
        total_value += parseFloat(row.total_value);
        total_plastic_bag_taxes += parseFloat(row.total_plastic_bag_taxes);
        if (["13", "14", "15"].includes(row.affectation_igv_type_id)) {
          let unit_value = row.total_value / row.quantity / (1 + row.percentage_igv / 100);
          let total_value_partial = unit_value * row.quantity;
          row.total_taxes = row.total_value - total_value_partial;
          row.total_igv = row.total_value - total_value_partial;
          row.total_base_igv = total_value_partial;
          total_value -= row.total_value;
        }
      });
      this.document.total_exportation = _.round(total_exportation, 2);
      this.document.total_taxed = _.round(total_taxed, 2);
      this.document.total_exonerated = _.round(total_exonerated, 2);
      this.document.total_unaffected = _.round(total_unaffected, 2);
      this.document.total_free = _.round(total_free, 2);
      this.document.total_igv = _.round(total_igv, 2);
      this.document.total_value = _.round(total_value, 2);
      this.document.total_taxes = _.round(total_igv, 2);
      this.document.total_plastic_bag_taxes = _.round(
        total_plastic_bag_taxes,
        2
      );
      this.document.total = _.round(
        total + this.document.total_plastic_bag_taxes,
        2
      );
    },
    setTotalDefaultPayment() {
      if (this.document.payments.length > 0) {
        this.document.payments[0].payment = this.document.total;
      }
    },
    async submit() {
      this.assignDocument();
      this.onCalculateTotals();
      let validate_payment_destination = await this.validatePaymentDestination();
      if (validate_payment_destination.error_by_item > 0) {
        return this.$message.error("El destino del pago es obligatorio");
      }
      this.loading_submit = true;
      if (this.document.document_type_id === "80") {
        this.document.prefix = "NV";
        this.resource_documents = "sale-notes";
      } else {
        this.document.prefix = null;
        this.resource_documents = "documents";
      }
      this.$http.post(`/${this.resource_documents}`, this.document).then((response) => {
        if (response.data.success) {
          this.documentNewId = response.data.data.id;
          if (this.document.document_type_id === "80") {
            this.form_cash_document.sale_note_id = response.data.data.id;
            this.showDialogSaleNoteOptions = true;
          } else {
            this.form_cash_document.document_id = response.data.data.id;
            this.showDialogDocumentOptions = true;
          }
          this.saveCashDocument();
          this.$eventHub.$emit("reloadData");
          this.resetDocument();
          this.document.customer_id = this.form.dispatch.customer_id;
          this.changeCustomer();
          this.clickClose();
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
    onUpdateDispatchWithDocumentId(documentId) {
      this.loading_submit = true;
      const payload = {
        document_id: documentId
      };
      this.$http.post(`dispatches/record/${this.recordId}/set-document-id`, payload).finally(() => this.loading_submit = true);
    },
    saveCashDocument() {
      this.$http.post(`/cash/cash_document`, this.form_cash_document).then((response) => {
        if (!response.data.success) {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    onGetItems(item) {
      const it = {
        IdLoteSelected: item.IdLoteSelected || null,
        affectation_igv_type: this.affectation_igv_type,
        affectation_igv_type_id: "10",
        attributes: [],
        charges: [],
        discounts: [],
        document_item_id: null,
        has_igv: item.has_igv,
        has_isc: false,
        has_plastic_bag_taxes: false,
        input_unit_price_value: item.sale_unit_price,
        item,
        item_id: item.id,
        item_unit_type_id: null,
        item_unit_types: [],
        lots_group: [],
        percentage_isc: 0,
        quantity: item.quantity,
        suggested_price: 0,
        system_isc_type_id: null,
        unit_price: item.sale_unit_price,
        unit_price_value: item.sale_unit_price,
        warehouse_id: null
      };
      if (item.IdLoteSelected) {
        it.item.IdLoteSelected = item.IdLoteSelected;
      }
      return calculateRowItem(
        it,
        this.currencyTypeIdActive,
        this.exchangeRateSale,
        this.percentage_igv
      );
    },
    assignDocument() {
      let q = this.form.dispatch;
      this.document.establishment_id = q.establishment_id;
      this.document.time_of_issue = hooks().format("HH:mm:ss");
      this.document.total_prepayment = q.total_prepayment;
      this.document.total_charge = q.total_charge;
      this.document.total_discount = q.total_discount;
      this.document.total_exportation = q.total_exportation;
      this.document.total_free = q.total_free;
      this.document.total_taxed = q.total_taxed;
      this.document.total_unaffected = q.total_unaffected;
      this.document.total_exonerated = q.total_exonerated;
      this.document.total_igv = q.total_igv;
      this.document.total_base_isc = q.total_base_isc;
      this.document.total_isc = q.total_isc;
      this.document.total_base_other_taxes = q.total_base_other_taxes;
      this.document.total_other_taxes = q.total_other_taxes;
      this.document.total_taxes = q.total_taxes;
      this.document.total_value = q.total_value;
      this.document.total = q.total;
      this.document.operation_type_id = "0101";
      this.document.items = q.items;
      this.document.charges = q.charges;
      this.document.discounts = q.discounts;
      this.document.attributes = [];
      this.document.guides = q.guides;
      this.document.additional_information = null;
      this.document.actions = {
        format_pdf: "a4"
      };
      this.document.dispatch_id = this.form.dispatch.id;
      this.document.items = this.items;
    },
    async create() {
      const response = await this.$http.get(
        `/${this.resource}/record/${this.recordId}/tables`
      );
      const data = response.data;
      this.all_document_types = await data.document_types_invoice;
      this.all_series = await data.series;
      this.payment_destinations = await data.payment_destinations;
      this.payment_method_types = await data.payment_method_types;
      this.affectation_igv_types = await data.affectation_igv_types;
      this.affectation_igv_type = await data.affectation_igv_types.filter((a) => a.id == "10").reduce((a) => a);
      this.form.dispatch = await data.dispatch;
      this.form.establishment_id = this.form.dispatch.establishment_id;
      this.form.date_of_issue = this.form.dispatch.date_of_issue;
      await this.getPercentageIgv();
      this.payment_conditions = await data.payment_conditions;
      const items = await data.items.map((i) => {
        const it = this.form.dispatch.items.filter((ite) => ite.item_id == i.id).reduce((ite) => ite);
        let unit_price = !i.has_igv ? i.sale_unit_price * (1 + this.percentage_igv) : i.sale_unit_price;
        i.quantity = it.quantity;
        i.unit_price = unit_price;
        return i;
      });
      this.items = items.map((item) => this.onGetItems(item));
      await this.getCustomer();
      await this.validateIdentityDocumentType();
      const date = hooks(this.form.dispatch.date_of_issue).format(
        "YYYY-MM-DD"
      );
      await this.searchExchangeRateByDate(date).then((res) => {
        this.document.exchange_rate_sale = res;
      });
      this.document.items = this.items;
      this.titleDialog = `Guía ${this.form.dispatch.series}-${this.form.dispatch.number}: Crear comprobante`;
      await this.onCalculateTotals();
      await this.clickAddPayment();
    },
    changeDocumentType() {
      this.document.is_receivable = false;
      this.series = [];
      if (this.document.document_type_id !== "nv") {
        this.filterSeries();
        this.is_document_type_invoice = true;
      } else {
        this.is_document_type_invoice = false;
      }
    },
    async validateIdentityDocumentType() {
      let identity_document_types = ["0", "1"];
      let customer = _.find(this.customers, { id: this.document.customer_id });
      if (!customer) {
        return;
      }
      if (identity_document_types.includes(customer.identity_document_type_id)) {
        this.document_types = _.filter(this.all_document_types, { id: "03" });
      } else {
        this.document_types = this.all_document_types;
      }
      this.document.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      await this.changeDocumentType();
    },
    filterSeries() {
      this.document.series_id = null;
      this.series = _.filter(this.all_series, {
        document_type_id: this.document.document_type_id
      });
      this.document.series_id = this.series.length > 0 ? this.series[0].id : null;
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
      this.resetDocument();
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
        customer_id: this.form.dispatch.customer_id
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
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "60%" }, on: { "open": _vm.create } }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.showGenerate, expression: "!showGenerate" }], staticClass: "row" }, [_c("div", { staticClass: "col-lg-4 col-md-4 col-sm-4 text-center font-weight-bold" }, [_c("p", [_vm._v("Imprimir A4")]), _c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickToPrint("a4");
  } } }, [_c("i", { staticClass: "fa fa-file-alt" })])]), _c("div", { staticClass: "col-lg-4 col-md-4 col-sm-4 text-center font-weight-bold" }, [_c("p", [_vm._v("Imprimir A5")]), _c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickToPrint("a5");
  } } }, [_c("i", { staticClass: "fa fa-file-alt" })])]), _c("div", { staticClass: "col-lg-4 col-md-4 col-sm-4 text-center font-weight-bold" }, [_c("p", [_vm._v("Imprimir Ticket")]), _c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickToPrint("ticket");
  } } }, [_c("i", { staticClass: "fa fa-receipt" })])])]), _c("br"), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.showGenerate, expression: "!showGenerate" }], staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.customer_email, callback: function($$v) {
    _vm.customer_email = $$v;
  }, expression: "customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "loading": _vm.loading, "icon": "el-icon-message" }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar ")])], 1)], 1)]), _c("br"), _vm.typeUser == "admin" ? _c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.showGenerate, expression: "!showGenerate" }], staticClass: "col-md-9" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { model: { value: _vm.generate, callback: function($$v) {
    _vm.generate = $$v;
  }, expression: "generate" } }, [_vm._v("Generar comprobante electrónico ")])], 1)])]) : _vm._e(), _vm.generate ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 pb-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label font-weight-bold text-info" }, [_vm._v(" Cliente ")]), _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteCustomers, "filterable": "", "placeholder": "Escriba el nombre o número de documento del cliente", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changeCustomer }, model: { value: _vm.document.customer_id, callback: function($$v) {
    _vm.$set(_vm.document, "customer_id", $$v);
  }, expression: "document.customer_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.customer_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo comprobante")]), _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "dusk": "document_type_id", "popper-class": "el-select-document_type" }, on: { "change": _vm.changeDocumentType }, model: { value: _vm.document.document_type_id, callback: function($$v) {
    _vm.$set(_vm.document, "document_type_id", $$v);
  }, expression: "document.document_type_id" } }, _vm._l(_vm.document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Serie")]), _c("el-select", { model: { value: _vm.document.series_id, callback: function($$v) {
    _vm.$set(_vm.document, "series_id", $$v);
  }, expression: "document.series_id" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de emisión")]), _c("el-date-picker", { attrs: { "clearable": false, "readonly": "", "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.document.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.document, "date_of_issue", $$v);
  }, expression: "document.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de vencimiento")]), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.document.date_of_due, callback: function($$v) {
    _vm.$set(_vm.document, "date_of_due", $$v);
  }, expression: "document.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_order } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Orden de compra")]), _c("el-input", { model: { value: _vm.document.purchase_order, callback: function($$v) {
    _vm.$set(_vm.document, "purchase_order", $$v);
  }, expression: "document.purchase_order" } }), _vm.errors.purchase_order ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_order[0]) } }) : _vm._e()], 1)]), _vm.document.document_type_id == "03" ? _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { staticClass: "font-weight-bold", model: { value: _vm.document.is_receivable, callback: function($$v) {
    _vm.$set(_vm.document, "is_receivable", $$v);
  }, expression: "document.is_receivable" } }, [_vm._v("¿Es venta por cobrar? ")])], 1)]) : _vm._e(), _vm.show_has_retention ? _c("div", { staticClass: "col-lg-6 col-md-6 px-0" }, [_c("div", { staticClass: "row no-gutters" }, [_c("div", { staticClass: "col-10" }, [_vm._v("¿Tiene retención de igv?")]), _c("div", { staticClass: "col-2" }, [_c("el-switch", { on: { "change": _vm.changeRetention }, model: { value: _vm.document.has_retention, callback: function($$v) {
    _vm.$set(_vm.document, "has_retention", $$v);
  }, expression: "document.has_retention" } })], 1)])]) : _vm._e(), _c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.payment_condition_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Condición de pago")]), _c("el-select", { on: { "change": _vm.changePaymentCondition }, model: { value: _vm.document.payment_condition_id, callback: function($$v) {
    _vm.$set(_vm.document, "payment_condition_id", $$v);
  }, expression: "document.payment_condition_id" } }, _vm._l(_vm.payment_conditions, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-12 mt-2" }, [_c("div", { staticClass: "checkout-panel__payment" }, [_c("div", { staticClass: "table-overflow-x-auto px-1" }, [_vm.document.payment_condition_id === "01" ? _c("div", { staticClass: "payment-lines" }, [_vm.document.payments.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Método de pago")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Destino")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Referencia")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.document.payments, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Método de pago" } }, [_c("el-select", { on: { "change": function($event) {
      return _vm.onPaymentMethodChange(row);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, [_vm.paymentMethodOf(row) ? _c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm.paymentMethodOf(row).logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": _vm.paymentMethodOf(row).logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: _vm.paymentMethodOf(row).monogram_color } }, [_vm._v(_vm._s(_vm.paymentMethodOf(row).initials))])]) : _vm._e(), _vm._l(_vm.collectable_payment_methods, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    })], 2)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Destino" } }, [_c("el-select", { attrs: { "filterable": "", "disabled": row.payment_destination_disabled || _vm.destinationLockedForRow(row) }, on: { "change": function($event) {
      return _vm.onPaymentDestinationChange(row);
    } }, model: { value: row.payment_destination_id, callback: function($$v) {
      _vm.$set(row, "payment_destination_id", $$v);
    }, expression: "row.payment_destination_id" } }, _vm._l(_vm.destinationsForRow(row), function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Referencia" } }, [_c("el-input", { attrs: { "placeholder": "Opcional" }, model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.payment, callback: function($$v) {
      _vm.$set(row, "payment", $$v);
    }, expression: "row.payment" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.document.payments.length <= 1 }, attrs: { "type": "button", "title": "Eliminar pago" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddPayment.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar pago ")]), _vm.document.payments.length > 0 ? _c("span", { staticClass: "payment-lines__balance" }, [_vm._v(" Pagado "), _c("strong", [_vm._v(_vm._s(_vm.document.currency_type_id) + " " + _vm._s(_vm.paymentsBalance.paid.toFixed(2)))]), _vm.paymentsBalance.diff > 0 ? _c("span", { staticClass: "text-danger" }, [_vm._v(" · Falta " + _vm._s(_vm.document.currency_type_id) + " " + _vm._s(_vm.paymentsBalance.diff.toFixed(2)) + " ")]) : _vm.paymentsBalance.diff < 0 ? _c("span", { staticClass: "text-warning" }, [_vm._v(" · Excede " + _vm._s(_vm.document.currency_type_id) + " " + _vm._s(Math.abs(_vm.paymentsBalance.diff).toFixed(2)) + " ")]) : _vm._e()]) : _vm._e()])], 2) : _vm._e(), _vm.document.payment_condition_id !== "01" ? _c("div", { staticClass: "payment-lines" }, [_vm.document.fee.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Fecha")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.document.fee, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Fecha" } }, [_c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "row.amount" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.document.fee.length <= 1 }, attrs: { "type": "button", "title": "Eliminar cuota" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveFee(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddFee();
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar cuota ")])])], 2) : _vm._e()])])])]) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")]), _vm.generate ? _c("el-button", { attrs: { "loading": _vm.loading_submit, "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Generar")]) : _vm._e()] : [_vm.generate ? _c("el-button", { attrs: { "loading": _vm.loading_submit, "plain": "", "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Generar comprobante")]) : _c("el-button", { on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewOrderNote } }, [_vm._v("Nuevo pedido")])]], 2)]), _c("document-options", { attrs: { "isContingency": false, "recordId": _vm.documentNewId, "showClose": true, "showDialog": _vm.showDialogDocumentOptions }, on: { "update:showDialog": function($event) {
    _vm.showDialogDocumentOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDocumentOptions = $event;
  } } }), _c("sale-note-options", { attrs: { "recordId": _vm.documentNewId, "showClose": true, "showDialog": _vm.showDialogSaleNoteOptions }, on: { "update:showDialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  } } })], 1);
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
const FormGenerateDocument = __component__$1.exports;
const _sfc_main = {
  props: {
    show: {
      required: true,
      type: Boolean
    }
  },
  data() {
    return {
      title: "",
      loading: false,
      clients: [],
      filter: {
        type: "name",
        name: null
      },
      form: {
        client_id: null,
        selecteds: []
      },
      dispatches: [],
      errors: {}
    };
  },
  methods: {
    onFetchDispatchItems() {
      if (this.form.selecteds.length === 0) {
        this.$message({
          message: "Seleccione una o más guías por favor",
          type: "warning"
        });
        return;
      }
      this.loading = true;
      const data = {
        dispatches_id: this.form.selecteds
      };
      this.$http.post("/dispatches/items", data).then((response) => {
        const dispatches = [];
        this.dispatches.map((d) => {
          if (d.selected) {
            dispatches.push(`${d.series}-${d.number}`);
          }
        });
        const items = response.data.data;
        const lots = [];
        items.forEach((row) => {
          if (row.item && row.item.lots && row.item.lots.length > 0) {
            row.item.lots.forEach((lot) => {
              lots.push(lot);
            });
          }
        });
        const client = this.clients.find((c) => c.id === this.form.client_id);
        localStorage.setItem("client", JSON.stringify(client));
        localStorage.setItem("items", JSON.stringify(items));
        localStorage.setItem("dispatches", JSON.stringify(dispatches));
        localStorage.setItem("lotsItems", JSON.stringify(lots));
        this.onClose();
        window.location.href = "/documents/create";
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onFillSelectedDispatches() {
      this.form.selecteds = [];
      this.dispatches.map((d) => {
        if (d.selected) {
          this.form.selecteds.push(d.id);
        }
      });
    },
    onFindDispatches() {
      this.form.selecteds = [];
      this.loading = true;
      this.$http.get(`/dispatches/client/${this.form.client_id}`).then((response) => {
        this.dispatches = response.data.data.map((d) => {
          d.selected = false;
          return d;
        });
      }).finally(() => this.loading = false);
    },
    onFindClients(query) {
      this.filter.name = query;
      this.onFetchClients();
    },
    onFetchClients() {
      this.loading = true;
      this.dispatches = [];
      this.form.selecteds = [];
      const params = this.filter;
      this.$http.get("/customers/list", { params }).then((response) => {
        this.clients = response.data.data;
      }).finally(() => this.loading = false);
    },
    onOpened() {
      this.filter.type = "name";
      this.filter.name = null;
      this.form.client_id = null;
      this.onFetchClients();
    },
    onClose() {
      this.dispatches = [];
      this.$emit("update:show", false);
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "title": "Generar comprobante desde múltiples guías", "visible": _vm.show, "close-on-click-modal": false, "close-on-press-escape": false }, on: { "open": _vm.onOpened, "close": _vm.onClose } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-3" }, [_c("el-select", { attrs: { "disabled": _vm.loading }, on: { "click": _vm.onFetchClients }, model: { value: _vm.filter.type, callback: function($$v) {
    _vm.$set(_vm.filter, "type", $$v);
  }, expression: "filter.type" } }, [_c("el-option", { key: "document", attrs: { "value": "document", "label": "# de documento" } }), _c("el-option", { key: "name", attrs: { "value": "name", "label": "Nombres" } })], 1)], 1), _c("div", { staticClass: "col-9 form-group" }, [_c("el-select", { attrs: { "filterable": "", "remote": "", "reserve-keyword": "", "placeholder": "Ingrese uno más caracteres", "remote-method": _vm.onFindClients, "loading": _vm.loading }, on: { "change": _vm.onFindDispatches }, model: { value: _vm.form.client_id, callback: function($$v) {
    _vm.$set(_vm.form, "client_id", $$v);
  }, expression: "form.client_id" } }, _vm._l(_vm.clients, function(item) {
    return _c("el-option", { key: item.id, attrs: { "label": item.name, "value": item.id } });
  }), 1)], 1)]), _vm.dispatches ? _c("div", { staticClass: "table-responsive pt-5" }, [_c("span", [_vm._v("Seleccione una o más guías para poder continuar")]), _vm.errors.dispatches_id ? _c("div", { staticClass: "alert alert-warning", attrs: { "role": "alert" } }, [_vm._v(" " + _vm._s(_vm.errors.dispatches_id[0]) + " ")]) : _vm._e(), _c("div", { staticStyle: { "overflow-y": "auto" } }, [_c("table", { staticClass: "table table-hover table-stripe" }, [_c("thead", [_c("tr", [_c("th"), _c("th", [_vm._v("Guía")]), _c("th", [_vm._v("Fecha de emisión")])])]), _c("tbody", _vm._l(_vm.dispatches, function(dis) {
    return _c("tr", { key: dis.id }, [_c("td", [_c("el-switch", { on: { "change": _vm.onFillSelectedDispatches }, model: { value: dis.selected, callback: function($$v) {
      _vm.$set(dis, "selected", $$v);
    }, expression: "dis.selected" } })], 1), _c("td", [_c("span", [_vm._v(_vm._s(dis.series))]), _vm._v("- "), _c("span", [_vm._v(_vm._s(_vm._f("pad")(dis.number, 0, 3)))])]), _c("td", [_vm._v(_vm._s(_vm._f("toDate")(dis.date_of_issue)))])]);
  }), 0)])])]) : _vm._e(), _vm.dispatches ? _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "disabled": _vm.loading }, on: { "click": _vm.onClose } }, [_vm._v("Cerrar")]), _vm.form.selecteds.length > 0 ? _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading, "disabled": _vm.loading }, on: { "click": _vm.onFetchDispatchItems } }, [_vm._v("Generar CPE")]) : _vm._e()], 1) : _vm._e()])], 1);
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
const ModalGenerateCPE = __component__.exports;
export {
  DataTable as D,
  FormGenerateDocument as F,
  ModalGenerateCPE as M
};
