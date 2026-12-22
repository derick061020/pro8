import { P as PurchaseQuotationOptions } from "./options-b2ec9a16.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const detailDrawer_vue_vue_type_style_index_0_scoped_d6c34d06_lang = "";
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
    initialRow: {
      type: Object,
      default: null
    },
    resource: {
      type: String,
      default: "purchase-quotations"
    }
  },
  data() {
    return {
      loading: false,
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
    quotationIdentifier() {
      var _a, _b;
      return ((_a = this.record) == null ? void 0 : _a.identifier) || `#${((_b = this.record) == null ? void 0 : _b.id) || ""}`;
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
    lineItems() {
      var _a;
      const items = Array.isArray((_a = this.record) == null ? void 0 : _a.items) ? this.record.items : [];
      return items.map((row, index2) => {
        var _a2;
        const itemData = this.parseItemData(row.item);
        return {
          key: row.id || index2,
          description: (itemData == null ? void 0 : itemData.description) || (itemData == null ? void 0 : itemData.name) || "—",
          unit: (itemData == null ? void 0 : itemData.unit_type_id) || ((_a2 = itemData == null ? void 0 : itemData.unit_type) == null ? void 0 : _a2.description) || "—",
          quantity: Number(row.quantity || 0)
        };
      });
    },
    supplierRows() {
      var _a;
      return this.normalizeSuppliers((_a = this.record) == null ? void 0 : _a.suppliers).map((supplier, index2) => {
        var _a2;
        const number = supplier.number || null;
        const documentType = supplier.identity_document_type_description || ((_a2 = supplier.identity_document_type) == null ? void 0 : _a2.description) || supplier.document_type || this.inferDocumentType(number) || null;
        const name = supplier.name || supplier.description || "—";
        return {
          key: supplier.supplier_id || index2,
          name,
          initials: this.buildInitials(name),
          number: number || "—",
          documentType,
          email: supplier.email || null,
          telephone: supplier.telephone || null,
          address: supplier.address || supplier.direccion || null
        };
      });
    },
    establishmentLabel() {
      var _a;
      const establishment = (_a = this.record) == null ? void 0 : _a.establishment;
      if (!establishment) {
        return "—";
      }
      if (typeof establishment === "string") {
        try {
          const parsed = JSON.parse(establishment);
          return parsed.description || parsed.address || "—";
        } catch (error) {
          return establishment;
        }
      }
      if (establishment.description) {
        return establishment.description;
      }
      const parts = [establishment.code, establishment.address].filter(Boolean);
      return parts.length ? parts.join(" — ") : "—";
    },
    userLabel() {
      var _a, _b, _c;
      return ((_b = (_a = this.record) == null ? void 0 : _a.user) == null ? void 0 : _b.name) || ((_c = this.record) == null ? void 0 : _c.user_name) || "—";
    },
    hasPurchaseOrders() {
      var _a, _b;
      if (typeof ((_a = this.record) == null ? void 0 : _a.has_purchase_orders) === "boolean") {
        return this.record.has_purchase_orders;
      }
      if (Array.isArray((_b = this.record) == null ? void 0 : _b.purchase_orders)) {
        return this.record.purchase_orders.length > 0;
      }
      return false;
    },
    purchaseOrdersLabel() {
      var _a;
      if (!this.hasPurchaseOrders) {
        return "Sin generar";
      }
      const count = Array.isArray((_a = this.record) == null ? void 0 : _a.purchase_orders) ? this.record.purchase_orders.length : null;
      return count ? `${count} generada${count === 1 ? "" : "s"}` : "Sí";
    },
    canEdit() {
      return !this.hasPurchaseOrders;
    },
    canGenerate() {
      return !this.hasPurchaseOrders;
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
        identifier: this.initialRow.identifier,
        state_type_description: this.initialRow.state_type_description,
        state_type_id: this.initialRow.state_type_id,
        has_purchase_orders: this.initialRow.has_purchase_orders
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
        const purchaseQuotation = data == null ? void 0 : data.purchase_quotation;
        if (!purchaseQuotation) {
          throw new Error("missing purchase quotation");
        }
        const snapshot = this.initialRow && String(this.initialRow.id) === String(requestedId) ? this.initialRow : {};
        const suppliers = (data == null ? void 0 : data.suppliers) || purchaseQuotation.suppliers || snapshot.suppliers || [];
        this.record = {
          ...snapshot,
          ...purchaseQuotation,
          id: data.id || purchaseQuotation.id,
          external_id: data.external_id || purchaseQuotation.external_id,
          identifier: data.identifier || purchaseQuotation.identifier || snapshot.identifier,
          date_of_issue: data.date_of_issue || purchaseQuotation.date_of_issue,
          state_type_id: purchaseQuotation.state_type_id ?? snapshot.state_type_id,
          state_type_description: ((_b = purchaseQuotation.state_type) == null ? void 0 : _b.description) || snapshot.state_type_description,
          state_type: purchaseQuotation.state_type || snapshot.state_type,
          suppliers,
          items: purchaseQuotation.items || [],
          establishment: purchaseQuotation.establishment || snapshot.establishment,
          user: purchaseQuotation.user || snapshot.user,
          user_name: ((_c = purchaseQuotation.user) == null ? void 0 : _c.name) || snapshot.user_name,
          has_purchase_orders: typeof data.has_purchase_orders === "boolean" ? data.has_purchase_orders : Array.isArray(purchaseQuotation.purchase_orders) ? purchaseQuotation.purchase_orders.length > 0 : Boolean(snapshot.has_purchase_orders),
          purchase_orders: purchaseQuotation.purchase_orders || snapshot.purchase_orders || []
        };
      }).catch(() => {
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        if (!this.record) {
          this.$message.error("No se pudo cargar el detalle de la solicitud de cotización.");
          this.visibleDrawer = false;
        }
      }).finally(() => {
        if (String(requestedId) === String(this.recordId)) {
          this.loading = false;
        }
      });
    },
    clickDownloadPdf() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.external_id)) {
        return;
      }
      window.open(`/${this.resource}/download/${this.record.external_id}`, "_blank");
    },
    normalizeSuppliers(value) {
      if (!value) {
        return [];
      }
      if (Array.isArray(value)) {
        return value.filter(Boolean);
      }
      if (typeof value === "object") {
        return Object.values(value).filter(Boolean);
      }
      if (typeof value === "string") {
        try {
          return this.normalizeSuppliers(JSON.parse(value));
        } catch (error) {
          return [];
        }
      }
      return [];
    },
    buildInitials(name) {
      const words = String(name || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length || words[0] === "—") {
        return "PR";
      }
      const initials = words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[words.length - 1][0]}`;
      return initials.toUpperCase();
    },
    inferDocumentType(number) {
      if (!number) {
        return null;
      }
      const digits = String(number).replace(/\D/g, "");
      if (digits.length === 11) {
        return "RUC";
      }
      if (digits.length === 8) {
        return "DNI";
      }
      return null;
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
      this.activeTab = "products";
      this.$emit("update:initialRow", null);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-drawer", { attrs: { "visible": _vm.visibleDrawer, "with-header": false, "size": "560px", "direction": "rtl", "custom-class": "detail-drawer purchase-quotation-detail-drawer", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.visibleDrawer = $event;
  }, "closed": _vm.handleClosed } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "detail-drawer__inner purchase-quotation-detail-drawer__inner" }, [_c("div", { staticClass: "theme-sidebar-header detail-drawer__header purchase-quotation-detail-drawer__header" }, [_c("div", { staticClass: "detail-drawer__title purchase-quotation-detail-drawer__title" }, [_c("h5", [_vm._v("Detalle de la solicitud")]), _vm.record ? _c("small", [_vm._v(_vm._s(_vm.quotationIdentifier))]) : _vm._e()]), _c("a", { staticClass: "close-btn detail-drawer__close", attrs: { "href": "#", "aria-label": "Cerrar panel" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visibleDrawer = false;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])]), _vm.record ? [_c("div", { staticClass: "detail-drawer__status-bar purchase-quotation-detail-drawer__status-bar" }, [_c("div", { staticClass: "d-flex align-items-center gap-2 flex-wrap" }, [_c("span", { staticClass: "badge", class: _vm.stateBadgeClass }, [_vm._v(" " + _vm._s(_vm.stateLabel) + " ")]), _vm.hasPurchaseOrders ? _c("span", { staticClass: "badge badge-info" }, [_vm._v("OC generada")]) : _vm._e(), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.issueDateLabel))])]), _c("small", { staticClass: "text-muted" }, [_vm._v("#" + _vm._s(_vm.record.id))])]), _c("div", { staticClass: "detail-drawer__body purchase-quotation-detail-drawer__body" }, [_c("el-tabs", { model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "Productos", "name": "products" } }, [_c("div", { staticClass: "detail-drawer__section-card purchase-quotation-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header purchase-quotation-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Productos")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Detalle de ítems solicitados en la cotización")])]), _vm.lineItems.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table purchase-quotation-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cant.")])])]), _c("tbody", _vm._l(_vm.lineItems, function(item, index2) {
    return _c("tr", { key: item.key || index2 }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(item.unit))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(item.quantity))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin productos registrados.")])])]), _c("el-tab-pane", { attrs: { "label": _vm.supplierRows.length > 1 ? "Proveedores" : "Proveedor", "name": "supplier" } }, [_c("div", { staticClass: "detail-drawer__customer-section" }, [_c("div", { staticClass: "detail-drawer__customer-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Proveedor" + _vm._s(_vm.supplierRows.length > 1 ? "es" : ""))]), _c("p", { staticClass: "section-subtitle" }, [_vm._v(" Datos del" + _vm._s(_vm.supplierRows.length > 1 ? "s" : "") + " proveedor" + _vm._s(_vm.supplierRows.length > 1 ? "es" : "") + " asociado" + _vm._s(_vm.supplierRows.length > 1 ? "s" : "") + " a la solicitud ")])]), _vm.supplierRows.length ? _vm._l(_vm.supplierRows, function(supplier, index2) {
    return _c("div", { key: supplier.key || index2, staticClass: "purchase-quotation-detail-drawer__supplier" }, [_c("div", { staticClass: "detail-drawer__customer-summary" }, [_c("div", { staticClass: "detail-drawer__customer-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(_vm._s(supplier.initials))]), _c("div", { staticClass: "detail-drawer__customer-identity" }, [_c("strong", { staticClass: "detail-drawer__customer-name" }, [_vm._v(_vm._s(supplier.name))]), supplier.documentType ? _c("span", { staticClass: "detail-drawer__customer-badge" }, [_vm._v(_vm._s(supplier.documentType))]) : _vm._e()])]), _c("div", { staticClass: "detail-drawer__customer-grid" }, [_c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-id", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M9 10m-2 0a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M15 8l2 0" } }), _c("path", { attrs: { "d": "M15 12l2 0" } }), _c("path", { attrs: { "d": "M7 16l10 0" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Documento")]), _c("strong", [_vm._v(_vm._s(supplier.number))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-phone", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Teléfono")]), _c("strong", [_vm._v(_vm._s(supplier.telephone || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Correo")]), _c("strong", [_vm._v(_vm._s(supplier.email || "—"))])])]), supplier.address ? _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-map-pin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M12.783 21.326a2 2 0 0 1 -2.196 -.426l-4.244 -4.243a8 8 0 1 1 13.657 -5.62" } }), _c("path", { attrs: { "d": "M15 19l2 2l4 -4" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Dirección")]), _c("strong", [_vm._v(_vm._s(supplier.address))])])]) : _vm._e()])]);
  }) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin proveedores registrados.")])], 2)]), _c("el-tab-pane", { attrs: { "label": "Información operativa", "name": "operational" } }, [_c("div", { staticClass: "detail-drawer__details-section" }, [_c("div", { staticClass: "detail-drawer__details-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Información operativa")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Establecimiento, estado y origen de la solicitud")])]), _c("div", { staticClass: "detail-drawer__details-grid" }, [_c("div", { staticClass: "detail-drawer__details-card detail-drawer__details-card--wide" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Establecimiento")]), _c("p", [_vm._v(_vm._s(_vm.establishmentLabel))])]), _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Fecha de emisión")]), _c("strong", [_vm._v(_vm._s(_vm.issueDateLabel))])]), _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Estado")]), _c("strong", [_vm._v(_vm._s(_vm.stateLabel))])]), _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Registrado por")]), _c("strong", [_vm._v(_vm._s(_vm.userLabel))])]), _c("div", { staticClass: "detail-drawer__details-card" }, [_c("span", { staticClass: "detail-drawer__details-label" }, [_vm._v("Órdenes de compra")]), _c("strong", [_vm._v(_vm._s(_vm.purchaseOrdersLabel))])])]), _vm.hasPurchaseOrders ? _c("div", { staticClass: "detail-drawer__operation-note detail-drawer__operation-note--observation" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-alert-triangle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9v4" } }), _c("path", { attrs: { "d": "M10.363 3.591l-8.106 14.54a1.914 1.914 0 0 0 1.636 2.869h16.214a1.914 1.914 0 0 0 1.636 -2.869l-8.106 -14.54a1.914 1.914 0 0 0 -3.274 0z" } }), _c("path", { attrs: { "d": "M12 16h.01" } })]), _c("span", [_vm._v("La solicitud tiene órdenes de compra activas, por eso no puede editarse ni volver a generarse. Si anula esas OC, podrá editar o generar de nuevo.")])]) : _c("div", { staticClass: "detail-drawer__operation-note" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-info-circle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9h.01" } }), _c("path", { attrs: { "d": "M11 12h1v4h1" } }), _c("path", { attrs: { "d": "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0 -18" } })]), _c("span", [_vm._v("La solicitud de cotización no afecta el stock. El inventario se actualiza recién cuando se registra la compra.")])])])])], 1)], 1), _c("div", { staticClass: "detail-drawer__footer detail-drawer__footer--actions detail-drawer__footer--wrap purchase-quotation-detail-drawer__footer" }, [_c("button", { staticClass: "btn btn-outline-info btn-sm", attrs: { "type": "button" }, on: { "click": _vm.clickDownloadPdf } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-type-pdf", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4" } }), _c("path", { attrs: { "d": "M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6" } }), _c("path", { attrs: { "d": "M17 18h2" } }), _c("path", { attrs: { "d": "M20 15h-3v6" } }), _c("path", { attrs: { "d": "M11 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1" } })]), _vm._v(" Descargar PDF ")]), _vm.canEdit ? _c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("edit", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), _vm.canGenerate ? _c("button", { staticClass: "btn btn-outline-primary btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("generate", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })]), _vm._v(" Generar OC ")]) : _vm._e(), _c("button", { staticClass: "btn btn-outline-secondary btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("options", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-settings", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } })]), _vm._v(" Opciones ")])])] : _vm._e()], 2)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "d6c34d06",
  null,
  null
);
const PurchaseQuotationDetailDrawer = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_ca6d05aa_lang = "";
const index_vue_vue_type_style_index_1_lang = "";
const _sfc_main = {
  // mixins: [deletable],
  components: { DataTable, PurchaseQuotationOptions, PurchaseQuotationDetailDrawer },
  data() {
    return {
      resource: "purchase-quotations",
      recordId: null,
      showDialogOptions: false,
      showDetailDrawer: false,
      detailRecordId: null,
      detailInitialRow: null
    };
  },
  created() {
  },
  methods: {
    clickCreate(id = "") {
      location.href = `/${this.resource}/create/${id}`;
    },
    clickGenerateOc(id = "") {
      location.href = `/purchase-orders/generate/${id}`;
    },
    clickDownload(external_id) {
      window.open(`/${this.resource}/download/${external_id}`, "_blank");
    },
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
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
      this.clickGenerateOc(recordId);
    },
    openOptionsFromDrawer(recordId) {
      this.showDetailDrawer = false;
      this.clickOptions(recordId);
    },
    handleCommand(command, row) {
      switch (command) {
        case "detail":
          this.clickDetail(row);
          break;
        case "generate":
          this.clickGenerateOc(row.id);
          break;
        case "edit":
          if (row && row.id)
            window.location.href = `/${this.resource}/create/${row.id}`;
          break;
        case "options":
          this.clickOptions(row.id);
          break;
      }
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/purchase-quotations" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "data-table-visible-columns" }), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.date_of_issue))]), _c("td", [_vm._v(_vm._s(row.state_type_description))]), _c("td", [_c("span", { staticClass: "customer-link", attrs: { "role": "button", "tabindex": "0" }, on: { "click": function($event) {
      return _vm.clickDetail(row);
    }, "keyup": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      $event.preventDefault();
      return _vm.clickDetail(row);
    } } }, [_vm._v(" " + _vm._s(row.identifier) + " ")])]), _c("td", { staticClass: "text-center", on: { "click": function($event) {
      $event.stopPropagation();
    } } }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.external_id);
    } } }, [_vm._v(" PDF ")])]), _c("td", { staticClass: "text-end", on: { "click": function($event) {
      $event.stopPropagation();
    } } }, [_c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": function($event) {
      return _vm.handleCommand($event, row);
    } }, scopedSlots: _vm._u([{ key: "dropdown", fn: function() {
      return [_c("el-dropdown-menu", [_c("el-dropdown-item", { attrs: { "command": "detail" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]), _vm._v(" Ver detalle ")]), _c("el-dropdown-item", { attrs: { "divided": "" } }), !row.has_purchase_orders ? _c("el-dropdown-item", { attrs: { "command": "generate" } }, [_vm._v(" Generar OC ")]) : _vm._e(), !row.has_purchase_orders ? _c("el-dropdown-item", { attrs: { "command": "edit" } }, [_vm._v(" Editar ")]) : _vm._e(), !row.has_purchase_orders ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), _c("el-dropdown-item", { attrs: { "command": "options" } }, [_vm._v(" Opciones ")])], 1)];
    }, proxy: true }], null, true) }, [_c("el-button", { staticClass: "btn-dropdown" }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })])], 1)], 1)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v("Fecha Emisión")]), _c("th", [_vm._v("Estado")]), _c("th", [_vm._v("Documento")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descarga")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])])], 1), _c("purchase-quotation-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId, "showGenerate": true, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } }), _c("purchase-quotation-detail-drawer", { attrs: { "showDrawer": _vm.showDetailDrawer, "recordId": _vm.detailRecordId, "initialRow": _vm.detailInitialRow, "resource": _vm.resource }, on: { "update:showDrawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:show-drawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:initialRow": function($event) {
    _vm.detailInitialRow = $event;
  }, "update:initial-row": function($event) {
    _vm.detailInitialRow = $event;
  }, "edit": _vm.openEditFromDrawer, "generate": _vm.openGenerateFromDrawer, "options": _vm.openOptionsFromDrawer } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Solicitar cotización")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "ca6d05aa",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
