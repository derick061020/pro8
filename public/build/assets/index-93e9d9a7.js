import { C as ContractOptionsPdf } from "./options_pdf-9b51fcd1.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const EDITABLE_STATE_IDS = ["01"];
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
      default: "contracts"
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
    contractIdentifier() {
      var _a, _b, _c;
      return ((_a = this.record) == null ? void 0 : _a.number_full) || ((_b = this.record) == null ? void 0 : _b.identifier) || `#${((_c = this.record) == null ? void 0 : _c.id) || ""}`;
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
    deliveryDateLabel() {
      var _a;
      const date = (_a = this.record) == null ? void 0 : _a.delivery_date;
      return date ? this.formatDisplayDate(date) : null;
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
      return ((_a = this.record) == null ? void 0 : _a.customer_telephone) || ((_c = (_b = this.record) == null ? void 0 : _b.customer) == null ? void 0 : _c.telephone) || null;
    },
    customerEmail() {
      var _a, _b, _c;
      return ((_a = this.record) == null ? void 0 : _a.customer_email) || ((_c = (_b = this.record) == null ? void 0 : _b.customer) == null ? void 0 : _c.email) || null;
    },
    customerAddress() {
      var _a, _b;
      const customer = (_a = this.record) == null ? void 0 : _a.customer;
      return (customer == null ? void 0 : customer.address) || (customer == null ? void 0 : customer.direccion) || ((_b = this.record) == null ? void 0 : _b.customer_address) || null;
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
    inventoryReferenceNote() {
      return "El contrato no descuenta ni reserva stock. El almacén mostrado es solo una referencia para los documentos que se generen.";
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
          subtotal,
          warehouse_id: row.warehouse_id || (itemData == null ? void 0 : itemData.warehouse_id) || null
        };
      });
    },
    canEdit() {
      if (typeof this.canEditRow === "function") {
        return this.canEditRow(this.buildActionRow());
      }
      return this.isEditableContractState(this.buildActionRow());
    },
    canAnulate() {
      var _a;
      if (typeof this.canAnulateRow === "function") {
        return this.canAnulateRow(this.buildActionRow());
      }
      return String((_a = this.record) == null ? void 0 : _a.state_type_id) !== "11";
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
        number_full: this.initialRow.number_full,
        customer_name: this.initialRow.customer_name,
        customer_number: this.initialRow.customer_number,
        user_name: this.initialRow.user_name,
        state_type_description: this.initialRow.state_type_description,
        state_type_id: this.initialRow.state_type_id,
        quotation_number_full: this.initialRow.quotation_number_full
      };
    },
    loadRecord() {
      const requestedId = this.recordId;
      if (!requestedId) {
        return;
      }
      this.loading = true;
      this.$http.get(`/${this.resource}/record/${requestedId}`).then((response) => {
        var _a, _b, _c, _d, _e, _f, _g;
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        const data = (_a = response.data) == null ? void 0 : _a.data;
        const contract = data == null ? void 0 : data.contract;
        const customer = data == null ? void 0 : data.customer;
        if (!contract) {
          throw new Error("missing contract");
        }
        const snapshot = this.initialRow && String(this.initialRow.id) === String(requestedId) ? this.initialRow : {};
        this.record = {
          ...snapshot,
          ...contract,
          customer: customer || contract.customer || snapshot.customer,
          number_full: data.number_full || contract.number_full || snapshot.number_full,
          state_type_description: ((_b = contract.state_type) == null ? void 0 : _b.description) || snapshot.state_type_description,
          state_type_id: contract.state_type_id ?? snapshot.state_type_id,
          seller_name: ((_c = contract.seller) == null ? void 0 : _c.name) || snapshot.user_name,
          user_name: ((_d = contract.user) == null ? void 0 : _d.name) || snapshot.user_name,
          customer_name: (customer == null ? void 0 : customer.name) || ((_e = contract.customer) == null ? void 0 : _e.name) || snapshot.customer_name,
          customer_number: (customer == null ? void 0 : customer.number) || ((_f = contract.customer) == null ? void 0 : _f.number) || snapshot.customer_number,
          customer_telephone: data.customer_telephone || (customer == null ? void 0 : customer.telephone) || snapshot.customer_telephone,
          customer_email: data.customer_email || (customer == null ? void 0 : customer.email) || snapshot.customer_email,
          quotation_number_full: snapshot.quotation_number_full || ((_g = contract.quotation) == null ? void 0 : _g.number_full),
          items: contract.items || []
        };
      }).catch(() => {
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        if (!this.record) {
          this.$message.error("No se pudo cargar el detalle del contrato.");
          this.visibleDrawer = false;
        }
      }).finally(() => {
        if (String(requestedId) === String(this.recordId)) {
          this.loading = false;
        }
      });
    },
    buildActionRow() {
      var _a, _b, _c, _d, _e;
      return {
        id: (_a = this.record) == null ? void 0 : _a.id,
        state_type_id: (_b = this.record) == null ? void 0 : _b.state_type_id,
        state_type_description: ((_c = this.record) == null ? void 0 : _c.state_type_description) || ((_e = (_d = this.record) == null ? void 0 : _d.state_type) == null ? void 0 : _e.description) || ""
      };
    },
    isEditableContractState(row) {
      var _a;
      if (!row) {
        return false;
      }
      if (String(row.state_type_id) === "11") {
        return false;
      }
      if (EDITABLE_STATE_IDS.includes(String(row.state_type_id))) {
        return true;
      }
      const description = String(
        row.state_type_description || ((_a = row.state_type) == null ? void 0 : _a.description) || ""
      ).toLowerCase();
      return description.includes("registrado") || description.includes("pendiente");
    },
    clickAnulate() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.id) || !this.canAnulate) {
        return;
      }
      this.voiding = true;
      this.voided(`/${this.resource}/voided/${this.record.id}`).then(() => {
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
      const date = moment(value, ["DD-MM-YYYY", "YYYY-MM-DD", moment.ISO_8601], true);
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
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-drawer", { attrs: { "visible": _vm.visibleDrawer, "with-header": false, "size": "560px", "direction": "rtl", "custom-class": "detail-drawer contract-detail-drawer", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.visibleDrawer = $event;
  }, "closed": _vm.handleClosed } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "detail-drawer__inner contract-detail-drawer__inner" }, [_c("div", { staticClass: "theme-sidebar-header detail-drawer__header contract-detail-drawer__header" }, [_c("div", { staticClass: "detail-drawer__title contract-detail-drawer__title" }, [_c("h5", [_vm._v("Detalle del contrato")]), _vm.record ? _c("small", [_vm._v(_vm._s(_vm.contractIdentifier))]) : _vm._e()]), _c("a", { staticClass: "close-btn detail-drawer__close", attrs: { "href": "#", "aria-label": "Cerrar panel" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visibleDrawer = false;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])]), _vm.record ? [_c("div", { staticClass: "detail-drawer__status-bar contract-detail-drawer__status-bar" }, [_c("div", { staticClass: "d-flex align-items-center gap-2 flex-wrap" }, [_c("span", { staticClass: "badge", class: _vm.stateBadgeClass }, [_vm._v(" " + _vm._s(_vm.stateLabel) + " ")]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.issueDateLabel))]), _vm.deliveryDateLabel ? _c("small", { staticClass: "text-muted" }, [_vm._v("· Entrega: " + _vm._s(_vm.deliveryDateLabel))]) : _vm._e()]), _c("small", { staticClass: "text-muted" }, [_vm._v("#" + _vm._s(_vm.record.id))])]), _c("div", { staticClass: "detail-drawer__body contract-detail-drawer__body" }, [_c("el-tabs", { model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "Productos", "name": "products" } }, [_c("div", { staticClass: "detail-drawer__section-card contract-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header contract-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Productos")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Detalle de ítems incluidos en el contrato")])]), _vm.lineItems.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table contract-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cant.")]), _c("th", { staticClass: "text-end" }, [_vm._v("P. unit.")]), _c("th", { staticClass: "text-end" }, [_vm._v("Subtotal")])])]), _c("tbody", _vm._l(_vm.lineItems, function(item, index2) {
    return _c("tr", { key: item.key || index2 }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(item.quantity))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.unit_price, false)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.subtotal, false)))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin productos registrados.")])])]), _c("el-tab-pane", { attrs: { "label": "Cliente", "name": "customer" } }, [_c("div", { staticClass: "detail-drawer__customer-section" }, [_c("div", { staticClass: "detail-drawer__customer-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Cliente")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Datos del cliente asociado al contrato")])]), _c("div", { staticClass: "detail-drawer__customer-summary" }, [_c("div", { staticClass: "detail-drawer__customer-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(_vm._s(_vm.customerInitials))]), _c("div", { staticClass: "detail-drawer__customer-identity" }, [_c("strong", { staticClass: "detail-drawer__customer-name" }, [_vm._v(_vm._s(_vm.customerName))]), _vm.customerDocumentTypeLabel ? _c("span", { staticClass: "detail-drawer__customer-badge", class: { "detail-drawer__customer-badge--warning": _vm.customerDocumentTypeIsWarning } }, [_vm.customerDocumentTypeIsWarning ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-alert-triangle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9v4" } }), _c("path", { attrs: { "d": "M10.363 3.591l-8.106 14.54a1.914 1.914 0 0 0 1.636 2.869h16.214a1.914 1.914 0 0 0 1.636 -2.869l-8.106 -14.54a1.914 1.914 0 0 0 -3.274 0z" } }), _c("path", { attrs: { "d": "M12 16h.01" } })]) : _vm._e(), _vm._v(" " + _vm._s(_vm.customerDocumentTypeLabel) + " ")]) : _vm._e()])]), _c("div", { staticClass: "detail-drawer__customer-grid" }, [_c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-id", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M9 10m-2 0a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M15 8l2 0" } }), _c("path", { attrs: { "d": "M15 12l2 0" } }), _c("path", { attrs: { "d": "M7 16l10 0" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Documento")]), _c("strong", [_vm._v(_vm._s(_vm.customerDocumentNumber))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-phone", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Teléfono")]), _c("strong", [_vm._v(_vm._s(_vm.customerTelephone || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Correo")]), _c("strong", [_vm._v(_vm._s(_vm.customerEmail || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-map-pin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Dirección")]), _c("strong", [_vm._v(_vm._s(_vm.customerAddress || "—"))])])])])])]), _c("el-tab-pane", { attrs: { "label": "Información operativa", "name": "operational" } }, [_c("div", { staticClass: "detail-drawer__operation-section" }, [_c("div", { staticClass: "detail-drawer__operation-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Información operativa")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Asignación comercial y referencia de almacén")])]), _c("div", { staticClass: "detail-drawer__operation-seller" }, [_c("div", { staticClass: "detail-drawer__operation-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(_vm._s(_vm.sellerInitials))]), _c("div", { staticClass: "detail-drawer__operation-seller-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Vendedor")]), _c("strong", [_vm._v(_vm._s(_vm.sellerLabel))])]), _vm.sellerAccountLabel ? _c("span", { staticClass: "detail-drawer__operation-badge" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shield", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 3c3.866 0 7 1.79 7 4v5c0 4.418 -3.134 8 -7 9c-3.866 -1 -7 -4.582 -7 -9v-5c0 -2.21 3.134 -4 7 -4z" } })]), _vm._v(" " + _vm._s(_vm.sellerAccountLabel) + " ")]) : _vm._e()]), _c("div", { staticClass: "detail-drawer__operation-flow" }, [_c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-store", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Establecimiento")]), _c("strong", [_vm._v(_vm._s(_vm.establishmentDisplayLabel))])])]), _c("span", { staticClass: "detail-drawer__operation-arrow", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-arrow-right", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l14 0" } }), _c("path", { attrs: { "d": "M13 18l6 -6" } }), _c("path", { attrs: { "d": "M13 6l6 6" } })])]), _c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-warehouse", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21v-13l9 -4l9 4v13" } }), _c("path", { attrs: { "d": "M13 13h4v8h-10v-6h6" } }), _c("path", { attrs: { "d": "M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Almacén / referencia")]), _c("strong", [_vm._v(_vm._s(_vm.warehouseLabel))])])])]), _c("div", { staticClass: "detail-drawer__operation-note" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-info-circle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9h.01" } }), _c("path", { attrs: { "d": "M11 12h1v4h1" } }), _c("path", { attrs: { "d": "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0 -18" } })]), _c("span", [_vm._v(_vm._s(_vm.inventoryReferenceNote))])]), _vm.record.quotation_number_full ? _c("div", { staticClass: "detail-drawer__operation-note detail-drawer__operation-note--observation" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-description", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17h6" } }), _c("path", { attrs: { "d": "M9 13h6" } })]), _c("span", [_vm._v("Cotización de origen: " + _vm._s(_vm.record.quotation_number_full))])]) : _vm._e()])]), _c("el-tab-pane", { attrs: { "label": "Totales", "name": "totals" } }, [_c("div", { staticClass: "detail-drawer__totals-section" }, [_c("div", { staticClass: "detail-drawer__totals-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Totales")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Moneda e importes del contrato")])]), _c("div", { staticClass: "detail-drawer__totals-summary" }, [_c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-calendar-event", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 5m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M16 3l0 4" } }), _c("path", { attrs: { "d": "M8 3l0 4" } }), _c("path", { attrs: { "d": "M4 11l16 0" } }), _c("path", { attrs: { "d": "M8 15h2v2h-2z" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Fecha de entrega")]), _c("strong", [_vm._v(_vm._s(_vm.deliveryDateLabel || "—"))])])]), _c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6m-6 0a6 3 0 1 0 12 0a6 3 0 1 0 -12 0" } }), _c("path", { attrs: { "d": "M6 6v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } }), _c("path", { attrs: { "d": "M6 12v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Moneda")]), _c("strong", [_vm._v(_vm._s(_vm.currencyLabel))])])])]), _c("div", { staticClass: "detail-drawer__totals-card" }, [_c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-receipt", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2z" } }), _c("path", { attrs: { "d": "M9 7l6 0" } }), _c("path", { attrs: { "d": "M9 11l6 0" } }), _c("path", { attrs: { "d": "M13 15l2 0" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("Op. gravada")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_taxed)))])]), _c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-percentage", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M7 7m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M6 18l12 -12" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("IGV (" + _vm._s(_vm.igvPercentage) + "%)")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_igv)))])]), _c("div", { staticClass: "detail-drawer__totals-total" }, [_c("span", [_vm._v("Total")]), _c("strong", [_c("small", [_vm._v(_vm._s(_vm.currencySymbol))]), _vm._v(" " + _vm._s(_vm.formatMoney(_vm.record.total, false)))])])])])])], 1)], 1), _c("div", { staticClass: "detail-drawer__footer detail-drawer__footer--actions detail-drawer__footer--wrap contract-detail-drawer__footer" }, [_vm.canAnulate ? _c("button", { staticClass: "btn btn-outline-danger btn-sm", attrs: { "type": "button", "disabled": _vm.voiding }, on: { "click": _vm.clickAnulate } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Anular contrato ")]) : _vm._e(), _vm.canEdit ? _c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("edit", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar contrato ")]) : _vm._e()])] : _vm._e()], 2)]);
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
const ContractDetailDrawer = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_3a8f5064_lang = "";
const _sfc_main = {
  props: ["typeUser"],
  mixins: [deletable],
  components: { DataTable, QuotationOptionsPdf: ContractOptionsPdf, ContractDetailDrawer },
  computed: {
    orderedColumns() {
      return Object.entries(this.columns).map(([key, col]) => ({ key, ...col })).sort((a, b) => a.order - b.order);
    }
  },
  data() {
    return {
      resource: "contracts",
      recordId: null,
      showDialogOptions: false,
      showDialogOptionsPdf: false,
      showDetailDrawer: false,
      detailRecordId: null,
      detailInitialRow: null,
      state_types: [],
      columns: {
        date_of_issue: { title: "Fecha Emisión", visible: true, order: 0 },
        delivery_date: { title: "F.Entrega", visible: false, order: 1 },
        seller: { title: "Vendedor", visible: true, order: 2 },
        customer: { title: "Cliente", visible: true, order: 3 },
        state_type: { title: "Estado", visible: true, order: 4 },
        number: { title: "Contrato", visible: true, order: 5 },
        quotation: { title: "Cotización", visible: true, order: 6 },
        currency_type: { title: "Moneda", visible: true, order: 7 },
        total_exportation: { title: "T.Exportación", visible: false, order: 8 },
        total_free: { title: "T.Gratuito", visible: false, order: 9 },
        total_unaffected: { title: "T.Inafecto", visible: false, order: 10 },
        total_exonerated: { title: "T.Exonerado", visible: false, order: 11 },
        total_taxed: { title: "T.Gravado", visible: true, order: 12 },
        total_igv: { title: "T.Igv", visible: true, order: 13 },
        total: { title: "Total", visible: true, order: 14 },
        actions: { title: "Acciones", visible: true, order: 15 }
      },
      decimal_quantity: 2
    };
  },
  async created() {
    this.$store.dispatch("loadConfiguration");
    this.loadColumnVisibility();
    await this.filter();
    this.loadDecimalQuantity();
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
    saveColumnVisibility() {
      const columns = {};
      Object.keys(this.columns).forEach((key) => {
        columns[key] = { title: this.columns[key].title, visible: this.columns[key].visible, order: this.columns[key].order };
      });
      this.$http.post("/column-visibility/contracts_index", { columns }).catch(() => {
      });
    },
    loadColumnVisibility() {
      this.$http.get("/column-visibility/contracts_index").then((response) => {
        if (response.data.success && response.data.data) {
          const data = response.data.data;
          Object.keys(data).forEach((key) => {
            if (this.columns[key] !== void 0) {
              this.columns[key].visible = data[key].visible;
              if (data[key].order !== void 0) {
                this.columns[key].order = data[key].order;
              }
            }
          });
        }
      }).catch(() => {
      });
    },
    async changeStateType(row) {
      await this.updateStateType(`/${this.resource}/state-type/${row.state_type_id}/${row.id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    filter() {
      this.$http.get(`/${this.resource}/filter`).then((response) => {
        this.state_types = response.data.state_types;
      });
    },
    clickEdit(id) {
      this.recordId = id;
      this.showDialogFormEdit = true;
    },
    clickOptionsPdf(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptionsPdf = true;
    },
    handleRowAction(command, row) {
      if (command === "detail") {
        this.clickDetail(row);
        return;
      }
      if (command === "edit") {
        window.location.href = `/${this.resource}/create/${row.id}`;
        return;
      }
      if (command === "void") {
        this.clickVoided(row.id);
        return;
      }
      if (command === "options") {
        this.clickOptionsPdf(row.id);
      }
    },
    clickDetail(row) {
      this.detailRecordId = row.id;
      this.detailInitialRow = { ...row };
      this.showDetailDrawer = true;
    },
    openEditFromDrawer(recordId) {
      this.showDetailDrawer = false;
      window.location.href = `/${this.resource}/create/${recordId}`;
    },
    canEditContract(row) {
      if (!row || String(row.state_type_id) === "11") {
        return false;
      }
      if (String(row.state_type_id) === "01") {
        return true;
      }
      const description = String(row.state_type_description || "").toLowerCase();
      return description.includes("registrado") || description.includes("pendiente");
    },
    canAnulateContract(row) {
      return row && String(row.state_type_id) !== "11";
    },
    clickVoided(id) {
      this.voided(`/${this.resource}/voided/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/contracts" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")]), _c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `./production-orders`, "title": "Muestra los que tienen fecha de entrega" } }, [_vm._v("Listar Ordenes de Produccion")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.orderedColumns, function(col) {
    return _c("el-dropdown-item", { key: col.key }, [_c("el-checkbox", { on: { "change": _vm.saveColumnVisibility }, model: { value: _vm.columns[col.key].visible, callback: function($$v) {
      _vm.$set(_vm.columns[col.key], "visible", $$v);
    }, expression: "columns[col.key].visible" } }, [_vm._v(_vm._s(col.title))])], 1);
  }), 1)], 1)], 1), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { anulate_color: row.state_type_id == "11" } }, [_vm._l(_vm.orderedColumns, function(col) {
      return [col.visible && col.key === "date_of_issue" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(_vm._f("toDate")(row.date_of_issue)))]) : _vm._e(), col.visible && col.key === "delivery_date" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(_vm._f("toDate")(row.delivery_date)))]) : _vm._e(), col.visible && col.key === "seller" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.user_name))]) : _vm._e(), col.visible && col.key === "customer" ? _c("td", { key: col.key }, [_c("span", { attrs: { "role": "button", "tabindex": "0" }, on: { "keyup": function($event) {
        if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
          return null;
        $event.preventDefault();
        return _vm.clickDetail(row);
      } } }, [_vm._v(_vm._s(row.customer_name))]), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.customer_number) } })]) : _vm._e(), col.visible && col.key === "state_type" ? _c("td", { key: col.key, on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [row.state_type_id == "11" ? [_vm._v(_vm._s(row.state_type_description))] : [_c("el-select", { staticStyle: { "width": "120px !important" }, on: { "change": function($event) {
        return _vm.changeStateType(row);
      } }, model: { value: row.state_type_id, callback: function($$v) {
        _vm.$set(row, "state_type_id", $$v);
      }, expression: "row.state_type_id" } }, _vm._l(_vm.state_types, function(option) {
        return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
      }), 1)]], 2) : _vm._e(), col.visible && col.key === "number" ? _c("td", { key: col.key }, [_c("span", { staticClass: "customer-link", on: { "click": function($event) {
        return _vm.clickDetail(row);
      } } }, [_vm._v(" " + _vm._s(row.number_full) + " ")])]) : _vm._e(), col.visible && col.key === "quotation" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.quotation_number_full))]) : _vm._e(), col.visible && col.key === "currency_type" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.currency_type_id))]) : _vm._e(), col.visible && col.key === "total_exportation" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exportation)))]) : _vm._e(), col.visible && col.key === "total_free" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_free)))]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_unaffected)))]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exonerated)))]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_taxed)))]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_igv)))]) : _vm._e(), col.visible && col.key === "total" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total)))]) : _vm._e(), col.visible && col.key === "actions" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": (command) => _vm.handleRowAction(command, row) } }, [_c("el-button", { staticClass: "btn-dropdown" }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { attrs: { "command": "detail" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]), _vm._v(" Ver detalle ")]), _c("el-dropdown-item", { attrs: { "divided": "" } }), _vm.canEditContract(row) ? _c("el-dropdown-item", { attrs: { "command": "edit" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "command": "options" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-settings me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } })]), _vm._v(" Opciones ")]), _vm.canAnulateContract(row) ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), _vm.canAnulateContract(row) ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", attrs: { "command": "void" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-x me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M10 10l4 4m0 -4l-4 4" } })]), _vm._v(" Anular ")]) : _vm._e()], 1)], 1)], 1) : _vm._e()];
    })], 2);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_vm._l(_vm.orderedColumns, function(col) {
    return [col.visible && col.key === "date_of_issue" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Fecha Emisión")]) : _vm._e(), col.visible && col.key === "delivery_date" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Fecha Entrega")]) : _vm._e(), col.visible && col.key === "seller" ? _c("th", { key: col.key }, [_vm._v("Vendedor")]) : _vm._e(), col.visible && col.key === "customer" ? _c("th", { key: col.key }, [_vm._v("Cliente")]) : _vm._e(), col.visible && col.key === "state_type" ? _c("th", { key: col.key }, [_vm._v("Estado")]) : _vm._e(), col.visible && col.key === "number" ? _c("th", { key: col.key }, [_vm._v("Contrato")]) : _vm._e(), col.visible && col.key === "quotation" ? _c("th", { key: col.key }, [_vm._v("Cotización")]) : _vm._e(), col.visible && col.key === "currency_type" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Moneda")]) : _vm._e(), col.visible && col.key === "total_exportation" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exportación")]) : _vm._e(), col.visible && col.key === "total_free" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gratuito")]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Inafecta")]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exonerado")]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gravado")]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Igv")]) : _vm._e(), col.visible && col.key === "total" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Total")]) : _vm._e(), col.visible && col.key === "actions" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Acciones")]) : _vm._e()];
  })], 2)])], 1), _c("quotation-options-pdf", { attrs: { "showDialog": _vm.showDialogOptionsPdf, "contractNewId": _vm.recordId, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptionsPdf = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptionsPdf = $event;
  } } }), _c("contract-detail-drawer", { attrs: { "showDrawer": _vm.showDetailDrawer, "recordId": _vm.detailRecordId, "initialRow": _vm.detailInitialRow, "resource": _vm.resource, "canEditRow": _vm.canEditContract, "canAnulateRow": _vm.canAnulateContract }, on: { "update:showDrawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:show-drawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:initialRow": function($event) {
    _vm.detailInitialRow = $event;
  }, "update:initial-row": function($event) {
    _vm.detailInitialRow = $event;
  }, "edit": _vm.openEditFromDrawer } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Contratos")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "3a8f5064",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
