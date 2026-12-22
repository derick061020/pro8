import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { P as PurchaseOptions } from "./options-ce9dec4e.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const detailDrawer_vue_vue_type_style_index_0_scoped_6695774d_lang = "";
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
      default: "purchase-orders"
    },
    canEditRow: {
      type: Function,
      default: null
    },
    canAnulateRow: {
      type: Function,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      voiding: false,
      sendingEmail: false,
      emailToSend: "",
      record: null,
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
    orderIdentifier() {
      var _a, _b, _c;
      return ((_a = this.record) == null ? void 0 : _a.number) || ((_b = this.record) == null ? void 0 : _b.number_full) || `#${((_c = this.record) == null ? void 0 : _c.id) || ""}`;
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
    dueDateLabel() {
      var _a;
      return this.formatDisplayDate((_a = this.record) == null ? void 0 : _a.date_of_due);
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
      return ((_a = this.supplierData.identity_document_type) == null ? void 0 : _a.description) || this.supplierData.document_type || ((_b = this.record) == null ? void 0 : _b.supplier_identity_document_type_description) || null;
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
          description: (itemData == null ? void 0 : itemData.description) || (itemData == null ? void 0 : itemData.name) || "—",
          quantity,
          unit_price: unitPrice,
          subtotal
        };
      });
    },
    canEdit() {
      var _a;
      if (typeof this.canEditRow === "function") {
        return this.canEditRow(this.buildActionRow());
      }
      return Boolean((_a = this.record) == null ? void 0 : _a.show_actions_row);
    },
    canAnulate() {
      var _a;
      if (typeof this.canAnulateRow === "function") {
        return this.canAnulateRow(this.buildActionRow());
      }
      return Boolean((_a = this.record) == null ? void 0 : _a.show_actions_row);
    },
    canGenerate() {
      var _a;
      return Boolean((_a = this.record) == null ? void 0 : _a.show_actions_row);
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
    },
    supplierEmail(value) {
      if (value && !this.emailToSend) {
        this.emailToSend = value;
      }
    }
  },
  methods: {
    openDrawer() {
      this.activeTab = "products";
      this.applyInitialSnapshot();
      this.loadRecord();
    },
    applyInitialSnapshot() {
      if (!this.initialRow || String(this.initialRow.id) !== String(this.recordId)) {
        this.record = null;
        this.emailToSend = "";
        return;
      }
      this.record = {
        ...this.initialRow,
        number: this.initialRow.number,
        supplier_name: this.initialRow.supplier_name,
        supplier_number: this.initialRow.supplier_number,
        state_type_description: this.initialRow.state_type_description,
        state_type_id: this.initialRow.state_type_id,
        show_actions_row: this.initialRow.show_actions_row
      };
    },
    loadRecord() {
      const requestedId = this.recordId;
      if (!requestedId) {
        return;
      }
      this.loading = true;
      this.$http.get(`/${this.resource}/record/${requestedId}`).then((response) => {
        var _a, _b, _c;
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        const data = (_a = response.data) == null ? void 0 : _a.data;
        const purchaseOrder = data == null ? void 0 : data.purchase_order;
        if (!purchaseOrder) {
          throw new Error("missing purchase order");
        }
        const snapshot = this.initialRow && String(this.initialRow.id) === String(requestedId) ? this.initialRow : {};
        const supplier = this.parseSupplier(purchaseOrder.supplier);
        this.record = {
          ...snapshot,
          id: data.id || purchaseOrder.id,
          external_id: data.external_id || purchaseOrder.external_id,
          number: data.number_full || snapshot.number,
          number_full: data.number_full || snapshot.number,
          upload_filename: data.upload_filename || purchaseOrder.upload_filename,
          date_of_issue: data.date_of_issue || purchaseOrder.date_of_issue,
          date_of_due: purchaseOrder.date_of_due || snapshot.date_of_due,
          state_type_id: purchaseOrder.state_type_id ?? snapshot.state_type_id,
          state_type_description: ((_b = purchaseOrder.state_type) == null ? void 0 : _b.description) ?? snapshot.state_type_description,
          supplier,
          supplier_name: (supplier == null ? void 0 : supplier.name) || snapshot.supplier_name,
          supplier_number: (supplier == null ? void 0 : supplier.number) || snapshot.supplier_number,
          supplier_telephone: (supplier == null ? void 0 : supplier.telephone) || null,
          supplier_email: (supplier == null ? void 0 : supplier.email) || null,
          currency_type_id: purchaseOrder.currency_type_id || snapshot.currency_type_id,
          exchange_rate_sale: purchaseOrder.exchange_rate_sale,
          total_taxed: purchaseOrder.total_taxed ?? snapshot.total_taxed,
          total_igv: purchaseOrder.total_igv ?? snapshot.total_igv,
          total: purchaseOrder.total ?? snapshot.total,
          sale_opportunity_number_full: snapshot.sale_opportunity_number_full || ((_c = purchaseOrder.sale_opportunity) == null ? void 0 : _c.number_full) || "",
          observation: purchaseOrder.observation || null,
          show_actions_row: snapshot.show_actions_row,
          items: purchaseOrder.items || []
        };
        if (this.supplierEmail && !this.emailToSend) {
          this.emailToSend = this.supplierEmail;
        }
      }).catch(() => {
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        if (!this.record) {
          this.$message.error("No se pudo cargar el detalle de la orden de compra.");
          this.visibleDrawer = false;
        }
      }).finally(() => {
        if (String(requestedId) === String(this.recordId)) {
          this.loading = false;
        }
      });
    },
    buildActionRow() {
      var _a, _b, _c;
      return {
        id: (_a = this.record) == null ? void 0 : _a.id,
        state_type_id: (_b = this.record) == null ? void 0 : _b.state_type_id,
        show_actions_row: (_c = this.record) == null ? void 0 : _c.show_actions_row
      };
    },
    clickPrint() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.external_id)) {
        return;
      }
      window.open(`/${this.resource}/print/${this.record.external_id}/a4`, "_blank");
    },
    clickDownloadAttached() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.external_id)) {
        return;
      }
      window.open(`/${this.resource}/download-attached/${this.record.external_id}`, "_blank");
    },
    clickSendEmail() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.id)) {
        return;
      }
      if (!this.emailToSend || !String(this.emailToSend).trim()) {
        this.$message.warning("Ingrese un correo electrónico válido.");
        return;
      }
      this.sendingEmail = true;
      this.$http.post(`/${this.resource}/email`, {
        customer_email: this.emailToSend,
        id: this.record.id
      }).then((response) => {
        if (response.data.success) {
          this.$message.success("El correo fue enviado satisfactoriamente");
        } else {
          this.$message.error("Error al enviar el correo");
        }
      }).catch((error) => {
        var _a2, _b, _c, _d;
        if (((_a2 = error.response) == null ? void 0 : _a2.status) === 422 && ((_b = error.response.data) == null ? void 0 : _b.errors)) {
          this.$message.error("Verifique el correo ingresado.");
        } else {
          this.$message.error(((_d = (_c = error.response) == null ? void 0 : _c.data) == null ? void 0 : _d.message) || "Error al enviar el correo");
        }
      }).finally(() => {
        this.sendingEmail = false;
      });
    },
    clickAnulate() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.id) || !this.canAnulate) {
        return;
      }
      this.voiding = true;
      this.anular(`/${this.resource}/anular/${this.record.id}`).then(() => {
        this.visibleDrawer = false;
        this.$eventHub.$emit("reloadData");
      }).finally(() => {
        this.voiding = false;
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
      if (!value || value === "-") {
        return "—";
      }
      const date = moment(value, ["DD-MM-YYYY", "YYYY-MM-DD", moment.ISO_8601], true);
      return date.isValid() ? date.format("DD-MM-YYYY") : value;
    },
    handleClosed() {
      this.record = null;
      this.loading = false;
      this.voiding = false;
      this.sendingEmail = false;
      this.emailToSend = "";
      this.activeTab = "products";
      this.$emit("update:initialRow", null);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-drawer", { attrs: { "visible": _vm.visibleDrawer, "with-header": false, "size": "560px", "direction": "rtl", "custom-class": "detail-drawer purchase-order-detail-drawer", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.visibleDrawer = $event;
  }, "closed": _vm.handleClosed } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "detail-drawer__inner purchase-order-detail-drawer__inner" }, [_c("div", { staticClass: "theme-sidebar-header detail-drawer__header purchase-order-detail-drawer__header" }, [_c("div", { staticClass: "detail-drawer__title purchase-order-detail-drawer__title" }, [_c("h5", [_vm._v("Detalle de la orden de compra")]), _vm.record ? _c("small", { staticClass: "purchase-order-detail-drawer__identifier" }, [_vm._v(_vm._s(_vm.orderIdentifier))]) : _vm._e()]), _c("a", { staticClass: "close-btn detail-drawer__close", attrs: { "href": "#", "aria-label": "Cerrar panel" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visibleDrawer = false;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])]), _vm.record ? [_c("div", { staticClass: "detail-drawer__status-bar purchase-order-detail-drawer__status-bar" }, [_c("div", { staticClass: "d-flex align-items-center gap-2 flex-wrap" }, [_c("span", { staticClass: "badge", class: _vm.stateBadgeClass }, [_vm._v(_vm._s(_vm.stateLabel))]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.issueDateLabel))])]), _c("small", { staticClass: "text-muted" }, [_vm._v("#" + _vm._s(_vm.record.id))])]), _c("div", { staticClass: "detail-drawer__body purchase-order-detail-drawer__body" }, [_c("el-tabs", { model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "Productos", "name": "products" } }, [_c("div", { staticClass: "detail-drawer__section-card purchase-order-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header purchase-order-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Productos")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Detalle de ítems solicitados en la orden")])]), _vm.lineItems.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table purchase-order-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cant.")]), _c("th", { staticClass: "text-end" }, [_vm._v("P. unit.")]), _c("th", { staticClass: "text-end" }, [_vm._v("Subtotal")])])]), _c("tbody", _vm._l(_vm.lineItems, function(item, index2) {
    return _c("tr", { key: item.key || index2 }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(item.quantity))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.unit_price, false)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.subtotal, false)))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin productos registrados.")])])]), _c("el-tab-pane", { attrs: { "label": "Proveedor", "name": "supplier" } }, [_c("div", { staticClass: "detail-drawer__customer-section" }, [_c("div", { staticClass: "detail-drawer__customer-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Proveedor")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Datos del proveedor asociado a la orden")])]), _c("div", { staticClass: "detail-drawer__customer-summary" }, [_c("div", { staticClass: "detail-drawer__customer-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(_vm._s(_vm.supplierInitials))]), _c("div", { staticClass: "detail-drawer__customer-identity" }, [_c("strong", { staticClass: "detail-drawer__customer-name" }, [_vm._v(_vm._s(_vm.supplierName))]), _vm.supplierDocumentTypeLabel ? _c("span", { staticClass: "detail-drawer__customer-badge" }, [_vm._v(_vm._s(_vm.supplierDocumentTypeLabel))]) : _vm._e()])]), _c("div", { staticClass: "detail-drawer__customer-grid" }, [_c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-id", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M9 10m-2 0a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M15 8l2 0" } }), _c("path", { attrs: { "d": "M15 12l2 0" } }), _c("path", { attrs: { "d": "M7 16l10 0" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Documento")]), _c("strong", [_vm._v(_vm._s(_vm.supplierDocumentNumber))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-phone", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Teléfono")]), _c("strong", [_vm._v(_vm._s(_vm.supplierTelephone || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Correo")]), _c("strong", [_vm._v(_vm._s(_vm.supplierEmail || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-map-pin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M12.783 21.326a2 2 0 0 1 -2.196 -.426l-4.244 -4.243a8 8 0 1 1 13.657 -5.62" } }), _c("path", { attrs: { "d": "M15 19l2 2l4 -4" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Dirección")]), _c("strong", [_vm._v(_vm._s(_vm.supplierAddress))])])])])])]), _c("el-tab-pane", { attrs: { "label": "Información operativa", "name": "operational" } }, [_c("div", { staticClass: "detail-drawer__operation-section" }, [_c("div", { staticClass: "detail-drawer__operation-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Información operativa")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Vigencia, moneda y tipo de cambio")])]), _c("div", { staticClass: "detail-drawer__operation-flow" }, [_c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-calendar-event", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 5m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M16 3l0 4" } }), _c("path", { attrs: { "d": "M8 3l0 4" } }), _c("path", { attrs: { "d": "M4 11l16 0" } }), _c("path", { attrs: { "d": "M8 15h2v2h-2z" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Emisión")]), _c("strong", [_vm._v(_vm._s(_vm.issueDateLabel))])])]), _c("span", { staticClass: "detail-drawer__operation-arrow", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-arrow-right", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l14 0" } }), _c("path", { attrs: { "d": "M13 18l6 -6" } }), _c("path", { attrs: { "d": "M13 6l6 6" } })])]), _c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-calendar-due", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 5m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-3l-3 3v-3h-4a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M16 3l0 4" } }), _c("path", { attrs: { "d": "M8 3l0 4" } }), _c("path", { attrs: { "d": "M4 11l16 0" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Vencimiento")]), _c("strong", [_vm._v(_vm._s(_vm.dueDateLabel))])])])]), _c("div", { staticClass: "detail-drawer__operation-note" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-info-circle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9h.01" } }), _c("path", { attrs: { "d": "M11 12h1v4h1" } }), _c("path", { attrs: { "d": "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0 -18" } })]), _c("span", [_vm._v("La orden de compra no ingresa ni reserva stock. El inventario se actualiza cuando se genera y registra la compra.")])]), _c("div", { staticClass: "detail-drawer__operation-note detail-drawer__operation-note--observation" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coins", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 14c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z" } }), _c("path", { attrs: { "d": "M9 14v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4" } }), _c("path", { attrs: { "d": "M3 6c0 1.072 1.144 2.062 3 2.598s4.144 .536 6 0c1.856 -.536 3 -1.526 3 -2.598c0 -1.072 -1.144 -2.062 -3 -2.598s-4.144 -.536 -6 0c-1.856 .536 -3 1.526 -3 2.598z" } }), _c("path", { attrs: { "d": "M3 6v4c0 .888 .772 1.716 2 2.282" } }), _c("path", { attrs: { "d": "M15 6v2" } })]), _c("span", [_vm._v(_vm._s(_vm.issuanceCurrencyLabel))])]), _vm.record.sale_opportunity_number_full ? _c("div", { staticClass: "detail-drawer__operation-note" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-link", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 14a3.5 3.5 0 0 0 5 0l4 -4a3.5 3.5 0 0 0 -5 -5l-.5 .5" } }), _c("path", { attrs: { "d": "M14 10a3.5 3.5 0 0 0 -5 0l-4 4a3.5 3.5 0 0 0 5 5l.5 -.5" } })]), _c("span", [_vm._v("Oportunidad de venta: " + _vm._s(_vm.record.sale_opportunity_number_full))])]) : _vm._e(), _vm.record.observation ? _c("div", { staticClass: "detail-drawer__operation-note detail-drawer__operation-note--observation" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-message", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 9h8" } }), _c("path", { attrs: { "d": "M8 13h6" } }), _c("path", { attrs: { "d": "M9 18h-3a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-3l-3 3z" } })]), _c("span", [_vm._v(_vm._s(_vm.record.observation))])]) : _vm._e()])]), _c("el-tab-pane", { attrs: { "label": "Totales", "name": "totals" } }, [_c("div", { staticClass: "detail-drawer__totals-section" }, [_c("div", { staticClass: "detail-drawer__totals-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Totales")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Importes gravados, IGV y total de la orden")])]), _c("div", { staticClass: "detail-drawer__totals-summary" }, [_c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6m-6 0a6 3 0 1 0 12 0a6 3 0 1 0 -12 0" } }), _c("path", { attrs: { "d": "M6 6v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } }), _c("path", { attrs: { "d": "M6 12v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Moneda")]), _c("strong", [_vm._v(_vm._s(_vm.currencyLabel))])])]), _c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-arrows-exchange", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 10h14l-4 -4" } }), _c("path", { attrs: { "d": "M17 14h-14l4 4" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Tipo de cambio")]), _c("strong", [_vm._v(_vm._s(_vm.exchangeRateLabel))])])])]), _c("div", { staticClass: "detail-drawer__totals-card" }, [_c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-receipt", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2z" } }), _c("path", { attrs: { "d": "M9 7l6 0" } }), _c("path", { attrs: { "d": "M9 11l6 0" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("Op. gravada")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_taxed)))])]), _c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-percentage", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M7 7m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M6 18l12 -12" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("IGV")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_igv)))])]), _c("div", { staticClass: "detail-drawer__totals-total" }, [_c("span", [_vm._v("Total")]), _c("strong", [_c("small", [_vm._v(_vm._s(_vm.currencySymbol))]), _vm._v(" " + _vm._s(_vm.formatMoney(_vm.record.total, false)))])])])])])], 1)], 1), _c("div", { staticClass: "detail-drawer__footer detail-drawer__footer--stacked purchase-order-detail-drawer__footer" }, [_c("div", { staticClass: "purchase-order-detail-drawer__email-row" }, [_c("el-input", { attrs: { "size": "small", "placeholder": "Correo del proveedor" }, model: { value: _vm.emailToSend, callback: function($$v) {
    _vm.emailToSend = $$v;
  }, expression: "emailToSend" } }, [_c("el-button", { attrs: { "slot": "append", "icon": "el-icon-message", "loading": _vm.sendingEmail }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v(" Enviar ")])], 1)], 1), _c("div", { staticClass: "detail-drawer__actions purchase-order-detail-drawer__actions" }, [_c("button", { staticClass: "btn btn-outline-info btn-sm", attrs: { "type": "button" }, on: { "click": _vm.clickPrint } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } })]), _vm._v(" Imprimir A4 ")]), _vm.record.upload_filename ? _c("button", { staticClass: "btn btn-outline-secondary btn-sm", attrs: { "type": "button" }, on: { "click": _vm.clickDownloadAttached } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-download", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } }), _c("path", { attrs: { "d": "M12 17v-6" } }), _c("path", { attrs: { "d": "M9.5 14.5l2.5 2.5l2.5 -2.5" } })]), _vm._v(" Descargar archivo ")]) : _vm._e(), _vm.canEdit ? _c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("edit", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), _vm.canGenerate ? _c("button", { staticClass: "btn btn-outline-primary btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("generate", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })]), _vm._v(" Generar compra ")]) : _vm._e(), _vm.canAnulate ? _c("button", { staticClass: "btn btn-outline-danger btn-sm", attrs: { "type": "button", "disabled": _vm.voiding }, on: { "click": _vm.clickAnulate } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-x", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M10 10l4 4m0 -4l-4 4" } })]), _vm._v(" Anular ")]) : _vm._e()])])] : _vm._e()], 2)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "6695774d",
  null,
  null
);
const PurchaseOrderDetailDrawer = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_6481c605_lang = "";
const index_vue_vue_type_style_index_1_lang = "";
const _sfc_main = {
  mixins: [deletable],
  // components: {DocumentsVoided, DocumentOptions, DataTable},
  components: { DataTable, PurchaseOptions, PurchaseOrderDetailDrawer },
  //DocumentOptions
  data() {
    return {
      showDialogVoided: false,
      resource: "purchase-orders",
      recordId: null,
      showDialogOptions: false,
      showDialogGenerateDocument: false,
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
      if (value === void 0 || value === null || value === "") {
        return Number(0).toFixed(this.decimal_quantity);
      }
      const number = parseFloat(String(value).replace(/,/g, ""));
      if (isNaN(number)) {
        return Number(0).toFixed(this.decimal_quantity);
      }
      return number.toFixed(this.decimal_quantity);
    },
    clickCreate(id = "") {
      location.href = `/${this.resource}/create/${id}`;
    },
    clickVoided(recordId = null) {
      this.recordId = recordId;
      this.showDialogVoided = true;
    },
    clickDownload(external_id) {
      window.open(`/${this.resource}/download/${external_id}`, "_blank");
    },
    clickGenerateDocument(recordId) {
      this.recordId = recordId;
      this.showDialogGenerateDocument = true;
    },
    clickAnulate(id) {
      this.anular(`/${this.resource}/anular/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
    },
    handleCommand(command, row) {
      switch (command) {
        case "detail":
          this.clickDetail(row);
          break;
        case "edit":
          this.clickCreate(row.id);
          break;
        case "generate":
          location.href = `/purchases/create/${row.id}`;
          break;
        case "anulate":
          this.clickAnulate(row.id);
          break;
        case "options":
          this.clickOptions(row.id);
          break;
      }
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
    openGenerateFromDrawer(recordId) {
      this.showDetailDrawer = false;
      location.href = `/purchases/create/${recordId}`;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/purchase-orders" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { anulate_color: row.state_type_id === "11" } }, [_c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.date_of_issue))]), _c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.date_of_due))]), _c("td", [_c("span", { attrs: { "role": "button", "tabindex": "0" }, on: { "keyup": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      $event.preventDefault();
      return _vm.clickDetail(row);
    } } }, [_vm._v(_vm._s(row.supplier_name))]), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.supplier_number) } })]), _c("td", [_c("span", { staticClass: "customer-link", on: { "click": function($event) {
      return _vm.clickDetail(row);
    } } }, [_vm._v(" " + _vm._s(row.number) + " ")]), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.document_type_description) } }), _c("br")]), _c("td", { staticClass: "text-center" }, [_c("span", { staticClass: "badge bg-secondary text-white", class: { "bg-danger": row.state_type_id === "11", "bg-warning": row.state_type_id === "13", "bg-secondary": row.state_type_id === "01" } }, [_vm._v(" " + _vm._s(row.state_type_description) + " ")])]), _c("td", [_vm._v(_vm._s(row.sale_opportunity_number_full))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.currency_type_id))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_taxed)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_igv)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total)))]), _c("td", { staticClass: "text-center", on: { "click": function($event) {
      $event.stopPropagation();
    } } }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.external_id);
    } } }, [_vm._v("PDF")])]), _c("td", { staticClass: "text-end", on: { "click": function($event) {
      $event.stopPropagation();
    } } }, [_c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": function($event) {
      return _vm.handleCommand($event, row);
    } }, scopedSlots: _vm._u([{ key: "dropdown", fn: function() {
      return [_c("el-dropdown-menu", [_c("el-dropdown-item", { attrs: { "command": "detail" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]), _vm._v(" Ver detalle ")]), _c("el-dropdown-item", { attrs: { "divided": "" } }), row.show_actions_row ? _c("el-dropdown-item", { attrs: { "command": "edit" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), row.show_actions_row ? _c("el-dropdown-item", { attrs: { "command": "generate" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })]), _vm._v(" Generar compra ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "command": "options" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-settings me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } })]), _vm._v(" Opciones ")]), row.show_actions_row ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), row.show_actions_row ? _c("el-dropdown-item", { staticClass: "option-delete text-danger", attrs: { "command": "anulate" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-x me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M10 10l4 4m0 -4l-4 4" } })]), _vm._v(" Anular ")]) : _vm._e()], 1)];
    }, proxy: true }], null, true) }, [_c("el-button", { staticClass: "btn-dropdown" }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })])], 1)], 1)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v("F. Emisión")]), _c("th", { staticClass: "text-start" }, [_vm._v("F. Vencimiento")]), _c("th", [_vm._v("Proveedor")]), _c("th", [_vm._v("O. Compra")]), _c("th", { staticClass: "text-center" }, [_vm._v("Estado")]), _c("th", [_vm._v("O. Venta")]), _c("th", { staticClass: "text-center" }, [_vm._v("Moneda")]), _c("th", { staticClass: "text-end" }, [_vm._v("T.Gravado")]), _c("th", { staticClass: "text-end" }, [_vm._v("T.Igv")]), _c("th", { staticClass: "text-end" }, [_vm._v("Total")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descarga")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])]), _c("tr")])], 1), _c("purchase-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } }), _c("purchase-order-detail-drawer", { attrs: { "showDrawer": _vm.showDetailDrawer, "recordId": _vm.detailRecordId, "initialRow": _vm.detailInitialRow, "resource": _vm.resource }, on: { "update:showDrawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:show-drawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:initialRow": function($event) {
    _vm.detailInitialRow = $event;
  }, "update:initial-row": function($event) {
    _vm.detailInitialRow = $event;
  }, "edit": _vm.openEditFromDrawer, "generate": _vm.openGenerateFromDrawer } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Ordenes de compra")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "6481c605",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
