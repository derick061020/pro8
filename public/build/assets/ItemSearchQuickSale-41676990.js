import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { a as ItemOptionDescription } from "./modal_item-12272887.js";
import "./form-defc7ac1.js";
const _sfc_main$1 = {
  props: ["showDialog", "warehouses", "itemName"],
  data() {
    return {
      titleDialog: null
    };
  },
  created() {
  },
  methods: {
    async create() {
      this.titleDialog = `Producto: ${this.itemName}`;
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh", "close-on-click-modal": false }, on: { "open": _vm.create, "close": _vm.close } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Ubicación")]), _c("th", { staticClass: "text-right" }, [_vm._v("Stock")])])]), _c("tbody", _vm._l(_vm.warehouses, function(row, index) {
    return _c("tr", { key: index }, [_c("th", [_vm._v(_vm._s(row.warehouse_description))]), _c("th", { staticClass: "text-right" }, [_vm._v(_vm._s(row.stock))])]);
  }), 0)])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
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
const WarehousesStock = __component__$1.exports;
const ItemSearchQuickSale_vue_vue_type_style_index_0_lang = "";
const ItemSearchQuickSale_vue_vue_type_style_index_1_scoped_3b38dbee_lang = "";
const ItemSearchQuickSale_vue_vue_type_style_index_2_lang = "";
const _sfc_main = {
  props: {
    resource: {
      type: String,
      required: true
    },
    showDetailButton: {
      type: Boolean,
      required: false,
      default: false
    },
    selectedOptionPrice: {
      type: Number | String,
      required: false,
      default: false
    },
    configuration: {
      type: Object,
      required: true,
      default: false
    }
  },
  components: {
    WarehousesStock
    // ItemDetailForm
  },
  data() {
    return {
      item_id: null,
      loading_search: false,
      all_items: [],
      items: [],
      is_mounted: false,
      showDialogStock: false,
      warehouses: [],
      showDialogItem: false,
      itemName: null,
      dialogItemId: null,
      searchOnEnter: false,
      search_item_by_barcode: false,
      inputEnter: "",
      expanded_parent_ids: []
    };
  },
  async created() {
    await this.initialItems();
  },
  mounted() {
    this.is_mounted = true;
    const storedSearchByBarcode = localStorage.getItem("search_item_by_barcode");
    if (storedSearchByBarcode !== null) {
      this.search_item_by_barcode = JSON.parse(storedSearchByBarcode);
    }
    const storedSearchOnEnter = localStorage.getItem("search_on_enter");
    if (storedSearchOnEnter !== null) {
      this.searchOnEnter = JSON.parse(storedSearchOnEnter);
      if (this.searchOnEnter) {
        this.items = [];
      }
    }
  },
  methods: {
    focusInputSearch() {
      if (this.search_item_by_barcode) {
        this.$refs.selectBarcode.focus();
      }
    },
    saveSearchByBarcodeSetting() {
      localStorage.setItem("search_item_by_barcode", JSON.stringify(this.search_item_by_barcode));
    },
    blurSelect() {
      this.search_item_by_barcode = false;
    },
    parseStock(stock) {
      return parseFloat(stock);
    },
    cleanValue() {
      this.item_id = null;
    },
    clickDetail(id) {
      window.open(`/items/show-item-detail/${id}`);
    },
    clickStock(row) {
      this.warehouses = row.warehouses;
      this.itemName = row.full_description;
      this.showDialogStock = true;
    },
    handleOptionClick(event, row) {
      if (row.variations_count > 0) {
        event.stopPropagation();
        this.toggleExpandVariations(row);
      }
    },
    toggleExpandVariations(row) {
      const index = this.expanded_parent_ids.indexOf(row.id);
      if (index === -1) {
        this.expanded_parent_ids.push(row.id);
      } else {
        this.expanded_parent_ids.splice(index, 1);
      }
    },
    variationsTotalStock(row) {
      return (row.variations || []).reduce((total, variation) => total + parseFloat(variation.stock || 0), 0);
    },
    async selectVariation(variation) {
      this.loading_search = true;
      try {
        const response = await this.$http.get(`/${this.resource}/search/item/${variation.id}`);
        const full_item = (response.data.items || [])[0];
        if (!full_item) {
          return this.$message.error("No se pudo cargar la variación seleccionada");
        }
        if (this.$refs.selectBarcode) {
          this.$refs.selectBarcode.blur();
        }
        this.emitItem({ ...full_item });
      } finally {
        this.loading_search = false;
      }
    },
    changeItem() {
      const found = _.find(this.items, { id: this.item_id });
      if (!found) {
        return;
      }
      if (found.variations_count > 0) {
        this.item_id = null;
        if (!this.expanded_parent_ids.includes(found.id)) {
          this.expanded_parent_ids.push(found.id);
        }
        this.$nextTick(() => {
          if (this.$refs.selectBarcode) {
            this.$refs.selectBarcode.visible = true;
          }
        });
        return;
      }
      this.emitItem({ ...found });
    },
    emitItem(item) {
      if (item && !this.configuration.enable_list_product && this.selectedOptionPrice !== 1) {
        if (item.item_unit_types && item.item_unit_types.length > 0) {
          let first_list = item.item_unit_types[0];
          let priceLabelId = null;
          if (typeof this.selectedOptionPrice === "string" && this.selectedOptionPrice.startsWith("price_label_")) {
            priceLabelId = parseInt(this.selectedOptionPrice.replace("price_label_", ""));
          }
          if (priceLabelId && first_list.prices && first_list.prices.length > 0) {
            const priceObj = first_list.prices.find((p) => p.price_label_id === priceLabelId);
            if (priceObj && priceObj.price > 0) {
              item.sale_unit_price = parseFloat(priceObj.price);
            }
          }
        }
      }
      this.$emit("changeItem", item);
      if (this.search_item_by_barcode) {
        this.items = [];
        setTimeout(() => {
          this.$refs.selectBarcode.$el.getElementsByTagName("input")[0].focus();
        }, 200);
      }
      if (this.searchOnEnter) {
        this.items = [];
        this.$refs.selectBarcode.$el.getElementsByTagName("input");
        setTimeout(() => {
          this.$refs.selectBarcode.$el.getElementsByTagName("input")[0].blur();
          this.$refs.selectBarcode.blur();
        }, 200);
        setTimeout(() => {
          this.$refs.selectBarcode.$el.getElementsByTagName("input")[0].focus();
        }, 200);
      }
    },
    async initialItems() {
      await this.$http.get(`/${this.resource}/table/items`).then((response) => {
        this.all_items = response.data;
        this.filterItems();
      });
    },
    itemOptionDescriptionView(row) {
      return ItemOptionDescription(row);
    },
    async searchRemoteItems(input) {
      if (this.searchOnEnter) {
        return;
      }
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          input,
          search_by_barcode: this.search_item_by_barcode ? 1 : 0,
          search_item_by_barcode_presentation: 0,
          search_factory_code_items: 0
        };
        await this.$http.get(`/${this.resource}/search-items`, { params }).then((response) => {
          this.items = response.data.items;
          this.enabledSearchItemsBarcode(input);
          if (this.items.length == 0) {
            this.filterItems();
            this.items = [];
          }
        }).catch(() => {
          this.$message.error("No se pudo completar la búsqueda de productos");
        }).then(() => {
          this.loading_search = false;
        });
        return;
      }
      await this.filterItems();
    },
    async searchRemoteItemsWithEnter() {
      if (this.inputEnter.length > 2 && this.searchOnEnter) {
        this.loading_search = true;
        const params = {
          input: this.inputEnter,
          search_by_barcode: this.search_item_by_barcode ? 1 : 0,
          search_item_by_barcode_presentation: 0,
          search_factory_code_items: 0
        };
        await this.$http.get(`/${this.resource}/search-items`, { params }).then((response) => {
          this.items = response.data.items;
          this.enabledSearchItemsBarcode(this.inputEnter);
          if (this.items.length == 0) {
            this.filterItems();
            this.items = [];
          }
        }).catch(() => {
          this.$message.error("No se pudo completar la búsqueda de productos");
        }).then(() => {
          this.loading_search = false;
        });
        return;
      }
    },
    enabledSearchItemsBarcode(input) {
      if (this.search_item_by_barcode) {
        if (this.items.length == 0) {
          this.$refs.selectBarcode.$el.getElementsByTagName("input")[0].blur();
          this.$refs.selectBarcode.blur();
          setTimeout(() => {
            this.$refs.selectBarcode.$el.getElementsByTagName("input")[0].focus();
          }, 200);
        }
        if (this.items.length == 1) {
          this.item_id = this.items[0].id;
          if (this.$refs.selectBarcode) {
            this.$refs.selectBarcode.$el.getElementsByTagName("input")[0].blur();
            this.$refs.selectBarcode.blur();
          }
          this.changeItem();
        }
      }
    },
    filterItems() {
      if (!this.searchOnEnter) {
        this.items = this.all_items;
      }
    },
    changeSearchOnEnter() {
      localStorage.setItem("search_on_enter", JSON.stringify(this.searchOnEnter));
      if (this.searchOnEnter) {
        this.items = [];
      }
    },
    itemSetSaleUnitPrice(row) {
      if (!this.configuration.enable_list_product && this.selectedOptionPrice !== 1) {
        if (row.item_unit_types.length) {
          let first_list = row.item_unit_types[0];
          let priceLabelId = null;
          if (typeof this.selectedOptionPrice === "string" && this.selectedOptionPrice.startsWith("price_label_")) {
            priceLabelId = parseInt(this.selectedOptionPrice.replace("price_label_", ""));
          }
          if (priceLabelId && first_list.prices && first_list.prices.length > 0) {
            const priceObj = first_list.prices.find((p) => p.price_label_id === priceLabelId);
            if (priceObj) {
              return row.unit_price_value = parseFloat(priceObj.price).toFixed(2);
            }
          }
          return row.unit_price_value = parseFloat(row.sale_unit_price).toFixed(2);
        } else {
          return row.unit_price_value = parseFloat(row.sale_unit_price).toFixed(2);
        }
      }
      return parseFloat(row.sale_unit_price).toFixed(2);
    },
    changeInputEnter() {
      let value = this.$refs.selectBarcode.$el.getElementsByTagName("input")[0].value;
      this.inputEnter = value;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "m-0 p-0 content-products" }, [_c("el-select", { ref: "selectBarcode", attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "remote": "", "filterable": "", "placeholder": "Buscar/Agregar producto", "disabled": !_vm.is_mounted, "popper-class": "list-result", "reserve-keyword": false }, on: { "change": _vm.changeItem }, nativeOn: { "keyup": [function($event) {
    return _vm.changeInputEnter.apply(null, arguments);
  }, function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.searchRemoteItemsWithEnter.apply(null, arguments);
  }] }, model: { value: _vm.item_id, callback: function($$v) {
    _vm.item_id = $$v;
  }, expression: "item_id" } }, [_vm._l(_vm.items, function(row) {
    return [_c("el-option", { key: row.id, staticClass: "item-result", attrs: { "label": _vm.itemOptionDescriptionView(row), "value": row.id } }, [_c("div", { staticClass: "row", on: { "click": function($event) {
      return _vm.handleOptionClick($event, row);
    } } }, [_c("div", { staticClass: "col-1 p-1 align-self-center" }, [_c("img", { staticClass: "custom-image", attrs: { "src": row.image_url, "alt": row.description } })]), _c("div", { staticClass: "col full-description align-self-center" }, [_vm._v(" " + _vm._s(_vm.itemOptionDescriptionView(row)) + " "), row.variations_count > 0 ? _c("span", { staticClass: "variation-badge" }, [_vm._v(_vm._s(row.variations_count) + " variaciones")]) : _vm._e(), row.variations_count > 0 ? _c("i", { class: _vm.expanded_parent_ids.includes(row.id) ? "el-icon-arrow-up" : "el-icon-arrow-down" }) : _vm._e(), _c("br"), _c("b", { staticClass: "custom-price pt-1 pb-1 text-primary" }, [_vm._v(_vm._s(row.currency_type_symbol) + " " + _vm._s(_vm.itemSetSaleUnitPrice(row)))])]), _c("div", { staticClass: "col-4 text-end" }, [row.variations_count > 0 ? _c("b", { staticClass: "py-1 mx-3", class: { "text-danger": _vm.variationsTotalStock(row) <= 0, "text-success": _vm.variationsTotalStock(row) > 0 } }, [_c("i", { staticClass: "fas fa-cubes" }), _vm._v(" " + _vm._s(_vm.parseStock(_vm.variationsTotalStock(row))) + " en variaciones ")]) : _c("b", { staticClass: "py-1 mx-3", class: { "text-danger": row.stock <= 0, "text-success": row.stock > 0 } }, [_c("i", { staticClass: "fas fa-cube" }), _vm._v(" " + _vm._s(_vm.parseStock(row.stock)) + " ")]), _c("div", { staticClass: "d-flex justify-content-end" }, [_vm.showDetailButton ? _c("button", { staticClass: "el-button el-button--default el-button--mini m-1 btn-warning", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.stopPropagation();
      $event.preventDefault();
      return _vm.clickDetail(row.id);
    } } }, [_c("span", [_vm._v("Ver Detalle")])]) : _vm._e(), _c("button", { staticClass: "el-button el-button--default el-button--mini m-1 btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.stopPropagation();
      $event.preventDefault();
      return _vm.clickStock(row);
    } } }, [_c("span", [_vm._v("Ver stock")])])])])])]), row.variations_count > 0 && _vm.expanded_parent_ids.includes(row.id) ? _vm._l(row.variations, function(variation) {
      return _c("el-option", { key: "variation-" + variation.id, staticClass: "variation-child-option", attrs: { "label": variation.description, "value": variation.id } }, [_c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
        $event.stopPropagation();
        return _vm.selectVariation(variation);
      } } }, [_c("span", [_c("span", { staticClass: "text-muted me-1" }, [_vm._v("└")]), _vm._v(_vm._s(variation.variation_label || variation.description) + " "), _c("small", { staticClass: "text-muted d-block ms-3" }, [_vm._v(_vm._s(variation.internal_id)), variation.barcode ? [_vm._v(" · " + _vm._s(variation.barcode))] : _vm._e()], 2)]), _c("span", { staticClass: "text-end", staticStyle: { "line-height": "1.3" } }, [_c("b", { staticClass: "text-primary" }, [_vm._v(_vm._s(variation.sale_unit_price))]), _c("small", { staticClass: "d-block", class: variation.stock > 0 ? "text-success" : "text-danger" }, [_vm._v("Stock: " + _vm._s(_vm.parseStock(variation.stock)))])])])]);
    }) : _vm._e()];
  })], 2), _c("div", { staticClass: "w-100 ps-0 pt-2" }, [_c("el-checkbox", { on: { "change": _vm.changeSearchOnEnter }, model: { value: _vm.searchOnEnter, callback: function($$v) {
    _vm.searchOnEnter = $$v;
  }, expression: "searchOnEnter" } }, [_vm._v("Buscar solo al presionar Enter")]), _c("el-checkbox", { ref: "searchItemCheckbox", on: { "change": function($event) {
    _vm.focusInputSearch();
    _vm.saveSearchByBarcodeSetting();
  } }, model: { value: _vm.search_item_by_barcode, callback: function($$v) {
    _vm.search_item_by_barcode = $$v;
  }, expression: "search_item_by_barcode" } }, [_vm._v("Buscar por código de barras")])], 1), _c("warehouses-stock", { attrs: { "showDialog": _vm.showDialogStock, "warehouses": _vm.warehouses, "itemName": _vm.itemName }, on: { "update:showDialog": function($event) {
    _vm.showDialogStock = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogStock = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "3b38dbee",
  null,
  null
);
const ItemSearchQuickSale = __component__.exports;
export {
  ItemSearchQuickSale as I
};
