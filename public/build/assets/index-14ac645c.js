import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { E as ExpensePayments } from "./payments-44026d41.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
import "./payment-destinations-2d4c05f4.js";
import "./payment-destinations-65fab7a6.js";
const DataTableExpenses_vue_vue_type_style_index_0_lang = "";
const _sfc_main$4 = {
  props: {
    resource: String,
    applyCustomer: {
      type: Boolean,
      required: false,
      default: false
    },
    visibleColumns: Object
  },
  data() {
    return {
      loading_submit: false,
      persons: [],
      all_persons: [],
      loading_search: false,
      columns: [],
      records: [],
      headers: headers_token,
      document_types: [],
      pagination: {},
      search: {},
      totals: {},
      establishment: null,
      establishments: [],
      web_platforms: [],
      state_types: [],
      users: [],
      form: {
        document_type_id: null,
        user_type: null,
        user_id: []
      },
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM-DD");
          return this.form.date_start > time;
        }
      },
      pickerOptionsMonths: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM");
          return this.form.month_start > time;
        }
      },
      sellers: [],
      items: [],
      all_items: [],
      loading_search_items: false,
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  computed: {
    cantChoiseUserWithUserType() {
      if (this.form.user_type && this.form.user_type.length > 1)
        return false;
      return true;
    }
  },
  created() {
    this.initForm();
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
  },
  async mounted() {
    await this.getRecords();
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
    clickDownload(type) {
      let query = queryString.stringify({
        ...this.form
      });
      delete query.user_id;
      delete query.document_type_id;
      window.open(`/${this.resource}/report/${type}/?${this.getQueryParameters()}`, "_blank");
    },
    initForm() {
      this.form = {
        establishment_id: null,
        person_id: null,
        type_person: null,
        document_type_id: null,
        period: "month",
        date_start: hooks().format("YYYY-MM-DD"),
        date_end: hooks().format("YYYY-MM-DD"),
        month_start: hooks().format("YYYY-MM"),
        month_end: hooks().format("YYYY-MM"),
        seller_id: null,
        state_type_id: null,
        include_categories: false,
        guides: null,
        user_type: null,
        user_id: [],
        item_id: null
      };
    },
    customIndex(index2) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index2 + 1;
    },
    async getRecordsByFilter() {
      this.loading_submit = await true;
      await this.getRecords();
      this.loading_submit = await false;
    },
    getRecords() {
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      if (this.users.length > 0)
        ;
      let parameters = queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.form
      });
      delete parameters.user_id;
      delete parameters.document_type_id;
      return `${parameters}&user_id=${JSON.stringify(this.form.user_id)}&document_type_id=${JSON.stringify(this.form.document_type_id)}`;
    },
    changeDisabledDates() {
      if (this.form.date_end < this.form.date_start) {
        this.form.date_end = this.form.date_start;
      }
    },
    changeDisabledMonths() {
      if (this.form.month_end < this.form.month_start) {
        this.form.month_end = this.form.month_start;
      }
    },
    changePeriod() {
      if (this.form.period === "month") {
        this.form.month_start = hooks().format("YYYY-MM");
        this.form.month_end = hooks().format("YYYY-MM");
      }
      if (this.form.period === "between_months") {
        this.form.month_start = hooks().startOf("year").format("YYYY-MM");
        this.form.month_end = hooks().endOf("year").format("YYYY-MM");
      }
      if (this.form.period === "date") {
        this.form.date_start = hooks().format("YYYY-MM-DD");
        this.form.date_end = hooks().format("YYYY-MM-DD");
      }
      if (this.form.period === "between_dates") {
        this.form.date_start = hooks().startOf("month").format("YYYY-MM-DD");
        this.form.date_end = hooks().endOf("month").format("YYYY-MM-DD");
      }
    },
    getSearch() {
      return this.search;
    }
  }
};
var _sfc_render$4 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row mx-0 mt-2" }, [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Periodo")]), _c("el-select", { on: { "change": _vm.changePeriod }, model: { value: _vm.form.period, callback: function($$v) {
    _vm.$set(_vm.form, "period", $$v);
  }, expression: "form.period" } }, [_c("el-option", { key: "month", attrs: { "label": "Por mes", "value": "month" } }), _c("el-option", { key: "between_months", attrs: { "label": "Entre meses", "value": "between_months" } }), _c("el-option", { key: "date", attrs: { "label": "Por fecha", "value": "date" } }), _c("el-option", { key: "between_dates", attrs: { "label": "Entre fechas", "value": "between_dates" } })], 1)], 1), _vm.form.period === "month" || _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes de")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "MM/yyyy", "type": "month", "value-format": "yyyy-MM" }, on: { "change": _vm.changeDisabledMonths }, model: { value: _vm.form.month_start, callback: function($$v) {
    _vm.$set(_vm.form, "month_start", $$v);
  }, expression: "form.month_start" } })], 1)] : _vm._e(), _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes al")]), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.pickerOptionsMonths, "format": "MM/yyyy", "type": "month", "value-format": "yyyy-MM" }, model: { value: _vm.form.month_end, callback: function($$v) {
    _vm.$set(_vm.form, "month_end", $$v);
  }, expression: "form.month_end" } })], 1)] : _vm._e(), _vm.form.period === "date" || _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha del")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1)] : _vm._e(), _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha al")]), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.pickerOptionsDates, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1)] : _vm._e(), _c("div", { staticClass: "col-lg-7 col-md-7 col-md-7 col-sm-12", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { staticClass: "me-2", attrs: { "loading": _vm.loading_submit, "icon": "el-icon-search", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar ")]), _vm.records.length > 0 ? [_c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel ")])] : _vm._e()], 2)], 2), _c("div", { staticClass: "row mt-1 mb-4" })]), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index2) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index2) });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total, "layout": "total, prev, pager, next" }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "current-change": _vm.getRecords } })], 1)])])])]);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  null,
  null,
  null
);
const DataTable = __component__$4.exports;
const _sfc_main$3 = {
  props: ["showDialog", "expenseId"],
  // mixins: [deletable],
  data() {
    return {
      title: null,
      resource: "expenses",
      form: {},
      showAddButton: true,
      document: {}
    };
  },
  async created() {
    await this.initForm();
  },
  methods: {
    initForm() {
      this.form = {
        payments: []
      };
    },
    async getData() {
      this.initForm();
      await this.$http.get(`/${this.resource}/record/${this.expenseId}`).then((response) => {
        this.form = response.data.data;
        this.title = "Distribución de gasto: G-" + this.form.number;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$3 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.form.payments.length > 0 ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Método de gasto")]), _c("th", [_vm._v("Destino")]), _c("th", [_vm._v("Referencia")]), _c("th", [_vm._v("Monto")])])]), _c("tbody", _vm._l(_vm.form.payments, function(row, index2) {
    return _c("tr", { key: index2 }, [row.id ? [_c("td", [_vm._v(_vm._s(row.expense_method_type_description))]), _c("td", [_vm._v(_vm._s(row.destination_description))]), _c("td", [_vm._v(_vm._s(row.reference))]), _c("td", [_vm._v(_vm._s(row.payment))])] : _vm._e()], 2);
  }), 0)])])]) : _vm._e()])])]);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  null,
  null,
  null
);
const DocumentPayments = __component__$3.exports;
const _sfc_main$2 = {
  props: ["showDialog", "expenseId"],
  data() {
    return {
      titleDialog: null,
      loading_submit: false,
      resource: "expenses",
      form: {}
    };
  },
  async created() {
    await this.initForm();
  },
  methods: {
    initForm() {
      this.form = {
        expense: []
      };
    },
    async getData() {
      this.initForm();
      await this.$http.get(`/${this.resource}/record/${this.expenseId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = "Anular: G-" + this.form.number;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    voided() {
      this.loading_submit = true;
      this.$http.get(`/${this.resource}/${this.expenseId}/voided`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
      this.$emit("update:showDialog", false);
      this.$eventHub.$emit("reloadData");
    }
  }
};
var _sfc_render$2 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" })]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "danger", "loading": _vm.loading_submit }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.voided();
  } } }, [_vm._v("Anular")])], 1)]);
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
const ExpenseVoided = __component__$2.exports;
const _sfc_main$1 = {
  mixins: [deletable],
  props: {
    showDrawer: {
      type: Boolean,
      default: false
    },
    recordId: {
      type: [Number, String],
      default: null
    },
    initialRow: {
      type: Object,
      default: null
    },
    resource: {
      type: String,
      default: "expenses"
    }
  },
  data() {
    return {
      loading: false,
      voiding: false,
      record: null,
      activeTab: "items"
    };
  },
  computed: {
    visibleDrawer: {
      get() {
        return this.showDrawer;
      },
      set(value) {
        this.$emit("update:showDrawer", value);
      }
    },
    expenseIdentifier() {
      var _a, _b;
      const number = ((_a = this.record) == null ? void 0 : _a.number) || `#${((_b = this.record) == null ? void 0 : _b.id) || ""}`;
      const docType = this.documentTypeLabel;
      return docType && docType !== "—" ? `${number} · ${docType}` : number;
    },
    documentTypeLabel() {
      var _a, _b, _c;
      return ((_a = this.record) == null ? void 0 : _a.expense_type_description) || ((_c = (_b = this.record) == null ? void 0 : _b.expense_type) == null ? void 0 : _c.description) || null;
    },
    reasonLabel() {
      var _a, _b, _c;
      return ((_a = this.record) == null ? void 0 : _a.expense_reason_description) || ((_c = (_b = this.record) == null ? void 0 : _b.expense_reason) == null ? void 0 : _c.description) || "—";
    },
    stateLabel() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.state_type_description) || "—";
    },
    stateBadgeClass() {
      var _a;
      const stateId = String(((_a = this.record) == null ? void 0 : _a.state_type_id) || "");
      if (stateId === "11") {
        return "bg-danger text-white";
      }
      if (stateId === "13") {
        return "bg-warning text-dark";
      }
      if (stateId === "03") {
        return "bg-info text-white";
      }
      if (stateId === "05") {
        return "bg-success text-white";
      }
      if (stateId === "09") {
        return "bg-dark text-white";
      }
      return "bg-secondary text-white";
    },
    issueDateLabel() {
      var _a;
      return this.formatDisplayDate((_a = this.record) == null ? void 0 : _a.date_of_issue);
    },
    supplierData() {
      var _a;
      return this.parseSupplier((_a = this.record) == null ? void 0 : _a.supplier) || {};
    },
    supplierName() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.supplier_name) || this.supplierData.name || "—";
    },
    supplierInitials() {
      const words = String(this.supplierName || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        return "PR";
      }
      const initials = words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[words.length - 1][0]}`;
      return initials.toUpperCase();
    },
    supplierDocumentNumber() {
      var _a;
      return this.supplierData.number || ((_a = this.record) == null ? void 0 : _a.supplier_number) || "—";
    },
    supplierDocumentTypeLabel() {
      var _a, _b;
      return ((_a = this.supplierData.identity_document_type) == null ? void 0 : _a.description) || this.supplierData.document_type || this.supplierData.identity_document_type_code || ((_b = this.record) == null ? void 0 : _b.supplier_identity_document_type_description) || null;
    },
    supplierTelephone() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.supplier_telephone) || this.supplierData.telephone || null;
    },
    supplierEmail() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.supplier_email) || this.supplierData.email || null;
    },
    supplierAddress() {
      return this.supplierData.address || this.supplierData.direccion || "—";
    },
    currencyLabel() {
      var _a;
      const currencyId = (_a = this.record) == null ? void 0 : _a.currency_type_id;
      if (!currencyId) {
        return "—";
      }
      const symbol = currencyId === "PEN" ? "S/" : currencyId === "USD" ? "$" : currencyId;
      return `${currencyId} (${symbol})`;
    },
    currencySymbol() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.currency_type_id) === "USD" ? "$" : "S/";
    },
    exchangeRateLabel() {
      var _a, _b;
      if (((_a = this.record) == null ? void 0 : _a.exchange_rate_sale) === void 0 || ((_b = this.record) == null ? void 0 : _b.exchange_rate_sale) === null) {
        return "—";
      }
      return Number(this.record.exchange_rate_sale).toLocaleString("es-PE", {
        minimumFractionDigits: 3,
        maximumFractionDigits: 4
      });
    },
    issuanceCurrencyLabel() {
      return this.exchangeRateLabel === "—" ? this.currencyLabel : `${this.currencyLabel} · T.C. ${this.exchangeRateLabel}`;
    },
    totalAmount() {
      var _a;
      return this.parseAmount((_a = this.record) == null ? void 0 : _a.total);
    },
    totalPaid() {
      var _a, _b;
      if (((_a = this.record) == null ? void 0 : _a.total_paid) !== void 0 && ((_b = this.record) == null ? void 0 : _b.total_paid) !== null) {
        return this.parseAmount(this.record.total_paid);
      }
      return this.paymentRows.reduce((sum, payment) => sum + this.parseAmount(payment.payment), 0);
    },
    balanceAmount() {
      var _a, _b;
      if (((_a = this.record) == null ? void 0 : _a.total_difference) !== void 0 && ((_b = this.record) == null ? void 0 : _b.total_difference) !== null) {
        return Math.max(0, this.parseAmount(this.record.total_difference));
      }
      return Math.max(0, this.totalAmount - this.totalPaid);
    },
    balanceIsPaid() {
      return this.balanceAmount < 0.01;
    },
    balanceStatusLabel() {
      const status = this.balanceIsPaid ? "Pagado" : "Pendiente";
      return `${this.formatMoney(this.balanceAmount)} · ${status}`;
    },
    distributionRows() {
      var _a;
      return Array.isArray((_a = this.record) == null ? void 0 : _a.distribution) ? this.record.distribution : [];
    },
    paymentRows() {
      var _a;
      return Array.isArray((_a = this.record) == null ? void 0 : _a.payments) ? this.record.payments : [];
    },
    lineItems() {
      var _a;
      const items = Array.isArray((_a = this.record) == null ? void 0 : _a.items) ? this.record.items : [];
      return items.map((row, index2) => ({
        key: row.id || index2,
        description: row.description || "—",
        total: this.parseAmount(row.total)
      }));
    },
    canEdit() {
      var _a;
      return String((_a = this.record) == null ? void 0 : _a.state_type_id) !== "11";
    },
    canPayments() {
      var _a;
      return String((_a = this.record) == null ? void 0 : _a.state_type_id) !== "11";
    },
    canVoid() {
      var _a;
      return String((_a = this.record) == null ? void 0 : _a.state_type_id) === "05";
    }
  },
  watch: {
    showDrawer(value) {
      if (value && this.recordId) {
        this.openDrawer();
      }
    },
    recordId(value) {
      if (this.showDrawer && value) {
        this.openDrawer();
      }
    }
  },
  methods: {
    openDrawer() {
      this.activeTab = "items";
      this.applyInitialSnapshot();
      this.loadRecord();
    },
    applyInitialSnapshot() {
      if (!this.initialRow || String(this.initialRow.id) !== String(this.recordId)) {
        this.record = null;
        return;
      }
      this.record = {
        ...this.initialRow,
        number: this.initialRow.number,
        supplier_name: this.initialRow.supplier_name,
        supplier_number: this.initialRow.supplier_number,
        expense_type_description: this.initialRow.expense_type_description,
        expense_reason_description: this.initialRow.expense_reason_description,
        state_type_description: this.initialRow.state_type_description,
        state_type_id: this.initialRow.state_type_id,
        currency_type_id: this.initialRow.currency_type_id,
        total: this.initialRow.total,
        distribution: [],
        payments: [],
        items: []
      };
    },
    loadRecord() {
      const requestedId = this.recordId;
      if (!requestedId) {
        return;
      }
      this.loading = true;
      Promise.all([
        this.$http.get(`/${this.resource}/record/${requestedId}`),
        this.$http.get(`/expense-payments/expense/${requestedId}`),
        this.$http.get(`/expense-payments/records/${requestedId}`)
      ]).then(([recordResponse, summaryResponse, paymentsResponse]) => {
        var _a, _b, _c, _d, _e, _f, _g;
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        const data = (_a = recordResponse.data) == null ? void 0 : _a.data;
        const expense = data == null ? void 0 : data.expense;
        if (!expense) {
          throw new Error("missing expense");
        }
        const snapshot = this.initialRow && String(this.initialRow.id) === String(requestedId) ? this.initialRow : {};
        const supplier = this.parseSupplier(expense.supplier);
        this.record = {
          ...snapshot,
          id: data.id || expense.id,
          external_id: data.external_id || expense.external_id,
          number: data.number || expense.number || snapshot.number,
          date_of_issue: data.date_of_issue || expense.date_of_issue,
          state_type_id: expense.state_type_id ?? snapshot.state_type_id,
          state_type_description: ((_b = expense.state_type) == null ? void 0 : _b.description) ?? snapshot.state_type_description,
          expense_type_description: ((_c = expense.expense_type) == null ? void 0 : _c.description) ?? snapshot.expense_type_description,
          expense_reason_description: ((_d = expense.expense_reason) == null ? void 0 : _d.description) ?? snapshot.expense_reason_description,
          expense_type: expense.expense_type,
          expense_reason: expense.expense_reason,
          supplier,
          supplier_name: (supplier == null ? void 0 : supplier.name) || snapshot.supplier_name,
          supplier_number: (supplier == null ? void 0 : supplier.number) || snapshot.supplier_number,
          supplier_telephone: (supplier == null ? void 0 : supplier.telephone) || null,
          supplier_email: (supplier == null ? void 0 : supplier.email) || null,
          currency_type_id: expense.currency_type_id || snapshot.currency_type_id,
          exchange_rate_sale: expense.exchange_rate_sale,
          total: expense.total ?? snapshot.total,
          total_paid: (_e = summaryResponse.data) == null ? void 0 : _e.total_paid,
          total_difference: (_f = summaryResponse.data) == null ? void 0 : _f.total_difference,
          distribution: this.normalizeDistribution(data.payments || []),
          payments: this.normalizePayments(((_g = paymentsResponse.data) == null ? void 0 : _g.data) || expense.payments || []),
          items: expense.items || []
        };
      }).catch(() => {
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        if (!this.record) {
          this.$message.error("No se pudo cargar el detalle del gasto.");
          this.visibleDrawer = false;
        }
      }).finally(() => {
        if (String(requestedId) === String(this.recordId)) {
          this.loading = false;
        }
      });
    },
    clickPrint() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.external_id)) {
        return;
      }
      window.open(`/${this.resource}/print/${this.record.external_id}`, "_blank");
    },
    clickVoid() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.id) || !this.canVoid) {
        return;
      }
      this.voiding = true;
      this.voided(`/${this.resource}/${this.record.id}/voided`).then(() => {
        this.visibleDrawer = false;
        this.$eventHub.$emit("reloadData");
      }).finally(() => {
        this.voiding = false;
      });
    },
    normalizeDistribution(rows) {
      if (!Array.isArray(rows)) {
        return [];
      }
      return rows.filter((row) => row.id).map((row) => ({
        id: row.id,
        expense_method_type_description: row.expense_method_type_description,
        destination_description: row.destination_description,
        reference: row.reference,
        payment: row.payment
      }));
    },
    normalizePayments(payments) {
      if (!Array.isArray(payments)) {
        return [];
      }
      return payments.filter((payment) => payment.id).map((payment) => {
        var _a;
        return {
          id: payment.id,
          date_of_payment: payment.date_of_payment,
          expense_method_type_description: payment.expense_method_type_description || ((_a = payment.expense_method_type) == null ? void 0 : _a.description) || null,
          destination_description: payment.destination_description,
          reference: payment.reference,
          payment: payment.payment
        };
      });
    },
    parseSupplier(value) {
      if (!value) {
        return null;
      }
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch (error) {
          return null;
        }
      }
      return value;
    },
    parseAmount(value) {
      if (value === void 0 || value === null || value === "") {
        return 0;
      }
      if (typeof value === "number") {
        return value;
      }
      return Number(String(value).replace(/,/g, "").trim()) || 0;
    },
    formatMoney(value, withSymbol = true) {
      const amount = this.parseAmount(value);
      const formatted = amount.toLocaleString("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      return withSymbol ? `${this.currencySymbol} ${formatted}` : formatted;
    },
    formatDisplayDate(value) {
      if (!value || value === "-") {
        return "—";
      }
      const date = moment(value, ["DD/MM/YYYY", "DD-MM-YYYY", "YYYY-MM-DD", moment.ISO_8601], true);
      return date.isValid() ? date.format("DD-MM-YYYY") : value;
    },
    handleClosed() {
      this.record = null;
      this.loading = false;
      this.voiding = false;
      this.activeTab = "items";
      this.$emit("update:initialRow", null);
    }
  }
};
var _sfc_render$1 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-drawer", { attrs: { "visible": _vm.visibleDrawer, "with-header": false, "size": "560px", "direction": "rtl", "custom-class": "detail-drawer expense-detail-drawer", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.visibleDrawer = $event;
  }, "closed": _vm.handleClosed } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "detail-drawer__inner expense-detail-drawer__inner" }, [_c("div", { staticClass: "theme-sidebar-header detail-drawer__header expense-detail-drawer__header" }, [_c("div", { staticClass: "detail-drawer__title expense-detail-drawer__title" }, [_c("h5", [_vm._v("Detalle del gasto")]), _vm.record ? _c("small", { staticClass: "expense-detail-drawer__identifier" }, [_vm._v(_vm._s(_vm.expenseIdentifier))]) : _vm._e()]), _c("a", { staticClass: "close-btn detail-drawer__close", attrs: { "href": "#", "aria-label": "Cerrar panel" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visibleDrawer = false;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])]), _vm.record ? [_c("div", { staticClass: "detail-drawer__status-bar expense-detail-drawer__status-bar" }, [_c("div", { staticClass: "d-flex align-items-center gap-2 flex-wrap" }, [_c("span", { staticClass: "badge", class: _vm.stateBadgeClass }, [_vm._v(_vm._s(_vm.stateLabel))]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.issueDateLabel))])]), _c("small", { staticClass: "text-muted" }, [_vm._v("#" + _vm._s(_vm.record.id))])]), _c("div", { staticClass: "detail-drawer__body expense-detail-drawer__body" }, [_c("el-tabs", { model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "Detalles / Ítems", "name": "items" } }, [_c("div", { staticClass: "detail-drawer__section-card expense-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header expense-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Detalles / Ítems")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Desglose adicional del gasto")])]), _vm.lineItems.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table expense-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Descripción")]), _c("th", { staticClass: "text-end" }, [_vm._v("Monto")])])]), _c("tbody", _vm._l(_vm.lineItems, function(item, index2) {
    return _c("tr", { key: item.key || index2 }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.total, false)))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin ítems adicionales registrados.")])])]), _c("el-tab-pane", { attrs: { "label": "Proveedor", "name": "supplier" } }, [_c("div", { staticClass: "detail-drawer__customer-section" }, [_c("div", { staticClass: "detail-drawer__customer-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Proveedor")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Datos del proveedor asociado al gasto")])]), _c("div", { staticClass: "detail-drawer__customer-summary" }, [_c("div", { staticClass: "detail-drawer__customer-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(_vm._s(_vm.supplierInitials))]), _c("div", { staticClass: "detail-drawer__customer-identity" }, [_c("strong", { staticClass: "detail-drawer__customer-name" }, [_vm._v(_vm._s(_vm.supplierName))]), _vm.supplierDocumentTypeLabel ? _c("span", { staticClass: "detail-drawer__customer-badge" }, [_vm._v(_vm._s(_vm.supplierDocumentTypeLabel))]) : _vm._e()])]), _c("div", { staticClass: "detail-drawer__customer-grid" }, [_c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-id", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M9 10m-2 0a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M15 8l2 0" } }), _c("path", { attrs: { "d": "M15 12l2 0" } }), _c("path", { attrs: { "d": "M7 16l10 0" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Documento")]), _c("strong", [_vm._v(_vm._s(_vm.supplierDocumentNumber))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-phone", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Teléfono")]), _c("strong", [_vm._v(_vm._s(_vm.supplierTelephone || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Correo")]), _c("strong", [_vm._v(_vm._s(_vm.supplierEmail || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-map-pin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M12.783 21.326a2 2 0 0 1 -2.196 -.426l-4.244 -4.243a8 8 0 1 1 13.657 -5.62" } }), _c("path", { attrs: { "d": "M15 19l2 2l4 -4" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Dirección")]), _c("strong", [_vm._v(_vm._s(_vm.supplierAddress))])])])])])]), _c("el-tab-pane", { attrs: { "label": "Información operativa", "name": "operational" } }, [_c("div", { staticClass: "detail-drawer__operation-section" }, [_c("div", { staticClass: "detail-drawer__operation-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Información operativa")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Motivo, moneda, tipo de cambio y distribución del gasto")])]), _c("div", { staticClass: "detail-drawer__operation-flow" }, [_c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-category", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 4h6v6h-6z" } }), _c("path", { attrs: { "d": "M14 4h6v6h-6z" } }), _c("path", { attrs: { "d": "M4 14h6v6h-6z" } }), _c("path", { attrs: { "d": "M17 14l3 3l-3 3l-3 -3z" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Motivo del gasto")]), _c("strong", [_vm._v(_vm._s(_vm.reasonLabel))])])]), _c("span", { staticClass: "detail-drawer__operation-arrow", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-arrow-right", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l14 0" } }), _c("path", { attrs: { "d": "M13 18l6 -6" } }), _c("path", { attrs: { "d": "M13 6l6 6" } })])]), _c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-invoice", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 7l1 0" } }), _c("path", { attrs: { "d": "M9 13l6 0" } }), _c("path", { attrs: { "d": "M13 17l2 0" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Tipo de comprobante")]), _c("strong", [_vm._v(_vm._s(_vm.documentTypeLabel || "—"))])])])]), _c("div", { staticClass: "detail-drawer__operation-note detail-drawer__operation-note--observation" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coins", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 14c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z" } }), _c("path", { attrs: { "d": "M9 14v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4" } }), _c("path", { attrs: { "d": "M3 6c0 1.072 1.144 2.062 3 2.598s4.144 .536 6 0c1.856 -.536 3 -1.526 3 -2.598c0 -1.072 -1.144 -2.062 -3 -2.598s-4.144 -.536 -6 0c-1.856 .536 -3 1.526 -3 2.598z" } }), _c("path", { attrs: { "d": "M3 6v4c0 .888 .772 1.716 2 2.282" } }), _c("path", { attrs: { "d": "M15 6v2" } })]), _c("span", [_vm._v(_vm._s(_vm.issuanceCurrencyLabel))])]), _c("div", { staticClass: "detail-drawer__section-card mt-3 mb-0" }, [_c("div", { staticClass: "detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Distribución del gasto")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Métodos, destinos y referencias registrados")])]), _vm.distributionRows.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table expense-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Método")]), _c("th", [_vm._v("Destino")]), _c("th", [_vm._v("Referencia")]), _c("th", { staticClass: "text-end" }, [_vm._v("Monto")])])]), _c("tbody", _vm._l(_vm.distributionRows, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(row.expense_method_type_description || "—"))]), _c("td", [_vm._v(_vm._s(row.destination_description || "—"))]), _c("td", [_vm._v(_vm._s(row.reference || "—"))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(row.payment, false)))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin distribución registrada.")])])])]), _c("el-tab-pane", { attrs: { "label": "Totales y pagos", "name": "totals" } }, [_c("div", { staticClass: "detail-drawer__totals-section" }, [_c("div", { staticClass: "detail-drawer__totals-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Totales y pagos")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Importe total, saldo pendiente e historial de pagos")])]), _c("div", { staticClass: "detail-drawer__totals-summary" }, [_c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6m-6 0a6 3 0 1 0 12 0a6 3 0 1 0 -12 0" } }), _c("path", { attrs: { "d": "M6 6v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } }), _c("path", { attrs: { "d": "M6 12v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Moneda")]), _c("strong", [_vm._v(_vm._s(_vm.currencyLabel))])])]), _c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 9m0 2a2 2 0 1 0 0 4a2 2 0 0 0 0 -4" } }), _c("path", { attrs: { "d": "M17 9m0 2a2 2 0 1 0 0 4a2 2 0 0 0 0 -4" } }), _c("path", { attrs: { "d": "M14 15a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M6 6h12a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Pagado")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.totalPaid)))])])])]), _c("div", { staticClass: "detail-drawer__totals-card" }, [_c("div", { staticClass: "detail-drawer__totals-row detail-drawer__totals-row--balance" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-wallet", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12" } }), _c("path", { attrs: { "d": "M20 12v4h-4a2 2 0 0 1 0 -4z" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("Saldo pendiente")]), _c("span", { staticClass: "detail-drawer__totals-status", class: _vm.balanceIsPaid ? "detail-drawer__totals-status--paid" : "detail-drawer__totals-status--pending" }, [_vm.balanceIsPaid ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })]) : _vm._e(), _vm._v(_vm._s(_vm.balanceStatusLabel))])]), _c("div", { staticClass: "detail-drawer__totals-total" }, [_c("span", [_vm._v("Total")]), _c("strong", [_c("small", [_vm._v(_vm._s(_vm.currencySymbol))]), _vm._v(" " + _vm._s(_vm.formatMoney(_vm.totalAmount, false)))])])]), _c("div", { staticClass: "detail-drawer__section-card mt-3 mb-0" }, [_c("div", { staticClass: "detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Pagos registrados")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Detalle de fechas, métodos y destinos")])]), _vm.paymentRows.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table expense-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Fecha")]), _c("th", [_vm._v("Método")]), _c("th", [_vm._v("Destino")]), _c("th", { staticClass: "text-end" }, [_vm._v("Monto")])])]), _c("tbody", _vm._l(_vm.paymentRows, function(payment) {
    return _c("tr", { key: payment.id }, [_c("td", [_vm._v(_vm._s(_vm.formatDisplayDate(payment.date_of_payment)))]), _c("td", [_vm._v(_vm._s(payment.expense_method_type_description || "—"))]), _c("td", [_vm._v(" " + _vm._s(payment.destination_description || "—") + " "), payment.reference ? _c("small", { staticClass: "d-block text-muted" }, [_vm._v(" Ref: " + _vm._s(payment.reference) + " ")]) : _vm._e()]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(payment.payment, false)))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin pagos registrados.")])])])])], 1)], 1), _c("div", { staticClass: "detail-drawer__footer detail-drawer__footer--stacked expense-detail-drawer__footer" }, [_c("div", { staticClass: "detail-drawer__actions expense-detail-drawer__actions" }, [_c("button", { staticClass: "btn btn-outline-info btn-sm", attrs: { "type": "button" }, on: { "click": _vm.clickPrint } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-printer", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2" } }), _c("path", { attrs: { "d": "M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4" } }), _c("path", { attrs: { "d": "M7 15a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2l0 -4" } })]), _vm._v(" Imprimir ")]), _vm.canEdit ? _c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("edit", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar gasto ")]) : _vm._e(), _vm.canPayments ? _c("button", { staticClass: "btn btn-outline-primary btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("payments", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cash-banknote", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M3 8a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2l0 -8" } }), _c("path", { attrs: { "d": "M18 12h.01" } }), _c("path", { attrs: { "d": "M6 12h.01" } })]), _vm._v(" Pagos ")]) : _vm._e(), _vm.canVoid ? _c("button", { staticClass: "btn btn-outline-danger btn-sm", attrs: { "type": "button", "disabled": _vm.voiding }, on: { "click": _vm.clickVoid } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar gasto ")]) : _vm._e()])])] : _vm._e()], 2)]);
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
const ExpenseDetailDrawer = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_547d2ec3_lang = "";
const _sfc_main = {
  components: { DataTable, DocumentPayments, ExpenseVoided, ExpensePayments, ExpenseDetailDrawer },
  data() {
    return {
      showDialogVoided: false,
      resource: "expenses",
      showDialogPayments: false,
      showDialogExpensePayments: false,
      recordId: null,
      showDialogOptions: false,
      showDetailDrawer: false,
      detailRecordId: null,
      detailInitialRow: null,
      decimal_quantity: 2
    };
  },
  created() {
    this.loadDecimalQuantity();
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
    clickPrint(external_id) {
      window.open(`/${this.resource}/print/${external_id}`, "_blank");
    },
    clickCreate(id = "") {
      location.href = `/${this.resource}/create/${id}`;
    },
    clickExpensePayment(recordId) {
      this.recordId = recordId;
      this.showDialogExpensePayments = true;
    },
    clickVoided(recordId) {
      this.recordId = recordId;
      this.showDialogVoided = true;
    },
    /*clickDownload(download) {
                    let data = this.$root.$refs.DataTable.getSearch();
                    let query = queryString.stringify({
                        'column': data.column,
                        'value': data.value
                    });
    
                    window.open(`/${this.resource}/report/excel/?${query}`, '_blank');
                },*/
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
    },
    clickPayment(recordId) {
      this.recordId = recordId;
      this.showDialogPayments = true;
    },
    clickDetail(row) {
      this.detailRecordId = row.id;
      this.detailInitialRow = { ...row };
      this.showDetailDrawer = true;
    },
    openEditFromDrawer(recordId) {
      this.showDetailDrawer = false;
      this.clickCreate(recordId);
    },
    openPaymentsFromDrawer(recordId) {
      this.showDetailDrawer = false;
      this.clickExpensePayment(recordId);
    }
  }
};
var _sfc_render = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/expenses" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right pt-2 me-2" }, [_c("a", { staticClass: "btn btn-custom btn-sm", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { "text-danger": row.state_type_id === "11", "text-warning": row.state_type_id === "13", "border-light": row.state_type_id === "01", "border-left border-info": row.state_type_id === "03", "border-left border-success": row.state_type_id === "05", "border-left border-secondary": row.state_type_id === "07", "border-left border-dark": row.state_type_id === "09", "border-left border-danger": row.state_type_id === "11", "border-left border-warning": row.state_type_id === "13" } }, [_c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.date_of_issue))]), _c("td", [_c("span", { attrs: { "role": "button", "tabindex": "0" }, on: { "keyup": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      $event.preventDefault();
      return _vm.clickDetail(row);
    } } }, [_vm._v(_vm._s(row.supplier_name))]), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.supplier_number) } })]), _c("td", [_c("span", { staticClass: "customer-link", on: { "click": function($event) {
      return _vm.clickDetail(row);
    } } }, [_vm._v(" " + _vm._s(row.number) + " ")]), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.expense_type_description) } }), _c("br")]), _c("td", {}, [_vm._v(_vm._s(row.expense_reason_description))]), _c("td", { staticClass: "text-center", on: { "click": function($event) {
      $event.stopPropagation();
    } } }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text m-1__2", staticStyle: { "min-width": "41px" }, attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickExpensePayment(row.id);
    } } }, [_vm._v("Pagos")])]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.currency_type_id))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total)))]), _c("td", { staticClass: "text-end", on: { "click": function($event) {
      $event.stopPropagation();
    } } }, [_c("button", { staticClass: "btn btn-xs btn-success btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickPrint(row.external_id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-printer", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2" } }), _c("path", { attrs: { "d": "M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4" } }), _c("path", { attrs: { "d": "M7 15a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2l0 -4" } })])]), row.state_type_id != "11" ? _c("button", { staticClass: "btn btn-xs btn-primary btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]) : _vm._e(), _c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDetail(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-search", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" } }), _c("path", { attrs: { "d": "M21 21l-6 -6" } })])]), row.state_type_id === "05" ? _c("button", { staticClass: "btn btn-xs btn-danger btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickVoided(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v("Fecha Emisión")]), _c("th", [_vm._v("Proveedor")]), _c("th", [_vm._v("Número")]), _c("th", [_vm._v("Motivo")]), _c("th", { staticClass: "text-center" }, [_vm._v("Pagos")]), _c("th", { staticClass: "text-center" }, [_vm._v("Moneda")]), _c("th", { staticClass: "text-end" }, [_vm._v("Total")]), _c("th", { staticClass: "text-end" }, [_vm._v("Dist. Gasto")])])])], 1), _c("document-payments", { attrs: { "showDialog": _vm.showDialogPayments, "expenseId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogPayments = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogPayments = $event;
  } } }), _c("expense-voided", { attrs: { "showDialog": _vm.showDialogVoided, "expenseId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogVoided = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogVoided = $event;
  } } }), _c("expense-payments", { attrs: { "showDialog": _vm.showDialogExpensePayments, "expenseId": _vm.recordId, "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogExpensePayments = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogExpensePayments = $event;
  } } }), _c("expense-detail-drawer", { attrs: { "showDrawer": _vm.showDetailDrawer, "recordId": _vm.detailRecordId, "initialRow": _vm.detailInitialRow, "resource": _vm.resource }, on: { "update:showDrawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:show-drawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:initialRow": function($event) {
    _vm.detailInitialRow = $event;
  }, "update:initial-row": function($event) {
    _vm.detailInitialRow = $event;
  }, "edit": _vm.openEditFromDrawer, "payments": _vm.openPaymentsFromDrawer } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Gastos diversos")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "547d2ec3",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
