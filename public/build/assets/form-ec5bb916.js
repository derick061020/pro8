import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const form_vue_vue_type_style_index_0_scoped_3e5dddd0_lang = "";
const _sfc_main = {
  name: "ModifierGroupForm",
  props: {
    showDialog: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      form: {
        id: null,
        name: "",
        selection_type: "single",
        items: [],
        active: true
      },
      addManual: false,
      addFree: false,
      addName: "",
      addItemId: "",
      addItemQuery: "",
      selectedItemName: "",
      addPrice: 0,
      saving: false
    };
  },
  computed: {
    hasItems() {
      return Array.isArray(this.form.items) && this.form.items.length > 0;
    }
  },
  methods: {
    setFormData(data) {
      this.form.id = data.id || null;
      this.form.name = data.name || "";
      this.form.selection_type = data.selection_type || "single";
      this.form.items = Array.isArray(data.items) ? data.items.slice() : [];
      this.form.active = data.active === void 0 ? true : !!data.active;
    },
    close() {
      this.$emit("update:showDialog", false);
      this.setFormData({});
    },
    addOption() {
      if (!this.form.items)
        this.form.items = [];
      if (this.addManual) {
        if (!this.addName) {
          this.$message.warning("Ingresa nombre para opción manual");
          return;
        }
        const opt = {
          type: "manual",
          name: this.addName,
          price: this.addFree ? 0 : Number(this.addPrice) || 0,
          price_type: "fixed",
          default: false,
          order: this.form.items.length + 1
        };
        this.form.items.push(opt);
        this.addName = "";
        this.addPrice = 0;
        this.addFree = false;
      } else {
        if (!this.addItemId) {
          this.$message.warning("Selecciona un producto");
          return;
        }
        const opt = {
          type: "item",
          item_id: this.addItemId,
          name: this.selectedItemName || null,
          price: this.addFree ? 0 : Number(this.addPrice) || 0,
          price_type: "fixed",
          default: false,
          order: this.form.items.length + 1
        };
        this.form.items.push(opt);
        this.addItemId = "";
        this.addItemQuery = "";
        this.selectedItemName = "";
        this.addPrice = 0;
        this.addFree = false;
      }
    },
    async querySearchItems(queryString, cb) {
      const q = (queryString || "").trim();
      if (!q) {
        cb([]);
        return;
      }
      try {
        const res = await this.$http.get(`/documents/search-items/`, { params: { input: q } });
        if (res.data && Array.isArray(res.data.items)) {
          const suggestions = res.data.items.map((it) => ({
            value: `${it.description || it.name}`,
            id: it.id,
            sale_unit_price: it.sale_unit_price || it.amount_sale_unit_price || 0
          }));
          cb(suggestions);
          return;
        }
      } catch (e) {
      }
      try {
        const res2 = await this.$http.get(`/restaurant/orders/tables/item/${encodeURIComponent(q)}`);
        if (res2.data && res2.data.item) {
          const it = res2.data.item;
          cb([{
            value: `${it.description || it.name || it.internal_id}`,
            id: it.id,
            sale_unit_price: it.sale_unit_price || it.amount_sale_unit_price || 0
          }]);
          return;
        }
      } catch (e2) {
      }
      cb([]);
    },
    onSelectItem(suggestion) {
      this.addItemId = suggestion.id;
      this.selectedItemName = suggestion.value;
      this.addPrice = Number(suggestion.sale_unit_price) || 0;
    },
    removeOption(idx) {
      this.form.items.splice(idx, 1);
      this.form.items.forEach((o, i) => {
        o.order = i + 1;
      });
    },
    setDefaultOption(idx) {
      this.form.items.forEach((opt) => {
        opt.default = false;
      });
      this.form.items[idx].default = true;
    },
    formatPrice(price) {
      const p = Number(price) || 0;
      return p === 0 ? "Gratuito" : `S/ ${p.toFixed(2)}`;
    },
    priceLabel(opt) {
      const p = Number(opt.price) || 0;
      const isManual = opt.type === "manual";
      const base = p === 0 ? "Gratuito" : `S/ ${p}`;
      return isManual ? `${base} · Manual` : `${base} · Item`;
    },
    async save() {
      if (!this.form.name) {
        this.$message.warning("Ingresa el nombre de categoría");
        return;
      }
      if (!this.form.items || this.form.items.length === 0) {
        this.$message.warning("Agrega al menos una opción al modificador");
        return;
      }
      this.saving = true;
      try {
        const items = Array.isArray(this.form.items) ? this.form.items : [];
        const payload = {
          name: this.form.name,
          selection_type: this.form.selection_type,
          items,
          active: this.form.active
        };
        const url = this.form.id ? `/restaurant/modifier-groups/${this.form.id}` : `/restaurant/modifier-groups`;
        const method = this.form.id ? "put" : "post";
        const res = await this.$http[method](url, payload);
        if (res.data && (res.data.success || res.status === 201 || res.status === 200)) {
          this.$message.success(res.data.message || "Guardado con éxito");
          this.$emit("save");
          this.close();
        } else {
          this.$message.error(res.data.message || "Error al guardar");
        }
      } catch (e) {
        console.error(e);
        this.$message.error("Error en la petición");
      } finally {
        this.saving = false;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Nuevo Modificador", "visible": _vm.showDialog, "close-on-click-modal": false }, on: { "update:visible": function($event) {
    _vm.showDialog = $event;
  }, "close": _vm.close } }, [_c("div", [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre de Categoría "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "Ej: Cremas" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de Selección "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { staticClass: "w-100", model: { value: _vm.form.selection_type, callback: function($$v) {
    _vm.$set(_vm.form, "selection_type", $$v);
  }, expression: "form.selection_type" } }, [_c("el-option", { attrs: { "label": "Única selección", "value": "single" } }), _c("el-option", { attrs: { "label": "Múltiple selección", "value": "multiple" } })], 1)], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label d-flex control-label-modifier" }, [_vm._v("Buscar Producto "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")]), _c("el-checkbox", { staticClass: "ms-auto", attrs: { "size": "small" }, model: { value: _vm.addManual, callback: function($$v) {
    _vm.addManual = $$v;
  }, expression: "addManual" } }, [_vm._v("Manual")])], 1), _c("div", {}, [_vm.addManual ? _c("el-input", { attrs: { "placeholder": "Nombre...", "size": "small" }, model: { value: _vm.addName, callback: function($$v) {
    _vm.addName = $$v;
  }, expression: "addName" } }) : _c("el-autocomplete", { staticClass: "w-100", attrs: { "fetch-suggestions": _vm.querySearchItems, "placeholder": "Buscar producto...", "trigger-on-focus": false, "size": "small", "prefix-icon": "el-icon-search" }, on: { "select": _vm.onSelectItem }, model: { value: _vm.addItemQuery, callback: function($$v) {
    _vm.addItemQuery = $$v;
  }, expression: "addItemQuery" } })], 1)])]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label d-flex control-label-modifier" }, [_vm._v("Precio "), _c("el-checkbox", { staticClass: "ms-auto", attrs: { "size": "small" }, model: { value: _vm.addFree, callback: function($$v) {
    _vm.addFree = $$v;
  }, expression: "addFree" } }, [_vm._v("Gratis")])], 1), _c("el-input-number", { staticClass: "w-100", attrs: { "min": 0, "disabled": _vm.addFree, "placeholder": "0.00", "size": "small", "precision": 2 }, model: { value: _vm.addPrice, callback: function($$v) {
    _vm.addPrice = _vm._n($$v);
  }, expression: "addPrice" } })], 1)]), _c("div", { staticClass: "col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label opacity-0" }, [_vm._v("Botón")]), _c("el-button", { staticClass: "w-100", attrs: { "type": "primary", "size": "small", "icon": "el-icon-plus" }, on: { "click": _vm.addOption } }, [_vm._v(" Añadir ")])], 1)])]), _vm.form.items && _vm.form.items.length > 0 ? _c("div", { staticClass: "form-group mt-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Modificadores Agregados")]), _c("table", { staticClass: "table table-sm table-bordered" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Nombre")]), _c("th", { attrs: { "width": "120" } }, [_vm._v("Precio")]), _c("th", { staticClass: "text-center", attrs: { "width": "100" } }, [_vm._v("Por defecto")]), _c("th", { staticClass: "text-center", attrs: { "width": "80" } }, [_vm._v("Acciones")])])]), _c("tbody", _vm._l(_vm.form.items, function(opt, idx) {
    return _c("tr", { key: idx }, [_c("td", { staticClass: "align-middle" }, [_c("strong", [_vm._v(_vm._s(opt.name || "Item #" + (opt.item_id || "")))]), _c("br"), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(opt.type === "manual" ? "Manual" : "Item"))])]), _c("td", { staticClass: "align-middle" }, [_vm._v(_vm._s(_vm.formatPrice(opt.price)))]), _c("td", { staticClass: "text-center align-middle" }, [_c("input", { staticClass: "form-check-input", staticStyle: { "cursor": "pointer" }, attrs: { "type": "checkbox" }, domProps: { "checked": opt.default === true }, on: { "change": function($event) {
      return _vm.setDefaultOption(idx);
    } } })]), _c("td", { staticClass: "text-center align-middle" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
      return _vm.removeOption(idx);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])]) : _c("div", { staticClass: "text-muted text-center py-3 my-3", staticStyle: { "background-color": "#f5f7fa", "border-radius": "4px" } }, [_c("small", [_vm._v("No hay opciones agregadas")])]), _c("div", { staticClass: "form-group d-none" }, [_c("el-checkbox", { model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } }, [_vm._v("Activo")])], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "size": "medium" }, on: { "click": _vm.close } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.saving, "disabled": !_vm.hasItems, "size": "medium" }, on: { "click": _vm.save } }, [_vm._v(" " + _vm._s(_vm.saving ? "Guardando..." : _vm.form.id ? "Actualizar" : "Crear Modificador") + " ")])], 1)]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "3e5dddd0",
  null,
  null
);
const ModifierGroupForm = __component__.exports;
export {
  ModifierGroupForm as default
};
