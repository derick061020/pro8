import { I as ItemsForm } from "./form-defc7ac1.js";
import { S as SelectLotsGroup } from "./lots_group-db589e36.js";
import { a as mapState } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./modal_item-12272887.js";
const items_vue_vue_type_style_index_0_scoped_a873e029_lang = "";
const _sfc_main = {
  components: { itemForm: ItemsForm, LotsGroup: SelectLotsGroup },
  props: ["dialogVisible", "showWeightInput"],
  data() {
    return {
      titleDialog: "Agregar Producto",
      showDialogNewItem: false,
      all_items: [],
      resource: "dispatches",
      errors: {},
      items: [],
      form: {},
      showDialogLots: false,
      item: null,
      loading_search: false
    };
  },
  computed: {
    ...mapState(["config"]),
    canEditNameProduct() {
      return !!(this.config && this.config.edit_name_product);
    },
    canAddDescriptionToDocumentItem() {
      return !!(this.config && this.config.add_description_to_document_item);
    },
    replaceNameLabel() {
      return this.canAddDescriptionToDocumentItem ? "Reemplazar nombre" : "Nombre producto en PDF";
    }
  },
  methods: {
    clickLotGroup() {
      this.showDialogLots = true;
    },
    onChangeItem() {
      this.form.IdLoteSelected = null;
      this.item = this.items.find((it) => it.id == this.form.item);
      this.prefillNameProductPdf();
    },
    prefillNameProductPdf() {
      if (!this.canEditNameProduct || !this.item) {
        this.$set(this.form, "name_product_pdf", "");
        return;
      }
      if (this.canAddDescriptionToDocumentItem) {
        const name = this.item.description || "";
        const extra = this.item.name || "";
        this.$set(this.form, "name_product_pdf", [name, extra].filter(Boolean).join("\n"));
        return;
      }
      if (this.config.item_name_pdf_description && this.item.name_product_pdf) {
        this.$set(this.form, "name_product_pdf", this.item.name_product_pdf);
        return;
      }
      this.$set(this.form, "name_product_pdf", "");
    },
    addRowLotGroup(id) {
      this.form.IdLoteSelected = id;
    },
    create() {
      this.$http.post(`/${this.resource}/tables`).then((response) => {
        this.items = response.data.items;
        this.all_items = this.items;
      });
      this.form = {
        name_product_pdf: ""
      };
      this.item = null;
    },
    close() {
      this.$emit("update:dialogVisible", false);
    },
    clickAddItem() {
      this.errors = {};
      if (this.item.lots_enabled) {
        if (!this.form.IdLoteSelected)
          return this.$message.error("Debe seleccionar un lote.");
      }
      if (this.form.item != null && this.form.quantity != null) {
        this.form.quantity = Math.abs(this.form.quantity);
        if (isNaN(this.form.quantity))
          this.form.quantity = 0;
        const item = this.items.find((item2) => item2.id == this.form.item);
        item.weight = this.form.weight;
        item.IdLoteSelected = this.form.IdLoteSelected;
        item.unit_price = item.sale_unit_price;
        item.total_value = item.sale_unit_price * this.form.quantity;
        item.total = item.sale_unit_price * this.form.quantity;
        this.$emit("addItem", {
          item,
          quantity: this.form.quantity,
          name_product_pdf: this.formatNameProductPdf(this.form.name_product_pdf)
        });
        this.form = {
          name_product_pdf: ""
        };
        this.item = null;
        return;
      }
      if (this.form.item == null)
        this.$set(this.errors, "items", ["Seleccione el producto"]);
      if (this.form.quantity == null)
        this.$set(this.errors, "quantity", ["Digite la cantidad"]);
      this.form.IdLoteSelected = null;
    },
    formatNameProductPdf(value) {
      if (!value || !String(value).trim())
        return "";
      return String(value).trim();
    },
    filterItems() {
      this.items = this.all_items;
    },
    async searchRemoteItems(input) {
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          "input": input,
          "search_by_barcode": this.search_item_by_barcode ? 1 : 0
        };
        await this.$http.get(`/documents/search-items`, { params }).then((response) => {
          this.items = response.data.items;
          this.loading_search = false;
          if (this.items.length == 0) {
            this.filterItems();
          }
        });
      } else {
        await this.filterItems();
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.dialogVisible, "top": "8vh", "width": "640px" }, on: { "open": _vm.create, "close": _vm.close } }, [_c("div", { staticClass: "form-body dispatch-add-item" }, [_c("div", { staticClass: "row align-items-end" }, [_c("div", { staticClass: "col-md-7" }, [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": _vm.errors.items } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { staticClass: "w-100", attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteItems, "loading": _vm.loading_search }, on: { "change": _vm.onChangeItem }, model: { value: _vm.form.item, callback: function($$v) {
    _vm.$set(_vm.form, "item", $$v);
  }, expression: "form.item" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.full_description } });
  }), 1), _vm.errors.items ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.items[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { staticClass: "w-100 dispatch-qty-input", attrs: { "precision": 4, "step": 1, "min": 0.01, "max": 99999999, "controls-position": "right" }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)])]), _vm.item && _vm.item.lots_enabled && _vm.item.lots_group.length > 0 ? _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-12" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotGroup.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar lote]")])])]) : _vm._e(), _vm.showWeightInput ? _c("div", { staticClass: "row mt-3 align-items-end" }, [_c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": _vm.errors.weight } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Peso")]), _c("el-input-number", { staticClass: "w-100 dispatch-qty-input", attrs: { "precision": 4, "step": 1, "min": 0.01, "max": 99999999, "controls-position": "right" }, model: { value: _vm.form.weight, callback: function($$v) {
    _vm.$set(_vm.form, "weight", $$v);
  }, expression: "form.weight" } }), _vm.errors.weight ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.weight[0]) } }) : _vm._e()], 1)])]) : _vm._e(), _vm.canEditNameProduct && _vm.item ? _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" " + _vm._s(_vm.replaceNameLabel) + " "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Nombre que se mostrará en la guía (PDF). Útil para un producto genérico y describir materiales distintos sin crearlos en el catálogo.", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "placeholder": "Ej. Materiales varios: fierro, cemento, etc." }, model: { value: _vm.form.name_product_pdf, callback: function($$v) {
    _vm.$set(_vm.form, "name_product_pdf", $$v);
  }, expression: "form.name_product_pdf" } })], 1)])]) : _vm._e()]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close.apply(null, arguments);
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickAddItem } }, [_vm._v("Agregar")])], 1), _c("item-form", { attrs: { "showDialog": _vm.showDialogNewItem, "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _vm.item ? _c("lots-group", { attrs: { "quantity": _vm.form.quantity, "showDialog": _vm.showDialogLots, "lotsGroup": _vm.item.lots_group }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } }) : _vm._e()], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "a873e029",
  null,
  null
);
const Items = __component__.exports;
export {
  Items as default
};
