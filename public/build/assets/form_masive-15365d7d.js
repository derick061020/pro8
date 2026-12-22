import { S as SelectLotsForm } from "./lots-ad045c92.js";
import { S as SelectLotsGroup } from "./lots_group-db589e36.js";
import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./base-f17dfd72.js";
const form_masive_vue_vue_type_style_index_0_scoped_51ecf5c9_lang = "";
const _sfc_main = {
  props: [],
  components: { OutputLotsForm: SelectLotsForm, OutputLotsGroupForm: SelectLotsGroup },
  data() {
    return {
      loading_item: false,
      loading_submit: false,
      titleDialog: null,
      showDialogLotsOutput: false,
      showDialogLotsGroup: false,
      resource: "transfers",
      errors: {},
      form: {},
      warehouses: [],
      items: [],
      form_add: {},
      loading_search: false,
      search_item_by_barcode: false,
      all_items: [],
      lotsAll: [],
      lotsGroupAll: [],
      highlighted_item_id: null,
      highlight_timer: null
    };
  },
  beforeDestroy() {
    clearTimeout(this.highlight_timer);
  },
  async created() {
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.warehouses = response.data.warehouses;
      this.items = response.data.items;
      this.all_items = this.items;
    });
    await this.initForm();
    this.initFormAdd();
  },
  computed: {
    warehousesInit() {
      return this.warehouses.filter((w) => w.id != this.form.warehouse_destination_id);
    },
    warehousesDestination() {
      return this.warehouses.filter((w) => w.id != this.form.warehouse_id);
    }
  },
  methods: {
    highlightRow(item_id) {
      clearTimeout(this.highlight_timer);
      this.highlighted_item_id = null;
      this.$nextTick(() => {
        this.highlighted_item_id = item_id;
        this.highlight_timer = setTimeout(() => {
          this.highlighted_item_id = null;
        }, 1e3);
      });
    },
    addRowLotGroup(id) {
      this.form.selected_lots_group = id;
    },
    changeWarehouseInit() {
      this.form_add.item_id = null;
      this.form.items = [];
      this.$http.get(`/${this.resource}/items/${this.form.warehouse_id}`).then((response) => {
        this.items = response.data.items;
        this.all_items = this.items;
      });
    },
    addRowOutputLot(lots) {
      let row = this.items.find((x) => x.id == this.form_add.item_id);
      row.lots = lots;
    },
    clickCancel(index) {
      this.form.items.splice(index, 1);
    },
    async changeItem() {
      this.loading_item = true;
      await this.$http.get(
        `/${this.resource}/stock/${this.form_add.item_id}/${this.form.warehouse_id}`
      ).then((response) => {
        this.form_add.stock = response.data.stock;
        this.loading_item = false;
      });
      let row = this.items.find((x) => x.id == this.form_add.item_id);
      this.lotsAll = row.lots;
      this.lotsGroupAll = row.lots_group;
      this.form_add.lots_enabled = row.lots_enabled;
      this.form_add.series_enabled = row.series_enabled;
    },
    initFormAdd() {
      this.form_add = {
        item_id: null,
        stock: 0,
        quantity: 0,
        barcode: null,
        lots: [],
        lots_enabled: false,
        series_enabled: false,
        input_search: null
      };
    },
    clearStockNumber() {
      delete this.errors.stock;
    },
    clearQuantyNumber() {
      delete this.errors.quantity;
    },
    changeQuantity(row, index) {
      if (parseFloat(row.current_stock) < row.quantity) {
        row.quantity = 1;
        return this.$message.error("El stock es menor a la cantidad de traslado.");
      }
    },
    changeSearchItemByBarcode() {
      if (this.search_item_by_barcode) {
        this.selectInputSearchByBarcode();
      }
    },
    async enabledSearchItemByBarcode() {
      if (this.search_item_by_barcode) {
        if (this.items.length === 1) {
          const item = this.items[0];
          this.form_add.item_id = item.id;
          this.form_add.quantity = 1;
          await this.changeItem();
          await this.clickAddItemByBarcode();
        } else {
          this.itemBarcodeNotFound();
        }
      }
    },
    itemBarcodeNotFound() {
      this.form_add.input_search = null;
      this.$message.error("No se encontró el producto.");
    },
    selectedItemSearch() {
      this.$refs.selectSearchNormal.$data.selectedLabel = "";
      this.$refs.selectSearchNormal.blur();
    },
    validateAddItem() {
      if (parseFloat(this.form_add.stock) < 0) {
        return {
          success: false,
          message: "El stock debe ser mayor a 0."
        };
      }
      if (this.form_add.quantity < 0) {
        return {
          success: false,
          message: "La cantidad debe ser mayor a 0."
        };
      }
      if (parseFloat(this.form_add.stock) < this.form_add.quantity) {
        return {
          success: false,
          message: "El stock es menor a la cantidad de traslado."
        };
      }
      return {
        success: true
      };
    },
    clickAddItemByBarcode() {
      const validate_add_item = this.validateAddItem();
      if (!validate_add_item.success)
        return this.$message.error(validate_add_item.message);
      let exist_item = this.form.items.find((row) => row.id == this.form_add.item_id);
      if (exist_item) {
        exist_item.quantity++;
        if (parseFloat(this.form_add.stock) < exist_item.quantity) {
          exist_item.quantity--;
          this.form_add.input_search = null;
          return this.$message.error("El stock es menor a la cantidad de traslado.");
        }
        const existIndex = this.form.items.indexOf(exist_item);
        if (existIndex > 0) {
          this.form.items.splice(existIndex, 1);
          this.form.items.unshift(exist_item);
        }
        this.highlightRow(exist_item.id);
      } else {
        const row = this.items.find((x) => x.id == this.form_add.item_id);
        this.form.items.unshift({
          id: row.id,
          description: row.description,
          barcode: row.barcode,
          current_stock: parseFloat(this.form_add.stock),
          quantity: this.form_add.quantity,
          lots: []
        });
        this.highlightRow(row.id);
      }
      this.initFormAdd();
      this.selectInputSearchByBarcode();
      this.$notify({
        title: "",
        message: "Producto añadido!",
        type: "success",
        duration: 700
      });
    },
    selectInputSearchByBarcode() {
      this.$nextTick(() => {
        this.$refs.inputSearchByBarcode.$el.getElementsByTagName("input")[0].focus();
      });
    },
    clickAddItem() {
      console.log(this.form_add);
      console.log(Number(this.form_add.stock));
      console.log(Number(this.form_add.quantity));
      if (Number(this.form_add.stock) == 0) {
        return this.$message.error("El stock debe ser mayor a 0");
      }
      if (Number(this.form_add.quantity) == 0) {
        return this.$message.error("La cantidad debe ser mayor a 0");
      }
      if (parseFloat(this.form_add.stock) < this.form_add.quantity) {
        return this.$message.error("El stock es menor a la cantidad de traslado.");
      }
      if (this.form_add.series_enabled) {
        if (parseInt(this.form_add.quantity) !== this.form_add.lots.length) {
          return this.$message.error("La cantidad de series seleccionadas es diferente a la cantidad de traslado");
        }
      }
      let dup = this.form.items.find((x) => x.id == this.form_add.item_id);
      if (dup) {
        return this.$message.error("Este producto ya esta agregado.");
      }
      let row = this.items.find((x) => x.id == this.form_add.item_id);
      this.form.items.unshift({
        id: row.id,
        description: row.description,
        barcode: row.barcode,
        current_stock: parseFloat(this.form_add.stock),
        quantity: this.form_add.quantity,
        lots: this.form_add.lots
      });
      this.highlightRow(row.id);
      if (this.form.selected_lots_group.length > 0) {
        console.log(this.form.selected_lots_group);
        this.form.selected_lots_group.forEach((element) => {
          console.log(element);
          this.form.lot_groups_total.push(element);
        });
      }
      this.initFormAdd();
    },
    clickLotcodeOutput() {
      this.showDialogLotsOutput = true;
    },
    clickSelectLotsGroup() {
      this.showDialogLotsGroup = true;
    },
    initForm() {
      this.errors = {};
      this.form = {
        warehouse_id: null,
        warehouse_destination_id: null,
        description: null,
        items: [],
        selected_lots_group: [],
        lot_groups_total: []
      };
    },
    async submit() {
      if (this.form.items.length == 0) {
        return this.$message.error("Debe agregar productos.");
      }
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      location.href = "/transfers";
    },
    ItemSlotTooltipView(item) {
      return ItemSlotTooltip(item);
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
    },
    async changeInputSearch() {
      await this.searchRemoteItems(this.form_add.input_search);
    },
    async searchRemoteItems(input) {
      if (this.form.warehouse_id && this.form.warehouse_id > 0 && input.length > 1) {
        this.loading_search = true;
        const params = {
          "input": input,
          "search_by_barcode": this.search_item_by_barcode ? 1 : 0,
          "warehouse_id": this.form.warehouse_id
        };
        await this.$http.post(`/${this.resource}/search-items`, { params }).then((response) => {
          let items = response.data.items;
          if (items.length > 0) {
            this.items = items;
            this.enabledSearchItemByBarcode();
          } else {
            this.filterItems();
            if (this.search_item_by_barcode)
              this.itemBarcodeNotFound();
          }
        }).finally(() => {
          this.loading_search = false;
        });
      } else {
        await this.filterItems();
      }
    },
    filterItems() {
      this.items = this.all_items;
    },
    focusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/transfers" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-warehouse", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21v-13l9 -4l9 4v13" } }), _c("path", { attrs: { "d": "M13 13h4v8h-10v-6h6" } }), _c("path", { attrs: { "d": "M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content-default row-new pt-md-0 mt-0" }, [_c("div", { staticClass: "tab-content tab-content-default card-body" }, [_c("div", { staticClass: "invoice p-3" }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén Inicial")]), _c("el-select", { on: { "change": _vm.changeWarehouseInit }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehousesInit, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_destination_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén Final")]), _c("el-select", { model: { value: _vm.form.warehouse_destination_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_destination_id", $$v);
  }, expression: "form.warehouse_destination_id" } }, _vm._l(_vm.warehousesDestination, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.warehouse_destination_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_destination_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Motivo de Traslado")]), _c("el-input", { attrs: { "rows": 3, "type": "textarea" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)])]), _c("br"), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto "), !_vm.search_item_by_barcode ? [_c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Puede escribir para buscar un producto en específico", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])] : _vm._e()], 2), _vm.search_item_by_barcode ? [_c("el-input", { ref: "inputSearchByBarcode", attrs: { "placeholder": "Buscar producto por código de barras...", "disabled": !_vm.form.warehouse_id }, on: { "change": _vm.changeInputSearch }, model: { value: _vm.form_add.input_search, callback: function($$v) {
    _vm.$set(_vm.form_add, "input_search", $$v);
  }, expression: "form_add.input_search" } })] : [_c("el-select", { ref: "selectSearchNormal", staticClass: "border-left rounded-left border-info", attrs: { "slot": "prepend", "filterable": "", "popper-class": "el-select-document_type", "disabled": !_vm.form.warehouse_id, "id": "select-width", "placeholder": "Escribe para buscar ...", "remote": "", "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems }, on: { "change": _vm.changeItem, "focus": _vm.focusSelectItem }, slot: "prepend", model: { value: _vm.form_add.item_id, callback: function($$v) {
    _vm.$set(_vm.form_add, "item_id", $$v);
  }, expression: "form_add.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-tooltip", { key: option.id, attrs: { "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, domProps: { "innerHTML": _vm._s(_vm.ItemSlotTooltipView(option)) }, slot: "content" }), _c("el-option", { attrs: { "label": _vm.ItemOptionDescriptionView(option), "value": option.id } })], 1);
  }), 1), _vm.form_add.item_id && _vm.form_add.series_enabled ? _c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotcodeOutput.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar series]")]) : _vm._e(), _vm.form_add.item_id && _vm.form_add.lots_enabled ? _c("div", { staticClass: "col-md-4 mt-4" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLotsGroup.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar lotes]")])]) : _vm._e()], _c("el-checkbox", { staticClass: "mt-2", on: { "change": _vm.changeSearchItemByBarcode }, model: { value: _vm.search_item_by_barcode, callback: function($$v) {
    _vm.search_item_by_barcode = $$v;
  }, expression: "search_item_by_barcode" } }, [_vm._v("Buscar por código de barras ")])], 2)]), _c("div", { staticClass: "col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad Actual")]), _c("el-input", { attrs: { "readonly": true }, on: { "change": _vm.clearStockNumber }, model: { value: _vm.form_add.stock, callback: function($$v) {
    _vm.$set(_vm.form_add, "stock", $$v);
  }, expression: "form_add.stock" } })], 1)]), _c("div", { staticClass: "col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad a Trasladar")]), _c("el-input", { attrs: { "type": "number" }, on: { "change": _vm.clearQuantyNumber, "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form_add.quantity, callback: function($$v) {
    _vm.$set(_vm.form_add, "quantity", $$v);
  }, expression: "form_add.quantity" } })], 1)]), _c("div", { staticClass: "col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-button", { staticStyle: { "margin-top": "10%" }, attrs: { "disabled": _vm.form_add.item_id == null, "loading": _vm.loading_item, "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_vm._v("Agregar Producto ")])], 1)])]), _c("br"), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-12 col-md-12" }, [_c("table", { staticClass: "table", attrs: { "width": "100%" } }, [_vm._m(1), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: row.id, class: { "transfer-row-new": _vm.highlighted_item_id === row.id }, attrs: { "width": "100%" } }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.barcode))]), _c("td", [_vm._v(_vm._s(row.description))]), _c("td", [_c("el-input-number", { attrs: { "min": 0.01, "step": 1 }, on: { "change": function($event) {
      return _vm.changeQuantity(row, index);
    } }, model: { value: row.quantity, callback: function($$v) {
      _vm.$set(row, "quantity", $$v);
    }, expression: "row.quantity" } })], 1), _c("td", { staticClass: "series-table-actions text-center" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])])]), _c("div", { staticClass: "form-actions d-flex justify-content-between mt-4" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "loading": _vm.loading_submit, "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_vm._v("Guardar ")])], 1)])]), _c("output-lots-form", { attrs: { "itemId": _vm.form_add.item_id, "lots": _vm.form_add.lots, "quantity": _vm.form_add.quantity, "showDialog": _vm.showDialogLotsOutput }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "addRowOutputLot": _vm.addRowOutputLot } }), _c("output-lots-group-form", { attrs: { "showDialog": _vm.showDialogLotsGroup, "itemId": _vm.form_add.item_id, "lots-group-all": _vm.lotsGroupAll, "lots_group": _vm.form_add.lots_group, "quantity": _vm.form_add.quantity, "compromise-all-quantity": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Nuevo Traslado ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_c("th", { attrs: { "width": "5%" } }, [_vm._v("#")]), _c("th", { attrs: { "width": "20%" } }, [_vm._v("Cód. Barras")]), _c("th", { attrs: { "width": "40%" } }, [_vm._v("Producto")]), _c("th", { attrs: { "width": "30%" } }, [_vm._v("Cantidad")]), _c("th", { attrs: { "width": "5%" } })])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "51ecf5c9",
  null,
  null
);
const form_masive = __component__.exports;
export {
  form_masive as default
};
