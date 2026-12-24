import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { S as SaleNotePayments } from "./payments-4dd3dc13.js";
import { S as SaleNoteOptions } from "./options-60c378da.js";
import { S as SaleNoteGenerate } from "./option_documents-f7cd1512.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
import "./payment-destinations-2d4c05f4.js";
import "./payment-destinations-65fab7a6.js";
import "./options-92095151.js";
import "./QrApiTemplate-9f0b1137.js";
import "./WhatsappEvolutionSend-28af4a51.js";
import "./whatsappEvolution-04beb65a.js";
import "./options-088b8349.js";
import "./index-bb6ed83d.js";
import "./ListRestrictItems-0d498c16.js";
import "./functions-0f200c6c.js";
import "./functions-fb58c2e1.js";
import "./lotValidation-ac8eb332.js";
const _sfc_main$5 = {
  props: {
    resource: String,
    applyFilter: {
      type: Boolean,
      default: true,
      required: false
    }
  },
  data() {
    return {
      search: {
        column: null,
        value: null,
        series: null,
        total_canceled: null,
        observations: null
      },
      totals: {
        total_pen: 0,
        total_paid_pen: 0,
        total_pending_paid_pen: 0
      },
      columns: [],
      records: [],
      pagination: {},
      series: [],
      isVisible: false,
      search_by_plate: false,
      recordItem: null,
      showLeftShadow: false,
      showRightShadow: false,
      decimal_quantity: 2
    };
  },
  computed: {},
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
      this.getTotals();
    });
    this.loadDecimalQuantity();
  },
  async mounted() {
    let column_resource = _.split(this.resource, "/");
    await this.$http.get(`/${_.head(column_resource)}/columns`).then((response) => {
      this.columns = response.data;
      this.search.column = _.head(Object.keys(this.columns));
    });
    await this.$http.get(`/${_.head(column_resource)}/columns2`).then((response) => {
      this.series = response.data.series;
    });
    await this.getRecords();
    await this.getTotals();
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  methods: {
    loadDecimalQuantity() {
      this.$http ? this.$http.get("/configurations/record").then((response) => {
        if (response.data && response.data.data && response.data.data.decimal_quantity) {
          this.decimal_quantity = response.data.data.decimal_quantity;
        }
      }) : window.axios && window.axios.get("/configurations/record").then((response) => {
        if (response.data && response.data.data && response.data.data.decimal_quantity) {
          this.decimal_quantity = response.data.data.decimal_quantity;
        }
      });
    },
    formatDecimal(value) {
      if (value === void 0 || value === null || isNaN(value))
        return "";
      return Number(value).toLocaleString("en-US", { minimumFractionDigits: this.decimal_quantity, maximumFractionDigits: this.decimal_quantity });
    },
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      const threshold = 2;
      this.showLeftShadow = scrollLeft > threshold;
      this.showRightShadow = scrollRight > threshold;
    },
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    getTotals() {
      this.$http.get(`/${this.resource}/totals?${this.getQueryParameters()}`).then((response) => {
        this.totals = response.data;
      });
    },
    customIndex(index2) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index2 + 1;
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
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.search
      });
    },
    async changeClearInput() {
      this.search.value = "";
      await this.getRecords();
      await this.getTotals();
    },
    async getRequestData() {
      await this.getRecords();
      await this.getTotals();
    }
  }
};
var _sfc_render$5 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12 filter-container" }, [_c("div", { staticClass: "btn-filter-content" }, [_c("el-button", { staticClass: "btn-show-filter mb-2", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _vm.applyFilter && _vm.isVisible ? _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-12 pb-3" }, [_vm._v("Filtrar por:")]), _c("div", { staticClass: "col-lg-2 col-md-4 col-sm-12 pb-2" }, [_c("div", { staticClass: "d-flex" }, [_c("el-select", { attrs: { "placeholder": "Seleccionar" }, model: { value: _vm.search.column, callback: function($$v) {
    _vm.$set(_vm.search, "column", $$v);
  }, expression: "search.column" } }, _vm._l(_vm.columns, function(label, key) {
    return _c("el-option", { key, attrs: { "value": key, "label": label } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2 col-sm-12 pb-2" }, [_vm.search.column == "date_of_issue" || _vm.search.column == "date_of_due" || _vm.search.column == "date_of_payment" ? [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd" }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })] : [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Nombre del cliente" }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })]], 2), _c("div", { staticClass: "col-lg-2 col-md-2 form-group" }, [_c("el-select", { attrs: { "placeholder": "Serie", "filterable": "", "clearable": "" }, model: { value: _vm.search.series, callback: function($$v) {
    _vm.$set(_vm.search, "series", $$v);
  }, expression: "search.series" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.number, attrs: { "value": option.number, "label": option.number } });
  }), 1)], 1), _c("div", { staticClass: "col-lg-2 col-md-2 form-group" }, [_c("el-input", { attrs: { "placeholder": "Número" }, model: { value: _vm.search.number, callback: function($$v) {
    _vm.$set(_vm.search, "number", $$v);
  }, expression: "search.number" } })], 1), _c("div", { staticClass: "col-lg-2 col-md-3 form-group" }, [_c("el-select", { attrs: { "placeholder": "Estado de pago", "clearable": "" }, model: { value: _vm.search.total_canceled, callback: function($$v) {
    _vm.$set(_vm.search, "total_canceled", $$v);
  }, expression: "search.total_canceled" } }, [_c("el-option", { attrs: { "value": 1, "label": "Pagado" } }), _c("el-option", { attrs: { "value": 0, "label": "Pendiente" } })], 1)], 1), _c("div", { staticClass: "col-lg-2 col-md-2 form-group" }, [_c("el-input", { attrs: { "placeholder": "Orden de compra", "clearable": "" }, model: { value: _vm.search.purchase_order, callback: function($$v) {
    _vm.$set(_vm.search, "purchase_order", $$v);
  }, expression: "search.purchase_order" } })], 1), _c("div", { staticClass: "col-lg-4 col-md-4 form-group" }, [_c("el-input", { attrs: { "placeholder": "Observaciones", "clearable": "" }, model: { value: _vm.search.observations, callback: function($$v) {
    _vm.$set(_vm.search, "observations", $$v);
  }, expression: "search.observations" } })], 1), _c("el-checkbox", { attrs: { "disabled": _vm.recordItem != null }, model: { value: _vm.search_by_plate, callback: function($$v) {
    _vm.search_by_plate = $$v;
  }, expression: "search_by_plate" } }, [_vm._v(" Filtrar por placa ")]), _vm.search_by_plate ? _c("div", { staticClass: "col-lg-2 col-md-2 col-sm-12 pb-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-input", { attrs: { "placeholder": "Placa", "clearable": "" }, model: { value: _vm.search.license_plate, callback: function($$v) {
    _vm.$set(_vm.search, "license_plate", $$v);
  }, expression: "search.license_plate" } })], 1)]) : _vm._e(), _c("div", { staticClass: "col-lg-1 col-md-2 form-group" }, [_c("el-button", { staticClass: "w-100", attrs: { "type": "primary" }, on: { "click": _vm.getRequestData } }, [_c("i", { staticClass: "fa fa-search" })])], 1)], 1) : _vm._e()]), _c("div", { staticClass: "col-md-12 position-relative" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index2) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index2) });
  })], 2)]), _c("div", { staticClass: "row mb-5" }, [_c("div", { staticClass: "col-md-4 text-center" }, [_vm._v("Total notas de venta en soles S/ " + _vm._s(_vm.formatDecimal(_vm.totals.total_pen)))]), _c("div", { staticClass: "col-md-4 text-center" }, [_vm._v("Total pagado en soles S/ " + _vm._s(_vm.formatDecimal(_vm.totals.total_paid_pen)))]), _c("div", { staticClass: "col-md-4 text-center" }, [_vm._v("Total por cobrar en soles S/ " + _vm._s(_vm.formatDecimal(_vm.totals.total_pending_paid_pen)))])]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRequestData, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])])]);
};
var _sfc_staticRenderFns$5 = [];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  null,
  null,
  null
);
const DataTable = __component__$5.exports;
const _sfc_main$4 = {
  props: [
    "showMigrate",
    "configuration"
  ],
  data() {
    return {
      titleDialog: "",
      loading: false,
      url: "",
      clients: [],
      filter: {
        type: "name",
        name: null
      },
      form: {
        client_id: null,
        selecteds: []
      },
      notes: [],
      errors: {}
    };
  },
  mounted() {
    this.titleDialog = "Migracion a servidor";
    this.$http.post("/sale-notes/urlUpToOther").then((response) => {
      this.url = response.data;
      this.titleDialog = "Migracion a servidor " + this.url;
    });
  },
  methods: {
    onFindClients(query) {
      this.filter.name = query;
      this.onFetchClients();
    },
    onFetchClients() {
      this.loading = true;
      this.notes = [];
      this.form.selecteds = [];
      const params = this.filter;
      this.$http.get("/customers/list", { params }).then((response) => {
        this.clients = response.data.data;
      }).finally(() => this.loading = false);
    },
    onFetchNoteItems() {
      if (this.form.selecteds.length === 0) {
        this.$message({
          message: "Seleccione una o más notas de venta por favor",
          type: "warning"
        });
        return;
      }
      this.loading = true;
      ({
        notes_id: this.form.selecteds
      });
      this.sendToServer(this.form.selecteds);
      this.loading = false;
    },
    sendMessage(message, success) {
      let type = "error";
      if (success) {
        type = "success";
      }
      this.$notify({
        title: "",
        dangerouslyUseHTMLString: true,
        message,
        type,
        duration: 12e3
      });
    },
    sendToServer(recordId) {
      this.$http.post("/sale-notes/UpToOther", { "sale_notes_id": recordId }).then((response) => {
        let data = response.data;
        this.sendMessage(data.message, data.success);
      }).catch((error) => {
        if (error.response !== void 0 && error.response.status !== void 0 && error.response.status.errors !== void 0 && error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
      });
    },
    loadNv() {
      const params = this.form;
      this.$http.post("/sale-notes/getUpToOther", { params }).then((response) => {
        this.notes = response.data;
      }).catch((error) => {
        console.error(error);
      });
    },
    onFillSelectedNotes() {
      this.form.selecteds = [];
      this.notes.map((d) => {
        if (d.selected) {
          this.form.selecteds.push(d.id);
        }
      });
    },
    onOpened() {
      this.filter.type = "name";
      this.filter.name = null;
      this.form.client_id = null;
      this.onFetchClients();
    },
    onClose() {
      this.notes = [];
      this.$emit("update:showMigrate", false);
    },
    async submit() {
      await this.$emit("update:showMigrate", false);
    },
    clickCancel(item) {
      item.deleted = true;
    },
    async clickCancelSubmit() {
      await this.$emit("update:showMigrate", false);
    },
    close() {
      this.$emit("update:showMigrate", false);
    }
  }
};
var _sfc_render$4 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "40%", "visible": _vm.showMigrate, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.onOpened } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-2" }, [_c("el-select", { attrs: { "disabled": _vm.loading }, on: { "click": _vm.onFetchClients, "change": _vm.onFetchClients }, model: { value: _vm.filter.type, callback: function($$v) {
    _vm.$set(_vm.filter, "type", $$v);
  }, expression: "filter.type" } }, [_c("el-option", { key: "document", attrs: { "value": "document", "label": "# de documento" } }), _c("el-option", { key: "name", attrs: { "value": "name", "label": "Nombres" } })], 1)], 1), _c("div", { staticClass: "col-5 form-group" }, [_c("el-select", { attrs: { "filterable": "", "remote": "", "reserve-keyword": "", "placeholder": "Ingrese uno más caracteres", "remote-method": _vm.onFindClients, "loading": _vm.loading }, model: { value: _vm.form.client_id, callback: function($$v) {
    _vm.$set(_vm.form, "client_id", $$v);
  }, expression: "form.client_id" } }, _vm._l(_vm.clients, function(item) {
    return _c("el-option", { key: item.id, attrs: { "label": item.name, "value": item.id } });
  }), 1)], 1), _c("div", { staticClass: "col-3 form-group" }, [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Fecha de emisión", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } })], 1), _c("div", { staticClass: "col-2 form-group" }, [_c("el-button", { staticClass: "w-100", attrs: { "type": "primary" }, on: { "click": _vm.loadNv } }, [_c("i", { staticClass: "fa fa-search" })])], 1)]), _vm.notes ? _c("div", { staticClass: "table-responsive pt-5" }, [_c("span", [_vm._v("Seleccione una o más notas de venta para poder continuar")]), _vm.errors.notes_id ? _c("div", { staticClass: "alert alert-warning", attrs: { "role": "alert" } }, [_vm._v(" " + _vm._s(_vm.errors.notes_id[0]) + " ")]) : _vm._e(), _c("table", { staticClass: "table table-hover table-stripe" }, [_c("thead", [_c("tr", [_c("th"), _c("th", [_vm._v("Nota")]), _c("th", [_vm._v("Fecha de emisión")])])]), _c("tbody", _vm._l(_vm.notes, function(dis) {
    return _c("tr", { key: dis.id }, [_c("td", [_c("el-switch", { on: { "change": _vm.onFillSelectedNotes }, model: { value: dis.selected, callback: function($$v) {
      _vm.$set(dis, "selected", $$v);
    }, expression: "dis.selected" } })], 1), _c("td", [_c("span", [_vm._v(_vm._s(dis.number_full))])]), _c("td", [_vm._v(_vm._s(_vm._f("toDate")(dis.date_of_issue)))])]);
  }), 0)])]) : _vm._e(), _vm.notes ? _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "disabled": _vm.loading }, on: { "click": _vm.onClose } }, [_vm._v("Cerrar")]), _vm.form.selecteds.length > 0 && _vm.configuration.send_data_to_other_server === true ? _c("el-button", { attrs: { "type": "primary", "disabled": _vm.loading }, on: { "click": _vm.onFetchNoteItems } }, [_vm._v("Migrar datos ")]) : _vm._e()], 1) : _vm._e()]);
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
const UploadToOtherServer = __component__$4.exports;
const PAYMENT_CONDITIONS = {
  "01": "Contado",
  "02": "Crédito",
  "03": "Crédito con cuotas"
};
const _sfc_main$3 = {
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
      default: "sale-notes"
    },
    canEditRow: {
      type: Function,
      default: null
    },
    canAnulateRow: {
      type: Function,
      default: null
    },
    canGenerateRow: {
      type: Function,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      voiding: false,
      record: null,
      paymentMethodTypes: [],
      tablesLoaded: false,
      activeTab: "products"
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
    saleNoteIdentifier() {
      var _a, _b, _c, _d, _e;
      return ((_a = this.record) == null ? void 0 : _a.full_number) || ((_b = this.record) == null ? void 0 : _b.identifier) || (((_c = this.record) == null ? void 0 : _c.serie) && ((_d = this.record) == null ? void 0 : _d.number) ? `${this.record.serie}-${this.record.number}` : null) || `#${((_e = this.record) == null ? void 0 : _e.id) || ""}`;
    },
    stateLabel() {
      var _a, _b, _c;
      return ((_a = this.record) == null ? void 0 : _a.state_type_description) || ((_c = (_b = this.record) == null ? void 0 : _b.state_type) == null ? void 0 : _c.description) || "—";
    },
    stateBadgeClass() {
      var _a;
      const stateId = String(((_a = this.record) == null ? void 0 : _a.state_type_id) || "");
      if (stateId === "11" || stateId === "09") {
        return "badge-danger";
      }
      if (stateId === "05") {
        return "badge-success";
      }
      if (stateId === "07" || stateId === "13") {
        return "badge-warning";
      }
      if (stateId === "03") {
        return "badge-primary";
      }
      return "badge-info";
    },
    issueDateLabel() {
      var _a;
      return this.formatDisplayDate((_a = this.record) == null ? void 0 : _a.date_of_issue);
    },
    customerName() {
      var _a, _b, _c;
      return ((_b = (_a = this.record) == null ? void 0 : _a.customer) == null ? void 0 : _b.name) || ((_c = this.record) == null ? void 0 : _c.customer_name) || "—";
    },
    customerInitials() {
      const words = String(this.customerName || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        return "CL";
      }
      const initials = words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[words.length - 1][0]}`;
      return initials.toUpperCase();
    },
    customerDocumentNumber() {
      var _a, _b;
      const customer = (_a = this.record) == null ? void 0 : _a.customer;
      return (customer == null ? void 0 : customer.number) || ((_b = this.record) == null ? void 0 : _b.customer_number) || "—";
    },
    customerDocumentTypeLabel() {
      var _a, _b, _c;
      const customer = (_a = this.record) == null ? void 0 : _a.customer;
      return ((_b = customer == null ? void 0 : customer.identity_document_type) == null ? void 0 : _b.description) || (customer == null ? void 0 : customer.document_type) || ((_c = this.record) == null ? void 0 : _c.customer_identity_document_type_description) || null;
    },
    customerDocumentTypeIsWarning() {
      var _a, _b, _c;
      const customer = (_a = this.record) == null ? void 0 : _a.customer;
      const typeId = (customer == null ? void 0 : customer.identity_document_type_id) || ((_b = customer == null ? void 0 : customer.identity_document_type) == null ? void 0 : _b.id) || ((_c = this.record) == null ? void 0 : _c.customer_identity_document_type_id);
      const label = String(this.customerDocumentTypeLabel || "").toLowerCase();
      return String(typeId) === "0" || label.includes("no domiciliado");
    },
    customerTelephone() {
      var _a, _b, _c;
      return ((_b = (_a = this.record) == null ? void 0 : _a.customer) == null ? void 0 : _b.telephone) || ((_c = this.record) == null ? void 0 : _c.customer_telephone) || null;
    },
    customerEmail() {
      var _a, _b, _c;
      return ((_b = (_a = this.record) == null ? void 0 : _a.customer) == null ? void 0 : _b.email) || ((_c = this.record) == null ? void 0 : _c.customer_email) || null;
    },
    customerAddress() {
      var _a, _b;
      const customer = (_a = this.record) == null ? void 0 : _a.customer;
      return (customer == null ? void 0 : customer.address) || (customer == null ? void 0 : customer.direccion) || ((_b = this.record) == null ? void 0 : _b.consigned_address) || null;
    },
    sellerLabel() {
      var _a, _b, _c, _d, _e, _f;
      return ((_b = (_a = this.record) == null ? void 0 : _a.seller) == null ? void 0 : _b.name) || ((_c = this.record) == null ? void 0 : _c.seller_name) || ((_e = (_d = this.record) == null ? void 0 : _d.user) == null ? void 0 : _e.name) || ((_f = this.record) == null ? void 0 : _f.user_name) || "—";
    },
    sellerInitials() {
      const words = String(this.sellerLabel || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        return "VE";
      }
      const initials = words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[words.length - 1][0]}`;
      return initials.toUpperCase();
    },
    sellerAccountLabel() {
      var _a, _b;
      const seller = ((_a = this.record) == null ? void 0 : _a.seller) || ((_b = this.record) == null ? void 0 : _b.user) || {};
      const role = String(seller.role || seller.type || "").toLowerCase();
      const name = String(this.sellerLabel || "").toLowerCase();
      const isMainAccount = seller.is_admin || seller.is_main || role.includes("admin") || name.includes("administrador");
      return isMainAccount ? "Cuenta principal" : null;
    },
    establishmentData() {
      var _a;
      const establishment = (_a = this.record) == null ? void 0 : _a.establishment;
      if (!establishment) {
        return null;
      }
      if (typeof establishment === "string") {
        try {
          return JSON.parse(establishment);
        } catch (error) {
          return { description: establishment };
        }
      }
      return establishment;
    },
    establishmentLabel() {
      const establishment = this.establishmentData;
      const values = [establishment == null ? void 0 : establishment.description, establishment == null ? void 0 : establishment.address];
      return values.find((value) => this.hasDisplayValue(value)) || "—";
    },
    establishmentDisplayLabel() {
      const establishment = this.establishmentData;
      if (!establishment) {
        return "—";
      }
      const name = [establishment.description, establishment.address].find((value) => this.hasDisplayValue(value));
      return [establishment.code, name].filter((value) => this.hasDisplayValue(value)).join(" — ") || "—";
    },
    warehouseLabel() {
      const warehouseIds = /* @__PURE__ */ new Set();
      this.lineItems.forEach((item) => {
        if (item.warehouse_id) {
          warehouseIds.add(String(item.warehouse_id));
        }
      });
      if (!warehouseIds.size) {
        return "Almacén predeterminado";
      }
      if (warehouseIds.size === 1) {
        return `Almacén #${Array.from(warehouseIds)[0]}`;
      }
      return `${warehouseIds.size} almacenes asignados`;
    },
    stockOriginNote() {
      var _a, _b;
      if (String(((_a = this.record) == null ? void 0 : _a.state_type_id) || "") === "11") {
        return "Esta nota fue anulada. El sistema registró en kardex los movimientos de reversión de sus productos.";
      }
      if ((_b = this.record) == null ? void 0 : _b.order_note_id) {
        return "El stock ya fue descontado por el pedido de origen. Esta nota de venta no realizó un segundo descuento.";
      }
      const warehouseIds = new Set(
        this.lineItems.map((item) => item.warehouse_id).filter(Boolean).map(String)
      );
      const inventoryOrigin = warehouseIds.size ? this.warehouseLabel.toLowerCase() : "el almacén predeterminado del establecimiento";
      return `Al registrar esta nota de venta, el sistema descontó las cantidades de ${inventoryOrigin} y generó los movimientos de kardex correspondientes.`;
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
    igvPercentage() {
      var _a, _b;
      const percentage = ((_a = this.record) == null ? void 0 : _a.percentage_igv) ?? ((_b = this.record) == null ? void 0 : _b.igv_percentage) ?? 18;
      return Number(percentage) || 18;
    },
    paymentConditionLabel() {
      var _a, _b, _c;
      const paymentConditionId = (_a = this.record) == null ? void 0 : _a.payment_condition_id;
      if (paymentConditionId && PAYMENT_CONDITIONS[paymentConditionId]) {
        return PAYMENT_CONDITIONS[paymentConditionId];
      }
      if ((_c = (_b = this.record) == null ? void 0 : _b.payment_method_type) == null ? void 0 : _c.description) {
        return this.record.payment_method_type.description;
      }
      const paymentType = this.paymentMethodTypes.find(
        (option) => {
          var _a2;
          return String(option.id) === String((_a2 = this.record) == null ? void 0 : _a2.payment_method_type_id);
        }
      );
      return paymentType ? paymentType.description : "—";
    },
    balanceAmount() {
      var _a, _b, _c;
      if (((_a = this.record) == null ? void 0 : _a.total_pending_paid) !== void 0 && ((_b = this.record) == null ? void 0 : _b.total_pending_paid) !== null) {
        return this.parseAmount(this.record.total_pending_paid);
      }
      const total = this.parseAmount((_c = this.record) == null ? void 0 : _c.total);
      return Math.max(total - this.totalPayments, 0);
    },
    balanceIsPaid() {
      return this.balanceAmount < 0.01;
    },
    balanceStatusLabel() {
      const status = this.balanceIsPaid ? "Pagado" : "Pendiente";
      return `${this.formatMoney(this.balanceAmount)} · ${status}`;
    },
    totalPayments() {
      var _a, _b, _c;
      if (((_a = this.record) == null ? void 0 : _a.total_paid) !== void 0 && ((_b = this.record) == null ? void 0 : _b.total_paid) !== null) {
        return this.parseAmount(this.record.total_paid);
      }
      const payments = Array.isArray((_c = this.record) == null ? void 0 : _c.payments) ? this.record.payments : [];
      return payments.reduce((sum, payment) => sum + this.parseAmount(payment.payment), 0);
    },
    lineItems() {
      var _a;
      const items = Array.isArray((_a = this.record) == null ? void 0 : _a.items) ? this.record.items : [];
      return items.map((row, index2) => {
        const itemData = this.parseItemData(row.item);
        const quantity = Number(row.quantity || 0);
        const unitPrice = Number(row.unit_price || 0);
        const subtotal = row.total !== void 0 && row.total !== null ? Number(row.total) : quantity * unitPrice;
        return {
          key: row.id || index2,
          description: (itemData == null ? void 0 : itemData.description) || (itemData == null ? void 0 : itemData.name) || row.description || "—",
          quantity,
          unit_price: unitPrice,
          subtotal,
          warehouse_id: row.warehouse_id || (itemData == null ? void 0 : itemData.warehouse_id) || null
        };
      });
    },
    canEdit() {
      if (typeof this.canEditRow === "function") {
        return this.canEditRow(this.buildActionRow());
      }
      const row = this.buildActionRow();
      return row.btn_generate && String(row.state_type_id) !== "11";
    },
    canAnulate() {
      var _a;
      if (typeof this.canAnulateRow === "function") {
        return this.canAnulateRow(this.buildActionRow());
      }
      return String((_a = this.record) == null ? void 0 : _a.state_type_id) !== "11";
    },
    canPrint() {
      var _a;
      return String((_a = this.record) == null ? void 0 : _a.state_type_id) !== "11";
    },
    canGenerateDocument() {
      if (typeof this.canGenerateRow === "function") {
        return this.canGenerateRow(this.buildActionRow());
      }
      const row = this.buildActionRow();
      return !row.changed && String(row.state_type_id) !== "11";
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
    hasDisplayValue(value) {
      const normalized = String(value ?? "").trim();
      return normalized !== "" && normalized !== "-" && normalized !== "—";
    },
    openDrawer() {
      this.activeTab = "products";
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
        full_number: this.initialRow.full_number,
        identifier: this.initialRow.identifier,
        customer_name: this.initialRow.customer_name,
        customer_number: this.initialRow.customer_number,
        customer_telephone: this.initialRow.customer_telephone,
        customer_email: this.initialRow.customer_email,
        seller_name: this.initialRow.seller_name,
        user_name: this.initialRow.user_name,
        state_type_description: this.initialRow.state_type_description,
        state_type_id: this.initialRow.state_type_id,
        total_paid: this.initialRow.total_paid,
        total_pending_paid: this.initialRow.total_pending_paid,
        documents: this.initialRow.documents || [],
        btn_generate: this.initialRow.btn_generate,
        changed: this.initialRow.changed
      };
    },
    loadRecord() {
      const requestedId = this.recordId;
      if (!requestedId) {
        return;
      }
      this.loading = true;
      Promise.all([
        this.ensureTables(),
        this.$http.get(`/${this.resource}/record/${requestedId}`)
      ]).then(([, response]) => {
        var _a, _b, _c, _d;
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        const data = (_a = response.data) == null ? void 0 : _a.data;
        if (!data) {
          throw new Error("missing sale note");
        }
        const saleNote = data.sale_note || data;
        const snapshot = this.initialRow && String(this.initialRow.id) === String(requestedId) ? this.initialRow : {};
        const customer = saleNote.customer || data.customer || snapshot.customer;
        this.record = {
          ...snapshot,
          ...data,
          ...saleNote,
          customer,
          full_number: data.full_number || saleNote.full_number || snapshot.full_number,
          identifier: saleNote.identifier || data.identifier || snapshot.identifier,
          state_type_description: ((_b = saleNote.state_type) == null ? void 0 : _b.description) || data.state_type_description || snapshot.state_type_description,
          state_type_id: saleNote.state_type_id ?? data.state_type_id ?? snapshot.state_type_id,
          seller_name: data.seller_name || ((_c = saleNote.seller) == null ? void 0 : _c.name) || snapshot.seller_name,
          user_name: data.user_name || ((_d = saleNote.user) == null ? void 0 : _d.name) || snapshot.user_name,
          customer_name: data.customer_name || (customer == null ? void 0 : customer.name) || snapshot.customer_name,
          customer_number: data.customer_number || (customer == null ? void 0 : customer.number) || snapshot.customer_number,
          customer_telephone: data.customer_telephone || (customer == null ? void 0 : customer.telephone) || snapshot.customer_telephone,
          customer_email: data.customer_email || (customer == null ? void 0 : customer.email) || snapshot.customer_email,
          total_paid: data.total_paid ?? snapshot.total_paid,
          total_pending_paid: data.total_pending_paid ?? snapshot.total_pending_paid,
          payments: data.payments || saleNote.payments || [],
          items: saleNote.items || data.items || [],
          documents: data.documents || snapshot.documents || [],
          btn_generate: data.btn_generate !== void 0 ? data.btn_generate : snapshot.btn_generate,
          changed: data.changed !== void 0 ? data.changed : snapshot.changed,
          establishment: saleNote.establishment || data.establishment,
          payment_condition_id: saleNote.payment_condition_id || data.payment_condition_id,
          payment_method_type_id: saleNote.payment_method_type_id || data.payment_method_type_id,
          payment_method_type: saleNote.payment_method_type || data.payment_method_type,
          observation: saleNote.observation || data.observation
        };
      }).catch(() => {
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        if (!this.record) {
          this.$message.error("No se pudo cargar el detalle de la nota de venta.");
          this.visibleDrawer = false;
        }
      }).finally(() => {
        if (String(requestedId) === String(this.recordId)) {
          this.loading = false;
        }
      });
    },
    ensureTables() {
      if (this.tablesLoaded) {
        return Promise.resolve();
      }
      return this.$http.get(`/${this.resource}/tables`).then((response) => {
        var _a;
        this.paymentMethodTypes = ((_a = response.data) == null ? void 0 : _a.payment_method_types) || [];
        this.tablesLoaded = true;
      }).catch(() => {
        this.paymentMethodTypes = [];
        this.tablesLoaded = true;
      });
    },
    buildActionRow() {
      var _a, _b, _c, _d, _e, _f, _g, _h;
      return {
        id: (_a = this.record) == null ? void 0 : _a.id,
        state_type_id: (_b = this.record) == null ? void 0 : _b.state_type_id,
        state_type_description: ((_c = this.record) == null ? void 0 : _c.state_type_description) || ((_e = (_d = this.record) == null ? void 0 : _d.state_type) == null ? void 0 : _e.description) || "",
        documents: ((_f = this.record) == null ? void 0 : _f.documents) || [],
        btn_generate: (_g = this.record) == null ? void 0 : _g.btn_generate,
        changed: (_h = this.record) == null ? void 0 : _h.changed
      };
    },
    clickAnulate() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.id) || !this.canAnulate) {
        return;
      }
      this.voiding = true;
      this.anular(`/${this.resource}/anulate/${this.record.id}`).then(() => {
        this.visibleDrawer = false;
        this.$eventHub.$emit("reloadData");
      }).finally(() => {
        this.voiding = false;
      });
    },
    parseItemData(item) {
      if (!item) {
        return null;
      }
      if (typeof item === "string") {
        try {
          return JSON.parse(item);
        } catch (error) {
          return { description: item };
        }
      }
      return item;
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
      if (!value) {
        return "—";
      }
      const date = moment(value);
      return date.isValid() ? date.format("DD-MM-YYYY") : value;
    },
    handleClosed() {
      this.record = null;
      this.loading = false;
      this.voiding = false;
      this.activeTab = "products";
      this.$emit("update:initialRow", null);
    }
  }
};
var _sfc_render$3 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-drawer", { attrs: { "visible": _vm.visibleDrawer, "with-header": false, "size": "560px", "direction": "rtl", "custom-class": "detail-drawer sale-note-detail-drawer", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.visibleDrawer = $event;
  }, "closed": _vm.handleClosed } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "detail-drawer__inner sale-note-detail-drawer__inner" }, [_c("div", { staticClass: "theme-sidebar-header detail-drawer__header sale-note-detail-drawer__header" }, [_c("div", { staticClass: "detail-drawer__title sale-note-detail-drawer__title" }, [_c("h5", [_vm._v("Detalle de la nota de venta")]), _vm.record ? _c("small", [_vm._v(_vm._s(_vm.saleNoteIdentifier))]) : _vm._e()]), _c("a", { staticClass: "close-btn detail-drawer__close", attrs: { "href": "#", "aria-label": "Cerrar panel" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visibleDrawer = false;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])]), _vm.record ? [_c("div", { staticClass: "detail-drawer__status-bar sale-note-detail-drawer__status-bar" }, [_c("div", { staticClass: "d-flex align-items-center gap-2 flex-wrap" }, [_c("span", { staticClass: "badge", class: _vm.stateBadgeClass }, [_vm._v(" " + _vm._s(_vm.stateLabel) + " ")]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.issueDateLabel))])]), _c("small", { staticClass: "text-muted" }, [_vm._v("#" + _vm._s(_vm.record.id))])]), _c("div", { staticClass: "detail-drawer__body sale-note-detail-drawer__body" }, [_c("el-tabs", { model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "Productos", "name": "products" } }, [_c("div", { staticClass: "detail-drawer__section-card sale-note-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header sale-note-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Productos")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Detalle de ítems incluidos en la nota de venta")])]), _vm.lineItems.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table sale-note-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cant.")]), _c("th", { staticClass: "text-end" }, [_vm._v("P. unit.")]), _c("th", { staticClass: "text-end" }, [_vm._v("Subtotal")])])]), _c("tbody", _vm._l(_vm.lineItems, function(item, index2) {
    return _c("tr", { key: item.key || index2 }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(item.quantity))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.unit_price, false)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.subtotal, false)))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin productos registrados.")])])]), _c("el-tab-pane", { attrs: { "label": "Cliente", "name": "customer" } }, [_c("div", { staticClass: "detail-drawer__customer-section" }, [_c("div", { staticClass: "detail-drawer__customer-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Cliente")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Datos del cliente asociado a la nota de venta")])]), _c("div", { staticClass: "detail-drawer__customer-summary" }, [_c("div", { staticClass: "detail-drawer__customer-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(" " + _vm._s(_vm.customerInitials) + " ")]), _c("div", { staticClass: "detail-drawer__customer-identity" }, [_c("strong", { staticClass: "detail-drawer__customer-name" }, [_vm._v(_vm._s(_vm.customerName))]), _vm.customerDocumentTypeLabel ? _c("span", { staticClass: "detail-drawer__customer-badge", class: { "detail-drawer__customer-badge--warning": _vm.customerDocumentTypeIsWarning } }, [_vm.customerDocumentTypeIsWarning ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-alert-triangle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9v4" } }), _c("path", { attrs: { "d": "M10.363 3.591l-8.106 14.54a1.914 1.914 0 0 0 1.636 2.869h16.214a1.914 1.914 0 0 0 1.636 -2.869l-8.106 -14.54a1.914 1.914 0 0 0 -3.274 0z" } }), _c("path", { attrs: { "d": "M12 16h.01" } })]) : _vm._e(), _vm._v(" " + _vm._s(_vm.customerDocumentTypeLabel) + " ")]) : _vm._e()])]), _c("div", { staticClass: "detail-drawer__customer-grid" }, [_c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-id", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M9 10m-2 0a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M15 8l2 0" } }), _c("path", { attrs: { "d": "M15 12l2 0" } }), _c("path", { attrs: { "d": "M7 16l10 0" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Documento")]), _c("strong", [_vm._v(_vm._s(_vm.customerDocumentNumber))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-phone", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Teléfono")]), _c("strong", [_vm._v(_vm._s(_vm.customerTelephone || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Correo")]), _c("strong", [_vm._v(_vm._s(_vm.customerEmail || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-map-pin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M12.783 21.326a2 2 0 0 1 -2.196 -.426l-4.244 -4.243a8 8 0 1 1 13.657 -5.62" } }), _c("path", { attrs: { "d": "M15 19l2 2l4 -4" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Dirección")]), _c("strong", [_vm._v(_vm._s(_vm.customerAddress || "—"))])])])])])]), _c("el-tab-pane", { attrs: { "label": "Información operativa", "name": "operational" } }, [_c("div", { staticClass: "detail-drawer__operation-section" }, [_c("div", { staticClass: "detail-drawer__operation-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Información operativa")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Asignación comercial y origen del inventario")])]), _c("div", { staticClass: "detail-drawer__operation-seller" }, [_c("div", { staticClass: "detail-drawer__operation-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(" " + _vm._s(_vm.sellerInitials) + " ")]), _c("div", { staticClass: "detail-drawer__operation-seller-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Vendedor")]), _c("strong", [_vm._v(_vm._s(_vm.sellerLabel))])]), _vm.sellerAccountLabel ? _c("span", { staticClass: "detail-drawer__operation-badge" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shield", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 3c3.866 0 7 1.79 7 4v5c0 4.418 -3.134 8 -7 9c-3.866 -1 -7 -4.582 -7 -9v-5c0 -2.21 3.134 -4 7 -4z" } })]), _vm._v(" " + _vm._s(_vm.sellerAccountLabel) + " ")]) : _vm._e()]), _c("div", { staticClass: "detail-drawer__operation-flow" }, [_c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-store", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Establecimiento")]), _c("strong", [_vm._v(_vm._s(_vm.establishmentDisplayLabel))])])]), _c("span", { staticClass: "detail-drawer__operation-arrow", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-arrow-right", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l14 0" } }), _c("path", { attrs: { "d": "M13 18l6 -6" } }), _c("path", { attrs: { "d": "M13 6l6 6" } })])]), _c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-warehouse", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21v-13l9 -4l9 4v13" } }), _c("path", { attrs: { "d": "M13 13h4v8h-10v-6h6" } }), _c("path", { attrs: { "d": "M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Almacén / origen")]), _c("strong", [_vm._v(_vm._s(_vm.warehouseLabel))])])])]), _c("div", { staticClass: "detail-drawer__operation-note" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-info-circle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9h.01" } }), _c("path", { attrs: { "d": "M11 12h1v4h1" } }), _c("path", { attrs: { "d": "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0 -18" } })]), _c("span", [_vm._v(_vm._s(_vm.stockOriginNote))])]), _vm.record.observation ? _c("div", { staticClass: "detail-drawer__operation-note detail-drawer__operation-note--observation" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-message", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 9h8" } }), _c("path", { attrs: { "d": "M8 13h6" } }), _c("path", { attrs: { "d": "M9 18h-3a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-3l-3 3z" } })]), _c("span", [_vm._v(_vm._s(_vm.record.observation))])]) : _vm._e()])]), _c("el-tab-pane", { attrs: { "label": "Pagos y totales", "name": "totals" } }, [_c("div", { staticClass: "detail-drawer__totals-section" }, [_c("div", { staticClass: "detail-drawer__totals-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Pagos y totales")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Condiciones de pago e importes de la nota de venta")])]), _c("div", { staticClass: "detail-drawer__totals-summary" }, [_c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-currency-dollar", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M16.7 8a3 3 0 0 0 -2.7 -2h-4a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6h-4a3 3 0 0 1 -2.7 -2" } }), _c("path", { attrs: { "d": "M12 3v3m0 12v3" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Condición de pago")]), _c("strong", [_vm._v(_vm._s(_vm.paymentConditionLabel))])])]), _c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6m-6 0a6 3 0 1 0 12 0a6 3 0 1 0 -12 0" } }), _c("path", { attrs: { "d": "M6 6v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } }), _c("path", { attrs: { "d": "M6 12v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Moneda")]), _c("strong", [_vm._v(_vm._s(_vm.currencyLabel))])])])]), _c("div", { staticClass: "detail-drawer__totals-card" }, [_c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-receipt", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2z" } }), _c("path", { attrs: { "d": "M9 7l6 0" } }), _c("path", { attrs: { "d": "M9 11l6 0" } }), _c("path", { attrs: { "d": "M13 15l2 0" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("Op. gravada")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_taxed)))])]), _c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-percentage", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M7 7m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M6 18l12 -12" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("IGV (" + _vm._s(_vm.igvPercentage) + "%)")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_igv)))])]), _c("div", { staticClass: "detail-drawer__totals-row detail-drawer__totals-row--balance" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("Saldo pendiente")]), _c("span", { staticClass: "detail-drawer__totals-status", class: _vm.balanceIsPaid ? "detail-drawer__totals-status--paid" : "detail-drawer__totals-status--pending" }, [_vm.balanceIsPaid ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })]) : _vm._e(), _vm._v(" " + _vm._s(_vm.balanceStatusLabel) + " ")])]), _c("div", { staticClass: "detail-drawer__totals-total" }, [_c("span", [_vm._v("Total")]), _c("strong", [_c("small", [_vm._v(_vm._s(_vm.currencySymbol))]), _vm._v(" " + _vm._s(_vm.formatMoney(_vm.record.total, false)))])])])])])], 1)], 1), _c("div", { staticClass: "detail-drawer__footer detail-drawer__footer--actions detail-drawer__footer--wrap sale-note-detail-drawer__footer" }, [_vm.canAnulate ? _c("button", { staticClass: "btn btn-outline-danger btn-sm", attrs: { "type": "button", "disabled": _vm.voiding }, on: { "click": _vm.clickAnulate } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Anular nota de venta ")]) : _vm._e(), _vm.canPrint ? _c("button", { staticClass: "btn btn-outline-info btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("print", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-printer", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2" } }), _c("path", { attrs: { "d": "M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4" } }), _c("path", { attrs: { "d": "M7 15a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2l0 -4" } })]), _vm._v(" Imprimir ")]) : _vm._e(), _vm.canGenerateDocument ? _c("button", { staticClass: "btn btn-outline-secondary btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("generate-document", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-invoice", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M19 12v7a1.78 1.78 0 0 1 -3.1 1.4a1.65 1.65 0 0 0 -2.6 0a1.65 1.65 0 0 1 -2.6 0a1.65 1.65 0 0 0 -2.6 0a1.78 1.78 0 0 1 -3.1 -1.4v-14a2 2 0 0 1 2 -2h7l5 5v4.25" } })]), _vm._v(" Generar comprobante ")]) : _vm._e(), _vm.canEdit ? _c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("edit", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar nota de venta ")]) : _vm._e()])] : _vm._e()], 2)]);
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
const SaleNoteDetailDrawer = __component__$3.exports;
const _sfc_main$2 = {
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
      notes: [],
      errors: {},
      group_items_generate_document: false,
      sum_total: null
    };
  },
  methods: {
    getObjectForNote(data) {
      return {
        number_full: `${data.series}-${data.number}`,
        id: data.id,
        items: data.items
      };
    },
    onFetchNoteItems() {
      if (this.form.selecteds.length === 0) {
        this.$message({
          message: "Seleccione una o más notas de venta por favor",
          type: "warning"
        });
        return;
      }
      this.loading = true;
      if (this.group_items_generate_document) {
        const data = {
          notes_id: this.form.selecteds
        };
        this.$http.post("/sale-notes/items", data).then((response) => {
          const notes = [];
          this.notes.map((d) => {
            if (d.selected) {
              notes.push(this.getObjectForNote(d));
            }
          });
          const items = response.data.data;
          const data2 = [];
          let lots = [];
          items.map((i) => {
            const it = {
              id: i.item_id,
              quantity: 0,
              unit_price: i.unit_price
            };
            items.map((ite) => {
              if (ite.item_id === it.id) {
                it.quantity = it.quantity + parseFloat(ite.quantity);
              }
            });
            const itemIsDuplicated = data2.find((item) => item.id === it.id);
            if (itemIsDuplicated) {
              itemIsDuplicated.quantity = it.quantity;
            } else {
              data2.push(it);
            }
          });
          items.map((row) => {
            if (row.item.lots && row.item.lots.length > 0) {
              row.item.lots.map((lot) => {
                lots.push(lot);
              });
            }
          });
          const client = this.clients.find((c) => c.id === this.form.client_id);
          localStorage.setItem("client", JSON.stringify(client));
          localStorage.setItem("itemsForNotes", JSON.stringify(data2));
          localStorage.setItem("notes", JSON.stringify(notes));
          localStorage.setItem("lotsItems", JSON.stringify(lots));
          this.onClose();
          window.location.href = "/documents/create";
        }).catch((error) => console.error(error)).finally(() => this.loading = false);
      } else {
        this.processNotGroupItems();
      }
    },
    processNotGroupItems() {
      const data = {
        notes_id: this.form.selecteds,
        select_all: true
      };
      this.$http.post("/sale-notes/items", data).then((response) => {
        const notes = [];
        this.notes.map((d) => {
          if (d.selected) {
            notes.push(this.getObjectForNote(d));
          }
        });
        const items = response.data.data;
        const client = this.clients.find((c) => c.id === this.form.client_id);
        localStorage.setItem("client", JSON.stringify(client));
        localStorage.setItem("itemsNotGroupForNotes", JSON.stringify(items));
        localStorage.setItem("notes", JSON.stringify(notes));
        this.onClose();
        window.location.href = "/documents/create";
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onFillSelectedNotes() {
      this.form.selecteds = [];
      this.sum_total = 0;
      let total = 0;
      this.notes.map((d) => {
        if (d.selected) {
          total += d.total;
          this.form.selecteds.push(d.id);
        }
      });
      this.sum_total += Number(parseFloat(total).toFixed(2));
    },
    onFindNotes() {
      this.form.selecteds = [];
      this.loading = true;
      const params = this.form;
      this.$http.get(`/sale-notes/list-by-client`, { params }).then((response) => {
        this.notes = response.data.data.map((d) => {
          d.selected = false;
          d.items = d.items.map((item) => {
            return {
              id: item.id,
              item_id: item.item_id
            };
          });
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
      this.notes = [];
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
      this.getConfigGroupItems();
    },
    getConfigGroupItems() {
      this.$http.get("/sale-notes/config-group-items").then((response) => {
        this.group_items_generate_document = response.data.group_items_generate_document;
      });
    },
    onClose() {
      this.notes = [];
      this.$emit("update:show", false);
    }
  }
};
var _sfc_render$2 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "title": "Generar comprobante desde múltiples notas", "visible": _vm.show, "close-on-click-modal": false, "close-on-press-escape": false }, on: { "open": _vm.onOpened, "close": _vm.onClose } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-2" }, [_c("el-select", { attrs: { "disabled": _vm.loading }, on: { "click": _vm.onFetchClients }, model: { value: _vm.filter.type, callback: function($$v) {
    _vm.$set(_vm.filter, "type", $$v);
  }, expression: "filter.type" } }, [_c("el-option", { key: "document", attrs: { "value": "document", "label": "# de documento" } }), _c("el-option", { key: "name", attrs: { "value": "name", "label": "Nombres" } })], 1)], 1), _c("div", { staticClass: "col-3 form-group" }, [_c("el-select", { attrs: { "filterable": "", "remote": "", "reserve-keyword": "", "placeholder": "Ingrese uno más caracteres", "remote-method": _vm.onFindClients, "loading": _vm.loading }, model: { value: _vm.form.client_id, callback: function($$v) {
    _vm.$set(_vm.form, "client_id", $$v);
  }, expression: "form.client_id" } }, _vm._l(_vm.clients, function(item) {
    return _c("el-option", { key: item.id, attrs: { "label": item.name, "value": item.id } });
  }), 1)], 1), _c("div", { staticClass: "col-3 form-group" }, [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Inicio Fecha de emisión", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } })], 1), _c("div", { staticClass: "col-3 form-group" }, [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Final Fecha de emisión", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } })], 1), _c("div", { staticClass: "col-2 form-group" }, [_c("el-button", { staticClass: "w-100", attrs: { "type": "primary" }, on: { "click": _vm.onFindNotes } }, [_c("i", { staticClass: "fa fa-search" })])], 1)]), _vm.notes ? _c("div", { staticClass: "table-responsive pt-5" }, [_c("span", [_vm._v("Seleccione una o más notas de venta para poder continuar")]), _vm.errors.notes_id ? _c("div", { staticClass: "alert alert-warning", attrs: { "role": "alert" } }, [_vm._v(" " + _vm._s(_vm.errors.notes_id[0]) + " ")]) : _vm._e(), _c("table", { staticClass: "table table-hover table-stripe" }, [_c("thead", [_c("tr", [_c("th"), _c("th", [_vm._v("Nota")]), _c("th", [_vm._v("Fecha de emisión")]), _c("th", [_vm._v("Monto")])])]), _c("tbody", [_vm._l(_vm.notes, function(dis) {
    return _c("tr", { key: dis.id }, [_c("td", [_c("el-switch", { on: { "change": _vm.onFillSelectedNotes }, model: { value: dis.selected, callback: function($$v) {
      _vm.$set(dis, "selected", $$v);
    }, expression: "dis.selected" } })], 1), _c("td", [_c("span", [_vm._v(_vm._s(dis.series))]), _vm._v("- "), _c("span", [_vm._v(_vm._s(_vm._f("pad")(dis.number, 0, 3)))])]), _c("td", [_vm._v(_vm._s(_vm._f("toDate")(dis.date_of_issue)))]), _c("td", [_vm._v(_vm._s(dis.total))])]);
  }), _c("tr", [_c("td"), _c("td"), _c("td", [_vm._v("Total")]), _c("td", [_vm._v(_vm._s(this.sum_total))])])], 2)])]) : _vm._e(), _vm.notes ? _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "disabled": _vm.loading }, on: { "click": _vm.onClose } }, [_vm._v("Cerrar")]), _vm.form.selecteds.length > 0 ? _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading, "disabled": _vm.loading }, on: { "click": _vm.onFetchNoteItems } }, [_vm._v("Generar CPE")]) : _vm._e()], 1) : _vm._e()])], 1);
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
const ModalGenerateCPE = __component__$2.exports;
const dispatch_status_vue_vue_type_style_index_0_lang = "";
const _sfc_main$1 = {
  props: ["showDialog", "documentId", "typeUser", "statusDispatch"],
  mixins: [deletable],
  data() {
    return {
      title: null,
      resource: "sale-notes",
      records: [],
      loadingButton: true,
      showAddButton: true,
      document: {},
      selecteds: [],
      dispatch_active: false,
      options_status: [
        {
          description: "PARCIAL",
          value: "0",
          //segun estructura del campo
          label: "0"
        },
        {
          description: "ENTREGADO",
          value: "1",
          label: "1"
        }
      ]
    };
  },
  async created() {
    await this.initForm();
  },
  methods: {
    initForm() {
      this.records = [];
      this.showAddButton = true;
    },
    async getData() {
      this.initForm();
      await this.$http.get(`/${this.resource}/dispatch/${this.documentId}`).then((response) => {
        this.document = response.data;
        this.records = response.data.records;
        this.loadingButton = false;
        this.title = "Estado de despacho del comprobante: " + this.document.number_full;
      });
    },
    // async getDataNote(id) {
    //     //this.initForm();
    //     // dispatch sale notes
    //     await this.$http.get(`/${this.resource}/dispatch_note/${id}`) 
    //         .then(response => {
    //             this.checked_display = response.data.data[0]['status']
    //             if(this.checked_display!=null){
    //                 this.status_display = response.data.data[0]['status']? '1':'0'
    //             }else{
    //                 this.status_display = null
    //             }
    //         });
    //     this.$eventHub.$emit('reloadDataUnpaid')
    // },
    clickAddRow() {
      if (this.document.status_dispatch === "ENTREGADO") {
        return this.$message.error("No puede agregar despachos, el documento tiene estado ENTREGADO");
      }
      this.records.push({
        id: null,
        date_dispatch: hooks().format("YYYY/MM/DD"),
        time_dispatch: hooks().format("HH:mm:ss"),
        person_pick: null,
        person_dispatch: null,
        reference: null,
        errors: {},
        loading: false,
        status: "0"
      });
      this.showAddButton = false;
    },
    clickCancel(index2) {
      this.records.splice(index2, 1);
      this.showAddButton = true;
    },
    clickSubmit(index2) {
      let form = {
        id: this.records[index2].id,
        sale_note_id: this.documentId,
        date_dispatch: this.records[index2].date_dispatch,
        time_dispatch: this.records[index2].time_dispatch,
        person_pick: this.records[index2].person_pick,
        person_dispatch: this.records[index2].person_dispatch,
        reference: this.records[index2].reference,
        status: this.records[index2].status
      };
      this.$http.post(`/${this.resource}/dispatch`, form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.dispatch_active = true;
          this.getData();
          this.$eventHub.$emit("reloadData");
          this.showAddButton = true;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.records[index2].errors = error.response.data;
        } else {
          console.log(error);
        }
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.loadingButton = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/dispatch/delete/${id}`).then(
        () => {
          this.getData();
          this.$eventHub.$emit("reloadData");
        }
      );
    }
    // statusUpdate(value=null){
    //     if( this.selecteds.length==0){
    //         this.status_display=null
    //         if(!this.dispatch_active){
    //             this.status_display=null
    //             return this.$message.error('Debe crear un pedido');
    //         }
    //         return this.$message.error('Debe seleccionar un pedido');
    //     }
    //     let form = {
    //         sale_note_id: this.documentId,
    //         status_display:this.status_display==0?false:true,
    //         dispatch_id:this.selecteds[0],
    //     };
    //     console.log(this.selecteds[0])
    //     if (value==='initial') {
    //         form.status_display=null
    //         this.status_display=null
    //     }
    //     this.$http.post(`/${this.resource}/dispatch/statusUpdate`, form)
    //         .then(response => {
    //             if (response.data.success) {
    //                 this.$message.success(response.data.message);
    //                 //this.getData();
    //                 // this.initDocumentTypes()
    //                     this.$eventHub.$emit('reloadData')
    //                 this.showAddButton = true;
    //             } else {
    //                 this.$message.error(response.data.message);
    //             }
    //         })
    //         .catch(error => {
    //             if (error.response.status === 422) {
    //                 this.records[index].errors = error.response.data;
    //             } else {
    //                 console.log(error);
    //             }
    //         })
    // },
    // onFillSelectedDispatch() {
    //     this.selecteds = [];
    //     console.log(this.records)
    //     this.records.map((d) => {
    //         if (d.selected) {
    //                 this.selecteds.push(d.id);
    //                 this.getDataNote(d.id)
    //         }
    //         if(this.selecteds.length==2){
    //                 d.selected=false
    //                 return this.$message.error('Solo se puede seleccionar un pedido');
    //         }
    //     });
    //     console.log(this.selecteds.length)
    // },
  }
};
var _sfc_render$1 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "width": "65%", "close-on-click-modal": false, "close-on-press-escape": false }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("span", { staticClass: "d-flex justify-content-between h5 p-3", attrs: { "slot": "title" }, slot: "title" }, [_vm._v(" " + _vm._s(_vm.title) + " "), _vm.showAddButton ? _c("el-button", { attrs: { "type": "primary", "icon": "el-icon-plus", "loading": _vm.loadingButton }, on: { "click": _vm.clickAddRow } }, [_vm._v("Agregar Despacho")]) : _vm._e()], 1), _c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.records.length > 0 ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive table-sm" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Tipo de entrega")]), _c("th", [_vm._v("Fecha de despacho")]), _c("th", [_vm._v("Hora de despacho")]), _c("th", [_vm._v("Persona quien recogio")]), _c("th", [_vm._v("Referencia")]), _c("th", [_vm._v("Personal que despacho")]), _c("th")])]), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2 }, [row.id ? [_c("td", [_vm._v("DESPACHO-" + _vm._s(row.id))]), _c("td", [_vm._v(_vm._s(row.type == null ? "-" : row.type ? "Entregado" : "Parcial"))]), _c("td", [_vm._v(_vm._s(row.date_dispatch))]), _c("td", [_vm._v(_vm._s(row.time_dispatch))]), _c("td", [_vm._v(_vm._s(row.person_pick))]), _c("td", [_vm._v(_vm._s(row.reference))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(row.person_dispatch))]), _c("td", { staticClass: "series-table-actions text-end" }, [_vm.typeUser === "admin" ? _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()])] : [_c("td"), _c("td", [_c("el-select", { model: { value: row.status, callback: function($$v) {
      _vm.$set(row, "status", $$v);
    }, expression: "row.status" } }, _vm._l(_vm.options_status, function(option) {
      return _c("el-option", { key: option.value, attrs: { "value": option.value, "label": option.description } });
    }), 1)], 1), _c("td", [_vm._v(_vm._s(row.date_dispatch))]), _c("td", [_vm._v(_vm._s(row.time_dispatch) + " ")]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.person_dispatch } }, [_c("el-input", { model: { value: row.person_pick, callback: function($$v) {
      _vm.$set(row, "person_pick", $$v);
    }, expression: "row.person_pick" } }), row.errors.person_dispatch ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.person_dispatch[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.reference } }, [_c("el-input", { model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } }), row.errors.reference ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.reference[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.reference } }, [_c("el-input", { model: { value: row.person_dispatch, callback: function($$v) {
      _vm.$set(row, "person_dispatch", $$v);
    }, expression: "row.person_dispatch" } }), row.errors.reference ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.reference[0]) } }) : _vm._e()], 1)]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickSubmit(index2);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index2);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]], 2);
  }), 0)])])]) : _vm._e()])])]);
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
const SaleNoteDispatchStatus = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_b146bf0a_lang = "";
const _sfc_main = {
  props: ["soapCompany", "typeUser", "configuration"],
  mixins: [deletable],
  components: {
    DataTable,
    SaleNotePayments,
    SaleNotesOptions: SaleNoteOptions,
    SaleNoteGenerate,
    SaleNoteDetailDrawer,
    ModalGenerateCPE,
    UploadToOtherServer,
    SaleNoteDispatchStatus
  },
  computed: {
    ...mapState(["config"]),
    isNrus() {
      return !!(this.config && this.config.is_nrus || this.configuration && this.configuration.is_nrus);
    },
    orderedColumns() {
      const nrusHidden = ["total_exportation", "total_taxed", "total_igv"];
      return Object.entries(this.columns).filter(([key]) => !(this.isNrus && nrusHidden.includes(key))).map(([key, col]) => ({ key, ...col })).sort((a, b) => a.order - b.order);
    },
    tenantSelectableColumns() {
      return this.orderedColumns.filter((col) => col.key !== "personalized");
    }
  },
  data() {
    return {
      showModalGenerateCPE: false,
      showMigrateNv: false,
      resource: "sale-notes",
      showDialogPayments: false,
      showDialogOptions: false,
      showDialogGenerate: false,
      showDialogDispatch: false,
      saleNotesNewId: null,
      recordId: null,
      statusDispatch: null,
      columns: {
        seller_name: { title: "Vendedor", visible: false, order: 0 },
        source_module: { title: "Origen", visible: false, order: 1 },
        date_of_issue: { title: "Fecha Emisión", visible: true, order: 2 },
        date_payment: { title: "Fecha de pago", visible: false, order: 3 },
        customer: { title: "Cliente", visible: true, order: 4 },
        full_number: { title: "Nota de Venta", visible: true, order: 5 },
        state_type: { title: "Estado", visible: true, order: 6 },
        exchange_rate_sale: { title: "Tipo de cambio", visible: false, order: 7 },
        currency_type: { title: "Moneda", visible: true, order: 8 },
        due_date: { title: "Fecha de Vencimiento", visible: false, order: 9 },
        total_exportation: { title: "T.Exportación", visible: false, order: 10 },
        total_free: { title: "T.Gratuito", visible: false, order: 11 },
        total_unaffected: { title: "T.Inafecto", visible: false, order: 12 },
        total_exonerated: { title: "T.Exonerado", visible: false, order: 13 },
        total_taxed: { title: "T.Gravado", visible: false, order: 14 },
        total_igv: { title: "T.IGV", visible: false, order: 15 },
        total: { title: "Total", visible: true, order: 16 },
        total_paid: { title: "Pagado", visible: false, order: 17 },
        total_pending_paid: { title: "Por pagar", visible: false, order: 18 },
        documents: { title: "Comprobantes", visible: true, order: 19 },
        payment_status: { title: "Estado pago", visible: true, order: 20 },
        purchase_order: { title: "Orden de compra", visible: true, order: 21 },
        payments: { title: "Pagos", visible: true, order: 22 },
        download: { title: "Descarga", visible: true, order: 23 },
        personalized: { title: "Personalizados", visible: true, order: 24 },
        recurrence: { title: "Recurrencia", visible: false, order: 25 },
        region: { title: "Region", visible: false, order: 26 },
        dispatch_status: { title: "Estado de despacho", visible: false, order: 27 },
        type_period: { title: "Tipo Periodo", visible: true, order: 28 },
        quantity_period: { title: "Cantidad Periodo", visible: true, order: 29 },
        paid: { title: "Estado de Pago", visible: false, order: 30 },
        license_plate: { title: "Placa", visible: true, order: 31 },
        actions: { title: "Acciones", visible: true, order: 32 }
      },
      customFieldColumns: [],
      savedCustomFieldVisibilities: {},
      decimal_quantity: 2,
      showDetailDrawer: false,
      detailRecordId: null,
      detailInitialRow: null
      // showDialogDeleteRelationInvoice: false,
      // dataDeleteRelation: {
      //     documents: {},
      //     id: ''
      // }
    };
  },
  async created() {
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
    this.loadDecimalQuantity();
    await this.getColumnsToShow();
    this.loadCustomFieldsColumns();
  },
  filters: {
    period(name) {
      let res = "";
      switch (name) {
        case "month":
          res = "Mensual";
          break;
        case "year":
          res = "Anual";
          break;
      }
      return res;
    }
  },
  methods: {
    loadDecimalQuantity() {
      this.$http ? this.$http.get("/configurations/record").then((response) => {
        if (response.data && response.data.data && response.data.data.decimal_quantity) {
          this.decimal_quantity = response.data.data.decimal_quantity;
        }
      }) : window.axios && window.axios.get("/configurations/record").then((response) => {
        if (response.data && response.data.data && response.data.data.decimal_quantity) {
          this.decimal_quantity = response.data.data.decimal_quantity;
        }
      });
    },
    formatDecimal(value) {
      if (value === void 0 || value === null || value === "")
        return "";
      let cleanValue = value;
      if (typeof cleanValue === "string") {
        cleanValue = cleanValue.replace(/,/g, "").trim();
      }
      if (isNaN(Number(cleanValue)))
        return "";
      const num = Number(cleanValue);
      return num.toLocaleString("en-US", { minimumFractionDigits: this.decimal_quantity, maximumFractionDigits: this.decimal_quantity });
    },
    formatDate(date) {
      if (!date)
        return null;
      return moment(date).format("DD-MM-YYYY");
    },
    ...mapActions(["loadConfiguration"]),
    getColumnsToShow(updated) {
      const columnsPayload = {};
      Object.keys(this.columns).forEach((key) => {
        columnsPayload[key] = { title: this.columns[key].title, visible: this.columns[key].visible, order: this.columns[key].order };
      });
      if (updated !== void 0 && columnsPayload.personalized) {
        const fields = {};
        this.customFieldColumns.forEach((field) => {
          fields[field.slug] = field.visible;
        });
        columnsPayload.personalized.fields = fields;
      }
      return this.$http.post("/validate_columns", {
        columns: columnsPayload,
        report: "sale_notes_index",
        updated: updated !== void 0
      }).then((response) => {
        if (updated === void 0) {
          let currentCols = response.data.columns;
          if (currentCols !== void 0) {
            Object.keys(currentCols).forEach((key) => {
              if (this.columns[key] !== void 0) {
                this.columns[key].visible = currentCols[key].visible;
                if (currentCols[key].order !== void 0) {
                  this.columns[key].order = currentCols[key].order;
                }
              }
            });
            if (currentCols.personalized && currentCols.personalized.fields) {
              this.savedCustomFieldVisibilities = currentCols.personalized.fields;
            }
          } else {
            this.$http.get("/column-visibility/sale_notes").then((res) => {
              if (res.data.success && res.data.data) {
                Object.keys(res.data.data).forEach((key) => {
                  if (this.columns[key] !== void 0) {
                    this.columns[key].visible = res.data.data[key].visible;
                    if (res.data.data[key].order !== void 0) {
                      this.columns[key].order = res.data.data[key].order;
                    }
                  }
                });
                if (res.data.data.personalized && res.data.data.personalized.fields) {
                  this.savedCustomFieldVisibilities = res.data.data.personalized.fields;
                }
              }
            }).catch(() => {
            });
          }
        }
      }).catch((error) => {
        console.error(error);
      });
    },
    async loadCustomFieldsColumns() {
      try {
        const response = await this.$http.get(
          "/configurations/custom-fields/sale-notes"
        );
        const defaultVisible = this.columns.personalized ? this.columns.personalized.visible : true;
        this.customFieldColumns = (response.data.data || []).map((field) => {
          const savedVisible = this.savedCustomFieldVisibilities[field.slug];
          return {
            ...field,
            visible: savedVisible !== void 0 ? savedVisible : defaultVisible
          };
        });
      } catch (error) {
        console.error("Error cargando columnas de campos personalizados:", error);
        this.customFieldColumns = [];
      }
    },
    updateCustomFieldColumns() {
      this.getColumnsToShow(1);
    },
    isEditableCustomField(field) {
      return [
        "text",
        "number",
        "textarea",
        "select",
        "checkbox",
        "date"
      ].includes(field.type);
    },
    normalizeOptions(options) {
      if (!options)
        return [];
      if (Array.isArray(options)) {
        if (options.length === 1 && typeof options[0] === "string" && options[0].includes(",")) {
          return options[0].split(",").map((opt) => opt.trim()).filter((opt) => opt.length > 0);
        }
        return options;
      }
      if (typeof options === "string") {
        return options.split(/[,\n]/).map((opt) => opt.trim()).filter((opt) => opt.length > 0);
      }
      return [];
    },
    ensureCustomFieldsData(row, field = null) {
      if (!row.custom_fields_data || typeof row.custom_fields_data !== "object") {
        this.$set(row, "custom_fields_data", {});
      }
      if (field && field.type === "checkbox" && row.custom_fields_data[field.slug] === void 0) {
        this.$set(row.custom_fields_data, field.slug, []);
      }
      return row.custom_fields_data;
    },
    saveCustomFieldValue(row, field) {
      this.ensureCustomFieldsData(row, field);
      if (field.type === "checkbox" && !Array.isArray(row.custom_fields_data[field.slug])) {
        this.$set(row.custom_fields_data, field.slug, []);
      }
      this.$http.post("/sale-notes/custom-fields/update", {
        id: row.id,
        custom_fields_data: row.custom_fields_data
      }).then((response) => {
        if (response.data.success) {
          if (response.data.data !== void 0) {
            this.$set(row, "custom_fields_data", response.data.data);
          }
          this.$message.success("Campo personalizado actualizado correctamente.");
        }
      }).catch((error) => {
        console.error("Error guardando campo personalizado:", error);
        this.$message.error("No se pudo actualizar el campo personalizado.");
      });
    },
    formatCustomFieldValue(value) {
      if (value === null || value === void 0 || value === "") {
        return "";
      }
      if (Array.isArray(value)) {
        return value.join(", ");
      }
      if (typeof value === "object") {
        return JSON.stringify(value);
      }
      return value;
    },
    duplicate(id) {
      this.$confirm(
        "¿Estás seguro que quieres realizar la duplicidad de la nota de venta?",
        "Confirmar Duplicidad",
        {
          confirmButtonText: "Sí",
          cancelButtonText: "Cancelar",
          type: "warning"
        }
      ).then(() => {
        this.$http.post(`${this.resource}/duplicate`, { id }).then((response) => {
          if (response.data.success) {
            this.$message.success(
              "Se guardaron los cambios correctamente."
            );
            this.$eventHub.$emit("reloadData");
          } else {
            this.$message.error(response.data.message || "No se guardaron los cambios");
          }
        }).catch((error) => {
        });
        this.$eventHub.$emit("reloadData");
      }).catch(() => {
      });
    },
    onOpenModalGenerateCPE() {
      this.showModalGenerateCPE = true;
    },
    onOpenModalMigrateNv() {
      this.showMigrateNv = true;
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
    openPrintFromDrawer(recordId) {
      this.clickOptions(recordId);
    },
    openGenerateFromDrawer(recordId) {
      this.showDetailDrawer = false;
      this.clickGenerate(recordId);
    },
    canEditSaleNote(row) {
      return row.btn_generate && String(row.state_type_id) !== "11" && this.typeUser !== "seller";
    },
    canAnulateSaleNote(row) {
      return String(row.state_type_id) !== "11";
    },
    canGenerateSaleNoteDocument(row) {
      return !row.changed && String(row.state_type_id) !== "11" && this.soapCompany !== "03";
    },
    clickDownload(external_id) {
      window.open(
        `/sale-notes/downloadExternal/${external_id}`,
        "_blank"
      );
    },
    clickOptions(recordId) {
      this.saleNotesNewId = recordId;
      this.showDialogOptions = true;
    },
    sendToServer(recordId) {
      this.$http.post("/sale-notes/UpToOther", { sale_note_id: recordId }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response !== void 0 && error.response.status !== void 0 && error.response.status.errors !== void 0 && error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
      });
    },
    clickGenerate(recordId) {
      this.recordId = recordId;
      this.showDialogGenerate = true;
    },
    clickPayment(recordId) {
      this.recordId = recordId;
      this.showDialogPayments = true;
    },
    clickCreate(id = "") {
      location.href = `/${this.resource}/create/${id}`;
    },
    changeConcurrency(row) {
      this.$http.post(`/${this.resource}/enabled-concurrency`, row).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
      });
    },
    clickVoided(id) {
      this.anular(`/${this.resource}/anulate/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickDispatchStatus(recordId, status) {
      this.recordId = recordId;
      this.showDialogDispatch = true;
      this.statusDispatch = status;
    },
    // deleteRelationInvoice(saleNote) {
    //     this.dataDeleteRelation.documents = saleNote.documents
    //     this.dataDeleteRelation.id = saleNote.id
    //     this.showDialogDeleteRelationInvoice = true
    // },
    sendDeleteRelationInvoice(id) {
      this.$http.post(`${this.resource}/delete-relation-invoice`, { id }).then((response) => {
        if (response.data.success) {
          this.$message.success(
            "Se ha eliminado el comprobante relacionado correctamente."
          );
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
        console.log(error);
      });
      this.$eventHub.$emit("reloadData");
    }
  }
};
var _sfc_render = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "sale_notes" }, [_c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/sale-notes" } }, [_c("svg", { staticClass: "feather feather-file-text", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" } }), _c("polyline", { attrs: { "points": "14 2 14 8 20 8" } }), _c("line", { attrs: { "x1": "16", "y1": "13", "x2": "8", "y2": "13" } }), _c("line", { attrs: { "x1": "16", "y1": "17", "x2": "8", "y2": "17" } }), _c("polyline", { attrs: { "points": "10 9 9 9 8 9" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")]), _c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.onOpenModalGenerateCPE.apply(null, arguments);
  } } }, [_vm._v("Generar comprobante desde múltiples Notas")]), _vm.config.send_data_to_other_server === true ? _c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.onOpenModalMigrateNv.apply(null, arguments);
  } } }, [_vm._v("Migrar Datos")]) : _vm._e()])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { staticStyle: { "min-width": "220px" }, attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("div", { staticStyle: { "max-height": "520px", "overflow-y": "auto" } }, [_vm.customFieldColumns.length > 0 ? _c("div", { staticClass: "px-3 py-2 bg-light border-bottom" }, [_c("strong", [_vm._v("Campos personalizados")])]) : _vm._e(), _vm._l(_vm.customFieldColumns, function(field) {
    return _c("el-dropdown-item", { key: `custom-field-${field.id}` }, [_c("el-checkbox", { on: { "change": function($event) {
      return _vm.updateCustomFieldColumns();
    } }, model: { value: field.visible, callback: function($$v) {
      _vm.$set(field, "visible", $$v);
    }, expression: "field.visible" } }, [_vm._v(_vm._s(field.name))])], 1);
  }), _vm.customFieldColumns.length > 0 ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), _c("el-dropdown-item", { attrs: { "disabled": "" } }, [_c("strong", [_vm._v("Seleccionar columnas")])]), _vm._l(_vm.tenantSelectableColumns, function(col) {
    return _c("el-dropdown-item", { key: col.key }, [_c("el-checkbox", { on: { "change": function($event) {
      return _vm.getColumnsToShow(1);
    } }, model: { value: _vm.columns[col.key].visible, callback: function($$v) {
      _vm.$set(_vm.columns[col.key], "visible", $$v);
    }, expression: "columns[col.key].visible" } }, [_vm._v(_vm._s(col.title))])], 1);
  })], 2)])], 1)], 1), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { anulate_color: row.state_type_id === "11" } }, [_vm._l(_vm.orderedColumns, function(col) {
      return [col.visible && col.key === "seller_name" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.seller_name))]) : _vm._e(), col.visible && col.key === "source_module" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.source_module_description))]) : _vm._e(), col.visible && col.key === "date_of_issue" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(_vm._f("toDate")(row.date_of_issue)))]) : _vm._e(), col.visible && col.key === "date_payment" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(_vm._f("toDate")(row.date_of_payment)))]) : _vm._e(), col.visible && col.key === "customer" ? _c("td", { key: col.key }, [_c("span", { attrs: { "role": "button", "tabindex": "0" }, on: { "keyup": function($event) {
        if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
          return null;
        $event.preventDefault();
        return _vm.clickDetail(row);
      } } }, [_vm._v(_vm._s(row.customer_name))]), _c("br"), _c("small", { staticClass: "text-muted", domProps: { "textContent": _vm._s(row.customer_number) } })]) : _vm._e(), col.visible && col.key === "full_number" ? _c("td", { key: col.key }, [_c("span", { staticClass: "customer-link", on: { "click": function($event) {
        return _vm.clickDetail(row);
      } } }, [_vm._v(" " + _vm._s(row.full_number) + " ")])]) : _vm._e(), col.visible && col.key === "state_type" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.state_type_description))]) : _vm._e(), col.visible && col.key === "exchange_rate_sale" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.exchange_rate_sale))]) : _vm._e(), col.visible && col.key === "currency_type" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.currency_type_id))]) : _vm._e(), col.visible && col.key === "due_date" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(_vm._f("toDate")(row.due_date)))]) : _vm._e(), col.visible && col.key === "total_exportation" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exportation)))]) : _vm._e(), col.visible && col.key === "total_free" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_free)))]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_unaffected)))]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exonerated)))]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_taxed)))]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_igv)))]) : _vm._e(), col.visible && col.key === "total" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total)))]) : _vm._e(), col.visible && col.key === "total_paid" ? _c("td", { key: col.key, staticClass: "text-center text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_paid)))]) : _vm._e(), col.visible && col.key === "total_pending_paid" ? _c("td", { key: col.key, staticClass: "text-center text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_pending_paid)))]) : _vm._e(), col.visible && col.key === "documents" ? _c("td", { key: col.key }, _vm._l(row.documents, function(document, i) {
        return _c("label", { key: i, staticClass: "d-block", domProps: { "textContent": _vm._s(document.number_full) } });
      }), 0) : _vm._e(), col.visible && col.key === "payment_status" ? _c("td", { key: col.key, staticClass: "text-center" }, [row.state_type_id === "11" ? [_c("span", { staticClass: "badge text-white bg-danger" }, [_vm._v(_vm._s(row.state_type_description))])] : [_c("span", { staticClass: "badge text-white", class: { "bg-success": row.total_canceled, "bg-warning": !row.total_canceled } }, [_vm._v(_vm._s(row.total_canceled ? "Pagado" : "Pendiente"))])]], 2) : _vm._e(), col.visible && col.key === "purchase_order" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.purchase_order))]) : _vm._e(), col.visible && col.key === "payments" ? _c("td", { key: col.key, staticClass: "text-center", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad", staticStyle: { "min-width": "41px" }, attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickPayment(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 15h-3a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v3" } }), _c("path", { attrs: { "d": "M7 10a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1l0 -8" } }), _c("path", { attrs: { "d": "M12 14a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } })])])]) : _vm._e(), col.visible && col.key === "download" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickDownload(row.external_id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-type-pdf", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4" } }), _c("path", { attrs: { "d": "M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6" } }), _c("path", { attrs: { "d": "M17 18h2" } }), _c("path", { attrs: { "d": "M20 15h-3v6" } }), _c("path", { attrs: { "d": "M11 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1" } })])])]) : _vm._e(), col.key === "personalized" ? [_vm._l(_vm.customFieldColumns, function(field) {
        return [field.visible ? _c("td", { key: `cf-data-${field.id}`, staticClass: "text-start", on: { "click": function($event) {
          $event.stopPropagation();
        } } }, [_vm.isEditableCustomField(field) ? [field.type === "text" ? [_c("el-input", { attrs: { "size": "small", "placeholder": field.name }, on: { "blur": function($event) {
          return _vm.saveCustomFieldValue(row, field);
        } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
          _vm.$set(row.custom_fields_data, field.slug, $$v);
        }, expression: "row.custom_fields_data[field.slug]" } })] : field.type === "number" ? [_c("el-input", { attrs: { "type": "number", "size": "small", "placeholder": field.name }, on: { "blur": function($event) {
          return _vm.saveCustomFieldValue(row, field);
        } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
          _vm.$set(row.custom_fields_data, field.slug, _vm._n($$v));
        }, expression: "row.custom_fields_data[field.slug]" } })] : field.type === "textarea" ? [_c("el-input", { attrs: { "type": "textarea", "rows": 2, "size": "small", "placeholder": field.name }, on: { "blur": function($event) {
          return _vm.saveCustomFieldValue(row, field);
        } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
          _vm.$set(row.custom_fields_data, field.slug, $$v);
        }, expression: "row.custom_fields_data[field.slug]" } })] : field.type === "select" ? [_c("el-select", { attrs: { "size": "small", "clearable": "", "placeholder": field.name }, on: { "change": function($event) {
          return _vm.saveCustomFieldValue(row, field);
        } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
          _vm.$set(row.custom_fields_data, field.slug, $$v);
        }, expression: "row.custom_fields_data[field.slug]" } }, _vm._l(_vm.normalizeOptions(field.options), function(option) {
          return _c("el-option", { key: option, attrs: { "label": option, "value": option } });
        }), 1)] : field.type === "checkbox" ? [_c("el-checkbox-group", { on: { "change": function($event) {
          return _vm.saveCustomFieldValue(row, field);
        } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
          _vm.$set(row.custom_fields_data, field.slug, $$v);
        }, expression: "row.custom_fields_data[field.slug]" } }, _vm._l(_vm.normalizeOptions(field.options), function(option) {
          return _c("el-checkbox", { key: option, attrs: { "label": option, "value": option } }, [_vm._v(_vm._s(option))]);
        }), 1)] : field.type === "date" ? [_c("el-date-picker", { attrs: { "type": "date", "format": "yyyy-MM-dd", "value-format": "yyyy-MM-dd", "size": "small", "placeholder": field.name }, on: { "change": function($event) {
          return _vm.saveCustomFieldValue(row, field);
        } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
          _vm.$set(row.custom_fields_data, field.slug, $$v);
        }, expression: "row.custom_fields_data[field.slug]" } })] : [_vm._v(_vm._s(_vm.formatCustomFieldValue(row.custom_fields_data[field.slug])))]] : [_vm._v(_vm._s(_vm.formatCustomFieldValue(row.custom_fields_data[field.slug])))]], 2) : _vm._e()];
      })] : _vm._e(), col.visible && col.key === "recurrence" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [row.type_period && row.quantity_period > 0 ? [_c("el-switch", { attrs: { "disabled": row.apply_concurrency, "active-text": "Si", "inactive-text": "No" }, on: { "change": function($event) {
        return _vm.changeConcurrency(row);
      } }, model: { value: row.enabled_concurrency, callback: function($$v) {
        _vm.$set(row, "enabled_concurrency", $$v);
      }, expression: "row.enabled_concurrency" } })] : _vm._e()], 2) : _vm._e(), col.visible && col.key === "region" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.customer_region))]) : _vm._e(), col.visible && col.key === "dispatch_status" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [row.status_dispatch === "ENTREGADO" ? [_c("button", { staticClass: "btn btn-xs btn-success", staticStyle: { "min-width": "41px" }, attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickDispatchStatus(row.id, false);
      } } }, [_vm._v(_vm._s(row.status_dispatch))])] : _vm._e(), row.status_dispatch === "PENDIENTE" ? [_c("button", { staticClass: "btn btn-xs btn-danger", staticStyle: { "min-width": "41px" }, attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickDispatchStatus(row.id, true);
      } } }, [_vm._v(_vm._s(row.status_dispatch))])] : _vm._e(), row.status_dispatch === "PARCIAL" ? [_c("button", { staticClass: "btn btn-xs btn-warning", staticStyle: { "min-width": "41px" }, attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickDispatchStatus(row.id, true);
      } } }, [_vm._v(_vm._s(row.status_dispatch))])] : _vm._e()], 2) : _vm._e(), col.visible && col.key === "type_period" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(_vm._f("period")(row.type_period)))]) : _vm._e(), col.visible && col.key === "quantity_period" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.quantity_period))]) : _vm._e(), col.visible && col.key === "paid" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.paid ? "Pagado" : "Pendiente"))]) : _vm._e(), col.visible && col.key === "license_plate" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.license_plate))]) : _vm._e(), col.visible && col.key === "actions" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("el-dropdown", { attrs: { "trigger": "click", "size": "small" } }, [_c("el-button", { staticClass: "btn-dropdown" }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickDetail(row);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]), _vm._v(" Ver detalle ")]), _c("el-dropdown-item", { attrs: { "divided": "" } }), row.btn_generate && row.state_type_id != "11" && _vm.typeUser != "seller" ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickCreate(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), !row.changed && row.state_type_id != "11" && _vm.soapCompany != "03" ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickGenerate(row.id);
      } } }, [_c("svg", { staticClass: "me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M19 12v7a1.78 1.78 0 0 1 -3.1 1.4a1.65 1.65 0 0 0 -2.6 0a1.65 1.65 0 0 1 -2.6 0a1.65 1.65 0 0 0 -2.6 0a1.78 1.78 0 0 1 -3.1 -1.4v-14a2 2 0 0 1 2 -2h7l5 5v4.25" } })]), _vm._v(" Generar comprobante ")]) : _vm._e(), !_vm.isNrus ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), row.changed && !_vm.isNrus ? _vm._l(row.documents, function(document, i) {
        return _c("el-dropdown-item", { key: i }, [_c("a", { staticStyle: { "text-decoration": "none", "color": "inherit" }, attrs: { "href": `/dispatches/create/${document.id}` } }, [_c("svg", { staticClass: "me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M19 12v7a1.78 1.78 0 0 1 -3.1 1.4a1.65 1.65 0 0 0 -2.6 0a1.65 1.65 0 0 1 -2.6 0a1.65 1.65 0 0 0 -2.6 0a1.78 1.78 0 0 1 -3.1 -1.4v-14a2 2 0 0 1 2 -2h7l5 5v4.25" } })]), _vm._v(" Generar guía desde CPE ")])]);
      }) : _vm._e(), !_vm.isNrus ? _c("el-dropdown-item", [_c("a", { staticStyle: { "text-decoration": "none", "color": "inherit" }, attrs: { "href": `/dispatches/create_new/sale_note/${row.id}` } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } })]), _vm._v(" Generar guía ")])]) : _vm._e(), _c("el-dropdown-item", { attrs: { "divided": "" } }), row.state_type_id != "11" ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickOptions(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-printer me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2" } }), _c("path", { attrs: { "d": "M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4" } }), _c("path", { attrs: { "d": "M7 13m0 2a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2z" } })]), _vm._v(" Imprimir ")]) : _vm._e(), _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.duplicate(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-copy me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z" } }), _c("path", { attrs: { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" } })]), _vm._v(" Duplicar nota de venta ")]), row.state_type_id != "11" && row.send_other_server === true ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.sendToServer(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-server-2 me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M3 12m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M7 8l0 .01" } }), _c("path", { attrs: { "d": "M7 16l0 .01" } }), _c("path", { attrs: { "d": "M11 8h6" } }), _c("path", { attrs: { "d": "M11 16h6" } })]), _vm._v(" Enviar a otro servidor ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "divided": "" } }), _vm.configuration.delete_relation_note_to_invoice && row.documents.length > 0 ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", nativeOn: { "click": function($event) {
        return _vm.sendDeleteRelationInvoice(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar factura relacionada ")]) : _vm._e(), row.state_type_id != "11" ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", nativeOn: { "click": function($event) {
        return _vm.clickVoided(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-x me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M10 10l4 4m0 -4l-4 4" } })]), _vm._v(" Anular ")]) : _vm._e()], 2)], 1)], 1) : _vm._e()];
    })], 2);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_vm._l(_vm.orderedColumns, function(col) {
    return [col.visible && col.key === "seller_name" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Vendedor")]) : _vm._e(), col.visible && col.key === "source_module" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Origen")]) : _vm._e(), col.visible && col.key === "date_of_issue" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Fecha Emisión")]) : _vm._e(), col.visible && col.key === "date_payment" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Fecha de pago")]) : _vm._e(), col.visible && col.key === "customer" ? _c("th", { key: col.key }, [_vm._v("Cliente")]) : _vm._e(), col.visible && col.key === "full_number" ? _c("th", { key: col.key }, [_vm._v("Nota de Venta")]) : _vm._e(), col.visible && col.key === "state_type" ? _c("th", { key: col.key }, [_vm._v("Estado")]) : _vm._e(), col.visible && col.key === "exchange_rate_sale" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.C.")]) : _vm._e(), col.visible && col.key === "currency_type" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Moneda")]) : _vm._e(), col.visible && col.key === "due_date" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("F. Vencimiento")]) : _vm._e(), col.visible && col.key === "total_exportation" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exportación")]) : _vm._e(), col.visible && col.key === "total_free" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gratuito")]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Inafecta")]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exonerado")]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gravado")]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Igv")]) : _vm._e(), col.visible && col.key === "total" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Total")]) : _vm._e(), col.visible && col.key === "total_paid" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Pagado")]) : _vm._e(), col.visible && col.key === "total_pending_paid" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Por pagar")]) : _vm._e(), col.visible && col.key === "documents" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Comprobantes")]) : _vm._e(), col.visible && col.key === "payment_status" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Estado pago")]) : _vm._e(), col.visible && col.key === "purchase_order" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Orden de compra")]) : _vm._e(), col.visible && col.key === "payments" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Pagos")]) : _vm._e(), col.visible && col.key === "download" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Descarga")]) : _vm._e(), col.key === "personalized" ? [_vm._l(_vm.customFieldColumns, function(field) {
      return [field.visible ? _c("th", { key: `cf-head-${field.id}`, staticClass: "text-start", staticStyle: { "min-width": "120px" } }, [_vm._v(_vm._s(field.name))]) : _vm._e()];
    })] : _vm._e(), col.visible && col.key === "recurrence" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Recurrencia")]) : _vm._e(), col.visible && col.key === "region" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Region")]) : _vm._e(), col.visible && col.key === "dispatch_status" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Estado de despacho")]) : _vm._e(), col.visible && col.key === "type_period" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Tipo Periodo")]) : _vm._e(), col.visible && col.key === "quantity_period" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Cantidad Periodo")]) : _vm._e(), col.visible && col.key === "paid" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Estado de Pago")]) : _vm._e(), col.visible && col.key === "license_plate" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Placa")]) : _vm._e(), col.visible && col.key === "actions" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Acciones")]) : _vm._e()];
  })], 2)])], 1)]), _c("sale-note-payments", { attrs: { "showDialog": _vm.showDialogPayments, "documentId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogPayments = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogPayments = $event;
  } } }), _c("sale-notes-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.saleNotesNewId, "showClose": true, "configuration": _vm.config }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } }), _c("sale-note-generate", { attrs: { "show": _vm.showDialogGenerate, "recordId": _vm.recordId, "showGenerate": true, "showClose": false }, on: { "update:show": function($event) {
    _vm.showDialogGenerate = $event;
  } } }), _c("ModalGenerateCPE", { attrs: { "show": _vm.showModalGenerateCPE }, on: { "update:show": function($event) {
    _vm.showModalGenerateCPE = $event;
  } } }), _c("UploadToOtherServer", { attrs: { "configuration": _vm.config, "showMigrate": _vm.showMigrateNv }, on: { "update:showMigrate": function($event) {
    _vm.showMigrateNv = $event;
  }, "update:show-migrate": function($event) {
    _vm.showMigrateNv = $event;
  } } }), _c("sale-note-dispatch-status", { attrs: { "showDialog": _vm.showDialogDispatch, "documentId": _vm.recordId, "statusDispatch": _vm.statusDispatch, "typeUser": _vm.typeUser }, on: { "update:showDialog": function($event) {
    _vm.showDialogDispatch = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDispatch = $event;
  } } }), _c("sale-note-detail-drawer", { attrs: { "showDrawer": _vm.showDetailDrawer, "recordId": _vm.detailRecordId, "initialRow": _vm.detailInitialRow, "resource": _vm.resource, "canEditRow": _vm.canEditSaleNote, "canAnulateRow": _vm.canAnulateSaleNote, "canGenerateRow": _vm.canGenerateSaleNoteDocument }, on: { "update:showDrawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:show-drawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:initialRow": function($event) {
    _vm.detailInitialRow = $event;
  }, "update:initial-row": function($event) {
    _vm.detailInitialRow = $event;
  }, "edit": _vm.openEditFromDrawer, "print": _vm.openPrintFromDrawer, "generate-document": _vm.openGenerateFromDrawer } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Notas de Venta")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "b146bf0a",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
