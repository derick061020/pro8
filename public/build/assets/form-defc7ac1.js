import { I as InputLotsForm } from "./lots-ef65fa23.js";
import { E as ExtraInfo } from "./extra_info-c2326203.js";
import { d as draggable, m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
const _pinned_bar = "";
const VARIANTS = Object.freeze({
  STANDARD: "standard",
  ECOMMERCE: "ecommerce",
  RESTAURANT: "restaurant"
});
const ALL_VARIANTS = [VARIANTS.STANDARD, VARIANTS.ECOMMERCE, VARIANTS.RESTAURANT];
const TAB_LABELS = {
  top: "Principal",
  general: "General",
  warehouses: "Almacenes",
  attributes: "Atributos",
  imagen: "Imagen",
  purchase: "Compra"
};
const INPUT_TYPE_LABELS = {
  text: "Texto",
  number: "Número",
  price: "Número",
  boolean: "Sí / No",
  date: "Fecha",
  "select-unit-type": "Selección",
  "select-currency-type": "Selección",
  "select-affectation-igv": "Selección",
  "select-category": "Selección",
  "select-brand": "Selección",
  "select-warehouse": "Selección",
  image: "Imagen"
};
const FIELDS = [
  {
    key: "internal_id",
    label: "Código Interno",
    type: "text",
    tab: "top",
    defaultWidth: 3,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "description",
    label: "Nombre",
    type: "text",
    tab: "top",
    defaultWidth: 6,
    availableForVariants: ALL_VARIANTS,
    required: true
  },
  {
    key: "sale_unit_price",
    label: "Precio Unitario",
    type: "price",
    tab: "top",
    defaultWidth: 3,
    availableForVariants: ALL_VARIANTS,
    required: true
  },
  {
    key: "has_igv",
    label: "Incluye IGV",
    type: "boolean",
    tab: "general",
    defaultWidth: 3,
    availableForVariants: ALL_VARIANTS,
    hiddenWhenGlobalIgvHandling: true,
    unavailableReason: "No disponible: el manejo de IGV global está activado en Configuraciones."
  },
  {
    key: "has_plastic_bag_taxes",
    label: "Impuesto a la bolsa plástica",
    type: "boolean",
    tab: "general",
    defaultWidth: 4,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "calculate_quantity",
    label: "Calcular cantidad por precio",
    type: "boolean",
    tab: "general",
    defaultWidth: 4,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "second_name",
    label: "Nombre secundario",
    type: "text",
    tab: "general",
    defaultWidth: 6,
    availableForVariants: [VARIANTS.STANDARD, VARIANTS.ECOMMERCE]
  },
  {
    key: "name",
    label: "Descripción",
    type: "text",
    tab: "general",
    defaultWidth: 6,
    availableForVariants: [VARIANTS.STANDARD, VARIANTS.ECOMMERCE]
  },
  {
    key: "model",
    label: "Modelo",
    type: "text",
    tab: "general",
    defaultWidth: 3,
    availableForVariants: [VARIANTS.STANDARD, VARIANTS.ECOMMERCE]
  },
  {
    key: "unit_type_id",
    label: "Unidad",
    type: "select-unit-type",
    tab: "general",
    defaultWidth: 2,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "currency_type_id",
    label: "Moneda",
    type: "select-currency-type",
    tab: "general",
    defaultWidth: 3,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "sale_affectation_igv_type_id",
    label: "Tipo de afectación",
    type: "select-affectation-igv",
    tab: "general",
    defaultWidth: 4,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "barcode",
    label: "Código de barra",
    type: "text",
    tab: "general",
    defaultWidth: 3,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "stock",
    label: "Stock Inicial",
    type: "number",
    tab: "general",
    defaultWidth: 3,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "stock_min",
    label: "Stock Mínimo",
    type: "number",
    tab: "general",
    defaultWidth: 3,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "warehouse_id",
    label: "Almacén",
    type: "select-warehouse",
    tab: "general",
    defaultWidth: 3,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "category_id",
    label: "Categoría",
    type: "select-category",
    tab: "general",
    defaultWidth: 4,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "brand_id",
    label: "Marca",
    type: "select-brand",
    tab: "general",
    defaultWidth: 4,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "web_platform_id",
    label: "Plataforma",
    type: "select",
    tab: "general",
    defaultWidth: 4,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "image",
    label: "Imagen",
    type: "image",
    tab: "general",
    defaultWidth: 3,
    availableForVariants: ALL_VARIANTS
  },
  {
    key: "purchase_unit_price",
    label: "Precio Unitario (Compra)",
    type: "price",
    tab: "purchase",
    defaultWidth: 3,
    availableForVariants: [VARIANTS.STANDARD]
  },
  {
    key: "purchase_affectation_igv_type_id",
    label: "Tipo de afectación (Compra)",
    type: "select-affectation-igv",
    tab: "purchase",
    defaultWidth: 4,
    availableForVariants: [VARIANTS.STANDARD]
  }
];
const DEFAULT_LAYOUT_BY_VARIANT = {
  [VARIANTS.STANDARD]: [
    { field_key: "internal_id", width: 3, order: 0 },
    { field_key: "description", width: 6, order: 1 },
    { field_key: "sale_unit_price", width: 3, order: 2 }
  ],
  [VARIANTS.ECOMMERCE]: [
    { field_key: "internal_id", width: 3, order: 0 },
    { field_key: "description", width: 6, order: 1 },
    { field_key: "sale_unit_price", width: 3, order: 2 }
  ],
  [VARIANTS.RESTAURANT]: [
    { field_key: "internal_id", width: 3, order: 0 },
    { field_key: "description", width: 6, order: 1 },
    { field_key: "sale_unit_price", width: 3, order: 2 }
  ]
};
function getFieldByKey(key) {
  return FIELDS.find((f) => f.key === key) || null;
}
function isFieldHiddenByGlobalIgv(field, globalIgvHandling = true) {
  return !!(globalIgvHandling && field.hiddenWhenGlobalIgvHandling);
}
function getAvailableFields(variant, { globalIgvHandling = true } = {}) {
  return FIELDS.filter(
    (f) => f.availableForVariants.includes(variant) && !isFieldHiddenByGlobalIgv(f, globalIgvHandling)
  );
}
function getUnavailableFields(variant, { globalIgvHandling = true } = {}) {
  if (!globalIgvHandling) {
    return [];
  }
  return FIELDS.filter(
    (f) => f.availableForVariants.includes(variant) && isFieldHiddenByGlobalIgv(f, globalIgvHandling)
  );
}
function getDefaultLayout(variant) {
  return (DEFAULT_LAYOUT_BY_VARIANT[variant] || []).map((item) => ({ ...item }));
}
function getTabLabel(tab) {
  return TAB_LABELS[tab] || tab;
}
function getInputTypeLabel(type) {
  return INPUT_TYPE_LABELS[type] || type;
}
function getAvailableFieldsGrouped(variant, options = {}) {
  const fields = getAvailableFields(variant, options);
  const tabOrder = Object.keys(TAB_LABELS);
  const groups = {};
  fields.forEach((f) => {
    if (!groups[f.tab])
      groups[f.tab] = [];
    groups[f.tab].push(f);
  });
  return tabOrder.filter((tab) => groups[tab] && groups[tab].length > 0).map((tab) => ({
    tab,
    label: getTabLabel(tab),
    fields: groups[tab]
  }));
}
const PinnedSlot = {
  name: "PinnedSlot",
  functional: true,
  props: {
    slotName: { type: String, required: true },
    slotScopeData: { type: Object, default: () => ({}) },
    wrapperClass: { type: String, default: "" }
  },
  render(h, ctx) {
    const parent = ctx.parent;
    const slot = parent.$scopedSlots[ctx.props.slotName] || parent.$slots[ctx.props.slotName];
    const content = typeof slot === "function" ? slot(ctx.props.slotScopeData) : slot;
    return h("div", {
      class: [ctx.props.wrapperClass].filter(Boolean)
    }, content || []);
  }
};
const _sfc_main$6 = {
  name: "ItemFormPinnedBar",
  components: { draggable, PinnedSlot },
  props: {
    variant: { type: String, required: true },
    pinnedFields: { type: Array, default: () => [] },
    saving: { type: Boolean, default: false },
    globalIgvHandling: { type: Boolean, default: true }
  },
  data() {
    return {
      editing: false,
      draftPins: [],
      originalDraftSignature: null,
      addPanelOpen: false,
      addSearch: "",
      resizingIdx: null,
      resizeState: null
    };
  },
  computed: {
    catalogByKey() {
      const available = getAvailableFields(this.variant, {
        globalIgvHandling: this.globalIgvHandling
      });
      return available.reduce((acc, f) => {
        acc[f.key] = f;
        return acc;
      }, {});
    },
    groupedAvailable() {
      return getAvailableFieldsGrouped(this.variant, {
        globalIgvHandling: this.globalIgvHandling
      });
    },
    unavailableFieldsByKey() {
      return getUnavailableFields(this.variant, {
        globalIgvHandling: this.globalIgvHandling
      }).reduce((acc, f) => {
        acc[f.key] = f;
        return acc;
      }, {});
    },
    filteredAddGroups() {
      const q = (this.addSearch || "").trim().toLowerCase();
      const groups = this.groupedAvailable.map((group) => ({
        ...group,
        fields: [...group.fields]
      }));
      Object.values(this.unavailableFieldsByKey).forEach((field) => {
        if (q && !field.label.toLowerCase().includes(q)) {
          return;
        }
        let group = groups.find((g) => g.tab === field.tab);
        if (!group) {
          group = {
            tab: field.tab,
            label: getTabLabel(field.tab),
            fields: []
          };
          groups.push(group);
        }
        group.fields.push(field);
      });
      return groups.map((group) => ({
        ...group,
        fields: group.fields.filter((f) => !q || f.label.toLowerCase().includes(q))
      })).filter((group) => group.fields.length > 0);
    },
    sortedPins() {
      return [...this.pinnedFields].filter((p) => this.isSpacer(p) || this.catalogByKey[p.field_key]).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
  },
  watch: {
    editing(value) {
      this.$emit("editing-changed", value);
    }
  },
  methods: {
    enterEditMode() {
      this.draftPins = this.sortedPins.map((p) => ({ ...p }));
      this.originalDraftSignature = this.layoutSignature(this.draftPins);
      this.editing = true;
      this.addPanelOpen = false;
    },
    exitEditMode() {
      this.editing = false;
      this.addPanelOpen = false;
      this.addSearch = "";
      this.originalDraftSignature = null;
    },
    cancelEdit() {
      if (!this.hasUnsavedLayoutChanges()) {
        this.exitEditMode();
        return;
      }
      this.$confirm("Hay cambios sin guardar en el editor. Si cierras ahora, se perderán.", "Cerrar sin guardar", {
        confirmButtonText: "Cerrar sin guardar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        this.exitEditMode();
      }).catch(() => {
      });
    },
    hasUnsavedLayoutChanges() {
      return this.layoutSignature(this.draftPins) !== this.originalDraftSignature;
    },
    layoutSignature(pins) {
      return JSON.stringify((pins || []).map((p, idx) => ({
        field_key: p.field_key,
        width: parseInt(p.width, 10) || 3,
        order: idx
      })));
    },
    onDragEnd() {
      this.draftPins = this.draftPins.map((p, idx) => ({ ...p, order: idx }));
    },
    openAddPanel() {
      this.addPanelOpen = true;
      this.$nextTick(() => {
        const el = this.$refs.addSearchInput;
        if (el && typeof el.focus === "function")
          el.focus();
      });
    },
    closeAddPanel() {
      this.addPanelOpen = false;
      this.addSearch = "";
    },
    addPinFromPanel(fieldKey) {
      if (this.isFieldPinned(fieldKey) || this.isFieldUnavailable(fieldKey))
        return;
      this.pinField(fieldKey);
    },
    isFieldUnavailable(fieldKey) {
      const field = getFieldByKey(fieldKey);
      return !!(field && isFieldHiddenByGlobalIgv(field, this.globalIgvHandling));
    },
    fieldUnavailableReason(fieldKey) {
      if (!this.isFieldUnavailable(fieldKey))
        return "";
      const field = getFieldByKey(fieldKey);
      return field && field.unavailableReason ? field.unavailableReason : "No disponible con la configuración actual.";
    },
    isSpacer(pin) {
      const key = pin && typeof pin === "object" ? pin.field_key : pin;
      return typeof key === "string" && key.indexOf("__spacer__") === 0;
    },
    addSpacer() {
      if (!this.editing)
        this.enterEditMode();
      const key = `__spacer__${Date.now()}_${this.draftPins.length}`;
      this.draftPins.push({
        field_key: key,
        width: 2,
        order: this.draftPins.length
      });
    },
    isFieldPinned(fieldKey) {
      return this.draftPins.some((p) => p.field_key === fieldKey);
    },
    /**
     * Pública: usada desde form.vue via $refs cuando el usuario hace clic
     * en "Fijar arriba" en un wrapper del form.
     */
    pinField(fieldKey) {
      if (!this.editing)
        this.enterEditMode();
      if (this.isFieldPinned(fieldKey) || this.isFieldUnavailable(fieldKey))
        return;
      const field = getFieldByKey(fieldKey);
      if (!field)
        return;
      this.draftPins.push({
        field_key: fieldKey,
        width: field.defaultWidth || 3,
        order: this.draftPins.length
      });
    },
    removePin(idx) {
      this.draftPins.splice(idx, 1);
      this.draftPins = this.draftPins.map((p, i) => ({ ...p, order: i }));
    },
    resetLayout() {
      this.draftPins = getDefaultLayout(this.variant);
    },
    confirmEdit() {
      const payload = this.draftPins.filter((p) => this.isSpacer(p) || !this.isFieldUnavailable(p.field_key)).map((p, idx) => ({
        field_key: p.field_key,
        width: parseInt(p.width, 10) || 3,
        order: idx
      }));
      this.$emit("save", payload, () => {
        this.exitEditMode();
      });
    },
    columnClass(width) {
      const w = Math.max(1, Math.min(12, parseInt(width, 10) || 3));
      return `col-md-${w}`;
    },
    inputLabel(type) {
      return getInputTypeLabel(type);
    },
    pinTitle(pin) {
      if (this.isSpacer(pin))
        return "Espaciado";
      const field = this.catalogByKey[pin.field_key];
      return field && field.label ? field.label : pin.field_key;
    },
    /* ─── Resize por borde derecho ─── */
    onResizeStart(event, idx) {
      const cell = this.$refs.pinCells && this.$refs.pinCells[idx];
      if (!cell)
        return;
      const container = cell.parentElement;
      if (!container)
        return;
      const containerStyle = window.getComputedStyle(container);
      const paddingX = parseFloat(containerStyle.paddingLeft || "0") + parseFloat(containerStyle.paddingRight || "0");
      const colWidth = Math.max(1, (container.clientWidth - paddingX) / 12);
      this.resizingIdx = idx;
      this.resizeState = {
        idx,
        startX: event.clientX,
        startWidth: this.draftPins[idx].width,
        colWidth
      };
      window.addEventListener("mousemove", this.onResizeMove);
      window.addEventListener("mouseup", this.onResizeEnd);
    },
    onResizeMove(event) {
      if (!this.resizeState)
        return;
      const deltaPx = event.clientX - this.resizeState.startX;
      const deltaCols = Math.round(deltaPx / this.resizeState.colWidth);
      const newWidth = Math.max(1, Math.min(12, this.resizeState.startWidth + deltaCols));
      if (this.draftPins[this.resizeState.idx].width !== newWidth) {
        this.$set(this.draftPins[this.resizeState.idx], "width", newWidth);
      }
    },
    onResizeEnd() {
      this.resizingIdx = null;
      this.resizeState = null;
      window.removeEventListener("mousemove", this.onResizeMove);
      window.removeEventListener("mouseup", this.onResizeEnd);
    }
  },
  beforeDestroy() {
    window.removeEventListener("mousemove", this.onResizeMove);
    window.removeEventListener("mouseup", this.onResizeEnd);
  }
};
var _sfc_render$6 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "item-form-pinned-bar mb-2", class: { "is-editing": _vm.editing } }, [_vm.editing ? _c("div", { staticClass: "d-flex flex-column align-items-start gap-1 mb-2" }, [_vm._m(0), _c("small", { staticClass: "text-muted" }, [_vm._v(" Arrastra para reordenar. Mueve el borde derecho para cambiar el ancho. Se guarda para todo el tenant. ")])]) : _vm._e(), !_vm.editing ? _c("div", { staticClass: "row g-2 mb-3" }, _vm._l(_vm.sortedPins, function(pin) {
    return _c("pinned-slot", { key: pin.field_key, attrs: { "slot-name": pin.field_key, "slot-scope-data": { field: _vm.catalogByKey[pin.field_key], width: pin.width }, "wrapper-class": _vm.columnClass(pin.width) } });
  }), 1) : _vm._e(), _vm.editing ? _c("div", { staticClass: "pinned-bar-editing" }, [_c("draggable", { staticClass: "row g-0", attrs: { "animation": 200, "handle": ".ifb-drag-handle" }, on: { "end": _vm.onDragEnd }, model: { value: _vm.draftPins, callback: function($$v) {
    _vm.draftPins = $$v;
  }, expression: "draftPins" } }, _vm._l(_vm.draftPins, function(pin, idx) {
    return _c("div", { key: pin.field_key, ref: "pinCells", refInFor: true, class: [
      "pinned-cell-edit",
      _vm.columnClass(pin.width),
      { "pinned-cell-edit--resizing": _vm.resizingIdx === idx }
    ] }, [_c("div", { staticClass: "pinned-cell-edit-inner" }, [_c("div", { staticClass: "pinned-cell-edit-toolbar" }, [_c("span", { staticClass: "ifb-drag-handle", attrs: { "title": "Arrastrar para reordenar" } }, [_c("i", { staticClass: "el-icon-rank" })]), _c("span", { staticClass: "ifb-pin-label", attrs: { "title": _vm.pinTitle(pin) } }, [_vm._v(" " + _vm._s(_vm.pinTitle(pin))), _vm.catalogByKey[pin.field_key] && _vm.catalogByKey[pin.field_key].required ? _c("span", { staticClass: "ifb-required" }, [_vm._v("*")]) : _vm._e()]), _c("button", { staticClass: "ifb-pin-remove", attrs: { "type": "button", "title": "Quitar de la barra" }, on: { "click": function($event) {
      return _vm.removePin(idx);
    } } }, [_c("i", { staticClass: "el-icon-close" })])]), _c("div", { staticClass: "pinned-cell-edit-preview" }, [_vm.isSpacer(pin) ? _c("div", { staticClass: "ifb-spacer-preview" }, [_vm._v(" Espacio en blanco ")]) : _c("pinned-slot", { attrs: { "slot-name": pin.field_key, "slot-scope-data": { field: _vm.catalogByKey[pin.field_key], width: pin.width } } })], 1), _c("div", { staticClass: "ifb-resize-handle", class: { "ifb-resize-handle--active": _vm.resizingIdx === idx }, attrs: { "title": "Arrastra para cambiar el ancho" }, on: { "mousedown": function($event) {
      $event.preventDefault();
      return _vm.onResizeStart($event, idx);
    } } })])]);
  }), 0), _c("div", { staticClass: "d-flex gap-2" }, [!_vm.addPanelOpen ? _c("button", { staticClass: "ifb-add-trigger", attrs: { "type": "button" }, on: { "click": _vm.openAddPanel } }, [_c("i", { staticClass: "el-icon-plus" }), _vm._v(" Agregar campo a la barra fijada ")]) : _c("button", { staticClass: "ifb-add-trigger", attrs: { "type": "button" }, on: { "click": _vm.closeAddPanel } }, [_c("i", { staticClass: "el-icon-close" }), _vm._v(" Cerrar ")]), _c("button", { staticClass: "btn second-buton mt-2", staticStyle: { "min-width": "195px" }, attrs: { "type": "button" }, on: { "click": _vm.addSpacer } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-space me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 10v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1 -1v-3" } })]), _vm._v(" Agregar espaciado ")])]), _vm.addPanelOpen ? _c("div", { staticClass: "ifb-add-panel" }, [_c("div", { staticClass: "d-flex align-items-center gap-2 p-2 border-bottom bg-light" }, [_c("el-input", { ref: "addSearchInput", staticClass: "flex-grow-1", attrs: { "size": "small", "placeholder": "Buscar campo...", "prefix-icon": "el-icon-search", "clearable": "" }, model: { value: _vm.addSearch, callback: function($$v) {
    _vm.addSearch = $$v;
  }, expression: "addSearch" } }), _c("button", { staticClass: "btn btn-sm btn-link text-muted px-2", attrs: { "type": "button" }, on: { "click": _vm.closeAddPanel } }, [_c("i", { staticClass: "el-icon-close" })])], 1), _c("div", { staticClass: "ifb-add-panel-body" }, [_vm._l(_vm.filteredAddGroups, function(group) {
    return _c("div", { key: group.tab, staticClass: "ifb-add-group" }, [_c("div", { staticClass: "ifb-add-group-title" }, [_vm._v(_vm._s(group.label))]), _vm._l(group.fields, function(field) {
      return _c("div", { key: field.key, class: ["ifb-add-row", { "is-disabled": _vm.isFieldPinned(field.key) || _vm.isFieldUnavailable(field.key) }], attrs: { "title": _vm.fieldUnavailableReason(field.key) }, on: { "click": function($event) {
        return _vm.addPinFromPanel(field.key);
      } } }, [_c("span", { staticClass: "ifb-add-row-icon" }, [_c("i", { class: _vm.isFieldPinned(field.key) ? "el-icon-check" : _vm.isFieldUnavailable(field.key) ? "el-icon-warning-outline" : "el-icon-plus" })]), _c("span", { staticClass: "ifb-add-row-label" }, [_vm._v(" " + _vm._s(field.label) + " "), _vm.isFieldUnavailable(field.key) ? _c("small", { staticClass: "d-block text-muted mt-1" }, [_vm._v(" " + _vm._s(_vm.fieldUnavailableReason(field.key)) + " ")]) : _vm._e()]), _c("span", { staticClass: "ifb-add-row-type" }, [_vm._v(_vm._s(_vm.inputLabel(field.type)))])]);
    })], 2);
  }), _vm.filteredAddGroups.length === 0 ? _c("div", { staticClass: "text-center text-muted p-3 small" }, [_vm._v(" No se encontraron campos que coincidan. ")]) : _vm._e()], 2)]) : _vm._e()], 1) : _vm._e()]);
};
var _sfc_staticRenderFns$6 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", { staticClass: "ifb-badge" }, [_c("i", { staticClass: "el-icon-set-up" }), _vm._v(" PERSONALIZANDO BARRA FIJADA ")]);
}];
var __component__$6 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$6,
  _sfc_render$6,
  _sfc_staticRenderFns$6,
  false,
  null,
  null,
  null,
  null
);
const ItemFormPinnedBar = __component__$6.exports;
const suppliesTab_vue_vue_type_style_index_0_scoped_8ee3f05b_lang = "";
const _sfc_main$5 = {
  name: "SuppliesTab",
  props: {
    itemId: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      availableSupplies: [],
      itemSupplies: [],
      selectedSupplyId: null,
      selectedQuantity: null,
      saving: false
    };
  },
  computed: {
    productionCost() {
      return this.itemSupplies.reduce((sum, item) => {
        return sum + this.calculateLineCost(item);
      }, 0);
    },
    suggestedPrice() {
      return this.productionCost * 1.2;
    }
  },
  mounted() {
    this.loadAvailableSupplies();
    if (this.itemId) {
      this.loadItemSupplies();
    }
  },
  watch: {
    itemId(newVal) {
      if (newVal) {
        this.loadItemSupplies();
      } else {
        this.itemSupplies = [];
      }
    }
  },
  methods: {
    /**
     * Calcula el costo efectivo de un insumo (costo + merma)
     */
    calculateEffectiveCost(cost, wastePercentage) {
      const wasteFactor = 1 + parseFloat(wastePercentage) / 100;
      return parseFloat(cost) * wasteFactor;
    },
    /**
     * Calcula el costo total de una línea (costo efectivo × cantidad)
     */
    calculateLineCost(item) {
      const effectiveCost = this.calculateEffectiveCost(item.cost, item.waste_percentage);
      return effectiveCost * parseFloat(item.quantity);
    },
    async loadAvailableSupplies() {
      try {
        const response = await this.$http.get("/restaurant/item-supplies/available/list");
        if (response.data.success) {
          this.availableSupplies = response.data.data;
        }
      } catch (error) {
        this.$message.error("Error al cargar insumos disponibles");
        console.error(error);
      }
    },
    async loadItemSupplies() {
      if (!this.itemId)
        return;
      try {
        const response = await this.$http.get(`/restaurant/item-supplies/${this.itemId}`);
        if (response.data.success) {
          this.itemSupplies = response.data.data;
        }
      } catch (error) {
        this.$message.error("Error al cargar insumos del item");
        console.error(error);
      }
    },
    addSupply() {
      if (!this.selectedSupplyId || !this.selectedQuantity || this.selectedQuantity <= 0) {
        this.$message.warning("Seleccione un insumo y una cantidad válida");
        return;
      }
      const exists = this.itemSupplies.find((item) => item.supply_id === this.selectedSupplyId);
      if (exists) {
        this.$message.warning("Este insumo ya fue agregado");
        return;
      }
      const supply = this.availableSupplies.find((s) => s.id === this.selectedSupplyId);
      if (!supply)
        return;
      this.itemSupplies.push({
        supply_id: supply.id,
        supply_name: supply.name,
        unit_type: supply.unit_type,
        quantity: this.selectedQuantity,
        cost: supply.cost,
        waste_percentage: supply.waste_percentage
      });
      this.selectedSupplyId = null;
      this.selectedQuantity = null;
    },
    removeSupply(index) {
      this.itemSupplies.splice(index, 1);
    },
    async saveSupplies() {
      if (!this.itemId) {
        this.$message.warning("Debe guardar el item antes de agregar insumos");
        return;
      }
      if (this.itemSupplies.length === 0) {
        this.$message.warning("No hay insumos para guardar");
        return;
      }
      this.saving = true;
      try {
        const supplies = this.itemSupplies.map((item) => ({
          supply_id: item.supply_id,
          quantity: item.quantity
        }));
        const response = await this.$http.post("/restaurant/item-supplies", {
          item_id: this.itemId,
          supplies
        });
        if (response.data.success) {
          this.$message.success(response.data.message);
          await this.loadItemSupplies();
        } else {
          this.$message.error(response.data.message);
        }
      } catch (error) {
        if (error.response && error.response.data && error.response.data.message) {
          this.$message.error(error.response.data.message);
        } else {
          this.$message.error("Error al guardar insumos");
        }
        console.error(error);
      } finally {
        this.saving = false;
      }
    }
  }
};
var _sfc_render$5 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "supplies-tab" }, [_c("div", { staticClass: "row mb-3" }, [_c("div", { staticClass: "col-md-6 form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Seleccionar Insumo")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione un insumo", "filterable": "" }, model: { value: _vm.selectedSupplyId, callback: function($$v) {
    _vm.selectedSupplyId = $$v;
  }, expression: "selectedSupplyId" } }, _vm._l(_vm.availableSupplies, function(supply) {
    return _c("el-option", { key: supply.id, attrs: { "label": `${supply.name} (${supply.unit_type})`, "value": supply.id } });
  }), 1)], 1), _c("div", { staticClass: "col-md-3 form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input", { attrs: { "type": "number", "step": "0.0001", "min": "0.0001", "placeholder": "0.0000" }, model: { value: _vm.selectedQuantity, callback: function($$v) {
    _vm.selectedQuantity = _vm._n($$v);
  }, expression: "selectedQuantity" } })], 1), _c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" ")]), _c("el-button", { staticStyle: { "width": "100%" }, attrs: { "type": "primary", "disabled": !_vm.selectedSupplyId || !_vm.selectedQuantity || _vm.selectedQuantity <= 0 }, on: { "click": _vm.addSupply } }, [_vm._v(" Agregar ")])], 1)]), _c("el-table", { staticStyle: { "width": "100%" }, attrs: { "data": _vm.itemSupplies, "border": "", "empty-text": "No hay insumos agregados" } }, [_c("el-table-column", { attrs: { "label": "Insumo", "prop": "supply_name" } }), _c("el-table-column", { attrs: { "label": "Unidad", "prop": "unit_type", "width": "120" } }), _c("el-table-column", { attrs: { "label": "Cantidad", "prop": "quantity", "width": "120", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_vm._v(" " + _vm._s(parseFloat(scope.row.quantity).toFixed(4)) + " ")];
  } }]) }), _c("el-table-column", { attrs: { "label": "Costo Unitario", "width": "140", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_vm._v(" S/ " + _vm._s(_vm.calculateEffectiveCost(scope.row.cost, scope.row.waste_percentage).toFixed(2)) + " ")];
  } }]) }), _c("el-table-column", { attrs: { "label": "Total", "width": "140", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_vm._v(" S/ " + _vm._s(_vm.calculateLineCost(scope.row).toFixed(2)) + " ")];
  } }]) }), _c("el-table-column", { attrs: { "label": "Acciones", "width": "100", "align": "center" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.removeSupply(scope.$index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])];
  } }]) })], 1), _vm.itemSupplies.length > 0 ? _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12 text-end mb-2" }, [_c("el-button", { attrs: { "type": "success", "loading": _vm.saving }, on: { "click": _vm.saveSupplies } }, [_vm._v(" " + _vm._s(_vm.saving ? "Guardando..." : "Guardar Insumos") + " ")])], 1), _c("div", { staticClass: "col-md-12" }, [_c("el-card", { attrs: { "shadow": "hover" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 text-end" }, [_c("h4", [_c("strong", [_vm._v("Costo de Producción Total: ")]), _c("span", { staticClass: "text-primary" }, [_vm._v(_vm._s(_vm.productionCost.toFixed(2)))])])]), _c("div", { staticClass: "col-md-12 text-end" }, [_c("h4", [_c("strong", [_vm._v("Precio Sugerido (Costo + 20%): ")]), _c("span", { staticClass: "text-success" }, [_vm._v(_vm._s(_vm.suggestedPrice.toFixed(2)))])])])])])], 1)]) : _vm._e()], 1);
};
var _sfc_staticRenderFns$5 = [];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  "8ee3f05b",
  null,
  null
);
const SuppliesTab = __component__$5.exports;
const modifiersTab_vue_vue_type_style_index_0_scoped_8672b3d1_lang = "";
const _sfc_main$4 = {
  name: "ModifiersTab",
  props: {
    itemId: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      availableGroups: [],
      itemGroups: [],
      selectedGroupIds: [],
      saving: false
    };
  },
  mounted() {
    this.loadAvailableGroups();
    if (this.itemId)
      this.loadItemGroups();
  },
  watch: {
    itemId(newVal) {
      if (newVal)
        this.loadItemGroups();
      else
        this.itemGroups = [];
    }
  },
  methods: {
    async loadAvailableGroups() {
      try {
        const res = await this.$http.get("/restaurant/modifier-groups/records");
        if (res.data && res.data.data)
          this.availableGroups = res.data.data;
      } catch (e) {
        this.$message.error("Error al cargar grupos de modificadores");
        console.error(e);
      }
    },
    async loadItemGroups() {
      if (!this.itemId)
        return;
      try {
        const res = await this.$http.get(`/restaurant/items/${this.itemId}/modifier-groups`);
        if (res.data && res.data.data) {
          this.itemGroups = res.data.data;
        }
      } catch (e) {
        this.$message.error("Error al cargar grupos asignados");
        console.error(e);
      }
    },
    async assignGroups() {
      if (!this.itemId) {
        this.$message.warning("Debe guardar el item antes de asignar grupos");
        return;
      }
      this.saving = true;
      try {
        const existingIds = this.itemGroups.map((g) => g.id);
        const newIds = this.selectedGroupIds.filter((id) => !existingIds.includes(id));
        if (newIds.length === 0) {
          this.$message.warning("Los grupos seleccionados ya están asignados");
          this.saving = false;
          return;
        }
        const allIds = [...existingIds, ...newIds];
        const payload = {
          group_ids: allIds
        };
        const res = await this.$http.post(`/restaurant/items/${this.itemId}/modifier-groups`, payload);
        if (res.data && res.data.data) {
          this.$message.success("Grupos agregados correctamente");
          await this.loadItemGroups();
          this.selectedGroupIds = [];
        } else {
          this.$message.error("No se pudo asignar los grupos");
        }
      } catch (e) {
        this.$message.error("Error al asignar grupos");
        console.error(e);
      } finally {
        this.saving = false;
      }
    },
    async removeGroup(groupId) {
      if (!this.itemId)
        return;
      const remaining = this.itemGroups.map((g) => g.id).filter((id) => id !== groupId);
      try {
        const res = await this.$http.post(`/restaurant/items/${this.itemId}/modifier-groups`, { group_ids: remaining });
        if (res.data && res.data.data) {
          this.$message.success("Grupo removido");
          await this.loadItemGroups();
        } else {
          this.$message.error("No se pudo remover el grupo");
        }
      } catch (e) {
        this.$message.error("Error al remover grupo");
        console.error(e);
      }
    },
    formatPrice(price) {
      const p = Number(price) || 0;
      return p === 0 ? "Gratis" : `S/ ${p.toFixed(2)}`;
    }
  }
};
var _sfc_render$4 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "modifiers-tab" }, [_c("div", { staticClass: "row mb-3" }, [_c("div", { staticClass: "col-md-8 form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Grupos de Modificadores")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione uno o varios grupos", "filterable": "", "multiple": "" }, model: { value: _vm.selectedGroupIds, callback: function($$v) {
    _vm.selectedGroupIds = $$v;
  }, expression: "selectedGroupIds" } }, _vm._l(_vm.availableGroups, function(group) {
    return _c("el-option", { key: group.id, attrs: { "label": group.name, "value": group.id } });
  }), 1)], 1), _c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" ")]), _c("el-button", { staticStyle: { "width": "100%" }, attrs: { "type": "primary", "disabled": !_vm.selectedGroupIds || _vm.selectedGroupIds.length === 0 || _vm.saving }, on: { "click": _vm.assignGroups } }, [_vm._v(" " + _vm._s(_vm.saving ? "Guardando..." : "Agregar Grupos") + " ")])], 1)]), _c("el-table", { staticStyle: { "width": "100%" }, attrs: { "data": _vm.itemGroups, "border": "", "empty-text": "No hay grupos asignados" } }, [_c("el-table-column", { attrs: { "label": "Grupo", "prop": "name", "width": "200" } }), _c("el-table-column", { attrs: { "label": "Selección", "width": "140" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("span", [_vm._v(_vm._s(scope.row.selection_type === "single" ? "Única" : "Múltiple"))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Productos", "min-width": "300" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("div", {}, [_vm._l(scope.row.items, function(item, idx) {
      return _c("el-tag", { key: idx, staticClass: "me-1 mb-1", attrs: { "size": "small", "type": "info" } }, [_vm._v(" " + _vm._s(item.name || `Item #${item.item_id}`) + " "), _c("el-tag", { staticClass: "ms-1", staticStyle: { "margin-left": "6px" }, attrs: { "size": "mini", "type": item.price > 0 ? "success" : "" } }, [_vm._v(" " + _vm._s(_vm.formatPrice(item.price)) + " ")])], 1);
    }), !scope.row.items || scope.row.items.length === 0 ? _c("span", { staticClass: "text-muted" }, [_vm._v("Sin productos")]) : _vm._e()], 2)];
  } }]) }), _c("el-table-column", { attrs: { "align": "center" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.removeGroup(scope.row.pivot.modifier_group_id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])];
  } }]) })], 1)], 1);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  "8672b3d1",
  null,
  null
);
const ModifiersTab = __component__$4.exports;
const variation_picker_vue_vue_type_style_index_0_scoped_7912ac8b_lang = "";
const _sfc_main$3 = {
  name: "ItemVariationPicker",
  props: {
    showDialog: { default: false },
    productVariables: { type: Array, default: () => [] },
    selectedVariableIds: { type: Array, default: () => [] }
  },
  data() {
    return {
      sel_variable_ids: []
    };
  },
  methods: {
    open() {
      this.sel_variable_ids = [...this.selectedVariableIds];
    },
    toggleVariable(variableId) {
      const index = this.sel_variable_ids.indexOf(variableId);
      if (index === -1) {
        this.sel_variable_ids.push(variableId);
      } else {
        this.sel_variable_ids.splice(index, 1);
      }
    },
    apply() {
      this.$emit("apply", {
        selected_variable_ids: [...this.sel_variable_ids]
      });
      this.$emit("update:showDialog", false);
    },
    cancel() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$3 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Seleccionar atributos", "visible": _vm.showDialog, "close-on-click-modal": false, "append-to-body": "", "top": "7vh", "width": "560px" }, on: { "open": _vm.open, "close": _vm.cancel } }, [_c("p", { staticClass: "text-muted mt-0" }, [_vm._v(" Activa las variables que participarán en las combinaciones de este producto. Sus valores se eligen en la pestaña Atributos. ")]), _c("div", { staticClass: "pv-chip-group" }, _vm._l(_vm.productVariables, function(variable) {
    return _c("span", { key: "variable-chip-" + variable.id, staticClass: "pv-chip", class: { active: _vm.sel_variable_ids.includes(variable.id) }, on: { "click": function($event) {
      return _vm.toggleVariable(variable.id);
    } } }, [_vm._v(" " + _vm._s(variable.name) + " ")]);
  }), 0), _vm.productVariables.length === 0 ? _c("p", { staticClass: "text-muted mb-0" }, [_vm._v(" Aún no hay variables activas. ")]) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("a", { staticClass: "me-auto align-self-center", attrs: { "href": "/configurations/product-variables", "target": "_blank" } }, [_c("i", { staticClass: "fa fa-cog" }), _vm._v(" Gestionar atributos ")]), _c("el-button", { staticClass: "second-buton", attrs: { "size": "small" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.cancel.apply(null, arguments);
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "size": "small", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.apply.apply(null, arguments);
  } } }, [_vm._v("Aplicar")])], 1)]);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  "7912ac8b",
  null,
  null
);
const VariationPicker = __component__$3.exports;
const _sfc_main$2 = {
  name: "ItemImagesManager",
  components: { draggable },
  props: {
    images: { type: Array, default: () => [] },
    max: { type: Number, default: 8 },
    action: { type: String, required: true },
    headers: { type: Object, default: () => ({}) },
    allowedTypes: { type: Array, default: () => [] },
    maxSizeKb: { type: Number, default: 2048 },
    hint: { type: String, default: "" }
  },
  data() {
    return {
      visible: false,
      pending: [],
      finished: {},
      errors: []
    };
  },
  computed: {
    count() {
      return this.images.length + this.pending.length;
    },
    isEmpty() {
      return !this.images.length && !this.pending.length && !this.errors.length;
    },
    tooltip() {
      return `La primera es la principal y es la que se usa en todo el sistema; las demás se muestran en la galería del producto de la tienda virtual y del restaurante. ${this.hint}`;
    }
  },
  methods: {
    open() {
      this.visible = true;
    },
    validationError(file) {
      if (this.allowedTypes.length && !this.allowedTypes.includes(file.type))
        return "Formato no válido";
      if (file.size / 1024 > this.maxSizeKb) {
        return `Supera ${(this.maxSizeKb / 1024).toFixed(1).replace(".0", "")} MB`;
      }
      return null;
    },
    onBeforeUpload(file) {
      const error = this.validationError(file);
      if (error) {
        this.errors.push({ uid: file.uid, name: file.name, message: error });
        return false;
      }
      if (this.count >= this.max)
        return false;
      this.pending.push({ uid: file.uid, percent: 0 });
      return true;
    },
    onProgress(event, file) {
      const upload = this.pending.find((row) => row.uid === file.uid);
      if (upload)
        upload.percent = Math.round(event.percent || 0);
    },
    onSuccess(response, file) {
      if (!response.success)
        return this.fail(file, response.message || "No se pudo subir");
      this.finish(file.uid, {
        key: `new-${file.uid}`,
        source: "new",
        filename: response.data.filename,
        temp_path: response.data.temp_path,
        url: response.data.temp_image
      });
    },
    onError(error, file) {
      this.fail(file, "No se pudo subir");
    },
    fail(file, message) {
      this.errors.push({ uid: file.uid, name: file.name, message });
      this.finish(file.uid, null);
    },
    finish(uid, image) {
      this.finished[uid] = image;
      while (this.pending.length && this.pending[0].uid in this.finished) {
        const next = this.pending.shift().uid;
        if (this.finished[next])
          this.$emit("add", this.finished[next]);
        delete this.finished[next];
      }
    },
    dismiss(error) {
      this.errors = this.errors.filter((row) => row !== error);
    },
    retry(error) {
      this.dismiss(error);
      const input = this.$refs.add ? this.$refs.add.$el.querySelector('input[type="file"]') : null;
      if (input)
        input.click();
    }
  }
};
var _sfc_render$2 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "image-manager-control" }, [_c("button", { staticClass: "image-manager-control__cover avatar-uploader", attrs: { "type": "button", "title": _vm.images.length ? "Gestionar imágenes" : "Agregar imágenes" }, on: { "click": _vm.open } }, [_c("span", { staticClass: "el-upload" }, [_vm.images.length ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.images[0].url, "alt": "" } }) : _c("i", { staticClass: "el-icon-picture-outline avatar-uploader-icon" })]), _vm.images.length > 1 ? _c("span", { staticClass: "image-manager-control__more bg-white rounded" }, [_c("el-tag", { attrs: { "size": "mini" } }, [_vm._v("+" + _vm._s(_vm.images.length - 1))])], 1) : _vm._e()]), _c("div", { staticClass: "d-flex flex-column ms-2" }, [_c("label", { staticClass: "mb-0" }, [_vm._v(" Imágenes "), _c("el-tooltip", { attrs: { "content": _vm.tooltip } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("button", { staticClass: "btn btn-sm second-buton", attrs: { "type": "button" }, on: { "click": _vm.open } }, [_vm._v(" " + _vm._s(_vm.images.length ? "Gestionar" : "Agregar") + " ")])])]), _c("el-dialog", { attrs: { "visible": _vm.visible, "append-to-body": "", "width": "480px" }, on: { "update:visible": function($event) {
    _vm.visible = $event;
  } } }, [_c("span", { staticClass: "el-dialog__title", attrs: { "slot": "title" }, slot: "title" }, [_vm._v(" Imágenes del producto "), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.count) + "/" + _vm._s(_vm.max))])]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isEmpty, expression: "isEmpty" }] }, [_c("el-upload", { staticClass: "image-manager__dropzone", attrs: { "action": _vm.action, "data": { "type": "items" }, "headers": _vm.headers, "before-upload": _vm.onBeforeUpload, "on-progress": _vm.onProgress, "on-success": _vm.onSuccess, "on-error": _vm.onError, "show-file-list": false, "multiple": "", "drag": "" } }, [_c("i", { staticClass: "el-icon-upload" }), _c("div", { staticClass: "el-upload__text" }, [_vm._v("Arrastra tus imágenes aquí o "), _c("em", [_vm._v("haz clic para buscarlas")])])]), _c("p", { staticClass: "text-muted image-manager__hint" }, [_vm._v("La primera imagen será la principal. " + _vm._s(_vm.hint))])], 1), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isEmpty, expression: "!isEmpty" }] }, [_c("draggable", { staticClass: "image-manager__cards pt-2", attrs: { "value": _vm.images, "animation": 150, "delay": 150, "delay-on-touch-only": true, "draggable": ".is-image", "filter": ".image-manager__remove, .image-manager__action", "prevent-on-filter": false, "ghost-class": "image-manager__card--ghost" }, on: { "input": function($event) {
    return _vm.$emit("reorder", $event);
  } } }, [_vm._l(_vm.images, function(image, index) {
    return _c("div", { key: image.key, staticClass: "image-manager__card is-image" }, [_c("div", { staticClass: "image-manager__thumb avatar-uploader" }, [_c("span", { staticClass: "el-upload" }, [_c("img", { staticClass: "avatar", attrs: { "src": image.url, "alt": "", "draggable": "false" } })]), _c("el-button", { staticClass: "image-manager__remove", attrs: { "icon": "el-icon-close", "circle": "", "title": "Quitar imagen" }, on: { "click": function($event) {
      return _vm.$emit("remove", index);
    } } })], 1), index === 0 ? _c("el-tag", { attrs: { "size": "mini" } }, [_vm._v("★ Principal")]) : _c("a", { staticClass: "image-manager__action text-primary", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.$emit("make-main", index);
    } } }, [_vm._v("Hacer principal")])], 1);
  }), _c("template", { slot: "footer" }, [_vm._l(_vm.pending, function(upload) {
    return _c("div", { key: `pending-${upload.uid}`, staticClass: "image-manager__card" }, [_c("div", { staticClass: "image-manager__thumb avatar-uploader" }, [_c("span", { staticClass: "el-upload" }, [_c("el-progress", { staticClass: "image-manager__progress", attrs: { "percentage": upload.percent, "show-text": false, "stroke-width": 4 } })], 1)]), _c("small", { staticClass: "text-muted" }, [_vm._v("Subiendo…")])]);
  }), _vm._l(_vm.errors, function(error) {
    return _c("div", { key: `error-${error.uid}`, staticClass: "image-manager__card" }, [_c("el-tooltip", { attrs: { "content": error.name, "placement": "top" } }, [_c("div", { staticClass: "image-manager__thumb avatar-uploader" }, [_c("span", { staticClass: "el-upload" }, [_c("i", { staticClass: "el-icon-warning-outline avatar-uploader-icon text-danger" })]), _c("el-button", { staticClass: "image-manager__remove", attrs: { "icon": "el-icon-close", "circle": "", "title": "Descartar" }, on: { "click": function($event) {
      return _vm.dismiss(error);
    } } })], 1)]), _c("small", { staticClass: "text-danger image-manager__error" }, [_vm._v(_vm._s(error.message))]), _c("a", { staticClass: "image-manager__action text-primary", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.retry(error);
    } } }, [_vm._v("Reintentar ↻")])], 1);
  }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.count < _vm.max, expression: "count < max" }], staticClass: "image-manager__card" }, [_c("el-upload", { ref: "add", staticClass: "image-manager__thumb avatar-uploader", attrs: { "action": _vm.action, "data": { "type": "items" }, "headers": _vm.headers, "before-upload": _vm.onBeforeUpload, "on-progress": _vm.onProgress, "on-success": _vm.onSuccess, "on-error": _vm.onError, "show-file-list": false, "multiple": "" } }, [_c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })])], 1)], 2)], 2), _c("p", { staticClass: "image-manager__hint", class: _vm.count >= _vm.max ? "text-danger" : "text-muted" }, [_vm.count >= _vm.max ? [_vm._v("Alcanzaste el límite de " + _vm._s(_vm.max) + " imágenes. Elimina una para subir otra.")] : [_vm._v("La primera es la principal · arrastra para reordenar")]], 2)], 1), _c("span", { staticClass: "d-flex justify-content-end", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    _vm.visible = false;
  } } }, [_vm._v("Guardar")])], 1)])], 1);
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
const ItemImagesManager = __component__$2.exports;
const ItemPricesTable_vue_vue_type_style_index_0_lang = "";
const ItemPricesTable_vue_vue_type_style_index_1_scoped_20219d31_lang = "";
const _sfc_main$1 = {
  name: "ItemPricesTable",
  props: {
    value: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      localPrices: [],
      availableLabels: []
    };
  },
  created() {
    this.loadPriceLabels();
  },
  watch: {
    value: {
      handler(newVal) {
        if (newVal && newVal.length > 0) {
          this.localPrices = newVal.map((p) => ({ ...p }));
        } else if (this.localPrices.length === 0) {
          this.localPrices = this.initializePrices(newVal);
        }
      },
      immediate: true,
      deep: true
    },
    availableLabels: {
      handler(newVal) {
        if (newVal && newVal.length > 0) {
          this.syncPricesWithLabels();
        }
      }
    }
  },
  computed: {
    gridColumns() {
      const n = this.localPrices.length;
      if (n <= 8)
        return `repeat(${n || 1}, 1fr)`;
      return `repeat(${Math.ceil(n / 2)}, 1fr)`;
    }
  },
  methods: {
    /**
     * Carga las etiquetas de precios desde la API
     */
    async loadPriceLabels() {
      try {
        const response = await this.$http.get("/price-labels/active");
        this.availableLabels = response.data.data || [];
      } catch (error) {
        console.error("Error al cargar price labels:", error);
        this.availableLabels = [];
      }
    },
    /**
     * Inicializa los precios basándose en los labels disponibles
     */
    initializePrices(prices) {
      if (prices && prices.length > 0) {
        return prices.map((p) => ({ ...p }));
      }
      if (this.availableLabels.length > 0) {
        return this.availableLabels.map((label) => ({
          position: label.position,
          label: label.label,
          price: 0,
          is_active: true,
          price_label_id: label.id
        }));
      }
      return [];
    },
    /**
     * Sincroniza los precios locales con los labels disponibles
     * Agrega labels faltantes o elimina los que ya no existen
     */
    syncPricesWithLabels() {
      if (this.availableLabels.length === 0)
        return;
      if (this.localPrices.length === 0) {
        this.localPrices = this.initializePrices(null);
        return;
      }
      const existingLabelIds = this.localPrices.map((p) => p.price_label_id).filter(Boolean);
      this.availableLabels.forEach((label) => {
        if (!existingLabelIds.includes(label.id)) {
          this.localPrices.push({
            position: label.position,
            label: label.label,
            price: 0,
            is_active: true,
            price_label_id: label.id
          });
        }
      });
      const availableLabelIds = this.availableLabels.map((l) => l.id);
      this.localPrices = this.localPrices.filter(
        (p) => !p.price_label_id || availableLabelIds.includes(p.price_label_id)
      );
      this.localPrices.sort((a, b) => a.position - b.position);
    },
    /**
     * Emite los cambios al componente padre
     */
    isEmptyPrice(price) {
      if (!price) {
        return true;
      }
      const value = price.price;
      if (value === null || value === void 0) {
        return true;
      }
      return typeof value === "string" && value.trim() === "";
    },
    emitChanges() {
      this.$emit("input", this.localPrices);
    }
  }
};
var _sfc_render$1 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "item-prices-table my-0" }, [_c("div", { staticClass: "price-labels-container", style: { gridTemplateColumns: _vm.gridColumns } }, _vm._l(_vm.localPrices, function(price, index) {
    return _c("div", { key: index, staticClass: "mb-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.isEmptyPrice(price) } }, [_c("label", { staticClass: "control-label prices" }, [_vm._v(_vm._s(price.label))]), _c("el-input", { staticClass: "mt-1", attrs: { "type": "number", "size": "small", "step": "0.01", "min": 0 }, on: { "input": _vm.emitChanges }, model: { value: price.price, callback: function($$v) {
      _vm.$set(price, "price", $$v);
    }, expression: "price.price" } }), _vm.isEmptyPrice(price) ? _c("small", { staticClass: "form-control-feedback" }, [_vm._v(" Obligatorio ")]) : _vm._e()], 1)]);
  }), 0)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "20219d31",
  null,
  null
);
const ItemPricesTable = __component__$1.exports;
const form_vue_vue_type_style_index_0_scoped_daf0c83c_lang = "";
const ALLOWED_VARIANTS = ["standard", "ecommerce", "restaurant"];
const SUPPLY_OPTIONS_LIMIT = 50;
const TABS_BY_VARIANT = {
  standard: ["general", "warehouses", "presentations", "attributes", "purchase", "extra_info", "production", "advanced"],
  ecommerce: ["general", "extra_info", "advanced"],
  restaurant: ["general", "supplies", "modifiers", "imagen", "advanced"]
};
const _sfc_main = {
  props: {
    showDialog: { default: false },
    recordId: { default: null },
    external: { default: false },
    type: { default: null },
    pharmacy: { default: false },
    onlyShowAllDetails: { default: null },
    input_item: { default: null },
    variant: {
      type: String,
      default: "standard",
      validator: (v) => ALLOWED_VARIANTS.includes(v)
    }
  },
  components: {
    LotsForm: InputLotsForm,
    ExtraInfo,
    ItemPricesTable,
    ItemFormPinnedBar,
    SuppliesTab,
    ModifiersTab,
    VariationPicker,
    ItemImagesManager
  },
  computed: {
    supplyOptions() {
      return this.items.slice(0, SUPPLY_OPTIONS_LIMIT);
    },
    imageUploadHint() {
      const max_mb = (this.max_image_size_kb / 1024).toFixed(1).replace(".0", "");
      return `Formatos: JPG, PNG, GIF, WEBP o SVG. Peso máximo: ${max_mb}MB`;
    },
    resolvedVariant() {
      return ALLOWED_VARIANTS.includes(this.variant) ? this.variant : "standard";
    },
    showProductTags() {
      return !!this.form.apply_store;
    },
    seriesLocked() {
      if (!this.recordId) {
        return false;
      }
      return (this.form.lots || []).some((lot) => lot && lot.id && !lot.deleted);
    },
    pinnedKeysSet() {
      return new Set((this.pinned_fields || []).map((p) => p.field_key));
    },
    selectedVariables() {
      return this.product_variables.filter((v) => this.selected_variable_ids.includes(v.id));
    },
    combinationsCount() {
      const variables = this.selectedVariables;
      if (variables.length === 0)
        return 0;
      return variables.reduce((total, variable) => {
        return total * (this.selected_values[variable.id] || []).length;
      }, 1);
    },
    combinationsDetail() {
      const variables = this.selectedVariables;
      if (variables.length === 0)
        return null;
      return variables.map((variable) => `${(this.selected_values[variable.id] || []).length} ${variable.name}`).join(" × ");
    },
    variationGeneralError() {
      const messages = this.variation_errors["variations"];
      return messages && messages.length ? messages[0] : null;
    },
    showAffectationIgvType() {
      return this.affectation_igv_types.length > 1;
    },
    forOnlyShowAllDetails() {
      if (this.onlyShowAllDetails != void 0 && this.onlyShowAllDetails != null)
        return this.onlyShowAllDetails;
      return false;
    },
    isVariationRecord() {
      return !!this.recordId && !!this.form.parent_item_id;
    },
    ...mapState([
      "colors",
      "CatItemSize",
      "CatItemUnitsPerPackage",
      "CatItemMoldProperty",
      "CatItemUnitBusiness",
      "CatItemStatus",
      "CatItemPackageMeasurement",
      "CatItemMoldCavity",
      "CatItemProductFamily",
      "config"
    ]),
    isService: function() {
      if (this.form !== void 0) {
        if (this.form.unit_type_id !== void 0 && this.form.unit_type_id === "ZZ") {
          if (this.activeName == "second" || this.activeName == "third" || this.activeName == "five") {
            this.activeName = null;
            this.lastClickedTab = null;
          }
          return true;
        }
      }
      return false;
    },
    canSeeProduction: function() {
      if (this.config && this.config.production_app)
        return this.config.production_app;
      return false;
    },
    requireSupply: function() {
      if (this.form.is_for_production) {
        if (this.form.is_for_production == true)
          return true;
      }
      return false;
    },
    canShowExtraData: function() {
      if (this.config && this.config.show_extra_info_to_item !== void 0) {
        return this.config.show_extra_info_to_item;
      }
      return false;
    },
    showPharmaElement() {
      if (this.fromPharmacy === true)
        return true;
      if (this.config.is_pharmacy === true)
        return true;
      return false;
    },
    showPointSystem() {
      if (this.config)
        return this.config.enabled_point_system;
      return false;
    },
    showRestrictSaleItemsCpe() {
      if (this.config)
        return this.config.restrict_sale_items_cpe;
      return false;
    },
    globalIgvHandling() {
      if (this.config && this.config.global_igv_handling !== void 0) {
        return !!this.config.global_igv_handling;
      }
      return true;
    },
    isNrus() {
      return !!(this.config && this.config.is_nrus);
    },
    saleUnitPriceBreakdown() {
      const price = parseFloat(this.form.sale_unit_price);
      if (!price || price <= 0)
        return null;
      const symbol = this.getCurrencySymbol();
      const IGV_RATE = 0.18;
      let base, igv, total;
      if (this.form.has_igv) {
        total = price;
        base = price / (1 + IGV_RATE);
        igv = total - base;
      } else {
        base = price;
        igv = price * IGV_RATE;
        total = price + igv;
      }
      return `${base.toFixed(2)} + ${igv.toFixed(2)} IGV = ${symbol} ${total.toFixed(2)}`;
    },
    purchaseUnitPriceBreakdown() {
      const price = parseFloat(this.form.purchase_unit_price);
      if (!price || price <= 0)
        return null;
      const symbol = this.getCurrencySymbol();
      const IGV_RATE = 0.18;
      let base, igv, total;
      if (this.form.purchase_has_igv) {
        total = price;
        base = price / (1 + IGV_RATE);
        igv = total - base;
      } else {
        base = price;
        igv = price * IGV_RATE;
        total = price + igv;
      }
      return `${base.toFixed(2)} + ${igv.toFixed(2)} IGV = ${symbol} ${total.toFixed(2)}`;
    }
  },
  data() {
    return {
      // Debe coincidir con ItemController::MAX_IMAGE_SIZE_KB
      max_image_size_kb: 2048,
      allowed_image_types: ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp", "image/svg+xml"],
      gallery: [],
      max_images: 8,
      gallery_key: 0,
      loading_search: false,
      showDialogLots: false,
      form_category: { add: false, name: null, id: null },
      form_brand: { add: false, name: null, id: null },
      warehouses: [],
      items: [],
      loading_submit: false,
      categorySearchQuery: "",
      filteredCategories: [],
      brandSearchQuery: "",
      filteredBrands: [],
      showPercentagePerception: false,
      has_percentage_perception: false,
      percentage_perception: null,
      enabled_percentage_of_profit: false,
      titleDialog: null,
      resource: "items",
      errors: {},
      item_suplly: {},
      headers: headers_token,
      form: {
        item_supplies: [],
        is_for_production: false
      },
      // configuration: {},
      unit_types: [],
      currency_types: [],
      system_isc_types: [],
      affectation_igv_types: [],
      categories: [],
      brands: [],
      tags: [],
      accounts: [],
      show_has_igv: true,
      purchase_show_has_igv: true,
      have_account: false,
      item_unit_type: {
        id: null,
        unit_type_id: null,
        quantity_unit: 0,
        price1: 0,
        price2: 0,
        price3: 0,
        price_default: 2
      },
      attribute_types: [],
      product_variables: [],
      selected_variable_ids: [],
      selected_values: {},
      variation_rows: [],
      existing_variations: [],
      variation_errors: {},
      showDialogVariationPicker: false,
      activeName: null,
      lastClickedTab: null,
      fromPharmacy: false,
      inventory_configuration: null,
      next_internal_id: null,
      pinned_fields: [],
      layout_saving: false,
      editingLayout: false,
      preparation_areas: []
    };
  },
  async created() {
    this.loadConfiguration();
    if (this.pharmacy !== void 0 && this.pharmacy == true) {
      this.fromPharmacy = true;
    }
    await this.initForm();
    this.loadLayout();
    await this.$http.get(`/restaurant/preparation-areas`).then((response) => {
      this.preparation_areas = response.data.data;
    });
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      let data = response.data;
      this.unit_types = data.unit_types;
      this.accounts = data.accounts;
      this.currency_types = data.currency_types;
      this.system_isc_types = data.system_isc_types;
      this.affectation_igv_types = data.affectation_igv_types;
      this.warehouses = data.warehouses;
      this.categories = data.categories;
      this.brands = data.brands;
      this.tags = data.tags || [];
      this.attribute_types = data.attribute_types;
      this.product_variables = data.product_variables || [];
      if (this.canShowExtraData) {
        this.$store.commit("setColors", data.colors);
        this.$store.commit("setCatItemSize", data.CatItemSize);
        this.$store.commit("setCatItemUnitsPerPackage", data.CatItemUnitsPerPackage);
        this.$store.commit("setCatItemStatus", data.CatItemStatus);
        this.$store.commit("setCatItemMoldCavity", data.CatItemMoldCavity);
        this.$store.commit("setCatItemMoldProperty", data.CatItemMoldProperty);
        this.$store.commit("setCatItemUnitBusiness", data.CatItemUnitBusiness);
        this.$store.commit("setCatItemPackageMeasurement", data.CatItemPackageMeasurement);
        this.$store.commit("setCatItemProductFamily", data.CatItemPackageMeasurement);
      }
      this.$store.commit("setConfiguration", data.configuration);
      this.loadConfiguration();
      if (!this.recordId) {
        this.form.sale_affectation_igv_type_id = this.defaultSaleAffectationIgvTypeId();
        this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
      }
      if (!this.recordId && this.currency_types.length === 1) {
        this.form.currency_type_id = this.currency_types[0].id;
      }
      this.inventory_configuration = data.inventory_configuration;
      this.next_internal_id = data.next_internal_id || null;
      if (!this.recordId && this.inventory_configuration && this.inventory_configuration.generate_internal_id && !this.form.internal_id) {
        this.form.internal_id = this.next_internal_id;
      }
      this.filteredCategories = this.categories;
      this.filteredBrands = this.brands;
    });
    this.$eventHub.$on("submitPercentagePerception", (data) => {
      this.form.percentage_perception = data;
      if (!this.form.percentage_perception)
        this.has_percentage_perception = false;
    });
    this.$eventHub.$on("reloadTables", () => {
      this.reloadTables();
    });
    await this.setDefaultConfiguration();
    this.$eventHub.$on("establishmentChanged", () => {
      this.loadCurrentEstablishment();
    });
  },
  beforeDestroy() {
    this.$eventHub.$off("establishmentChanged");
  },
  watch: {
    "form.unit_type_id"(newValue) {
      if (!this.config.enable_list_product && this.form.item_unit_types.length > 0) {
        const selectedUnit = this.unit_types.find((u) => u.id === newValue);
        const unitDescription = selectedUnit ? selectedUnit.description : "";
        this.form.item_unit_types.forEach((item) => {
          if (!item.id) {
            item.unit_type_id = newValue;
            item.description = unitDescription;
            item.quantity_unit = 1;
          }
        });
      }
    }
  },
  methods: {
    selectInputOnFocus(event) {
      const target = event.target;
      if (!target || target.tagName !== "INPUT") {
        return;
      }
      if (target.type === "checkbox" || target.type === "radio" || target.type === "file") {
        return;
      }
      if (target.type === "number" || target.closest(".el-input-number") || target.closest(".input-select-all")) {
        this.$nextTick(() => target.select());
      }
    },
    getCurrencySymbol() {
      return this.form.currency_type_id === "USD" ? "$" : "S/";
    },
    ...mapActions([
      "loadConfiguration"
    ]),
    handleTabClick(tab) {
      if (this.lastClickedTab === tab.name) {
        this.activeName = null;
        this.lastClickedTab = null;
      } else {
        this.lastClickedTab = tab.name;
      }
    },
    stripHtml(html) {
      if (!html)
        return html;
      return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    },
    /**
     * Toggle para mostrar/ocultar precios de una presentación
     */
    togglePrices(index) {
      const currentValue = this.form.item_unit_types[index].showPrices || false;
      this.$set(
        this.form.item_unit_types[index],
        "showPrices",
        !currentValue
      );
    },
    /**
     * Valores por defecto de un producto NUEVO.
     *
     * Al editar no debe tocar el formulario: el registro ya trae sus propios
     * valores y este método puede resolverse después de cargarlo (created()
     * y create() son flujos independientes), pisando la afectación y el IGV
     * guardados del ítem.
     *
     * Devuelve la promesa para que el `await` de created() sirva de algo; sin
     * el return resolvía al instante y el .then caía más tarde, fuera de orden.
     *
     * @param {boolean} force  resetForm() lo llama con true: ahí el formulario
     *                         se está vaciando y sí queremos los defaults
     *                         aunque recordId siga apuntando al ítem anterior.
     */
    defaultSaleAffectationIgvTypeId() {
      var _a;
      const configured = (_a = this.config) == null ? void 0 : _a.affectation_igv_type_id;
      if (configured && _.find(this.affectation_igv_types, { id: String(configured) })) {
        return String(configured);
      }
      return this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
    },
    async setDefaultConfiguration(force = false) {
      var _a;
      const apply_defaults = force || !this.recordId;
      if (apply_defaults) {
        this.form.sale_affectation_igv_type_id = ((_a = this.config) == null ? void 0 : _a.affectation_igv_type_id) || "10";
      }
      return await this.$http.get(`/configurations/record`).then((response) => {
        var _a2;
        const configuration = response.data.data || {};
        const isGlobal = configuration.global_igv_handling !== false;
        if (apply_defaults) {
          this.form.sale_affectation_igv_type_id = configuration.affectation_igv_type_id || ((_a2 = this.config) == null ? void 0 : _a2.affectation_igv_type_id) || "10";
          this.form.has_igv = isGlobal ? true : configuration.include_igv;
          this.form.purchase_has_igv = isGlobal ? true : configuration.include_igv;
        }
        if (response.data.data) {
          this.$store.commit("setConfiguration", response.data.data);
          this.loadConfiguration();
        }
      });
    },
    purchaseChangeIsc() {
      if (!this.form.purchase_has_isc) {
        this.form.purchase_system_isc_type_id = null;
        this.form.purchase_percentage_isc = 0;
      }
    },
    changeIsc() {
      if (!this.form.has_isc) {
        this.form.system_isc_type_id = null;
        this.form.percentage_isc = 0;
      }
    },
    clickAddAttribute() {
      this.form.attributes.push({
        attribute_type_id: null,
        description: null,
        value: null,
        start_date: null,
        end_date: null,
        duration: null
      });
    },
    tagLabel(option) {
      const name = option.name || "";
      const description = option.description || "";
      if (description && description !== name) {
        return `${name} - ${description}`;
      }
      return name || description;
    },
    normalizeTagIds(value) {
      const list = Array.isArray(value) ? value : [];
      return list.map((id) => Number(id)).filter((id) => !Number.isNaN(id) && id > 0);
    },
    async refreshTags() {
      try {
        const response = await this.$http.get("/tags/options");
        this.tags = response.data && response.data.data ? response.data.data : [];
      } catch (error) {
        console.error(error);
      }
    },
    async reloadTables() {
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.unit_types = response.data.unit_types;
        this.accounts = response.data.accounts;
        this.currency_types = response.data.currency_types;
        this.system_isc_types = response.data.system_isc_types;
        this.affectation_igv_types = response.data.affectation_igv_types;
        this.warehouses = response.data.warehouses;
        this.categories = response.data.categories;
        this.brands = response.data.brands;
        this.tags = response.data.tags || [];
        this.filteredCategories = this.categories;
        this.filteredBrands = this.brands;
        if (!this.recordId) {
          this.form.sale_affectation_igv_type_id = this.defaultSaleAffectationIgvTypeId();
          this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
        }
        if (!this.recordId && this.currency_types.length === 1) {
          this.form.currency_type_id = this.currency_types[0].id;
        }
      });
    },
    changeLotsEnabled() {
    },
    openVariationPicker() {
      this.reloadProductVariables();
      this.showDialogVariationPicker = true;
    },
    applyVariationSelection(selection) {
      this.selected_variable_ids = selection.selected_variable_ids;
      this.selected_variable_ids.forEach((variableId) => {
        if (!this.selected_values[variableId]) {
          this.$set(this.selected_values, variableId, []);
        }
      });
    },
    setVariableValues(variableId, valueIds) {
      this.$set(this.selected_values, variableId, valueIds || []);
    },
    // Element no expone slot para los tags del select: los colores viajan como
    // variables CSS (--pv-dot-N) y el estilo los pinta por posición del tag
    selectedColorVars(variable) {
      if (variable.value_type !== "color") {
        return {};
      }
      const vars = {};
      (this.selected_values[variable.id] || []).forEach((valueId, index) => {
        const value = variable.values.find((v) => v.id === valueId);
        vars[`--pv-dot-${index + 1}`] = value && value.color || "transparent";
      });
      return vars;
    },
    cleanVariationValue(text) {
      const clean = String(text).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]/g, "");
      return clean.toUpperCase();
    },
    // Tres caracteres por valor; si coincide con otro de la misma variable va completo (XXXL, XXXXL) o se alarga hasta diferenciarse
    abbreviateVariationValues(variable) {
      const cleaned = variable.values.map((v) => this.cleanVariationValue(v.value) || String(v.id));
      const abbreviations = {};
      variable.values.forEach((value, index) => {
        const own = cleaned[index];
        const collides = (length2) => cleaned.some((other, i) => i !== index && other.slice(0, length2) === own.slice(0, length2));
        let length = Math.min(3, own.length);
        if (own.length <= 5 && collides(length)) {
          length = own.length;
        }
        while (length < own.length && collides(length)) {
          length++;
        }
        abbreviations[value.id] = own.slice(0, length);
      });
      return abbreviations;
    },
    // El servidor rechaza códigos repetidos y de más de 30 caracteres: si aun así coincide, se numera
    uniqueVariationCode(base, taken) {
      let code = base.slice(0, 30);
      for (let n = 2; taken.has(code.toUpperCase()); n++) {
        code = `${base.slice(0, 30 - String(n).length - 1)}-${n}`;
      }
      taken.add(code.toUpperCase());
      return code;
    },
    generateCombinations() {
      if (!this.form.internal_id || !this.form.description || !(parseFloat(this.form.sale_unit_price) > 0)) {
        return this.$message.warning("Completa el código interno, nombre y precio unitario del producto antes de generar combinaciones");
      }
      if (this.variation_rows.length > 0) {
        this.$confirm("Se reemplazará el listado de combinaciones actual. ¿Continuar?", "Confirmar", {
          confirmButtonText: "Reemplazar",
          cancelButtonText: "Cancelar",
          type: "warning"
        }).then(() => {
          this.buildVariationRows();
        }).catch(() => {
        });
      } else {
        this.buildVariationRows();
      }
    },
    buildVariationRows() {
      let combos = [[]];
      const abbreviations = {};
      this.selectedVariables.forEach((variable) => {
        const values = variable.values.filter((v) => (this.selected_values[variable.id] || []).includes(v.id));
        Object.assign(abbreviations, this.abbreviateVariationValues(variable));
        combos = combos.flatMap((combo) => values.map((v) => [...combo, v]));
      });
      const taken = new Set(this.existing_variations.map((row) => String(row.internal_id).toUpperCase()));
      this.variation_rows = combos.map((combo) => ({
        label: combo.map((v) => v.value).join(" / "),
        colors: combo.filter((v) => v.color).map((v) => v.color),
        variable_value_ids: combo.map((v) => v.id),
        internal_id: this.uniqueVariationCode(`${this.form.internal_id}-${combo.map((v) => abbreviations[v.id]).join("-")}`, taken),
        barcode: "",
        sale_unit_price: this.form.sale_unit_price,
        stock: 0,
        // sin imagen propia, la variación hereda la del producto principal
        image: null,
        image_url: null,
        temp_path: null
      }));
      this.variation_errors = {};
    },
    removeVariationRow(index) {
      this.variation_rows.splice(index, 1);
    },
    onVariationImageSuccess(response, row) {
      if (!response.success) {
        return this.$message.error(response.message);
      }
      row.image = response.data.filename;
      row.image_url = response.data.temp_image;
      row.temp_path = response.data.temp_path;
    },
    async onExistingVariationImageSuccess(response, row) {
      var _a, _b;
      if (!response.success) {
        return this.$message.error(response.message);
      }
      try {
        const { data } = await this.$http.post(`/items/${this.form.id}/variations/${row.id}/image`, {
          image: response.data.filename,
          temp_path: response.data.temp_path
        });
        if (!data.success) {
          return this.$message.error(data.message || "No se pudo actualizar la imagen");
        }
        row.image_url = data.data.image_url;
        row.has_own_image = data.data.has_own_image;
        this.$message.success(data.message);
      } catch (error) {
        this.$message.error(((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error inesperado al actualizar la imagen");
      }
    },
    removeVariationImage(row) {
      row.image = null;
      row.image_url = null;
      row.temp_path = null;
    },
    variationError(index, field) {
      const messages = this.variation_errors[`variations.${index}.${field}`];
      return messages && messages.length ? messages[0] : null;
    },
    variationsBulkPayload() {
      return this.variation_rows.map((row) => ({
        internal_id: row.internal_id,
        barcode: row.barcode ? row.barcode : null,
        sale_unit_price: row.sale_unit_price,
        stock: row.stock || 0,
        variable_value_ids: row.variable_value_ids,
        image: row.image || null,
        temp_path: row.temp_path || null
      }));
    },
    loadExistingVariations() {
      if (!this.form.id)
        return;
      this.$http.get(`/items/${this.form.id}/variations`).then((response) => {
        this.existing_variations = (response.data.data || []).map((row) => ({
          ...row,
          saved_sale_unit_price: row.sale_unit_price,
          saving_price: false
        }));
      });
    },
    async updateExistingVariationPrice(row) {
      var _a, _b;
      if (row.saving_price || String(row.sale_unit_price) === String(row.saved_sale_unit_price)) {
        return;
      }
      row.saving_price = true;
      try {
        const { data } = await this.$http.post(`/items/${this.form.id}/variations/${row.id}`, {
          sale_unit_price: row.sale_unit_price
        });
        if (!data.success) {
          row.sale_unit_price = row.saved_sale_unit_price;
          return this.$message.error(data.message || "No se pudo actualizar el precio");
        }
        row.sale_unit_price = data.data.sale_unit_price;
        row.saved_sale_unit_price = data.data.sale_unit_price;
        this.$message.success(`Precio de ${row.variation_label} actualizado`);
      } catch (error) {
        row.sale_unit_price = row.saved_sale_unit_price;
        const response = ((_a = error.response) == null ? void 0 : _a.data) || {};
        this.$message.error(response.message || ((_b = response.sale_unit_price) == null ? void 0 : _b[0]) || "Error inesperado al actualizar el precio");
      } finally {
        row.saving_price = false;
      }
    },
    reloadProductVariables() {
      this.$http.get("/product-variables/records?active=1").then((response) => {
        this.product_variables = response.data.data || [];
      });
    },
    changeProductioTab() {
    },
    addRowLot(lots) {
      this.form.lots = lots;
    },
    clickLotcode() {
      this.showDialogLots = true;
    },
    changeHaveAccount() {
      if (!this.have_account)
        this.form.account_id = null;
    },
    changeEnabledPercentageOfProfit() {
    },
    clickDelete(id) {
      this.$http.delete(`/${this.resource}/item-unit-type/${id}`).then((res) => {
        if (res.data.success) {
          this.loadRecord();
          this.$message.success("Se eliminó correctamente el registro");
        }
      }).catch((error) => {
        if (error.response.status === 500) {
          this.$message.error("Error al intentar eliminar");
        } else {
          console.log(error.response.data.message);
        }
      });
    },
    changeHasPerception() {
      if (!this.form.has_perception) {
        this.form.percentage_perception = null;
      }
    },
    clickAddRow() {
      let unitTypeId = "NIU";
      let description = null;
      let quantityUnit = 0;
      if (!this.config.enable_list_product) {
        unitTypeId = this.form.unit_type_id;
        const selectedUnit = this.unit_types.find((u) => u.id === unitTypeId);
        description = selectedUnit ? selectedUnit.description : null;
        quantityUnit = 1;
      }
      this.form.item_unit_types.push({
        id: null,
        description,
        unit_type_id: unitTypeId,
        quantity_unit: quantityUnit,
        price1: 0,
        price2: 0,
        price3: 0,
        price_default: 2,
        barcode: null,
        showPrices: false,
        prices: []
      });
    },
    clickCancel(index) {
      this.form.item_unit_types.splice(index, 1);
    },
    initForm() {
      this.loading_submit = false, this.errors = {};
      this.form = {
        id: null,
        colors: [],
        item_type_id: "01",
        internal_id: null,
        item_code: null,
        item_code_gs1: null,
        description: null,
        name: null,
        second_name: null,
        unit_type_id: "NIU",
        currency_type_id: "PEN",
        sale_unit_price: 0,
        purchase_unit_price: 0,
        has_isc: false,
        system_isc_type_id: null,
        percentage_isc: 0,
        suggested_price: 0,
        sale_affectation_igv_type_id: null,
        purchase_affectation_igv_type_id: null,
        calculate_quantity: false,
        stock: 0,
        stock_min: 1,
        has_igv: true,
        has_perception: false,
        item_unit_types: [],
        percentage_of_profit: 0,
        percentage_perception: null,
        image: null,
        image_url: null,
        temp_path: null,
        is_set: false,
        parent_item_id: null,
        account_id: null,
        category_id: null,
        brand_id: null,
        apply_store: false,
        tags_id: [],
        date_of_due: null,
        lot_code: null,
        line: null,
        lots_enabled: false,
        lots: [],
        attributes: [],
        series_enabled: false,
        purchase_has_igv: true,
        web_platform_id: null,
        has_plastic_bag_taxes: false,
        item_warehouse_prices: [],
        item_supplies: [],
        purchase_has_isc: false,
        purchase_system_isc_type_id: null,
        purchase_percentage_isc: 0,
        subject_to_detraction: false,
        exchange_points: false,
        quantity_of_points: 0,
        allow_points_discount: false,
        factory_code: null,
        restrict_sale_cpe: false,
        warehouse_id: null,
        preparation_area_id: null,
        preparation_area: null
      };
      this.show_has_igv = true;
      this.purchase_show_has_igv = true;
      this.enabled_percentage_of_profit = false;
      this.selected_variable_ids = [];
      this.selected_values = {};
      this.variation_rows = [];
      this.existing_variations = [];
      this.variation_errors = {};
      this.gallery = [];
      this.gallery_key++;
      this.loadCurrentEstablishment();
    },
    changePreparationArea() {
      const selectedArea = this.preparation_areas.find((area) => area.id === this.form.preparation_area_id);
      this.form.preparation_area = selectedArea ? selectedArea.description : null;
    },
    beforeUploadImage(file) {
      if (!this.allowed_image_types.includes(file.type)) {
        this.$message.error("Formato de imagen no válido. Use JPG, PNG, GIF, WEBP o SVG.");
        return false;
      }
      if (file.size / 1024 > this.max_image_size_kb) {
        const max_mb = (this.max_image_size_kb / 1024).toFixed(1);
        this.$message.error(`La imagen excede los ${max_mb}MB. Reduzca el tamaño e intente nuevamente.`);
        return false;
      }
      return true;
    },
    buildGallery(rows) {
      const gallery = this.form.image && this.form.image !== "imagen-no-disponible.jpg" ? [{ key: "current", source: "current", url: this.form.image_url }] : [];
      return gallery.concat(rows.map((row) => ({ key: `saved-${row.id}`, source: "saved", id: row.id, url: row.url })));
    },
    loadGallery(item_id) {
      this.gallery = this.buildGallery([]);
      return this.$http.get(`/${this.resource}/images/${item_id}`).then((response) => {
        if (this.form.id != item_id)
          return;
        const uploaded = this.gallery.filter((image) => image.source === "new");
        this.gallery = this.buildGallery(response.data.data).concat(uploaded);
      });
    },
    async refreshGallery(item_id) {
      const { data } = await this.$http.get(`/${this.resource}/record/${item_id}`);
      if (this.form.id != item_id)
        return;
      this.form.image = data.data.image;
      this.form.image_url = data.data.image_url;
      this.form.temp_path = null;
      await this.loadGallery(item_id);
    },
    addGalleryImage(image) {
      this.gallery.push(image);
    },
    removeGalleryImage(index) {
      this.gallery.splice(index, 1);
    },
    reorderGallery(gallery) {
      this.gallery = gallery;
    },
    makeMainGalleryImage(index) {
      const [image] = this.gallery.splice(index, 1);
      this.gallery.unshift(image);
    },
    changeAffectationIgvType() {
      let affectation_igv_type_exonerated = [20, 21, 30, 31, 32, 33, 34, 35, 36, 37];
      let is_exonerated = affectation_igv_type_exonerated.includes(parseInt(this.form.sale_affectation_igv_type_id));
      if (is_exonerated) {
        this.show_has_igv = false;
        this.form.has_igv = true;
      } else {
        this.show_has_igv = true;
      }
    },
    changePurchaseAffectationIgvType() {
      let affectation_igv_type_exonerated = [20, 21, 30, 31, 32, 33, 34, 35, 36, 37];
      let is_exonerated = affectation_igv_type_exonerated.includes(parseInt(this.form.purchase_affectation_igv_type_id));
      if (is_exonerated) {
        this.purchase_show_has_igv = false;
        this.form.purchase_has_igv = true;
      } else {
        this.purchase_show_has_igv = true;
      }
    },
    resetForm() {
      this.initForm();
      this.form.sale_affectation_igv_type_id = this.defaultSaleAffectationIgvTypeId();
      this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
      this.setDefaultConfiguration(true);
    },
    setDialogTitle() {
      const label = this.type === "ZZ" ? "Servicio" : "Producto";
      if (this.forOnlyShowAllDetails) {
        this.titleDialog = `Ver ${label}`;
      } else {
        this.titleDialog = this.recordId ? `Editar ${label}` : `Nuevo ${label}`;
      }
    },
    async create() {
      this.activeName = null;
      this.lastClickedTab = null;
      if (this.type) {
        if (this.type !== "PRODUCTS") {
          this.form.unit_type_id = "ZZ";
        }
      }
      this.setDialogTitle();
      this.setDataToItemWarehousePrices();
      if (this.warehouses.length === 0 || this.brands.length === 0) {
        await this.reloadTables();
      }
      this.setDialogTitle();
      if (this.recordId) {
        await this.$http.get(`/${this.resource}/record/${this.recordId}`).then(async (response) => {
          this.form = response.data.data;
          this.form.brand_id = this.form.brand_id ? Number(this.form.brand_id) : null;
          this.form.apply_store = !!this.form.apply_store;
          this.form.tags_id = this.normalizeTagIds(this.form.tags_id);
          if (this.form.apply_store) {
            await this.refreshTags();
          }
          this.has_percentage_perception = this.form.percentage_perception ? true : false;
          this.enabled_percentage_of_profit = parseFloat(this.form.percentage_of_profit) > 0;
          if (this.globalIgvHandling) {
            this.form.has_igv = true;
            this.form.purchase_has_igv = true;
          }
          this.changeAffectationIgvType();
          this.changePurchaseAffectationIgvType();
          this.loadExistingVariations();
          this.loadGallery(this.form.id);
        });
      } else {
        this.loadCurrentEstablishment();
        if (this.external && this.input_item && typeof this.input_item === "string") {
          this.form.description = this.input_item;
        }
        if (this.inventory_configuration && this.inventory_configuration.generate_internal_id && this.next_internal_id) {
          this.form.internal_id = this.next_internal_id;
        }
      }
      this.setDataToItemWarehousePrices();
      this.changeAffectationIgvType();
    },
    setDataToItemWarehousePrices() {
      this.warehouses.forEach((warehouse) => {
        let item_warehouse_price = _.find(this.form.item_warehouse_prices, { warehouse_id: warehouse.id });
        if (!item_warehouse_price) {
          this.form.item_warehouse_prices.push({
            id: null,
            item_id: null,
            warehouse_id: warehouse.id,
            price: null,
            description: warehouse.description
          });
        }
      });
      this.form.item_warehouse_prices = _.orderBy(this.form.item_warehouse_prices, ["warehouse_id"]);
    },
    loadRecord() {
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.form.brand_id = this.form.brand_id ? Number(this.form.brand_id) : null;
          this.form.apply_store = !!this.form.apply_store;
          this.form.tags_id = this.normalizeTagIds(this.form.tags_id);
          if (this.form.apply_store) {
            this.refreshTags();
          }
          this.enabled_percentage_of_profit = parseFloat(this.form.percentage_of_profit) > 0;
          if (this.globalIgvHandling) {
            this.form.has_igv = true;
            this.form.purchase_has_igv = true;
          }
          console.error(this.form.is_for_production);
          this.changeAffectationIgvType();
          this.changePurchaseAffectationIgvType();
        });
      }
    },
    calculatePercentageOfProfitBySale() {
      let difference = parseFloat(this.form.sale_unit_price) - parseFloat(this.form.purchase_unit_price);
      if (parseFloat(this.form.purchase_unit_price) === 0) {
        this.form.percentage_of_profit = 0;
      } else {
        if (this.enabled_percentage_of_profit)
          this.form.percentage_of_profit = difference / parseFloat(this.form.purchase_unit_price) * 100;
      }
    },
    calculatePercentageOfProfitByPurchase() {
      if (this.form.percentage_of_profit === "") {
        this.form.percentage_of_profit = 0;
      }
      if (this.enabled_percentage_of_profit)
        this.form.sale_unit_price = this.form.purchase_unit_price * (100 + parseFloat(this.form.percentage_of_profit)) / 100;
    },
    calculatePercentageOfProfitByPercentage() {
      if (this.form.percentage_of_profit === "") {
        this.form.percentage_of_profit = 0;
      }
      if (this.enabled_percentage_of_profit)
        this.form.sale_unit_price = this.form.purchase_unit_price * (100 + parseFloat(this.form.percentage_of_profit)) / 100;
    },
    isDecimalUnit(unitTypeId) {
      return unitTypeId !== "NIU";
    },
    validateItemUnitTypes() {
      let error_by_item = 0;
      if (this.form.item_unit_types.length > 0) {
        this.form.item_unit_types.forEach((item) => {
          const factor = parseFloat(item.quantity_unit);
          if (isNaN(factor) || factor < 1e-4) {
            error_by_item++;
          } else if (!this.isDecimalUnit(item.unit_type_id) && !Number.isInteger(factor)) {
            error_by_item++;
          }
        });
      }
      return error_by_item;
    },
    isEmptyPresentationPrice(price) {
      if (price === null || price === void 0) {
        return true;
      }
      if (typeof price === "string" && price.trim() === "") {
        return true;
      }
      return false;
    },
    presentationPriceName(row) {
      return row && row.description ? ` «${row.description}»` : "";
    },
    showPresentationPriceError(row, message) {
      this.activeName = "third";
      if (row) {
        this.$set(row, "showPrices", true);
      }
      this.$message.error(message);
    },
    /**
     * Precio 1, 2, 3... de cada presentación: ninguno puede ir vacío (el backend
     * rechaza el guardado) y al menos uno debe ser mayor a 0.
     */
    validatePresentationPrices() {
      for (const row of this.form.item_unit_types) {
        const prices = Array.isArray(row.prices) ? row.prices : [];
        const empty = prices.filter((p) => this.isEmptyPresentationPrice(p && p.price));
        if (empty.length) {
          const labels = empty.map((p) => p.label || "precio").join(", ");
          this.showPresentationPriceError(
            row,
            `Complete todos los precios de la presentación${this.presentationPriceName(row)}. Falta: ${labels}.`
          );
          return false;
        }
        if (!prices.some((p) => parseFloat(p.price) > 0)) {
          this.showPresentationPriceError(
            row,
            `Ingrese al menos un precio en la presentación${this.presentationPriceName(row)}.`
          );
          return false;
        }
      }
      return true;
    },
    async submit() {
      var _a, _b, _c, _d;
      if (this.isVariationRecord) {
        return;
      }
      const payload = {
        ...this.form,
        name: this.stripHtml(this.form.name)
      };
      if (typeof payload.image_url === "string" && payload.image_url.startsWith("data:")) {
        delete payload.image_url;
      }
      const [main_image] = this.gallery;
      payload.temp_path = main_image && main_image.source === "new" ? main_image.temp_path : null;
      payload.image = main_image ? main_image.source === "new" ? main_image.filename : this.form.image : null;
      if (!main_image)
        payload.image_url = null;
      payload.gallery = this.gallery.map((image) => ({
        type: image.source,
        id: image.id || null,
        filename: image.filename || null,
        temp_path: image.temp_path || null
      }));
      if (this.variation_rows.length > 0 && !this.form.parent_item_id) {
        payload.variations_bulk = this.variationsBulkPayload();
      }
      if (this.globalIgvHandling) {
        payload.has_igv = true;
        payload.purchase_has_igv = true;
      }
      const stock = parseInt(payload.stock);
      if (isNaN(stock)) {
        return this.$message.error("Stock Inicial debe ser un número entero.");
      }
      if (this.config.enable_list_product && this.form.item_unit_types.some((row) => !row.description || String(row.description).trim() === "")) {
        return this.$message.error("La descripción de la presentación es obligatoria.");
      }
      if (!this.validatePresentationPrices()) {
        return;
      }
      if (this.validateItemUnitTypes() > 0)
        return this.$message.error("Factor inválido: mínimo 0.0001 y solo se permiten decimales en unidades distintas a NIU (Unidad).");
      if (this.fromPharmacy === true) {
        if (!payload.cod_digemid)
          return this.$message.error("Ingrese el código DIGEMID del producto.");
        if (!payload.sanitary)
          return this.$message.error("Ingrese el registro sanitario del producto.");
      }
      if (payload.has_perception && !payload.percentage_perception)
        return this.$message.error("Ingrese un porcentaje");
      if (payload.lots_enabled && stock > 0) {
        if (!payload.lot_code)
          return this.$message.error("Código de lote es requerido");
        if (!payload.date_of_due)
          return this.$message.error("Fecha de vencimiento es requerido si lotes esta habilitado.");
      }
      if (!this.recordId && payload.series_enabled) {
        if (payload.lots.length > payload.stock)
          return this.$message.error("La cantidad de series registradas es superior al stock");
        if (payload.lots.length != payload.stock)
          return this.$message.error("La cantidad de series registradas son diferentes al stock");
      }
      if (payload.has_isc && payload.percentage_isc <= 0)
        return this.$message.error("El porcentaje isc debe ser mayor a 0");
      if (payload.purchase_has_isc && payload.purchase_percentage_isc <= 0)
        return this.$message.error("El porcentaje isc debe ser mayor a 0 (Compras)");
      const sunatCodeMessage = "El código SUNAT debe tener exactamente 8 dígitos numéricos, sin letras, espacios ni caracteres especiales.";
      const itemCode = String(payload.item_code || "").trim();
      if (itemCode !== "" && !/^[0-9]{8}$/.test(itemCode)) {
        this.errors = { ...this.errors, item_code: [sunatCodeMessage] };
        this.activeName = "advanced";
        return this.$message.error(sunatCodeMessage);
      }
      this.loading_submit = true;
      try {
        const response = await this.$http.post(`/${this.resource}`, payload);
        if (response.data.success) {
          if (!this.recordId && response.data.id && ((_a = this.inventory_configuration) == null ? void 0 : _a.generate_internal_id)) {
            const nextNum = parseInt(response.data.id) + 1;
            this.next_internal_id = String(nextNum).padStart(5, "0");
          }
          this.variation_rows = [];
          this.variation_errors = {};
          this.$message.success(response.data.message);
          this.$eventHub.$emit(this.external ? "reloadDataItems" : "reloadData", response.data.id);
          this.close();
        } else {
          const msg = response.data.message || "";
          if (msg.toLowerCase().includes("código interno") || msg.toLowerCase().includes("internal id")) {
            this.errors = { internal_id: [msg] };
          } else {
            this.$message.error(msg || "Error al guardar el producto");
          }
        }
      } catch (error) {
        if (((_b = error.response) == null ? void 0 : _b.status) === 422) {
          const errors = error.response.data.errors || error.response.data || {};
          const isVariationKey = (key) => key === "variations" || key.startsWith("variations.");
          this.variation_errors = Object.fromEntries(Object.entries(errors).filter(([key]) => isVariationKey(key)));
          this.errors = Object.fromEntries(Object.entries(errors).filter(([key]) => !isVariationKey(key)));
          if (Object.keys(this.variation_errors).length > 0) {
            this.activeName = "fourth";
            this.$message.error("Las variaciones tienen errores. El producto no se guardó.");
          }
          const itemCodeError = this.errors && this.errors.item_code;
          if (itemCodeError) {
            this.activeName = "advanced";
            const text = Array.isArray(itemCodeError) ? itemCodeError[0] : itemCodeError;
            this.$message.error(text);
          }
          const presentationErrorKey = Object.keys(this.errors).find((key) => key.startsWith("item_unit_types."));
          if (presentationErrorKey) {
            const match = presentationErrorKey.match(/^item_unit_types\.(\d+)\.prices\.(\d+)\.price$/);
            const row = match ? this.form.item_unit_types[Number(match[1])] : null;
            const label = row && match && Array.isArray(row.prices) ? (row.prices[Number(match[2])] || {}).label : null;
            this.showPresentationPriceError(
              row,
              label ? `Complete el ${label} de la presentación${this.presentationPriceName(row)}. No puede quedar vacío.` : "Complete todos los precios de la presentación. Ninguno puede quedar vacío."
            );
          }
        } else if ((_d = (_c = error.response) == null ? void 0 : _c.data) == null ? void 0 : _d.message) {
          const msg = error.response.data.message.toLowerCase();
          if (msg.includes("código interno") || msg.includes("internal id")) {
            this.errors = { internal_id: [error.response.data.message] };
          } else {
            this.$message.error(error.response.data.message);
          }
        } else {
          console.log(error);
          this.$message.error("Server Error");
        }
      } finally {
        this.loading_submit = false;
      }
    },
    close() {
      this.$emit("update:showDialog", false);
      this.resetForm();
    },
    changeHasIsc() {
      this.form.system_isc_type_id = null;
      this.form.percentage_isc = 0;
      this.form.suggested_price = 0;
    },
    changeSystemIscType() {
      if (this.form.system_isc_type_id !== "03") {
        this.form.suggested_price = 0;
      }
    },
    saveCategory() {
      this.form_category.add = false;
      this.$http.post(`/categories`, this.form_category).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.categories.push(response.data.data);
          this.filteredCategories = this.categories;
          this.form_category.name = null;
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
      });
    },
    filterCategories(query) {
      this.categorySearchQuery = query;
      if (query) {
        this.filteredCategories = this.categories.filter((category) => {
          return category.name.toLowerCase().includes(query.toLowerCase());
        });
      } else {
        this.filteredCategories = this.categories;
      }
    },
    onCategoryDropdownChange(visible) {
      if (!visible) {
        this.categorySearchQuery = "";
      } else {
        this.filteredCategories = this.categories;
      }
    },
    createCategoryFromSearch() {
      const categoryName = this.categorySearchQuery;
      if (!categoryName || categoryName.trim() === "") {
        return;
      }
      this.form_category.name = categoryName;
      this.$http.post(`/categories`, this.form_category).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.categories.push(response.data.data);
          this.filteredCategories = this.categories;
          this.$nextTick(() => {
            this.form.category_id = response.data.data.id;
          });
          this.form_category.name = null;
          this.categorySearchQuery = "";
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
        this.$message.error("Error al crear la categoría");
      });
    },
    saveBrand() {
      const name = (this.form_brand.name || "").trim();
      if (!name) {
        return this.$message.warning("Ingrese el nombre de la marca");
      }
      this.form_brand.name = name;
      this.$http.post(`/brands`, this.form_brand).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          if (!this.brands.some((brand) => brand.id === response.data.data.id)) {
            this.brands.push(response.data.data);
          }
          this.filteredBrands = [...this.brands];
          this.form.brand_id = Number(response.data.data.id);
          this.form_brand.name = null;
          this.form_brand.add = false;
        } else {
          this.$message.error(response.data.message || "No se guardaron los cambios");
        }
      }).catch(() => {
        this.$message.error("Error al crear la marca");
      });
    },
    cancelBrand() {
      this.form_brand.add = false;
      this.form_brand.name = null;
    },
    filterBrands(query) {
      this.brandSearchQuery = query;
      if (query) {
        this.filteredBrands = this.brands.filter((brand) => {
          return brand.name.toLowerCase().includes(query.toLowerCase());
        });
      } else {
        this.filteredBrands = this.brands;
      }
    },
    onBrandDropdownChange(visible) {
      if (!visible) {
        this.brandSearchQuery = "";
      } else {
        this.filteredBrands = this.brands;
      }
    },
    createBrandFromSearch() {
      const brandName = this.brandSearchQuery;
      if (!brandName || brandName.trim() === "") {
        return;
      }
      this.form_brand.name = brandName;
      this.$http.post(`/brands`, this.form_brand).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.brands.push(response.data.data);
          this.filteredBrands = this.brands;
          this.$nextTick(() => {
            this.form.brand_id = response.data.data.id;
          });
          this.form_brand.name = null;
          this.brandSearchQuery = "";
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
        this.$message.error("Error al crear la marca");
      });
    },
    changeAttributeType(index) {
      let attribute_type_id = this.form.attributes[index].attribute_type_id;
      let attribute_type = _.find(this.attribute_types, { id: attribute_type_id });
      this.form.attributes[index].description = attribute_type.description;
    },
    clickRemoveAttribute(index) {
      this.form.attributes.splice(index, 1);
    },
    async searchRemoteItems(input) {
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          "input": input,
          "search_by_barcode": this.search_item_by_barcode ? 1 : 0,
          "production": 1
        };
        await this.$http.get(`/${this.resource}/search-items/`, { params }).then((response) => {
          this.items = response.data.items;
          this.loading_search = false;
          if (this.items.length == 0)
            ;
        });
      }
    },
    getItems() {
      this.$http.get(`/${this.resource}/item/tables`).then((response) => {
        this.items = response.data.items;
      });
    },
    changeItem() {
      this.item_suplly = _.find(this.items, { "id": this.item_suplly });
    },
    focusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    ItemSlotTooltipView(item) {
      return ItemSlotTooltip(item);
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
    },
    clickAddSupply() {
      if (this.form.supplies === void 0)
        this.form.supplies = [];
      let item = this.item_suplly;
      if (item === null)
        return false;
      if (item === void 0)
        return false;
      if (item.id === void 0)
        return false;
      this.items = [];
      this.item_suplly = {};
      item.item_id = this.form.id;
      item.individual_item_id = item.id;
      item.individual_item = {
        "description": item.description
      };
      this.form.supplies.push(item);
      this.changeItem();
    },
    loadCurrentEstablishment() {
      this.$http.get("/establishments/getEstablishmentActive").then((response) => {
        if (response.data.success) {
          const establishment = response.data.establishment;
          if (establishment && this.warehouses.length > 0) {
            const relatedWarehouse = this.warehouses.find((w) => w.description.includes(establishment.description));
            if (relatedWarehouse) {
              this.form.warehouse_id = relatedWarehouse.id;
            } else {
              this.form.warehouse_id = this.warehouses[0].id;
            }
          }
        }
      }).catch((error) => {
        console.error("Error al obtener la sucursal activa:", error);
      });
    },
    showTab(tabKey) {
      const allowed = TABS_BY_VARIANT[this.resolvedVariant] || TABS_BY_VARIANT.standard;
      return allowed.includes(tabKey);
    },
    isPinned(fieldKey) {
      return this.pinnedKeysSet.has(fieldKey);
    },
    loadLayout() {
      this.$http.get(`/item-form-layout/${this.resolvedVariant}`).then((response) => {
        const data = response.data && response.data.data ? response.data.data : null;
        const available = getAvailableFields(this.resolvedVariant, {
          globalIgvHandling: this.globalIgvHandling
        }).map((f) => f.key);
        const remote = data && Array.isArray(data.pinned_fields) ? data.pinned_fields : [];
        const filtered = remote.filter((p) => typeof p.field_key === "string" && p.field_key.indexOf("__spacer__") === 0 || available.includes(p.field_key));
        this.pinned_fields = filtered.length > 0 ? filtered : getDefaultLayout(this.resolvedVariant);
      }).catch(() => {
        this.pinned_fields = getDefaultLayout(this.resolvedVariant);
      });
    },
    pinFromForm(fieldKey) {
      if (fieldKey === "has_igv" && this.globalIgvHandling) {
        this.$message.warning('No puede fijar "Incluye IGV" mientras el manejo de IGV global está activado en Configuraciones.');
        return;
      }
      if (this.$refs.pinnedBar && typeof this.$refs.pinnedBar.pinField === "function") {
        this.$refs.pinnedBar.pinField(fieldKey);
      }
    },
    enterLayoutEditFromHeader() {
      if (this.$refs.pinnedBar && typeof this.$refs.pinnedBar.enterEditMode === "function") {
        this.$refs.pinnedBar.enterEditMode();
      }
    },
    resetLayoutFromHeader() {
      if (this.$refs.pinnedBar && typeof this.$refs.pinnedBar.resetLayout === "function") {
        this.$refs.pinnedBar.resetLayout();
      }
    },
    confirmLayoutFromHeader() {
      if (this.$refs.pinnedBar && typeof this.$refs.pinnedBar.confirmEdit === "function") {
        this.$refs.pinnedBar.confirmEdit();
      }
    },
    cancelLayoutEditFromHeader() {
      if (this.$refs.pinnedBar && typeof this.$refs.pinnedBar.cancelEdit === "function") {
        this.$refs.pinnedBar.cancelEdit();
      }
    },
    onSaveLayout(pinned, done) {
      this.layout_saving = true;
      this.$http.put(`/item-form-layout/${this.resolvedVariant}`, { pinned_fields: pinned }).then((response) => {
        if (response.data && response.data.success) {
          this.pinned_fields = response.data.data.pinned_fields;
          this.$message.success(response.data.message || "Configuración guardada");
          if (typeof done === "function")
            done();
        } else {
          this.$message.error("No se pudo guardar la configuración");
        }
      }).catch((error) => {
        const msg = error.response && error.response.data && error.response.data.message ? error.response.data.message : "No se pudo guardar la configuración";
        this.$message.error(msg);
      }).then(() => {
        this.layout_saving = false;
      });
    }
  }
};
var _sfc_render = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "pt-0", attrs: { "close-on-click-modal": false, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh", "width": "65%" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("span", { staticClass: "ifb-dialog-title", attrs: { "slot": "title" }, slot: "title" }, [_c("span", { staticClass: "el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))]), _c("span", { staticClass: "ifb-dialog-title-actions" }, [_vm.editingLayout ? [_c("button", { staticClass: "btn btn-sm second-buton mt-1", attrs: { "type": "button" }, on: { "click": _vm.cancelLayoutEditFromHeader } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })]), _vm._v(" Cancelar ")]), _c("button", { staticClass: "btn btn-sm second-buton", on: { "click": _vm.resetLayoutFromHeader } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-refresh", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" } }), _c("path", { attrs: { "d": "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" } })]), _vm._v(" Restablecer ")]), _c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "loading": _vm.layout_saving }, on: { "click": _vm.confirmLayoutFromHeader } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-device-floppy", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 4h10l4 4v10a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2" } }), _c("path", { attrs: { "d": "M10 14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M14 4l0 4l-6 0l0 -4" } })]), _vm._v(" Guardar ")])] : [_c("button", { staticClass: "btn btn-sm second-buton edit-layout-btn", on: { "click": _vm.enterLayoutEditFromHeader } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-adjustments-horizontal", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M4 6l8 0" } }), _c("path", { attrs: { "d": "M16 6l4 0" } }), _c("path", { attrs: { "d": "M6 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M4 12l2 0" } }), _c("path", { attrs: { "d": "M10 12l10 0" } }), _c("path", { attrs: { "d": "M15 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M4 18l11 0" } }), _c("path", { attrs: { "d": "M19 18l1 0" } })]), _vm._v(" Personalizar barra ")])]], 2)]), _c("form", { class: { "layout-editing-active": _vm.editingLayout }, attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "!focusin": function($event) {
    return _vm.selectInputOnFocus.apply(null, arguments);
  }, "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_vm.isVariationRecord ? _c("div", { staticClass: "alert alert-info" }, [_c("i", { staticClass: "fa fa-info-circle" }), _vm._v(" Este producto es una variación: su imagen y su precio se editan desde Productos y el resto de datos se toma del producto principal. ")]) : _vm._e(), _c("item-form-pinned-bar", { ref: "pinnedBar", staticClass: "tour-step-basic-info", attrs: { "variant": _vm.resolvedVariant, "pinned-fields": _vm.pinned_fields, "saving": _vm.layout_saving, "global-igv-handling": _vm.globalIgvHandling }, on: { "editing-changed": function($event) {
    _vm.editingLayout = $event;
  }, "save": _vm.onSaveLayout }, scopedSlots: _vm._u([{ key: "internal_id", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.internal_id } }, [_vm.inventory_configuration && _vm.inventory_configuration.generate_internal_id ? [_c("label", { staticClass: "control-label" }, [_vm._v("Código Interno "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Código interno de la empresa para el control de sus productos | Autogenerado por el sistema", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "dusk": "internal_id" }, model: { value: _vm.form.internal_id, callback: function($$v) {
      _vm.$set(_vm.form, "internal_id", $$v);
    }, expression: "form.internal_id" } }), _vm.errors.internal_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.internal_id[0]) } }) : _vm._e()] : [_c("label", { staticClass: "control-label" }, [_vm._v("Código Interno "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Código interno de la empresa para el control de sus productos", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "dusk": "internal_id" }, model: { value: _vm.form.internal_id, callback: function($$v) {
      _vm.$set(_vm.form, "internal_id", $$v);
    }, expression: "form.internal_id" } }), _vm.errors.internal_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.internal_id[0]) } }) : _vm._e()]], 2)];
  }, proxy: true }, { key: "description", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre"), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "description" }, model: { value: _vm.form.description, callback: function($$v) {
      _vm.$set(_vm.form, "description", $$v);
    }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "sale_unit_price", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sale_unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario "), !_vm.isNrus ? [_vm.form.has_igv ? _c("small", [_vm._v("(con IGV)")]) : _c("small", [_vm._v("(sin IGV)")])] : _vm._e(), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])], 2), _c("el-input", { staticClass: "input-select-all", attrs: { "dusk": "sale_unit_price" }, on: { "input": _vm.calculatePercentageOfProfitBySale }, model: { value: _vm.form.sale_unit_price, callback: function($$v) {
      _vm.$set(_vm.form, "sale_unit_price", $$v);
    }, expression: "form.sale_unit_price" } }), !_vm.isNrus ? _c("small", { staticClass: "text-muted", style: _vm.saleUnitPriceBreakdown ? "opacity: 1" : "opacity: 0" }, [_vm.saleUnitPriceBreakdown ? [_vm._v(" " + _vm._s(_vm.saleUnitPriceBreakdown) + " ")] : [_vm._v("   ")]], 2) : _vm._e(), _vm.errors.sale_unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sale_unit_price[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "second_name", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.second_name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre secundario")]), _c("el-input", { attrs: { "dusk": "second_name" }, model: { value: _vm.form.second_name, callback: function($$v) {
      _vm.$set(_vm.form, "second_name", $$v);
    }, expression: "form.second_name" } }), _vm.errors.second_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.second_name[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "name", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
      _vm.$set(_vm.form, "name", $$v);
    }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "model", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.model } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Modelo")]), _c("el-input", { attrs: { "dusk": "model" }, model: { value: _vm.form.model, callback: function($$v) {
      _vm.$set(_vm.form, "model", $$v);
    }, expression: "form.model" } }), _vm.errors.model ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.model[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "unit_type_id", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Unidad")]), _c("el-select", { attrs: { "dusk": "unit_type_id" }, model: { value: _vm.form.unit_type_id, callback: function($$v) {
      _vm.$set(_vm.form, "unit_type_id", $$v);
    }, expression: "form.unit_type_id" } }, _vm._l(_vm.unit_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "currency_type_id", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { attrs: { "dusk": "currency_type_id" }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
      _vm.$set(_vm.form, "currency_type_id", $$v);
    }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "sale_affectation_igv_type_id", fn: function() {
    return [_vm.showAffectationIgvType ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sale_affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changeAffectationIgvType }, model: { value: _vm.form.sale_affectation_igv_type_id, callback: function($$v) {
      _vm.$set(_vm.form, "sale_affectation_igv_type_id", $$v);
    }, expression: "form.sale_affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1), _vm.errors.sale_affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sale_affectation_igv_type_id[0]) } }) : _vm._e()], 1) : _vm._e()];
  }, proxy: true }, { key: "barcode", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.barcode } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de barra")]), _c("el-input", { model: { value: _vm.form.barcode, callback: function($$v) {
      _vm.$set(_vm.form, "barcode", $$v);
    }, expression: "form.barcode" } }), _vm.errors.barcode ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.barcode[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "has_igv", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_igv } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Incluye IGV")]), _c("el-checkbox", { model: { value: _vm.form.has_igv, callback: function($$v) {
      _vm.$set(_vm.form, "has_igv", $$v);
    }, expression: "form.has_igv" } }, [_vm._v("Sí")])], 1)];
  }, proxy: true }, { key: "has_plastic_bag_taxes", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_plastic_bag_taxes } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Impuesto a la Bolsa Plástica")]), _c("el-checkbox", { model: { value: _vm.form.has_plastic_bag_taxes, callback: function($$v) {
      _vm.$set(_vm.form, "has_plastic_bag_taxes", $$v);
    }, expression: "form.has_plastic_bag_taxes" } }, [_vm._v("Sí")])], 1)];
  }, proxy: true }, { key: "calculate_quantity", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.calculate_quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Calcular cantidad por precio")]), _c("el-checkbox", { model: { value: _vm.form.calculate_quantity, callback: function($$v) {
      _vm.$set(_vm.form, "calculate_quantity", $$v);
    }, expression: "form.calculate_quantity" } }, [_vm._v("Sí")])], 1)];
  }, proxy: true }, { key: "stock", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock Inicial")]), _c("el-input", { staticClass: "input-select-all", model: { value: _vm.form.stock, callback: function($$v) {
      _vm.$set(_vm.form, "stock", $$v);
    }, expression: "form.stock" } }), _vm.errors.stock ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "stock_min", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock_min } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock Mínimo")]), _c("el-input", { staticClass: "input-select-all", model: { value: _vm.form.stock_min, callback: function($$v) {
      _vm.$set(_vm.form, "stock_min", $$v);
    }, expression: "form.stock_min" } }), _vm.errors.stock_min ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock_min[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "warehouse_id", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
      _vm.$set(_vm.form, "warehouse_id", $$v);
    }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "category_id", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.category_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Categoría")]), _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.category_id, callback: function($$v) {
      _vm.$set(_vm.form, "category_id", $$v);
    }, expression: "form.category_id" } }, _vm._l(_vm.categories, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
    }), 1), _vm.errors.category_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.category_id[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "brand_id", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.brand_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Marca "), _vm.form_brand.add == false ? _c("a", { staticClass: "control-label font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      _vm.form_brand.add = true;
    } } }, [_vm._v("[ + Nuevo]")]) : _vm._e(), _vm.form_brand.add == true ? _c("a", { staticClass: "control-label font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.saveBrand.apply(null, arguments);
    } } }, [_vm._v("[ Guardar]")]) : _vm._e(), _vm.form_brand.add == true ? _c("a", { staticClass: "control-label font-weight-bold text-danger", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.cancelBrand.apply(null, arguments);
    } } }, [_vm._v("[ Cancelar]")]) : _vm._e()]), _vm.form_brand.add == true ? _c("el-input", { attrs: { "placeholder": "Nombre de la marca" }, nativeOn: { "keyup": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      return _vm.saveBrand.apply(null, arguments);
    } }, model: { value: _vm.form_brand.name, callback: function($$v) {
      _vm.$set(_vm.form_brand, "name", $$v);
    }, expression: "form_brand.name" } }) : _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.brand_id, callback: function($$v) {
      _vm.$set(_vm.form, "brand_id", $$v);
    }, expression: "form.brand_id" } }, _vm._l(_vm.brands, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
    }), 1), _vm.errors.brand_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.brand_id[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "image", fn: function() {
    return [_c("item-images-manager", { key: `images-${_vm.gallery_key}`, attrs: { "images": _vm.gallery, "max": _vm.max_images, "action": `/${_vm.resource}/upload`, "headers": _vm.headers, "allowed-types": _vm.allowed_image_types, "max-size-kb": _vm.max_image_size_kb, "hint": _vm.imageUploadHint }, on: { "add": _vm.addGalleryImage, "remove": _vm.removeGalleryImage, "reorder": _vm.reorderGallery, "make-main": _vm.makeMainGalleryImage } })];
  }, proxy: true }, { key: "purchase_unit_price", fn: function() {
    return [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario (Compra) "), !_vm.isNrus ? [_vm.form.purchase_has_igv ? _c("small", [_vm._v("(con IGV)")]) : _c("small", [_vm._v("(sin IGV)")])] : _vm._e()], 2), _c("el-input", { staticClass: "input-select-all", on: { "input": _vm.calculatePercentageOfProfitByPurchase }, model: { value: _vm.form.purchase_unit_price, callback: function($$v) {
      _vm.$set(_vm.form, "purchase_unit_price", $$v);
    }, expression: "form.purchase_unit_price" } }), _vm.errors.purchase_unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_unit_price[0]) } }) : _vm._e()], 1)];
  }, proxy: true }, { key: "purchase_affectation_igv_type_id", fn: function() {
    return [_vm.showAffectationIgvType ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación (Compra)")]), _c("el-select", { on: { "change": _vm.changePurchaseAffectationIgvType }, model: { value: _vm.form.purchase_affectation_igv_type_id, callback: function($$v) {
      _vm.$set(_vm.form, "purchase_affectation_igv_type_id", $$v);
    }, expression: "form.purchase_affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1), _vm.errors.purchase_affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_affectation_igv_type_id[0]) } }) : _vm._e()], 1) : _vm._e()];
  }, proxy: true }]) }), _c("el-tabs", { on: { "tab-click": _vm.handleTabClick }, model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_vm.showTab("general") ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("General")]), _c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.globalIgvHandling && !_vm.isPinned("has_igv"), expression: "!globalIgvHandling && !isPinned('has_igv')" }], staticClass: "col-md-3 field-pinnable" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.show_has_igv, expression: "show_has_igv" }] }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_igv } }, [_c("el-checkbox", { model: { value: _vm.form.has_igv, callback: function($$v) {
    _vm.$set(_vm.form, "has_igv", $$v);
  }, expression: "form.has_igv" } }, [_vm._v("Incluye Igv ")]), _c("br"), _vm.errors.has_igv ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.has_igv[0]) } }) : _vm._e()], 1)]), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("has_igv");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("has_plastic_bag_taxes"), expression: "!isPinned('has_plastic_bag_taxes')" }], staticClass: "col-md-4 field-pinnable" }, [_c("div", {}, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_plastic_bag_taxes } }, [_c("el-checkbox", { model: { value: _vm.form.has_plastic_bag_taxes, callback: function($$v) {
    _vm.$set(_vm.form, "has_plastic_bag_taxes", $$v);
  }, expression: "form.has_plastic_bag_taxes" } }, [_vm._v("Impuesto a la Bolsa Plástica ")]), _c("br"), _vm.errors.has_plastic_bag_taxes ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.has_plastic_bag_taxes[0]) } }) : _vm._e()], 1)]), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("has_plastic_bag_taxes");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("calculate_quantity"), expression: "!isPinned('calculate_quantity')" }], staticClass: "col-md-5 field-pinnable" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: ["KGM", "LTR", "MTR", "GLL"].includes(_vm.form.unit_type_id), expression: "['KGM', 'LTR', 'MTR', 'GLL'].includes(form.unit_type_id)" }] }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.calculate_quantity } }, [_c("el-checkbox", { model: { value: _vm.form.calculate_quantity, callback: function($$v) {
    _vm.$set(_vm.form, "calculate_quantity", $$v);
  }, expression: "form.calculate_quantity" } }, [_vm._v("Calcular cantidad por precio ")]), _c("br"), _vm.errors.calculate_quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.calculate_quantity[0]) } }) : _vm._e()], 1)]), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("calculate_quantity");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("second_name"), expression: "!isPinned('second_name')" }], staticClass: "col-md-6 field-pinnable" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.second_name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre secundario ")]), _c("el-input", { attrs: { "dusk": "second_name" }, model: { value: _vm.form.second_name, callback: function($$v) {
    _vm.$set(_vm.form, "second_name", $$v);
  }, expression: "form.second_name" } }), _vm.errors.second_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.second_name[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("second_name");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("name"), expression: "!isPinned('name')" }], staticClass: "col-md-6 field-pinnable" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("name");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("model"), expression: "!isPinned('model')" }], staticClass: "col-md-3 field-pinnable" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.model } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Modelo")]), _c("el-input", { attrs: { "dusk": "model" }, model: { value: _vm.form.model, callback: function($$v) {
    _vm.$set(_vm.form, "model", $$v);
  }, expression: "form.model" } }), _vm.errors.model ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.model[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("model");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("unit_type_id"), expression: "!isPinned('unit_type_id')" }], staticClass: "field-pinnable", class: !_vm.showAffectationIgvType || _vm.currency_types.length <= 1 ? "col-md-3" : "col-md-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Unidad")]), _c("el-select", { attrs: { "dusk": "unit_type_id" }, model: { value: _vm.form.unit_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_id", $$v);
  }, expression: "form.unit_type_id" } }, _vm._l(_vm.unit_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("unit_type_id");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _vm.currency_types.length > 1 ? _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("currency_type_id"), expression: "!isPinned('currency_type_id')" }], staticClass: "col-md-3 field-pinnable" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { attrs: { "dusk": "currency_type_id" }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("currency_type_id");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("sale_affectation_igv_type_id") && _vm.showAffectationIgvType, expression: "!isPinned('sale_affectation_igv_type_id') && showAffectationIgvType" }], staticClass: "col-md-4 field-pinnable" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sale_affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changeAffectationIgvType }, model: { value: _vm.form.sale_affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "sale_affectation_igv_type_id", $$v);
  }, expression: "form.sale_affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.sale_affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sale_affectation_igv_type_id[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("sale_affectation_igv_type_id");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _vm.form.unit_type_id != "ZZ" ? _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.recordId == null && !_vm.isPinned("warehouse_id"), expression: "recordId==null && !isPinned('warehouse_id')" }], staticClass: "col-md-3 field-pinnable tour-step-almacen" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Almacén "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Si no selecciona almacén, se asignará por defecto el relacionado al sucursal", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("warehouse_id");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.variation_rows.length === 0 && (_vm.recordId == null && _vm.form.unit_type_id != "ZZ" && !_vm.isPinned("stock")), expression: "variation_rows.length === 0 && (recordId==null && form.unit_type_id !='ZZ' && !isPinned('stock'))  " }], staticClass: "col-md-3 field-pinnable tour-step-stock-inicial" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock Inicial")]), _c("el-input", { staticClass: "input-select-all", model: { value: _vm.form.stock, callback: function($$v) {
    _vm.$set(_vm.form, "stock", $$v);
  }, expression: "form.stock" } }), _vm.errors.stock ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("stock");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ" && !_vm.isPinned("stock_min"), expression: "form.unit_type_id !='ZZ' && !isPinned('stock_min')" }], staticClass: "col-md-3 field-pinnable" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock_min } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock Mínimo")]), _c("el-input", { staticClass: "input-select-all", model: { value: _vm.form.stock_min, callback: function($$v) {
    _vm.$set(_vm.form, "stock_min", $$v);
  }, expression: "form.stock_min" } }), _vm.errors.stock_min ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock_min[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("stock_min");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("barcode"), expression: "!isPinned('barcode')" }], staticClass: "col-md-3 field-pinnable" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.barcode } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de barra")]), _c("el-input", { model: { value: _vm.form.barcode, callback: function($$v) {
    _vm.$set(_vm.form, "barcode", $$v);
  }, expression: "form.barcode" } }), _vm.errors.barcode ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.barcode[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("barcode");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showPharmaElement, expression: "showPharmaElement" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.line } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Línea de producto "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Grupo de productos que tienen una relación directa entre sí", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.line, callback: function($$v) {
    _vm.$set(_vm.form, "line", $$v);
  }, expression: "form.line" } }), _vm.errors.line ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.line[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showPharmaElement, expression: "showPharmaElement" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sanitary } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Registro Sanitario "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Número de registro sanitario", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.sanitary, callback: function($$v) {
    _vm.$set(_vm.form, "sanitary", $$v);
  }, expression: "form.sanitary" } }), _vm.errors.sanitary ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sanitary[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showPharmaElement, expression: "showPharmaElement" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.cod_digemid } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Código DIGEMID "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Código del producto en el catálogo DIGEMID (Cod_Prod)", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.cod_digemid, callback: function($$v) {
    _vm.$set(_vm.form, "cod_digemid", $$v);
  }, expression: "form.cod_digemid" } }), _vm.errors.cod_digemid ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.cod_digemid[0]) } }) : _vm._e()], 1)]), _vm.resolvedVariant === "restaurant" ? _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.preparation_area_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Areas de preparación")]), _c("el-select", { attrs: { "dusk": "preparation_area_id", "onchange": "changePreparationArea" }, model: { value: _vm.form.preparation_area_id, callback: function($$v) {
    _vm.$set(_vm.form, "preparation_area_id", $$v);
  }, expression: "form.preparation_area_id" } }, _vm._l(_vm.preparation_areas, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.preparation_area_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.preparation_area_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), !_vm.isNrus ? [_vm.showRestrictSaleItemsCpe ? _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restrict_sale_cpe } }, [_c("el-checkbox", { model: { value: _vm.form.restrict_sale_cpe, callback: function($$v) {
    _vm.$set(_vm.form, "restrict_sale_cpe", $$v);
  }, expression: "form.restrict_sale_cpe" } }, [_vm._v("Restringir venta en CPE")]), _c("br"), _vm.errors.restrict_sale_cpe ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restrict_sale_cpe[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.showPointSystem ? [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.exchange_points } }, [_c("el-checkbox", { model: { value: _vm.form.exchange_points, callback: function($$v) {
    _vm.$set(_vm.form, "exchange_points", $$v);
  }, expression: "form.exchange_points" } }, [_vm._v("¿Se puede canjear por puntos?")]), _c("br"), _vm.errors.exchange_points ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.exchange_points[0]) } }) : _vm._e()], 1)]), _vm.form.exchange_points ? _c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" N° de puntos "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Total de puntos que necesitará el cliente para canjear el producto.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity_of_points } }, [_c("el-input-number", { attrs: { "min": 0.01, "precision": 2, "step": 1, "controls-position": "right" }, model: { value: _vm.form.quantity_of_points, callback: function($$v) {
    _vm.$set(_vm.form, "quantity_of_points", $$v);
  }, expression: "form.quantity_of_points" } }), _vm.errors.quantity_of_points ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity_of_points[0]) } }) : _vm._e()], 1)]) : _vm._e()] : _vm._e()] : _vm._e(), _c("div", { staticClass: "col-12 mt-3" }, [_c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("image"), expression: "!isPinned('image')" }], staticClass: "col-md-3 field-pinnable", attrs: { "data-field-key": "image" } }, [_vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("image");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e(), _c("item-images-manager", { key: `images-${_vm.gallery_key}`, attrs: { "images": _vm.gallery, "max": _vm.max_images, "action": `/${_vm.resource}/upload`, "headers": _vm.headers, "allowed-types": _vm.allowed_image_types, "max-size-kb": _vm.max_image_size_kb, "hint": _vm.imageUploadHint }, on: { "add": _vm.addGalleryImage, "remove": _vm.removeGalleryImage, "reorder": _vm.reorderGallery, "make-main": _vm.makeMainGalleryImage } })], 1), _c("div", { staticClass: "col-md-9 px-0" }, [_c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("category_id"), expression: "!isPinned('category_id')" }], staticClass: "col-md-6 field-pinnable" }, [_vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("category_id");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e(), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.category_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Categoría")]), _vm.form_category.add == true ? _c("el-input", { staticStyle: { "margin-bottom": "1.5%" }, attrs: { "dusk": "item_code" }, model: { value: _vm.form_category.name, callback: function($$v) {
    _vm.$set(_vm.form_category, "name", $$v);
  }, expression: "form_category.name" } }) : _vm._e(), _vm.form_category.add == false ? _c("el-select", { attrs: { "clearable": "", "filterable": "", "filter-method": _vm.filterCategories }, on: { "visible-change": _vm.onCategoryDropdownChange }, nativeOn: { "keydown": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    $event.preventDefault();
    return _vm.createCategoryFromSearch.apply(null, arguments);
  } }, model: { value: _vm.form.category_id, callback: function($$v) {
    _vm.$set(_vm.form, "category_id", $$v);
  }, expression: "form.category_id" } }, [_vm._l(_vm.filteredCategories, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _vm.categorySearchQuery ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No hay categorías. "), _c("br"), _vm._v(" Escriba el nombre y presione Enter para crear ")]), !_vm.loading_search && _vm.categorySearchQuery ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.createCategoryFromSearch.apply(null, arguments);
  } } }, [_c("span", [_vm._v('Crear categoría "' + _vm._s(_vm.categorySearchQuery) + '"')])]) : _vm._e()])], 2) : _vm._e(), _vm.errors.category_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.category_id[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("brand_id"), expression: "!isPinned('brand_id')" }], staticClass: "col-md-6 field-pinnable" }, [_vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("brand_id");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e(), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.brand_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Marca "), _vm.form_brand.add == false ? _c("a", { staticClass: "control-label font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.form_brand.add = true;
  } } }, [_vm._v(" [ + Nuevo]")]) : _vm._e(), _vm.form_brand.add == true ? _c("a", { staticClass: "control-label font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.saveBrand.apply(null, arguments);
  } } }, [_vm._v(" [ Guardar]")]) : _vm._e(), _vm.form_brand.add == true ? _c("a", { staticClass: "control-label font-weight-bold text-danger", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.cancelBrand.apply(null, arguments);
  } } }, [_vm._v(" [ Cancelar]")]) : _vm._e()]), _vm.form_brand.add == true ? _c("el-input", { staticStyle: { "margin-bottom": "1.5%" }, attrs: { "placeholder": "Nombre de la marca", "dusk": "item_code" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.saveBrand.apply(null, arguments);
  } }, model: { value: _vm.form_brand.name, callback: function($$v) {
    _vm.$set(_vm.form_brand, "name", $$v);
  }, expression: "form_brand.name" } }) : _vm._e(), _vm.form_brand.add == false ? _c("el-select", { attrs: { "clearable": "", "filterable": "", "filter-method": _vm.filterBrands }, on: { "visible-change": _vm.onBrandDropdownChange }, nativeOn: { "keydown": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    $event.preventDefault();
    return _vm.createBrandFromSearch.apply(null, arguments);
  } }, model: { value: _vm.form.brand_id, callback: function($$v) {
    _vm.$set(_vm.form, "brand_id", $$v);
  }, expression: "form.brand_id" } }, [_vm._l(_vm.filteredBrands, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _vm.brandSearchQuery ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No hay marcas. "), _c("br"), _vm._v(" Escriba el nombre y presione Enter para crear ")]), !_vm.loading_search && _vm.brandSearchQuery ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.createBrandFromSearch.apply(null, arguments);
  } } }, [_c("span", [_vm._v('Crear marca "' + _vm._s(_vm.brandSearchQuery) + '"')])]) : _vm._e()])], 2) : _vm._e(), _vm.errors.brand_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.brand_id[0]) } }) : _vm._e()], 1)]), _vm.showProductTags ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.tags_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tags")]), _c("el-select", { attrs: { "multiple": "", "filterable": "", "clearable": "", "placeholder": "Buscar etiqueta" }, model: { value: _vm.form.tags_id, callback: function($$v) {
    _vm.$set(_vm.form, "tags_id", $$v);
  }, expression: "form.tags_id" } }, _vm._l(_vm.tags, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": _vm.tagLabel(option), "value": Number(option.id) } });
  }), 1), _vm.errors.tags_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.tags_id[0]) } }) : _vm._e()], 1)]) : _vm._e()]), _vm.attribute_types.length > 0 ? _c("div", [_c("h5", { staticClass: "separator-title mb-0" }, [_vm._v(" Listado "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Diferentes presentaciones para la venta del producto", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)]) : _vm._e(), _vm.form.attributes.length > 0 ? _c("div", [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0 table-borderless" }, [_c("thead", [_c("tr", [_c("th", { staticClass: "pb-0" }, [_vm._v("Tipo")]), _c("th", { staticClass: "pb-0" }, [_vm._v("Descripción")]), _c("th", { staticClass: "pb-0" })])]), _c("tbody", _vm._l(_vm.form.attributes, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_c("el-select", { attrs: { "filterable": "" }, on: { "change": function($event) {
      return _vm.changeAttributeType(index);
    } }, model: { value: row.attribute_type_id, callback: function($$v) {
      _vm.$set(row, "attribute_type_id", $$v);
    }, expression: "row.attribute_type_id" } }, _vm._l(_vm.attribute_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: row.value, callback: function($$v) {
      _vm.$set(row, "value", $$v);
    }, expression: "row.value" } })], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveAttribute(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _c("a", { staticClass: "control-label font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddAttribute.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])])])])], 2)]) : _vm._e(), !_vm.isService && _vm.showTab("warehouses") && !_vm.isNrus ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Almacenes")]), _c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }], staticClass: "col-12" }, [_c("h5", { staticClass: "separator-title mt-0" }, [_vm._v("Precios por almacén")]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-bordered" }, [_c("tbody", _vm._l(_vm.form.item_warehouse_prices, function(item) {
    return _c("tr", { key: item.id }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { attrs: { "width": "150" } }, [_c("el-input", { attrs: { "min": "0", "placeholder": "Precio", "step": "0.01", "type": "number" }, model: { value: item.price, callback: function($$v) {
      _vm.$set(item, "price", $$v);
    }, expression: "item.price" } })], 1)]);
  }), 0)])])])])]) : _vm._e(), !_vm.isService && _vm.showTab("presentations") ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "third" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Presentaciones")]), _c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }], staticClass: "col-md-12" }, [_c("h5", { staticClass: "separator-title mt-0" }, [_vm._v(" Listado de precios "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Aplica para realizar compra/venta en presentacion de diferentes precios y/o cantidades", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })]), _vm.form.item_unit_types.length > 1 && !_vm.config.enable_list_product ? _c("small", { staticClass: "text-warning" }, [_vm._v("Sólo se toma en cuenta el primer registro para mostrar en POS")]) : _vm._e()], 1)]), _vm.form.item_unit_types.length > 0 ? _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }], staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive table-list-prices" }, [_c("table", { staticClass: "table table-sm mb-0" }, [_c("thead", { staticClass: "bg-light" }, [_c("tr", [_c("th", { staticStyle: { "width": "50px" } }), _c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v(" Factor "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Cantidad de unidades", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _vm.config.enable_list_product ? _c("th") : _vm._e()])]), _c("tbody", [_vm._l(_vm.form.item_unit_types, function(row, index) {
    return [_c("tr", { key: "unit-" + index, staticClass: "border-0 border-bottom-prices-list" }, [_c("td", { staticClass: "text-center align-middle" }, [_c("button", { staticClass: "btn p-0 btn-dropdown-toggle btn-chevron", class: { "rotated": row.showPrices === true }, attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.togglePrices(index);
    } } }, [_c("i", { staticClass: "fa fa-chevron-right" })])]), _c("td", { staticClass: "text-center align-middle" }, [_vm.config.enable_list_product ? [_c("el-select", { model: { value: row.unit_type_id, callback: function($$v) {
      _vm.$set(row, "unit_type_id", $$v);
    }, expression: "row.unit_type_id" } }, _vm._l(_vm.unit_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)] : [_vm._v(" " + _vm._s(row.unit_type_id || row.description) + " ")]], 2), _c("td", { staticClass: "text-center align-middle" }, [_vm.config.enable_list_product ? [_c("el-input", { attrs: { "type": "text" }, model: { value: row.description, callback: function($$v) {
      _vm.$set(row, "description", $$v);
    }, expression: "row.description" } })] : [_vm._v(" " + _vm._s(row.description) + " ")]], 2), _c("td", { staticClass: "text-center align-middle" }, [_vm.config.enable_list_product ? [_c("el-input", { attrs: { "min": _vm.isDecimalUnit(row.unit_type_id) ? 1e-4 : 1, "step": _vm.isDecimalUnit(row.unit_type_id) ? "any" : 1, "type": "number" }, model: { value: row.quantity_unit, callback: function($$v) {
      _vm.$set(row, "quantity_unit", $$v);
    }, expression: "row.quantity_unit" } })] : [_vm._v(" " + _vm._s(row.quantity_unit) + " ")]], 2), _vm.config.enable_list_product ? _c("td", { staticClass: "series-table-actions text-end" }, [row.id ? _c("button", { staticClass: "btn btn-xs btn-danger btn-shad m-0", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _c("button", { staticClass: "btn btn-xs btn-danger btn-shad m-0", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])]) : _vm._e()]), _c("tr", { directives: [{ name: "show", rawName: "v-show", value: row.showPrices === true, expression: "row.showPrices === true" }], key: "prices-" + index, staticClass: "prices-row" }, [_c("td"), _c("td", { staticClass: "pt-0 pb-2 td-prices-list", attrs: { "colspan": "3" } }, [_c("ItemPricesTable", { attrs: { "price-labels": {
      price1_label: _vm.config.price1_label,
      price2_label: _vm.config.price2_label,
      price3_label: _vm.config.price3_label
    } }, model: { value: row.prices, callback: function($$v) {
      _vm.$set(row, "prices", $$v);
    }, expression: "row.prices" } })], 1), _vm.config.enable_list_product ? _c("td") : _vm._e()])];
  })], 2)])])]) : _vm._e(), _vm.config.enable_list_product || !_vm.config.enable_list_product && _vm.form.item_unit_types.length < 1 ? _c("div", { staticClass: "col add-row-table", on: { "click": _vm.clickAddRow } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12h6" } }), _c("path", { attrs: { "d": "M12 9v6" } })]), _vm._v(" Agregar lista de precios ")]) : _vm._e()])]) : _vm._e(), _vm.showTab("attributes") ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "fourth" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Atributos")]), _c("div", { staticClass: "row" }, [_vm.form.parent_item_id ? [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "alert alert-info mb-0" }, [_c("i", { staticClass: "fa fa-info-circle" }), _vm._v(" Este producto es una variación. Sus atributos se gestionan desde el producto principal. ")])])] : [_vm.existing_variations.length > 0 ? _c("div", { staticClass: "col-12 mb-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Variaciones registradas")]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Combinación")]), _c("th", { staticStyle: { "width": "70px" } }, [_vm._v(" Imagen "), _c("el-tooltip", { attrs: { "placement": "top" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Imagen propia de cada variación."), _c("br"), _vm._v(" Si no tiene una, se muestra la imagen del producto principal. ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("th", [_vm._v("Código interno")]), _c("th", [_vm._v("Código de barras")]), _c("th", { staticClass: "text-end" }, [_vm._v("Precio")]), _c("th", { staticClass: "text-end" }, [_vm._v("Stock")])])]), _c("tbody", _vm._l(_vm.existing_variations, function(row) {
    return _c("tr", { key: "existing-variation-" + row.id }, [_c("td", [_vm._v(_vm._s(row.variation_label))]), _c("td", [_c("el-tooltip", { attrs: { "placement": "top", "content": `${row.has_own_image ? "Cambiar la imagen de esta variación" : "Subir una imagen propia (ahora usa la del producto principal)"}. ${_vm.imageUploadHint}` } }, [_c("el-upload", { staticClass: "avatar-uploader item-img", staticStyle: { "width": "48px !important", "margin-top": "0 !important" }, attrs: { "action": `/${_vm.resource}/upload`, "data": { "type": "items" }, "headers": _vm.headers, "before-upload": _vm.beforeUploadImage, "on-success": (response) => _vm.onExistingVariationImageSuccess(response, row), "show-file-list": false } }, [row.image_url ? _c("img", { staticClass: "avatar", attrs: { "src": row.image_url } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })])], 1)], 1), _c("td", [_vm._v(_vm._s(row.internal_id))]), _c("td", [_vm._v(_vm._s(row.barcode))]), _c("td", { staticClass: "text-end" }, [_c("el-input", { staticStyle: { "width": "110px" }, attrs: { "size": "small", "type": "number", "step": "0.01", "min": "0", "disabled": row.saving_price }, on: { "change": function($event) {
      return _vm.updateExistingVariationPrice(row);
    } }, nativeOn: { "keydown": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      $event.preventDefault();
      return _vm.updateExistingVariationPrice(row);
    } }, model: { value: row.sale_unit_price, callback: function($$v) {
      _vm.$set(row, "sale_unit_price", $$v);
    }, expression: "row.sale_unit_price" } })], 1), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.stock))])]);
  }), 0)])])]) : _vm._e(), _vm.product_variables.length === 0 ? [_c("div", { staticClass: "col-12" }, [_c("p", { staticClass: "text-muted mb-0" }, [_vm._v(" Aún no hay variables de atributos. "), _c("a", { attrs: { "href": "/configurations/product-variables", "target": "_blank" } }, [_vm._v('Créalas desde "Gestionar atributos"')]), _vm._v(" para generar variaciones. ")])])] : [_c("div", { staticClass: "col-12 mb-2 d-flex align-items-center" }, [_c("el-button", { attrs: { "size": "mini", "plain": "", "icon": "el-icon-plus" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openVariationPicker.apply(null, arguments);
  } } }, [_vm._v("Seleccionar atributos")]), _c("small", { staticClass: "text-muted ms-2" }, [_vm._v(" Activa los valores de cada atributo para generar variaciones bajo este producto principal. ")])], 1), _vm._l(_vm.selectedVariables, function(variable) {
    return _c("div", { key: "variable-values-" + variable.id, staticClass: "col-md-6" }, [_c("div", { staticClass: "pv-variable-card" }, [_c("label", { staticClass: "control-label font-weight-bold d-block mb-2" }, [_vm._v(" " + _vm._s(variable.name) + " "), _c("small", { staticClass: "text-muted fw-normal" }, [_vm._v(" (" + _vm._s((_vm.selected_values[variable.id] || []).length) + "/" + _vm._s(variable.values.length) + ") ")])]), _c("el-select", { staticClass: "w-100", class: { "pv-color-select": variable.value_type === "color" }, style: _vm.selectedColorVars(variable), attrs: { "value": _vm.selected_values[variable.id] || [], "multiple": "", "filterable": "", "clearable": "", "placeholder": "Selecciona uno o varios valores" }, on: { "input": function($event) {
      return _vm.setVariableValues(variable.id, $event);
    } } }, _vm._l(variable.values, function(value) {
      return _c("el-option", { key: "value-option-" + value.id, attrs: { "label": value.value, "value": value.id } }, [variable.value_type === "color" ? _c("span", { staticClass: "pv-color-dot", style: { background: value.color } }) : _vm._e(), _vm._v(_vm._s(value.value) + " ")]);
    }), 1)], 1)]);
  }), _c("div", { staticClass: "col-12 mt-2" }, [_c("div", { staticClass: "d-flex align-items-center justify-content-between attr-gen-bar" }, [_c("span", [_vm._v(" Combinaciones a generar: "), _c("b", [_vm._v(_vm._s(_vm.combinationsCount))]), _vm.combinationsDetail ? _c("span", { staticClass: "text-muted" }, [_vm._v("(" + _vm._s(_vm.combinationsDetail) + ")")]) : _vm._e()]), _c("el-button", { attrs: { "type": "primary", "size": "mini", "icon": "el-icon-setting", "disabled": _vm.combinationsCount === 0 }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.generateCombinations.apply(null, arguments);
  } } }, [_vm._v("Generar combinaciones")])], 1)])], _vm.variation_rows.length > 0 ? _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "18%" } }, [_vm._v("Combinación")]), _c("th", { staticStyle: { "width": "70px" } }, [_vm._v(" Imagen "), _c("el-tooltip", { attrs: { "placement": "top" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Imagen propia de cada combinación."), _c("br"), _vm._v(" Si no subes una, la variación usará la imagen del producto principal. ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("th", { staticStyle: { "width": "22%" } }, [_vm._v("Código interno")]), _c("th", { staticStyle: { "width": "24%" } }, [_vm._v("Código de barras")]), _c("th", { staticStyle: { "width": "16%" } }, [_vm._v("Precio")]), _c("th", { staticStyle: { "width": "14%" } }, [_vm._v("Stock inicial")]), _c("th")])]), _c("tbody", _vm._l(_vm.variation_rows, function(row, index) {
    return _c("tr", { key: "variation-row-" + index }, [_c("td", [_vm._l(row.colors, function(color, colorIndex) {
      return _c("span", { key: "variation-color-" + index + "-" + colorIndex, staticClass: "pv-color-dot", style: { background: color } });
    }), _vm._v(" " + _vm._s(row.label) + " "), _vm.variationError(index, "variable_value_ids") ? _c("small", { staticClass: "form-control-feedback text-danger d-block", domProps: { "textContent": _vm._s(_vm.variationError(index, "variable_value_ids")) } }) : _vm._e()], 2), _c("td", [_c("el-tooltip", { attrs: { "placement": "top", "content": `${row.image_url ? "Cambiar imagen" : "Subir imagen para esta combinación"}. ${_vm.imageUploadHint}` } }, [_c("el-upload", { staticClass: "avatar-uploader item-img", staticStyle: { "width": "48px !important", "margin-top": "0 !important" }, attrs: { "action": `/${_vm.resource}/upload`, "data": { "type": "items" }, "headers": _vm.headers, "before-upload": _vm.beforeUploadImage, "on-success": (response) => _vm.onVariationImageSuccess(response, row), "show-file-list": false } }, [row.image_url ? _c("img", { staticClass: "avatar", attrs: { "src": row.image_url } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })])], 1)], 1), _c("td", [_c("el-input", { attrs: { "size": "small" }, model: { value: row.internal_id, callback: function($$v) {
      _vm.$set(row, "internal_id", $$v);
    }, expression: "row.internal_id" } }), _vm.variationError(index, "internal_id") ? _c("small", { staticClass: "form-control-feedback text-danger", domProps: { "textContent": _vm._s(_vm.variationError(index, "internal_id")) } }) : _vm._e()], 1), _c("td", [_c("el-input", { attrs: { "size": "small", "placeholder": "Automático" }, model: { value: row.barcode, callback: function($$v) {
      _vm.$set(row, "barcode", $$v);
    }, expression: "row.barcode" } }), _vm.variationError(index, "barcode") ? _c("small", { staticClass: "form-control-feedback text-danger", domProps: { "textContent": _vm._s(_vm.variationError(index, "barcode")) } }) : _vm._e()], 1), _c("td", [_c("el-input", { attrs: { "size": "small", "type": "number", "step": "0.01", "min": "0" }, model: { value: row.sale_unit_price, callback: function($$v) {
      _vm.$set(row, "sale_unit_price", $$v);
    }, expression: "row.sale_unit_price" } }), _vm.variationError(index, "sale_unit_price") ? _c("small", { staticClass: "form-control-feedback text-danger", domProps: { "textContent": _vm._s(_vm.variationError(index, "sale_unit_price")) } }) : _vm._e()], 1), _c("td", [_c("el-input", { attrs: { "size": "small", "type": "number", "min": "0" }, model: { value: row.stock, callback: function($$v) {
      _vm.$set(row, "stock", $$v);
    }, expression: "row.stock" } }), _vm.variationError(index, "stock") ? _c("small", { staticClass: "form-control-feedback text-danger", domProps: { "textContent": _vm._s(_vm.variationError(index, "stock")) } }) : _vm._e()], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.removeVariationRow(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])]), _vm.variationGeneralError ? _c("small", { staticClass: "text-danger d-block mt-1", domProps: { "textContent": _vm._s(_vm.variationGeneralError) } }) : _vm._e(), _c("p", { staticClass: "text-muted mt-2 mb-0" }, [_c("small", [_vm._v("Las variaciones se crearán al guardar el producto. Se recomienda dejar el stock inicial del producto principal en 0.")])])]) : _vm._e()]], 2)]) : _vm._e(), !_vm.isService && _vm.showTab("purchase") ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "five" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Compra")]), _c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("purchase_affectation_igv_type_id") && _vm.showAffectationIgvType, expression: "!isPinned('purchase_affectation_igv_type_id') && showAffectationIgvType" }], staticClass: "col-md-8 field-pinnable" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación")]), _c("el-select", { on: { "change": _vm.changePurchaseAffectationIgvType }, model: { value: _vm.form.purchase_affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_affectation_igv_type_id", $$v);
  }, expression: "form.purchase_affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.purchase_affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_affectation_igv_type_id[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("purchase_affectation_igv_type_id");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isPinned("purchase_unit_price"), expression: "!isPinned('purchase_unit_price')" }], staticClass: "col-md-4 field-pinnable" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario "), !_vm.isNrus ? [_vm.form.purchase_has_igv ? _c("small", [_vm._v("(con IGV)")]) : _c("small", [_vm._v("(sin IGV)")])] : _vm._e()], 2), _c("el-input", { staticClass: "input-select-all", attrs: { "dusk": "purchase_unit_price" }, on: { "input": _vm.calculatePercentageOfProfitByPurchase }, model: { value: _vm.form.purchase_unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_unit_price", $$v);
  }, expression: "form.purchase_unit_price" } }), !_vm.isNrus ? _c("small", { staticClass: "text-muted", style: _vm.purchaseUnitPriceBreakdown ? "opacity: 1" : "opacity: 0" }, [_vm.purchaseUnitPriceBreakdown ? [_vm._v(" " + _vm._s(_vm.purchaseUnitPriceBreakdown) + " ")] : [_vm._v("   ")]], 2) : _vm._e(), _vm.errors.purchase_unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_unit_price[0]) } }) : _vm._e()], 1), _vm.editingLayout ? _c("button", { staticClass: "pin-from-form-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.pinFromForm("purchase_unit_price");
  } } }, [_c("i", { staticClass: "el-icon-top" }), _vm._v(" Fijar arriba")]) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.purchase_show_has_igv && !_vm.globalIgvHandling, expression: "purchase_show_has_igv && !globalIgvHandling" }], staticClass: "col-md-4 center-el-checkbox pt-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_has_igv } }, [_c("el-checkbox", { model: { value: _vm.form.purchase_has_igv, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_has_igv", $$v);
  }, expression: "form.purchase_has_igv" } }, [_vm._v("Incluye Igv")]), _c("br"), _vm.errors.purchase_has_igv ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_has_igv[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 center-el-checkbox pt-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { on: { "change": _vm.changeEnabledPercentageOfProfit }, model: { value: _vm.enabled_percentage_of_profit, callback: function($$v) {
    _vm.enabled_percentage_of_profit = $$v;
  }, expression: "enabled_percentage_of_profit" } }, [_vm._v("Aplica ganancia ")]), _c("br")], 1)]), _c("div", { staticClass: "col-md-4 pt-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.percentage_of_profit } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Porcentaje de ganancia (%)")]), _c("el-input", { staticClass: "input-select-all", attrs: { "disabled": !_vm.enabled_percentage_of_profit }, on: { "input": _vm.calculatePercentageOfProfitByPercentage }, model: { value: _vm.form.percentage_of_profit, callback: function($$v) {
    _vm.$set(_vm.form, "percentage_of_profit", $$v);
  }, expression: "form.percentage_of_profit" } }), _vm.errors.percentage_of_profit ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.percentage_of_profit[0]) } }) : _vm._e()], 1)]), !_vm.isNrus ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_has_isc } }, [_c("el-checkbox", { on: { "change": _vm.purchaseChangeIsc }, model: { value: _vm.form.purchase_has_isc, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_has_isc", $$v);
  }, expression: "form.purchase_has_isc" } }, [_vm._v("Incluye ISC ")]), _c("br"), _vm.errors.purchase_has_isc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_has_isc[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.form.purchase_has_isc ? [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_system_isc_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de sistema ISC")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.purchase_system_isc_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_system_isc_type_id", $$v);
  }, expression: "form.purchase_system_isc_type_id" } }, _vm._l(_vm.system_isc_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.purchase_system_isc_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_system_isc_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_percentage_isc } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Porcentaje ISC")]), _c("el-input", { staticClass: "input-select-all", model: { value: _vm.form.purchase_percentage_isc, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_percentage_isc", $$v);
  }, expression: "form.purchase_percentage_isc" } }), _vm.errors.purchase_percentage_isc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_percentage_isc[0]) } }) : _vm._e()], 1)])] : _vm._e()], 2)]) : _vm._e(), _vm.canShowExtraData && _vm.showTab("extra_info") ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "last" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Informacion Adicional")]), _c("extra-info", { attrs: { "form": _vm.form }, on: { "update:form": function($event) {
    _vm.form = $event;
  } } })], 1) : _vm._e(), _vm.resolvedVariant === "restaurant" ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "supplies" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Insumos")]), _c("supplies-tab", { attrs: { "itemId": _vm.recordId } })], 1) : _vm._e(), _vm.resolvedVariant === "restaurant" ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "modifiers" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Modificadores")]), _c("modifiers-tab", { attrs: { "itemId": _vm.recordId } })], 1) : _vm._e(), _vm.form.is_for_production && _vm.canSeeProduction && _vm.showTab("production") ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "six" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Producción")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-7 col-lg-7 col-xl-7 col-sm-7" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id }, attrs: { "id": "custom-select" } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Insumo ")]), [_c("el-input", { attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectSearchNormal", attrs: { "slot": "prepend", "id": "select-width", "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items", "remote": "" }, on: { "change": _vm.changeItem, "focus": _vm.focusSelectItem }, slot: "prepend", model: { value: _vm.item_suplly, callback: function($$v) {
    _vm.item_suplly = $$v;
  }, expression: "item_suplly" } }, _vm._l(_vm.supplyOptions, function(option) {
    return _c("el-tooltip", { key: option.id, attrs: { "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, domProps: { "innerHTML": _vm._s(_vm.ItemSlotTooltipView(option)) }, slot: "content" }), _c("el-option", { attrs: { "label": _vm.ItemOptionDescriptionView(option), "value": option.id } })], 1);
  }), 1)], 1)], _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-md-7 col-lg-7 col-xl-7 col-sm-7", staticStyle: { "margin-top": "1rem !important" } }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddSupply.apply(null, arguments);
  } } }, [_vm._v(" + Agregar Producto ")])])]), _vm.form.supplies && _vm.form.supplies.length > 0 ? _c("div", { staticClass: "col-12 table-responsive" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Insumo")]), _c("th", [_vm._v("Cantidad")])])]), _c("tbody", _vm._l(_vm.form.supplies, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.individual_item ? row.individual_item.description : row.individual_item))]), _c("td", [_c("el-input-number", { model: { value: row.quantity, callback: function($$v) {
      _vm.$set(row, "quantity", $$v);
    }, expression: "row.quantity" } })], 1)]);
  }), 0)])])]) : _vm._e()])]) : _vm._e(), _vm.showTab("advanced") ? _c("el-tab-pane", { attrs: { "lazy": "", "name": "advanced" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Avanzado")]), _c("div", { staticClass: "advanced-section" }, [_c("h6", { staticClass: "advanced-section__title" }, [_vm._v("Códigos")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código Sunat "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Código proporcionado por SUNAT, campo obligatorio para exportaciones", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "maxlength": "8", "dusk": "item_code" }, model: { value: _vm.form.item_code, callback: function($$v) {
    _vm.$set(_vm.form, "item_code", $$v);
  }, expression: "form.item_code" } }), _vm.errors.item_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.factory_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Código de fábrica "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Para habilitar la búsqueda debe realizarlo en configuración/avanzado", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.factory_code, callback: function($$v) {
    _vm.$set(_vm.form, "factory_code", $$v);
  }, expression: "form.factory_code" } }), _vm.errors.factory_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.factory_code[0]) } }) : _vm._e()], 1)])])]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id != 'ZZ'" }], staticClass: "advanced-section" }, [_c("h6", { staticClass: "advanced-section__title" }, [_vm._v("Trazabilidad de inventario")]), _c("div", { staticClass: "advanced-toggle" }, [_c("div", { staticClass: "advanced-toggle__check" }, [_c("el-checkbox", { on: { "change": _vm.changeLotsEnabled }, model: { value: _vm.form.lots_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "lots_enabled", $$v);
  }, expression: "form.lots_enabled" } }, [_vm._v("¿Maneja lotes? ")])], 1), _c("div", { staticClass: "advanced-toggle__fields" }, [_vm.form.lots_enabled ? [_c("el-tooltip", { staticClass: "item", attrs: { "content": "Si va a usar el mismo LOTE en otros almacenes coloque un prefijo para diferenciarlos.", "effect": "dark", "placement": "top" } }, [_c("el-input", { attrs: { "size": "small", "placeholder": "Código de lote" }, model: { value: _vm.form.lot_code, callback: function($$v) {
    _vm.$set(_vm.form, "lot_code", $$v);
  }, expression: "form.lot_code" } })], 1), _c("el-date-picker", { attrs: { "clearable": true, "size": "small", "type": "date", "placeholder": "Fec. vencimiento", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } }), _vm.errors.lot_code ? _c("small", { staticClass: "text-danger", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e(), _vm.errors.date_of_due ? _c("small", { staticClass: "text-danger", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()] : _vm._e()], 2)]), _c("div", { staticClass: "advanced-toggle" }, [_c("div", { staticClass: "advanced-toggle__check" }, [_c("el-tooltip", { attrs: { "disabled": !_vm.seriesLocked, "content": "Este producto ya tiene series. Las nuevas se agregan en la compra o en el ingreso de inventario.", "effect": "dark", "placement": "top" } }, [_c("span", { staticStyle: { "display": "inline-block" } }, [_c("el-checkbox", { attrs: { "disabled": _vm.seriesLocked }, on: { "change": _vm.changeLotsEnabled }, model: { value: _vm.form.series_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "series_enabled", $$v);
  }, expression: "form.series_enabled" } }, [_vm._v("¿Maneja series? ")])], 1)])], 1), _c("div", { staticClass: "advanced-toggle__fields" }, [_vm.form.series_enabled && !_vm.recordId ? [_c("el-button", { attrs: { "icon": "el-icon-edit-outline", "size": "small", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotcode.apply(null, arguments);
  } } }, [_vm._v("Ingrese series ")]), _vm.errors.lot_code ? _c("small", { staticClass: "text-danger", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()] : _vm._e()], 2)])]), !_vm.isNrus ? _c("div", { staticClass: "advanced-section" }, [_c("h6", { staticClass: "advanced-section__title" }, [_vm._v("Tributos y retenciones")]), _c("div", { staticClass: "advanced-toggle" }, [_c("div", { staticClass: "advanced-toggle__check" }, [_c("el-checkbox", { on: { "change": _vm.changeHasPerception }, model: { value: _vm.form.has_perception, callback: function($$v) {
    _vm.$set(_vm.form, "has_perception", $$v);
  }, expression: "form.has_perception" } }, [_vm._v("Incluye percepción ")])], 1), _c("div", { staticClass: "advanced-toggle__fields" }, [_vm.form.has_perception ? _c("el-input", { staticClass: "input-select-all", attrs: { "size": "small", "placeholder": "% de percepción" }, model: { value: _vm.form.percentage_perception, callback: function($$v) {
    _vm.$set(_vm.form, "percentage_perception", $$v);
  }, expression: "form.percentage_perception" } }) : _vm._e()], 1)]), _c("div", { staticClass: "advanced-toggle" }, [_c("div", { staticClass: "advanced-toggle__check" }, [_c("el-checkbox", { on: { "change": _vm.changeIsc }, model: { value: _vm.form.has_isc, callback: function($$v) {
    _vm.$set(_vm.form, "has_isc", $$v);
  }, expression: "form.has_isc" } }, [_vm._v("Incluye ISC ")])], 1), _c("div", { staticClass: "advanced-toggle__fields" }, [_vm.form.has_isc ? [_c("el-select", { attrs: { "size": "small", "placeholder": "Tipo de sistema ISC", "filterable": "" }, model: { value: _vm.form.system_isc_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "system_isc_type_id", $$v);
  }, expression: "form.system_isc_type_id" } }, _vm._l(_vm.system_isc_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _c("el-input", { staticClass: "input-select-all", attrs: { "size": "small", "placeholder": "% de ISC" }, model: { value: _vm.form.percentage_isc, callback: function($$v) {
    _vm.$set(_vm.form, "percentage_isc", $$v);
  }, expression: "form.percentage_isc" } }), _vm.errors.system_isc_type_id ? _c("small", { staticClass: "text-danger", domProps: { "textContent": _vm._s(_vm.errors.system_isc_type_id[0]) } }) : _vm._e(), _vm.errors.percentage_isc ? _c("small", { staticClass: "text-danger", domProps: { "textContent": _vm._s(_vm.errors.percentage_isc[0]) } }) : _vm._e()] : _vm._e()], 2)]), _c("div", { staticClass: "advanced-toggle" }, [_c("div", { staticClass: "advanced-toggle__check" }, [_c("el-checkbox", { model: { value: _vm.form.subject_to_detraction, callback: function($$v) {
    _vm.$set(_vm.form, "subject_to_detraction", $$v);
  }, expression: "form.subject_to_detraction" } }, [_vm._v("Sujeto a detracción")])], 1), _c("div", { staticClass: "advanced-toggle__fields" }, [_vm.errors.subject_to_detraction ? _c("small", { staticClass: "text-danger", domProps: { "textContent": _vm._s(_vm.errors.subject_to_detraction[0]) } }) : _vm._e()])])]) : _vm._e()]) : _vm._e()], 1)], 1), _c("lots-form", { attrs: { "lots": _vm.form.lots, "recordId": _vm.recordId, "showDialog": _vm.showDialogLots, "stock": _vm.form.stock }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLot": _vm.addRowLot } }), _c("variation-picker", { attrs: { "showDialog": _vm.showDialogVariationPicker, "product-variables": _vm.product_variables, "selected-variable-ids": _vm.selected_variable_ids }, on: { "update:showDialog": function($event) {
    _vm.showDialogVariationPicker = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogVariationPicker = $event;
  }, "apply": _vm.applyVariationSelection } }), !_vm.editingLayout ? _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.forOnlyShowAllDetails || _vm.isVariationRecord ? [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])] : [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])]], 2) : _vm._e()], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "daf0c83c",
  null,
  null
);
const ItemsForm = __component__.exports;
export {
  ItemsForm as I,
  ItemPricesTable as a
};
