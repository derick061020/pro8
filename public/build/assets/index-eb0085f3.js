import PersonForm from "./form-d777553e.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { q as queryString } from "./base-f17dfd72.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { c as columnVisibility } from "./column-visibility-8b525c63.js";
import "./vuex-5d38ee4a.js";
import "./index-2203e924.js";
import "./functions-0f200c6c.js";
import "./functions-fb58c2e1.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-9013fab9.js";
const _sfc_main$3 = {
  props: ["showDialog", "type"],
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      titleDialog: null,
      resource: "persons",
      errors: {},
      form: {}
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        file: null
      };
    },
    create() {
      if (this.type === "customers") {
        this.titleDialog = "Importar Clientes";
      }
      if (this.type === "suppliers") {
        this.titleDialog = "Importar Proveedores";
      }
    },
    async submit() {
      this.loading_submit = true;
      await this.$refs.upload.submit();
      this.loading_submit = false;
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.$eventHub.$emit("reloadData");
        this.$refs.upload.clearFiles();
        this.close();
      } else {
        this.$message({ message: response.message, type: "error" });
      }
    },
    errorUpload(response) {
      console.log(response);
    }
  }
};
var _sfc_render$3 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import", attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("a", { attrs: { "href": "/formats/persons.xlsx", "target": "_new" } }, [_vm._v("Descargar formato")])]), _c("div", { staticClass: "col-md-12 mt-4" }, [_c("div", { staticClass: "form-group text-center", class: { "has-danger": _vm.errors.file } }, [_c("el-upload", { ref: "upload", attrs: { "headers": _vm.headers, "data": { "type": _vm.type }, "action": "/persons/import", "show-file-list": true, "auto-upload": false, "multiple": false, "on-error": _vm.errorUpload, "limit": 1, "on-success": _vm.successUpload } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccione un archivo (xlsx)")])], 1), _vm.errors.file ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.file[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Procesar")])], 1)]);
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
const PersonsImport = __component__$3.exports;
const _sfc_main$2 = {
  props: [
    "showDialog",
    "type"
  ],
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      resource: "persons",
      errors: {},
      sellers: [],
      form: {},
      title: "",
      pickerOptionsMonths: {
        disabledDate: (time) => {
          time = moment(time).format("YYYY-MM");
          return this.form.month_start > time;
        }
      }
    };
  },
  created() {
    this.title = this.type == "customers" ? "Exportar Clientes" : "Exportar Proveedores";
    this.initForm();
  },
  mounted() {
    this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.sellers = response.data.sellers;
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        period: "month",
        month_start: moment().format("YYYY-MM"),
        month_end: moment().format("YYYY-MM")
      };
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    changeDisabledMonths() {
      if (this.form.month_end < this.form.month_start) {
        this.form.month_end = this.form.month_start;
      }
    },
    changePeriod() {
      if (this.form.period === "between_months") {
        this.form.month_start = moment().startOf("year").format("YYYY-MM");
        this.form.month_end = moment().endOf("year").format("YYYY-MM");
      }
    },
    submit() {
      this.loading_submit = true;
      let query = queryString.stringify({
        ...this.form
      });
      window.open(`/${this.resource}/${this.type}/exportation/?${query}`, "_blank");
      this.loading_submit = false;
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$2 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import", attrs: { "title": _vm.title, "visible": _vm.showDialog }, on: { "close": _vm.close } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Periodo")]), _c("el-select", { on: { "change": _vm.changePeriod }, model: { value: _vm.form.period, callback: function($$v) {
    _vm.$set(_vm.form, "period", $$v);
  }, expression: "form.period" } }, [_c("el-option", { key: "all", attrs: { "value": "all", "label": "Todos" } }), _c("el-option", { key: "month", attrs: { "value": "month", "label": "Por mes" } }), _c("el-option", { key: "between_months", attrs: { "value": "between_months", "label": "Entre meses" } }), _c("el-option", { key: "seller", attrs: { "value": "seller", "label": "Vendedor" } })], 1)], 1), _vm.form.period === "month" || _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes de")]), _c("el-date-picker", { attrs: { "type": "month", "value-format": "yyyy-MM", "format": "MM/yyyy", "clearable": false }, on: { "change": _vm.changeDisabledMonths }, model: { value: _vm.form.month_start, callback: function($$v) {
    _vm.$set(_vm.form, "month_start", $$v);
  }, expression: "form.month_start" } })], 1)] : _vm._e(), _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes al")]), _c("el-date-picker", { attrs: { "type": "month", "picker-options": _vm.pickerOptionsMonths, "value-format": "yyyy-MM", "format": "MM/yyyy", "clearable": false }, model: { value: _vm.form.month_end, callback: function($$v) {
    _vm.$set(_vm.form, "month_end", $$v);
  }, expression: "form.month_end" } })], 1)] : _vm._e(), _vm.form.period === "seller" && _vm.sellers && _vm.sellers.length > 0 ? [_c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.seller_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Vendedor ")]), _c("el-select", { attrs: { "clearable": "" }, model: { value: _vm.form.seller_id, callback: function($$v) {
    _vm.$set(_vm.form, "seller_id", $$v);
  }, expression: "form.seller_id" } }, _vm._l(_vm.sellers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } }, [_vm._v(_vm._s(option.name) + " ")]);
  }), 1)], 1)])] : _vm._e()], 2)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Procesar")])], 1)]);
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
const PersonsExport = __component__$2.exports;
const detailDrawer_vue_vue_type_style_index_0_scoped_c7e87bc3_lang = "";
const _sfc_main$1 = {
  props: {
    showDrawer: {
      type: Boolean,
      default: false
    },
    recordId: {
      type: [Number, String],
      default: null
    },
    type: {
      type: String,
      default: "customers"
    },
    typeUser: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      loading: false,
      loadingDocuments: false,
      loadingMetrics: false,
      toggling: false,
      deleting: false,
      record: null,
      documents: [],
      metrics: {
        totalOrders: 0,
        orderForms: 0,
        documents: 0,
        balance: 0
      },
      pointsSummary: this.emptyPointsSummary(),
      activeTab: "general",
      documentsLoaded: false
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
    showPoints() {
      return this.type === "customers" && this.pointsSummary.enabled && !this.isVariousClientsRecord;
    },
    metricColumnClass() {
      return this.showPoints ? "col-4" : "col-6";
    },
    entityLabel() {
      return this.type === "customers" ? "Detalle del cliente" : "Detalle del proveedor";
    },
    entityShortLabel() {
      return this.type === "customers" ? "cliente" : "proveedor";
    },
    entityTypeBadgeLabel() {
      return this.type === "customers" ? "Cliente" : "Proveedor";
    },
    personIsEnabled() {
      var _a, _b, _c;
      return ((_a = this.record) == null ? void 0 : _a.enabled) === true || ((_b = this.record) == null ? void 0 : _b.enabled) === 1 || ((_c = this.record) == null ? void 0 : _c.enabled) === "1";
    },
    isVariousClientsRecord() {
      const record = this.record;
      if (!record || this.type !== "customers") {
        return false;
      }
      return String(record.identity_document_type_id) === "0" && String(record.number) === "99999999";
    },
    personInitials() {
      var _a;
      const words = String(((_a = this.record) == null ? void 0 : _a.name) || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        return "PE";
      }
      const initials = words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[words.length - 1][0]}`;
      return initials.toUpperCase();
    },
    personDocumentNumber() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.number) || "—";
    },
    personDocumentTypeLabel() {
      var _a;
      const type = (_a = this.record) == null ? void 0 : _a.document_type;
      if (type && typeof type === "object") {
        return type.description || type.name || null;
      }
      return type || null;
    },
    personDocument() {
      var _a, _b;
      const number = ((_a = this.record) == null ? void 0 : _a.number) || null;
      const type = ((_b = this.record) == null ? void 0 : _b.document_type) || null;
      if (number && type) {
        return `${number} (${type})`;
      }
      if (number) {
        return number;
      }
      return "—";
    },
    locationDepartment() {
      var _a, _b;
      return ((_b = (_a = this.record) == null ? void 0 : _a.department) == null ? void 0 : _b.description) || "—";
    },
    locationProvince() {
      var _a, _b;
      return ((_b = (_a = this.record) == null ? void 0 : _a.province) == null ? void 0 : _b.description) || "—";
    },
    locationDistrict() {
      var _a, _b;
      return ((_b = (_a = this.record) == null ? void 0 : _a.district) == null ? void 0 : _b.description) || "—";
    },
    contactDisplay() {
      var _a;
      return this.parseContact((_a = this.record) == null ? void 0 : _a.contact);
    },
    contactDisplayLabel() {
      if (!this.contactDisplay) {
        return "—";
      }
      return [this.contactDisplay.full_name, this.contactDisplay.phone].filter(Boolean).join(" · ");
    },
    hasGeneralAdditionalData() {
      var _a, _b, _c;
      return Boolean(
        ((_a = this.record) == null ? void 0 : _a.trade_name) || ((_b = this.record) == null ? void 0 : _b.person_type) || this.contactDisplay || ((_c = this.record) == null ? void 0 : _c.website)
      );
    },
    hasCommercialData() {
      if (!this.record) {
        return false;
      }
      return Boolean(
        this.record.seller && this.record.seller.name || this.record.zone || this.record.credit_days || this.record.observation
      );
    },
    secondaryAddresses() {
      if (!this.record || !Array.isArray(this.record.addresses)) {
        return [];
      }
      return this.record.addresses;
    },
    locationMapQuery() {
      if (!this.record) {
        return "";
      }
      const parts = [
        this.record.address,
        this.locationDistrict !== "—" ? this.locationDistrict : null,
        this.locationProvince !== "—" ? this.locationProvince : null,
        this.locationDepartment !== "—" ? this.locationDepartment : null
      ].filter((part) => part && String(part).trim() !== "");
      return parts.length ? [...parts, "Perú"].join(", ") : "";
    },
    mapEmbedUrl() {
      if (this.locationMapQuery) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(this.locationMapQuery)}&z=15&output=embed`;
      }
      return "https://maps.google.com/maps?q=Lima,Peru&z=12&output=embed";
    },
    historyItems() {
      if (!this.record) {
        return [];
      }
      const items = [];
      if (this.record.created_at) {
        items.push({
          date: this.formatDateTime(this.record.created_at),
          label: `${this.entityShortLabel.charAt(0).toUpperCase()}${this.entityShortLabel.slice(1)} registrado`,
          detail: null,
          sort: new Date(this.record.created_at).getTime()
        });
      }
      if (this.record.updated_at && this.record.updated_at !== this.record.created_at) {
        items.push({
          date: this.formatDateTime(this.record.updated_at),
          label: "Datos actualizados",
          detail: null,
          sort: new Date(this.record.updated_at).getTime()
        });
      }
      this.documents.forEach((doc) => {
        items.push({
          date: doc.date_of_issue,
          label: `Comprobante ${doc.number}`,
          detail: `${doc.document_type_description} · ${doc.state_type_description}`,
          sort: this.parseDocumentDate(doc.date_of_issue)
        });
      });
      return items.sort((a, b) => b.sort - a.sort);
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
      this.activeTab = "general";
      this.documents = [];
      this.documentsLoaded = false;
      this.loadingMetrics = this.type === "customers";
      this.metrics = {
        totalOrders: 0,
        orderForms: 0,
        documents: 0,
        balance: 0
      };
      this.pointsSummary = this.emptyPointsSummary();
      this.loadRecord();
    },
    handleTabClick(tab) {
      if (tab.name === "documents" && !this.documentsLoaded) {
        this.loadDocuments();
      }
    },
    loadRecord() {
      this.loading = true;
      this.$http.get(`/persons/record/${this.recordId}`).then((response) => {
        this.record = response.data.data || response.data;
        if (this.type === "customers") {
          this.loadMetrics();
          this.loadPointsSummary();
        }
      }).catch(() => {
        this.$message.error("No se pudo cargar el detalle del cliente.");
        this.visibleDrawer = false;
      }).finally(() => {
        this.loading = false;
      });
    },
    async loadMetrics() {
      const customerId = this.recordId;
      if (!customerId || this.type !== "customers") {
        this.loadingMetrics = false;
        return;
      }
      this.loadingMetrics = true;
      let documentsRes = 0;
      let orderFormsRes = 0;
      let balance = 0;
      try {
        documentsRes = await this.fetchPaginatedTotal("/documents/records", {
          customer_id: customerId
        });
      } catch (error) {
        documentsRes = 0;
      }
      if (customerId !== this.recordId) {
        this.loadingMetrics = false;
        return;
      }
      try {
        orderFormsRes = await this.fetchPaginatedTotal("/order-forms/records", {
          column: "customer_id",
          value: customerId
        });
      } catch (error) {
        orderFormsRes = 0;
      }
      if (customerId !== this.recordId) {
        this.loadingMetrics = false;
        return;
      }
      try {
        balance = await this.fetchCustomerBalance(customerId);
      } catch (error) {
        balance = 0;
      }
      if (customerId !== this.recordId) {
        this.loadingMetrics = false;
        return;
      }
      this.metrics.documents = documentsRes;
      this.metrics.orderForms = orderFormsRes;
      this.metrics.totalOrders = documentsRes + orderFormsRes;
      this.metrics.balance = balance;
      this.loadingMetrics = false;
    },
    loadPointsSummary() {
      const customerId = this.recordId;
      this.$http.get(`/persons/points-summary/${customerId}`).then((response) => {
        if (customerId === this.recordId) {
          this.pointsSummary = { ...this.emptyPointsSummary(), ...response.data };
        }
      }).catch(() => {
        this.pointsSummary = this.emptyPointsSummary();
      });
    },
    emptyPointsSummary() {
      return {
        enabled: false,
        earned: 0,
        earned_sales: 0,
        redeemed: 0,
        redeemed_amount: 0,
        redeemed_sales: 0,
        balance: 0,
        balance_amount: 0
      };
    },
    formatPoints(value) {
      return Number(value || 0).toLocaleString("es-PE", {
        maximumFractionDigits: 2
      });
    },
    async fetchPaginatedTotal(url, params = {}) {
      var _a;
      const response = await this.$http.get(url, { params: { ...params, page: 1 } });
      return Number(((_a = response.data.meta) == null ? void 0 : _a.total) || 0);
    },
    async fetchCustomerBalance(customerId = this.recordId) {
      var _a;
      let balance = 0;
      let page = 1;
      let lastPage = 1;
      do {
        const response = await this.$http.get("/finances/unpaid/records", {
          params: {
            customer_id: customerId,
            stablishmentUnpaidAll: 1,
            page
          }
        });
        const rows = response.data.data || [];
        balance += rows.reduce((sum, row) => sum + parseFloat(row.total_to_pay || 0), 0);
        lastPage = Number(((_a = response.data.meta) == null ? void 0 : _a.last_page) || 1);
        page += 1;
      } while (page <= lastPage);
      return balance;
    },
    openUnpaidModule() {
      window.location.href = "/finances/unpaid";
    },
    loadDocuments() {
      if (!this.recordId || this.type !== "customers") {
        this.documentsLoaded = true;
        return;
      }
      this.loadingDocuments = true;
      this.$http.get("/documents/records", {
        params: {
          customer_id: this.recordId,
          page: 1
        }
      }).then((response) => {
        this.documents = (response.data.data || []).slice(0, 10);
        this.documentsLoaded = true;
      }).catch(() => {
        this.documents = [];
        this.documentsLoaded = true;
      }).finally(() => {
        this.loadingDocuments = false;
      });
    },
    toggleEnabled(value) {
      const previous = !value;
      const applyChange = () => {
        this.toggling = true;
        this.$http.get(`/persons/enabled/${value ? 1 : 0}/${this.record.id}`).then((response) => {
          if (response.data.success) {
            this.$message.success(response.data.message);
            this.$eventHub.$emit("reloadData");
            return;
          }
          this.record.enabled = previous;
          this.$message.error(response.data.message || "No se pudo actualizar el estado.");
        }).catch(() => {
          this.record.enabled = previous;
          this.$message.error("No se pudo actualizar el estado.");
        }).finally(() => {
          this.toggling = false;
        });
      };
      if (!value) {
        this.$confirm(
          `¿Desea inhabilitar este ${this.entityShortLabel}?`,
          "Inhabilitar",
          {
            confirmButtonText: "Inhabilitar",
            cancelButtonText: "Cancelar",
            type: "warning"
          }
        ).then(() => applyChange()).catch(() => {
          this.record.enabled = previous;
        });
        return;
      }
      applyChange();
    },
    clickDelete() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.id)) {
        return;
      }
      this.deleting = true;
      this.$confirm("¿Desea eliminar el registro?", "Eliminar", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => this.$http.delete(`/persons/${this.record.id}`)).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.visibleDrawer = false;
          this.$eventHub.$emit("reloadData");
          return;
        }
        this.$message.error(response.data.message);
      }).catch((error) => {
        var _a2;
        if (error === "cancel" || error === "close") {
          return;
        }
        if (((_a2 = error.response) == null ? void 0 : _a2.status) === 500) {
          this.$message.error("Error al intentar eliminar");
        }
      }).finally(() => {
        this.deleting = false;
      });
    },
    formatAmount(value) {
      const amount = Number(value || 0);
      return amount.toLocaleString("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    },
    parseContact(contact) {
      if (contact === null || contact === void 0 || contact === "") {
        return null;
      }
      let data = contact;
      if (typeof contact === "string") {
        const trimmed = contact.trim();
        if (!trimmed || trimmed === "null") {
          return null;
        }
        try {
          data = JSON.parse(trimmed);
        } catch (error) {
          return { full_name: trimmed, phone: null };
        }
      }
      if (typeof data !== "object" || data === null) {
        return null;
      }
      const fullName = data.full_name ?? data.fullName ?? null;
      const phone = data.phone ?? data.telephone ?? null;
      const hasValue = (value) => value !== null && value !== void 0 && String(value).trim() !== "";
      if (!hasValue(fullName) && !hasValue(phone)) {
        return null;
      }
      return {
        full_name: hasValue(fullName) ? String(fullName).trim() : null,
        phone: hasValue(phone) ? String(phone).trim() : null
      };
    },
    secondaryAddressContact(address) {
      return [
        (address == null ? void 0 : address.phone) ? `Tel: ${address.phone}` : null,
        (address == null ? void 0 : address.email) ? `Email: ${address.email}` : null
      ].filter(Boolean).join(" · ");
    },
    formatDateTime(value) {
      if (!value) {
        return "—";
      }
      const date = new Date(value.replace(" ", "T"));
      if (Number.isNaN(date.getTime())) {
        return value;
      }
      return date.toLocaleString("es-PE", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
    },
    parseDocumentDate(value) {
      if (!value) {
        return 0;
      }
      const parts = value.split("-");
      if (parts.length === 3) {
        return (/* @__PURE__ */ new Date(`${parts[2]}-${parts[1]}-${parts[0]}`)).getTime();
      }
      return 0;
    },
    handleClosed() {
      this.record = null;
      this.documents = [];
      this.documentsLoaded = false;
      this.loadingMetrics = false;
      this.activeTab = "general";
      this.metrics = {
        totalOrders: 0,
        orderForms: 0,
        documents: 0,
        balance: 0
      };
      this.pointsSummary = this.emptyPointsSummary();
    }
  }
};
var _sfc_render$1 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-drawer", { attrs: { "visible": _vm.visibleDrawer, "with-header": false, "size": "560px", "direction": "rtl", "custom-class": "detail-drawer person-detail-drawer", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.visibleDrawer = $event;
  }, "closed": _vm.handleClosed } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "detail-drawer__inner person-detail-drawer__inner" }, [_c("div", { staticClass: "theme-sidebar-header detail-drawer__header person-detail-drawer__header" }, [_c("div", { staticClass: "detail-drawer__title person-detail-drawer__title" }, [_c("h5", [_vm._v(_vm._s(_vm.entityLabel))]), _vm.record ? _c("small", [_vm._v(_vm._s(_vm.record.name))]) : _vm._e()]), _c("a", { staticClass: "close-btn detail-drawer__close", attrs: { "href": "#", "aria-label": "Cerrar panel" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visibleDrawer = false;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])]), _vm.record ? [_c("div", { staticClass: "detail-drawer__status-bar person-detail-drawer__status-bar" }, [_c("div", { staticClass: "d-flex align-items-center gap-2 flex-wrap" }, [_c("span", { staticClass: "badge badge-info" }, [_vm._v(_vm._s(_vm.entityTypeBadgeLabel))]), _vm.record.enabled !== void 0 && _vm.record.enabled !== null ? _c("span", { staticClass: "badge", class: _vm.personIsEnabled ? "badge-success" : "badge-danger" }, [_vm._v(" " + _vm._s(_vm.personIsEnabled ? "Habilitado" : "Inhabilitado") + " ")]) : _vm._e()]), _c("small", { staticClass: "text-muted" }, [_vm._v("#" + _vm._s(_vm.record.id))])]), _vm.type === "customers" ? _c("div", { staticClass: "person-detail-drawer__metrics" }, [_c("div", { staticClass: "row g-2" }, [_c("div", { class: _vm.metricColumnClass }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingMetrics, expression: "loadingMetrics" }], staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label" }, [_vm._v("Total Pedidos")])]), _c("div", { staticClass: "shad-kpi-value" }, [_vm._v(_vm._s(_vm.metrics.totalOrders))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm.metrics.orderForms > 0 ? _c("span", [_vm._v(_vm._s(_vm.metrics.orderForms) + " pedidos")]) : _vm._e(), _vm.metrics.orderForms > 0 && _vm.metrics.documents > 0 ? _c("span", [_vm._v(" · ")]) : _vm._e(), _vm.metrics.documents > 0 ? _c("span", [_vm._v(_vm._s(_vm.metrics.documents) + " comprobantes")]) : _vm._e(), _vm.metrics.totalOrders === 0 ? _c("span", [_vm._v("Sin operaciones registradas")]) : _vm._e()])])]), _c("div", { class: _vm.metricColumnClass }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingMetrics, expression: "loadingMetrics" }], staticClass: "shad-kpi shad-kpi-danger" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label" }, [_vm._v("Balance (Saldo)")]), _vm.metrics.balance > 0 ? _c("button", { staticClass: "person-detail-drawer__metric-action", attrs: { "type": "button", "title": "Gestionar cuenta por cobrar" }, on: { "click": _vm.openUnpaidModule } }, [_c("i", { staticClass: "el-icon-edit-outline" })]) : _vm._e()]), _c("div", { staticClass: "shad-kpi-value" }, [_vm._v("S/ " + _vm._s(_vm.formatAmount(_vm.metrics.balance)))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm.metrics.balance > 0 ? _c("span", { staticClass: "shad-kpi-red" }, [_vm._v("Cuenta por cobrar pendiente")]) : _c("span", { staticClass: "shad-kpi-green" }, [_vm._v("Sin saldo pendiente")])])])]), _vm.showPoints ? _c("div", { class: _vm.metricColumnClass }, [_c("div", { staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label" }, [_vm._v("Puntos disponibles")])]), _c("div", { staticClass: "shad-kpi-value shad-kpi-primary" }, [_vm._v(_vm._s(_vm.formatPoints(_vm.pointsSummary.balance)))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm._v("Equivalen a S/ " + _vm._s(_vm.formatAmount(_vm.pointsSummary.balance_amount)))])])]) : _vm._e()])]) : _vm._e(), _c("div", { staticClass: "detail-drawer__body person-detail-drawer__body" }, [_c("el-tabs", { on: { "tab-click": _vm.handleTabClick }, model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "General", "name": "general" } }, [_c("div", { staticClass: "detail-drawer__customer-section" }, [_c("div", { staticClass: "detail-drawer__customer-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Identificación")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Datos principales del " + _vm._s(_vm.entityShortLabel))])]), _c("div", { staticClass: "detail-drawer__customer-summary" }, [_c("div", { staticClass: "detail-drawer__customer-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(_vm._s(_vm.personInitials))]), _c("div", { staticClass: "detail-drawer__customer-identity" }, [_c("strong", { staticClass: "detail-drawer__customer-name" }, [_vm._v(_vm._s(_vm.record.name || "—"))]), _vm.personDocumentTypeLabel ? _c("span", { staticClass: "detail-drawer__customer-badge" }, [_vm._v(_vm._s(_vm.personDocumentTypeLabel))]) : _vm._e()])]), _c("div", { staticClass: "detail-drawer__customer-grid" }, [_c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-id", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M9 10m-2 0a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M15 8l2 0" } }), _c("path", { attrs: { "d": "M15 12l2 0" } }), _c("path", { attrs: { "d": "M7 16l10 0" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Documento")]), _c("strong", [_vm._v(_vm._s(_vm.personDocumentNumber))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-hash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 9l14 0" } }), _c("path", { attrs: { "d": "M5 15l14 0" } }), _c("path", { attrs: { "d": "M11 4l-2 16" } }), _c("path", { attrs: { "d": "M17 4l-2 16" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Código interno")]), _c("strong", [_vm._v(_vm._s(_vm.record.internal_code || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Correo")]), _c("strong", [_vm._v(_vm._s(_vm.record.email || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-phone", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Teléfono")]), _c("strong", [_vm._v(_vm._s(_vm.record.telephone || "—"))])])])])]), _vm.hasGeneralAdditionalData ? _c("div", { staticClass: "detail-drawer__details-section mt-3" }, [_c("div", { staticClass: "detail-drawer__details-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Contacto adicional")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Información complementaria y canales de contacto")])]), _c("div", { staticClass: "detail-drawer__details-grid" }, [_vm.record.trade_name ? _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Nombre comercial")]), _c("strong", [_vm._v(_vm._s(_vm.record.trade_name))])]) : _vm._e(), _vm.record.person_type ? _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Tipo de cliente")]), _c("strong", [_vm._v(_vm._s(_vm.record.person_type))])]) : _vm._e(), _vm.contactDisplay ? _c("div", { staticClass: "detail-drawer__details-card detail-drawer__details-card--wide" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Persona de contacto")]), _c("strong", [_vm._v(_vm._s(_vm.contactDisplayLabel))])]) : _vm._e(), _vm.record.website ? _c("div", { staticClass: "detail-drawer__details-card detail-drawer__details-card--wide" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Sitio web")]), _c("strong", [_vm._v(_vm._s(_vm.record.website))])]) : _vm._e()])]) : _vm._e(), _c("div", { staticClass: "detail-drawer__details-section mt-3" }, [_c("div", { staticClass: "detail-drawer__details-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Comercial")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Asignación comercial y condiciones")])]), _vm.hasCommercialData ? _c("div", { staticClass: "detail-drawer__details-grid" }, [_vm.record.seller && _vm.record.seller.name ? _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Vendedor")]), _c("strong", [_vm._v(_vm._s(_vm.record.seller.name))])]) : _vm._e(), _vm.record.zone ? _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Zona")]), _c("strong", [_vm._v(_vm._s(_vm.record.zone.name || "—"))])]) : _vm._e(), _vm.record.credit_days ? _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Días de crédito")]), _c("strong", [_vm._v(_vm._s(_vm.record.credit_days))])]) : _vm._e(), _vm.record.observation ? _c("div", { staticClass: "detail-drawer__details-card detail-drawer__details-card--wide detail-drawer__details-card--notice" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Observaciones")]), _c("p", [_vm._v(_vm._s(_vm.record.observation))])]) : _vm._e()]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin datos comerciales adicionales.")])])]), _c("el-tab-pane", { attrs: { "label": "Ubicación", "name": "location" } }, [_vm.locationMapQuery ? _c("div", { staticClass: "detail-drawer__section-card person-detail-drawer__section-card person-detail-drawer__map-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header person-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Mapa")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Ubicación geográfica del " + _vm._s(_vm.entityShortLabel))])]), _c("div", { staticClass: "person-detail-drawer__map-wrap" }, [_c("iframe", { key: _vm.mapEmbedUrl, staticClass: "person-detail-drawer__map", attrs: { "src": _vm.mapEmbedUrl, "loading": "lazy", "referrerpolicy": "no-referrer-when-downgrade", "allowfullscreen": "", "title": "Mapa de ubicación" } })])]) : _vm._e(), _c("div", { staticClass: "detail-drawer__details-section" }, [_c("div", { staticClass: "detail-drawer__details-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Dirección principal")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Ubigeo y domicilio fiscal")])]), _c("div", { staticClass: "detail-drawer__details-grid" }, [_c("div", { staticClass: "detail-drawer__details-card detail-drawer__details-card--wide" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Dirección")]), _c("strong", [_vm._v(_vm._s(_vm.record.address || "—"))])]), _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Departamento")]), _c("strong", [_vm._v(_vm._s(_vm.locationDepartment))])]), _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Provincia")]), _c("strong", [_vm._v(_vm._s(_vm.locationProvince))])]), _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Distrito")]), _c("strong", [_vm._v(_vm._s(_vm.locationDistrict))])]), _vm.record.state ? _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Estado contribuyente")]), _c("strong", [_vm._v(_vm._s(_vm.record.state))])]) : _vm._e(), _vm.record.condition ? _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Condición")]), _c("strong", [_vm._v(_vm._s(_vm.record.condition))])]) : _vm._e()])]), _vm.secondaryAddresses.length ? [_c("div", { staticClass: "detail-drawer__details-section mt-3" }, [_c("div", { staticClass: "detail-drawer__details-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Direcciones adicionales")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Otros domicilios registrados")])]), _c("div", { staticClass: "detail-drawer__details-grid" }, _vm._l(_vm.secondaryAddresses, function(address, index2) {
    return _c("div", { key: address.id || index2, staticClass: "detail-drawer__details-card detail-drawer__details-card--wide" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Dirección " + _vm._s(index2 + 1)), address.main ? _c("span", [_vm._v(" · Principal")]) : _vm._e()]), _c("strong", [_vm._v(_vm._s(address.address || "—"))]), address.phone || address.email ? _c("p", [_vm._v(_vm._s(_vm.secondaryAddressContact(address)))]) : _vm._e()]);
  }), 0)])] : !_vm.record.address ? _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v(" No hay direcciones registradas. ")]) : _vm._e()], 2), _c("el-tab-pane", { attrs: { "label": "Documentos", "name": "documents" } }, [_c("div", { staticClass: "detail-drawer__section-card person-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header person-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Comprobantes asociados")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Últimos documentos emitidos a este " + _vm._s(_vm.entityShortLabel))])]), _vm.type !== "customers" ? _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Los comprobantes de venta se registran únicamente para clientes.")]) : _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingDocuments, expression: "loadingDocuments" }] }, [_vm.documents.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Fecha")]), _c("th", [_vm._v("Comprobante")]), _c("th", { staticClass: "text-end" }, [_vm._v("Total")])])]), _c("tbody", _vm._l(_vm.documents, function(doc) {
    return _c("tr", { key: doc.id }, [_c("td", [_vm._v(_vm._s(doc.date_of_issue))]), _c("td", [_c("span", { staticClass: "d-block" }, [_vm._v(_vm._s(doc.number))]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(doc.document_type_description))])]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(doc.currency_type_id) + " " + _vm._s(_vm.formatAmount(doc.total)) + " ")])]);
  }), 0)])]) : !_vm.loadingDocuments ? _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("No se encontraron comprobantes para este " + _vm._s(_vm.entityShortLabel) + ".")]) : _vm._e()])])]), _c("el-tab-pane", { attrs: { "label": "Historial", "name": "history" } }, [_c("div", { staticClass: "detail-drawer__section-card person-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header person-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Historial")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Actividad reciente del " + _vm._s(_vm.entityShortLabel))])]), _vm.historyItems.length ? _c("ul", { staticClass: "person-detail-drawer__history" }, _vm._l(_vm.historyItems, function(item, index2) {
    return _c("li", { key: index2 }, [_c("span", { staticClass: "person-detail-drawer__history-date" }, [_vm._v(_vm._s(item.date))]), _c("span", { staticClass: "person-detail-drawer__history-label" }, [_vm._v(_vm._s(item.label))]), item.detail ? _c("small", { staticClass: "text-muted d-block" }, [_vm._v(_vm._s(item.detail))]) : _vm._e()]);
  }), 0) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin actividad registrada.")])])]), _vm.showPoints ? _c("el-tab-pane", { attrs: { "label": "Puntos", "name": "points" } }, [_c("div", { staticClass: "detail-drawer__section-card person-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header person-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Puntos")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Resumen de los puntos del " + _vm._s(_vm.entityShortLabel))])]), _c("div", { staticClass: "row g-2" }, [_c("div", { staticClass: "col-4" }, [_c("div", { staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label person-detail-drawer__points-label" }, [_vm._v("Acumulados")])]), _c("div", { staticClass: "shad-kpi-value person-detail-drawer__points-value shad-kpi-green" }, [_vm._v("+" + _vm._s(_vm.formatPoints(_vm.pointsSummary.earned)))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm._v("En " + _vm._s(_vm.pointsSummary.earned_sales) + " " + _vm._s(_vm.pointsSummary.earned_sales === 1 ? "compra" : "compras"))])])]), _c("div", { staticClass: "col-4" }, [_c("div", { staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label person-detail-drawer__points-label" }, [_vm._v("Canjeados")])]), _c("div", { staticClass: "shad-kpi-value person-detail-drawer__points-value shad-kpi-red" }, [_vm._v("−" + _vm._s(_vm.formatPoints(_vm.pointsSummary.redeemed)))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm._v("S/ " + _vm._s(_vm.formatAmount(_vm.pointsSummary.redeemed_amount)) + " en " + _vm._s(_vm.pointsSummary.redeemed_sales) + " " + _vm._s(_vm.pointsSummary.redeemed_sales === 1 ? "canje" : "canjes"))])])]), _c("div", { staticClass: "col-4" }, [_c("div", { staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label person-detail-drawer__points-label" }, [_vm._v("Saldo")])]), _c("div", { staticClass: "shad-kpi-value person-detail-drawer__points-value" }, [_vm._v(_vm._s(_vm.formatPoints(_vm.pointsSummary.balance)))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm._v("Equivale a S/ " + _vm._s(_vm.formatAmount(_vm.pointsSummary.balance_amount)))])])])])])]) : _vm._e()], 1)], 1), _c("div", { staticClass: "detail-drawer__footer detail-drawer__footer--actions person-detail-drawer__footer" }, [_vm.typeUser === "admin" && !_vm.isVariousClientsRecord ? _c("button", { staticClass: "btn btn-outline-danger btn-sm", attrs: { "type": "button", "disabled": _vm.deleting }, on: { "click": _vm.clickDelete } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar " + _vm._s(_vm.entityShortLabel) + " ")]) : _vm._e(), !_vm.isVariousClientsRecord ? _c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("edit", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar " + _vm._s(_vm.entityShortLabel) + " ")]) : _vm._e()])] : _vm._e()], 2)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "c7e87bc3",
  null,
  null
);
const PersonsDetailDrawer = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_a341b326_lang = "";
const _sfc_main = {
  mixins: [deletable, columnVisibility("client_index")],
  props: ["type", "typeUser", "api_service_token", "configuration"],
  components: { PersonsForm: PersonForm, PersonsImport, PersonsExport, PersonsDetailDrawer, DataTable },
  data() {
    return {
      isClient: true,
      title: null,
      showDialog: false,
      showImportDialog: false,
      showExportDialog: false,
      showDetailDrawer: false,
      detailRecordId: null,
      pointsAdjustment: {
        visible: false,
        loading: false,
        person_id: null,
        name: null,
        balance: 0,
        points: 0,
        reason: null
      },
      resource: "persons",
      recordId: null,
      columns: {
        id: { title: "ID", visible: true, order: 0 },
        name: { title: "Nombre", visible: true, order: 1 },
        internal_code: { title: "Cód interno", visible: true, order: 2 },
        document_type: { title: "Tipo de documento", visible: true, order: 3 },
        number: { title: "Número", visible: true, order: 4 },
        person_type: { title: "Tipo de cliente", visible: false, order: 5 },
        observation: { title: "Observacion", visible: false, order: 6 },
        website: { title: "Sitio Web", visible: false, order: 7 },
        credit_days: { title: "Días de crédito", visible: false, order: 8 },
        seller: { title: "Vendedor asignado", visible: false, order: 9 },
        email: { title: "Correo electrónico", visible: false, order: 10 },
        telephone: { title: "Teléfono", visible: false, order: 11 },
        department: { title: "Departamento", visible: false, order: 12 },
        province: { title: "Provincia", visible: false, order: 13 },
        district: { title: "Distrito", visible: false, order: 14 },
        accumulated_points: { title: "Puntos acumulados", visible: true, order: 15 },
        actions: { title: "Acciones", visible: true, order: 16 }
      }
    };
  },
  created() {
    this.title = this.type === "customers" ? "Clientes" : "Proveedores";
    this.loadColumnVisibility();
  },
  mounted() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("create")) {
      this.$nextTick(() => {
        this.clickCreate();
      });
    }
  },
  computed: {
    availableColumns() {
      return this.orderedColumns.filter((col) => col.key !== "accumulated_points" || this.showAccumulatedPoints);
    },
    visibleColumns() {
      return this.availableColumns.filter((col) => col.visible);
    },
    personUrl() {
      return this.type === "customers" ? "/persons/customers" : "/persons/suppliers";
    },
    showAccumulatedPoints() {
      if (this.configuration) {
        return this.configuration.enabled_point_system && this.type === "customers";
      }
      return false;
    }
  },
  methods: {
    openPointsAdjustment(row) {
      this.pointsAdjustment = {
        visible: true,
        loading: false,
        person_id: row.id,
        name: row.name,
        balance: row.accumulated_points,
        points: 0,
        reason: null
      };
    },
    submitPointsAdjustment() {
      const form = this.pointsAdjustment;
      if (!Number(form.points))
        return this.$message.error("Ingrese los puntos a ajustar");
      if (!form.reason || !form.reason.trim())
        return this.$message.error("El motivo es obligatorio");
      form.loading = true;
      this.$http.post("/persons/points-adjustment", {
        person_id: form.person_id,
        points: form.points,
        reason: form.reason
      }).then((response) => {
        if (!response.data.success)
          return this.$message.error(response.data.message);
        this.$message.success(response.data.message);
        form.visible = false;
        this.$eventHub.$emit("reloadData");
      }).catch((error) => {
        const errors = error.response && error.response.data && error.response.data.errors;
        this.$message.error(errors ? Object.values(errors)[0][0] : "No se pudo ajustar los puntos");
      }).then(() => {
        form.loading = false;
      });
    },
    handleRowCommand(command) {
      if (!command || !command.action) {
        return;
      }
      const { action, id, row } = command;
      switch (action) {
        case "detail":
          this.clickDetail(id);
          break;
        case "edit":
          this.clickCreate(id);
          break;
        case "delete":
          this.clickDelete(id);
          break;
        case "disable":
          this.clickDisable(id);
          break;
        case "enable":
          this.clickEnable(id);
          break;
        case "barcode":
          this.clickBarcode(row);
          break;
        case "printBarcode":
          this.clickPrintBarcode(row);
          break;
      }
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDetail(recordId) {
      this.detailRecordId = recordId;
      this.showDetailDrawer = true;
    },
    openEditFromDrawer(recordId) {
      this.showDetailDrawer = false;
      this.clickCreate(recordId);
    },
    clickImport() {
      this.showImportDialog = true;
    },
    clickExport() {
      this.showExportDialog = true;
    },
    isVariousClients(row) {
      if (!row) {
        return false;
      }
      return String(row.identity_document_type_id) === "0" && String(row.number) === "99999999" && row.type === "customers";
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    changeEnabled(row) {
      const newValue = row.enabled;
      const previousValue = !newValue;
      const applyChange = () => {
        this.$http.get(`/${this.resource}/enabled/${newValue ? 1 : 0}/${row.id}`).then((response) => {
          if (response.data.success) {
            this.$message.success(response.data.message);
            return;
          }
          row.enabled = previousValue;
          this.$message.error(response.data.message || "No se pudo actualizar el estado.");
        }).catch(() => {
          row.enabled = previousValue;
          this.$message.error("No se pudo actualizar el estado.");
        });
      };
      if (!newValue) {
        const entityLabel = this.type === "customers" ? "cliente" : "proveedor";
        this.$confirm(
          `¿Desea inhabilitar este ${entityLabel}?`,
          "Inhabilitar",
          {
            confirmButtonText: "Inhabilitar",
            cancelButtonText: "Cancelar",
            type: "warning"
          }
        ).then(() => applyChange()).catch(() => {
          row.enabled = previousValue;
        });
        return;
      }
      applyChange();
    },
    clickDisable(id) {
      this.disable(`/${this.resource}/enabled/${0}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickEnable(id) {
      this.enable(`/${this.resource}/enabled/${1}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickBarcode(row) {
      if (!row.barcode) {
        return this.$message.error(
          "Para generar el código de barras debe registrar el código de barras."
        );
      }
      window.open(`/${this.resource}/barcode/${row.id}`);
    },
    clickPrintBarcode(row) {
      if (!row.barcode) {
        return this.$message.error(
          "Para generar el código de barras debe registrar el código de barras."
        );
      }
      window.open(`/${this.resource}/export/barcode/print?id=${row.id}`);
    }
  }
};
var _sfc_render = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "persons" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": _vm.personUrl } }, [_vm.type === "suppliers" ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })]) : _vm.type === "customers" ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-users-group", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 13a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M8 21v-1a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v1" } }), _c("path", { attrs: { "d": "M15 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M17 10h2a2 2 0 0 1 2 2v1" } }), _c("path", { attrs: { "d": "M5 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M3 13v-1a2 2 0 0 1 2 -2h2" } })]) : _vm._e()])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", staticStyle: { "color": "#fff" }, attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickExport();
  } } }, [_c("i", { staticClass: "fa fa-download" }), _vm._v(" Exportar ")]), _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", staticStyle: { "color": "#fff" }, attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickImport();
  } } }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Importar ")]), _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", staticStyle: { "color": "#fff" }, attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.availableColumns, function(col) {
    return _c("el-dropdown-item", { key: col.key }, [_c("el-checkbox", { on: { "change": _vm.saveColumnVisibility }, model: { value: _vm.columns[col.key].visible, callback: function($$v) {
      _vm.$set(_vm.columns[col.key], "visible", $$v);
    }, expression: "columns[col.key].visible" } }, [_vm._v(_vm._s(col.title))])], 1);
  }), 1)], 1)], 1), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource + `/${this.type}`, "showProductFilter": true, "filterLabel": "Estado", "filterPlaceholder": "Filtrar por estado", "filterEnabledLabel": "Activos", "filterDisabledLabel": "Inactivos" }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { disable_color: !row.enabled } }, [_vm._l(_vm.visibleColumns, function(col) {
      return [col.key === "id" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.id))]) : _vm._e(), col.key === "name" ? _c("td", { key: col.key }, [_c("span", { staticClass: "customer-link", attrs: { "role": "button", "tabindex": "0" }, on: { "click": function($event) {
        return _vm.clickDetail(row.id);
      }, "keyup": function($event) {
        if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
          return null;
        $event.preventDefault();
        return _vm.clickDetail(row.id);
      } } }, [_vm._v(" " + _vm._s(row.name) + " ")])]) : _vm._e(), col.key === "internal_code" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.internal_code))]) : _vm._e(), col.key === "document_type" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.document_type))]) : _vm._e(), col.key === "number" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.number))]) : _vm._e(), col.key === "person_type" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.person_type))]) : _vm._e(), col.key === "observation" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.observation))]) : _vm._e(), col.key === "website" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.website))]) : _vm._e(), col.key === "credit_days" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.credit_days))]) : _vm._e(), col.key === "seller" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.seller && row.seller.name ? row.seller.name : ""))]) : _vm._e(), col.key === "email" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.email))]) : _vm._e(), col.key === "telephone" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.telephone ? row.telephone : ""))]) : _vm._e(), col.key === "department" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.department ? row.department.description : ""))]) : _vm._e(), col.key === "province" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.province ? row.province.description : ""))]) : _vm._e(), col.key === "district" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(row.district ? row.district.description : ""))]) : _vm._e(), col.key === "accumulated_points" ? _c("td", { key: col.key, staticClass: "text-center", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("span", { staticClass: "d-inline-flex align-items-center text-nowrap", staticStyle: { "gap": "8px" } }, [_c("span", [_vm._v(_vm._s(row.accumulated_points))]), _vm.typeUser === "admin" && !_vm.isVariousClients(row) ? _c("el-button", { attrs: { "size": "mini", "type": "text" }, on: { "click": function($event) {
        return _vm.openPointsAdjustment(row);
      } } }, [_vm._v("Ajustar")]) : _vm._e()], 1)]) : _vm._e(), col.key === "actions" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": _vm.handleRowCommand } }, [_c("button", { staticClass: "btn btn-default btn-sm btn-dropdown-toggle", attrs: { "type": "button" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { staticClass: "actions-dropdown", attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { attrs: { "command": { action: "detail", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]), _vm._v(" Ver detalle ")]), row.enabled && !_vm.isVariousClients(row) ? _c("el-dropdown-item", { attrs: { "command": { action: "edit", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "command": { action: "barcode", row } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-barcode me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7v-1a2 2 0 0 1 2 -2h2" } }), _c("path", { attrs: { "d": "M4 17v1a2 2 0 0 0 2 2h2" } }), _c("path", { attrs: { "d": "M16 4h2a2 2 0 0 1 2 2v1" } }), _c("path", { attrs: { "d": "M16 20h2a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M5 11h1v2h-1z" } }), _c("path", { attrs: { "d": "M10 11l0 2" } }), _c("path", { attrs: { "d": "M14 11h1v2h-1z" } }), _c("path", { attrs: { "d": "M19 11l0 2" } })]), _vm._v(" Cod. Barras ")]), _c("el-dropdown-item", { attrs: { "command": { action: "printBarcode", row } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-tags", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 8v4.172a2 2 0 0 0 .586 1.414l5.71 5.71a2.41 2.41 0 0 0 3.408 0l3.592 -3.592a2.41 2.41 0 0 0 0 -3.408l-5.71 -5.71a2 2 0 0 0 -1.414 -.586h-4.172a2 2 0 0 0 -2 2z" } }), _c("path", { attrs: { "d": "M18 19l1.592 -1.592a4.82 4.82 0 0 0 0 -6.816l-4.592 -4.592" } }), _c("path", { attrs: { "d": "M7 10h-.01" } })]), _vm._v(" Etiquetas ")]), _c("el-dropdown-item", { attrs: { "divided": "" } }), _vm.typeUser === "admin" && !_vm.isVariousClients(row) ? [row.enabled ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", attrs: { "command": { action: "disable", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-ban me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M5.7 5.7l12.6 12.6" } })]), _vm._v(" Inhabilitar ")]) : _c("el-dropdown-item", { attrs: { "command": { action: "enable", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" Habilitar ")])] : _vm._e(), _vm.typeUser === "admin" && !_vm.isVariousClients(row) ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", attrs: { "command": { action: "delete", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar ")]) : _vm._e()], 2)], 1)], 1) : _vm._e()];
    })], 2);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_vm._l(_vm.visibleColumns, function(col) {
    return [col.key === "id" ? _c("th", { key: col.key }, [_vm._v("ID")]) : _vm._e(), col.key === "name" ? _c("th", { key: col.key }, [_vm._v("Nombre")]) : _vm._e(), col.key === "internal_code" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Cód interno")]) : _vm._e(), col.key === "document_type" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Tipo de documento")]) : _vm._e(), col.key === "number" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Número")]) : _vm._e(), col.key === "person_type" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("T. Cliente")]) : _vm._e(), col.key === "observation" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Observaciones")]) : _vm._e(), col.key === "website" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("WebSite")]) : _vm._e(), col.key === "credit_days" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Días de crédito")]) : _vm._e(), col.key === "seller" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Vendedor asignado")]) : _vm._e(), col.key === "email" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Correo")]) : _vm._e(), col.key === "telephone" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Telefono")]) : _vm._e(), col.key === "department" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Departamento")]) : _vm._e(), col.key === "province" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Provincia")]) : _vm._e(), col.key === "district" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Distrito")]) : _vm._e(), col.key === "accumulated_points" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Puntos acumulados")]) : _vm._e(), col.key === "actions" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Acciones")]) : _vm._e()];
  })], 2), _c("tr")])], 1), _c("persons-form", { attrs: { "api_service_token": _vm.api_service_token, "recordId": _vm.recordId, "showDialog": _vm.showDialog, "type": _vm.type }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } }), _c("persons-import", { attrs: { "showDialog": _vm.showImportDialog, "type": _vm.type }, on: { "update:showDialog": function($event) {
    _vm.showImportDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showImportDialog = $event;
  } } }), _c("persons-export", { attrs: { "showDialog": _vm.showExportDialog, "type": _vm.type }, on: { "update:showDialog": function($event) {
    _vm.showExportDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showExportDialog = $event;
  } } }), _c("persons-detail-drawer", { attrs: { "showDrawer": _vm.showDetailDrawer, "recordId": _vm.detailRecordId, "type": _vm.type, "typeUser": _vm.typeUser }, on: { "update:showDrawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:show-drawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "edit": _vm.openEditFromDrawer } }), _c("el-dialog", { attrs: { "visible": _vm.pointsAdjustment.visible, "append-to-body": "", "title": "Ajustar puntos", "width": "420px" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.pointsAdjustment, "visible", $event);
  } } }, [_c("p", { staticClass: "mb-2" }, [_vm._v(" " + _vm._s(_vm.pointsAdjustment.name)), _c("br"), _vm._v(" Saldo actual: "), _c("b", [_vm._v(_vm._s(_vm.pointsAdjustment.balance))])]), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Puntos (negativo para restar)")]), _c("el-input-number", { staticClass: "w-100", attrs: { "precision": 2, "step": 1 }, model: { value: _vm.pointsAdjustment.points, callback: function($$v) {
    _vm.$set(_vm.pointsAdjustment, "points", $$v);
  }, expression: "pointsAdjustment.points" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Motivo")]), _c("el-input", { attrs: { "maxlength": "255", "type": "textarea" }, model: { value: _vm.pointsAdjustment.reason, callback: function($$v) {
    _vm.$set(_vm.pointsAdjustment, "reason", $$v);
  }, expression: "pointsAdjustment.reason" } })], 1), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.pointsAdjustment.visible = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.pointsAdjustment.loading, "type": "primary" }, on: { "click": _vm.submitPointsAdjustment } }, [_vm._v("Guardar")])], 1)])], 1)]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "a341b326",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
