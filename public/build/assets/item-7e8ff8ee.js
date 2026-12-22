import { I as ItemsForm } from "./form-defc7ac1.js";
import { c as calculateRowItem } from "./functions-fb58c2e1.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { V as VueCkeditor, C as ClassicEditor } from "./vue-ckeditor5-5219b520.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
import { e as ensureActiveAffectationIgvType } from "./ensure-active-affectation-igv-type-02210025.js";
import { i as itemVariations } from "./item-variations-4a4d39d0.js";
import { V as VariationChips } from "./variation_chips-24466956.js";
const _sfc_main$1 = {
  props: ["showDialog", "lots", "stock"],
  data() {
    return {
      titleDialog: "Series",
      loading: false,
      errors: {},
      form: {},
      states: ["Activo", "Inactivo", "Desactivado", "Voz", "M2m"]
    };
  },
  async created() {
  },
  methods: {
    async duplicateSerie(data, index) {
      let duplicates = await _.filter(this.lots, { "series": data });
      if (duplicates.length > 1) {
        this.lots[index].series = "";
      }
    },
    create() {
      if (this.lots.length == 0) {
        this.addMoreLots(this.stock);
      } else {
        let quantity = this.stock - this.lots.length;
        if (quantity > 0) {
          this.addMoreLots(quantity);
        }
      }
    },
    addMoreLots(number) {
      for (let i = 0; i < number; i++) {
        this.clickAddLot();
      }
    },
    deleteMoreLots(number) {
      for (let i = 0; i < number; i++) {
        this.lots.pop();
        this.$emit("addRowLot", this.lots);
      }
    },
    async validateLots() {
      let error = 0;
      await this.lots.forEach((element) => {
        if (element.series == null) {
          error++;
        }
      });
      if (error > 0)
        return { success: false, message: "El campo serie es obligatorio" };
      return { success: true };
    },
    async submit() {
      let val_lots = await this.validateLots();
      if (!val_lots.success)
        return this.$message.error(val_lots.message);
      await this.$emit("addRowLot", this.lots);
      await this.$emit("update:showDialog", false);
    },
    clickAddLot() {
      if (this.lots.length >= this.stock)
        return this.$message.error("La cantidad de registros es superior al stock o cantidad");
      this.lots.push({
        id: null,
        item_id: null,
        series: null,
        date: moment().format("YYYY-MM-DD"),
        state: "Activo"
      });
      this.$emit("addRowLot", this.lots);
    },
    close() {
      this.$emit("update:showDialog", false);
      this.$emit("addRowLot", this.lots);
    },
    clickCancel(index) {
      this.lots.splice(index, 1);
      this.$emit("addRowLot", this.lots);
    },
    async clickCancelSubmit() {
      this.$emit("addRowLot", []);
      await this.$emit("update:showDialog", false);
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "40%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12" }, [_c("table", { attrs: { "width": "100%" } }, [_c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_vm.lots.length > 0 ? _c("th", [_vm._v("Serie")]) : _vm._e(), _vm.lots.length > 0 ? _c("th", [_vm._v("Estado")]) : _vm._e(), _vm.lots.length > 0 ? _c("th", [_vm._v("Fecha")]) : _vm._e(), _c("th", { attrs: { "width": "15%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddLot.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])])])]), _c("tbody", _vm._l(_vm.lots, function(row, index) {
    return _c("tr", { key: index, attrs: { "width": "100%" } }, [_c("td", [_c("div", { staticClass: "form-group mb-2 mr-2" }, [_c("el-input", { on: { "blur": function($event) {
      return _vm.duplicateSerie(row.series, index);
    } }, model: { value: row.series, callback: function($$v) {
      _vm.$set(row, "series", $$v);
    }, expression: "row.series" } })], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-2 mr-2" }, [_c("el-select", { model: { value: row.state, callback: function($$v) {
      _vm.$set(row, "state", $$v);
    }, expression: "row.state" } }, _vm._l(_vm.states, function(option, index2) {
      return _c("el-option", { key: index2, attrs: { "value": option, "label": option } });
    }), 1)], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-2 mr-2" }, [_c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1)]), _c("td", { staticClass: "series-table-actions text-center" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])]), _c("br")]);
  }), 0)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCancelSubmit();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)]);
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
const LotsForm = __component__$1.exports;
const item_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  mixins: [ensureActiveAffectationIgvType, itemVariations],
  props: [
    "showDialog",
    "currencyTypeIdActive",
    "exchangeRateSale",
    "percentageIgv",
    "recordItem"
  ],
  components: { itemForm: ItemsForm, LotsForm, "vue-ckeditor": VueCkeditor.component, VariationChips },
  data() {
    return {
      can_add_new_product: false,
      loading_search: false,
      titleAction: "",
      is_client: false,
      titleDialog: "Agregar Producto o Servicio",
      resource: "purchase-orders",
      showDialogNewItem: false,
      has_list_prices: false,
      errors: {},
      form: {},
      all_items: [],
      items: [],
      warehouses: [],
      operation_types: [],
      all_affectation_igv_types: [],
      aux_items: [],
      affectation_igv_types: [],
      system_isc_types: [],
      discount_types: [],
      charge_types: [],
      attribute_types: [],
      use_price: 1,
      change_affectation_igv_type_id: false,
      activePanel: 0,
      total_item: 0,
      item_unit_types: [],
      item_unit_type: {},
      showWarehousesDetail: false,
      warehousesDetail: [],
      showListStock: false,
      search_item_by_barcode: false,
      isUpdateWarehouseId: null,
      showDialogLots: false,
      showDialogSelectLots: false,
      lots: [],
      editors: {
        classic: ClassicEditor
      },
      itemSearchTerm: ""
    };
  },
  watch: {
    showDialog(newVal) {
      if (newVal) {
        this.itemSearchTerm = "";
      }
    }
  },
  created() {
    this.loadConfiguration();
    this.initForm();
    this.$http.get(`/${this.resource}/item/tables`).then((response) => {
      this.items = response.data.items;
      this.affectation_igv_types = response.data.affectation_igv_types;
      this.system_isc_types = response.data.system_isc_types;
      this.discount_types = response.data.discount_types;
      this.charge_types = response.data.charge_types;
      this.attribute_types = response.data.attribute_types;
      this.warehouses = response.data.warehouses;
    });
    this.$eventHub.$on("reloadDataItems", (item_id) => {
      this.reloadDataItems(item_id);
      this.itemSearchTerm = "";
    });
  },
  computed: {
    ...mapState([
      "config"
    ])
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    hasAttributes() {
      if (this.form.item !== void 0 && this.form.item.attributes !== void 0 && this.form.item.attributes !== null && this.form.item.attributes.length > 0) {
        return true;
      }
      return false;
    },
    ItemSlotTooltipView(item) {
      return ItemSlotTooltip(item);
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
    },
    async searchRemoteItems(input) {
      this.itemSearchTerm = input;
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          "input": input,
          "search_by_barcode": this.search_item_by_barcode ? 1 : 0
        };
        await this.$http.get(`/${this.resource}/search-items/`, { params }).then((response) => {
          this.items = response.data.items;
          this.loading_search = false;
          this.enabledSearchItemsBarcode();
          this.enabledSearchItemBySeries();
          if (this.items.length == 0) {
            this.filterItems();
          }
        });
      } else {
        await this.filterItems();
      }
    },
    filterItems() {
      this.items = this.items.filter((item) => item.warehouses.length > 0);
    },
    enabledSearchItemsBarcode() {
      if (this.search_item_by_barcode) {
        this.$refs.selectBarcode.$data.selectedLabel = "";
        if (this.items.length == 1) {
          this.form.item_id = this.items[0].id;
          this.$refs.selectBarcode.blur();
          this.changeItem();
        }
      }
    },
    async enabledSearchItemBySeries() {
      if (this.config.search_item_by_series && this.items.length == 1) {
        this.$notify({ title: "Serie ubicada", message: "Producto añadido!", type: "success", duration: 1200 });
        this.form.item_id = this.items[0].id;
        this.$refs.selectSearchNormal.$data.selectedLabel = "";
        await this.changeItem();
        if (!this.form.item_id) {
          return;
        }
        this.lots = await this.form.item.lots.map((lot) => {
          lot.has_sale = true;
        });
        await this.clickAddItem();
        this.$refs.selectSearchNormal.$data.selectedLabel = "";
      }
      if (this.config.search_item_by_series && this.items.length == 0) {
        this.$notify({ title: "Serie no ubicada", message: "", type: "warning", duration: 1200 });
      }
    },
    filterMethod(query) {
      let item = _.find(this.items, { "internal_id": query });
      if (item) {
        this.form.item_id = item.id;
        this.changeItem();
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        item_id: null,
        warehouse_id: 1,
        warehouse_description: null,
        item: {},
        affectation_igv_type_id: null,
        affectation_igv_type: {},
        has_isc: false,
        system_isc_type_id: null,
        percentage_isc: 0,
        suggested_price: 0,
        quantity: 1,
        unit_price: 0,
        charges: [],
        discounts: [],
        attributes: [],
        item_unit_types: [],
        purchase_has_igv: false,
        has_igv: null,
        item_unit_type_id: null,
        unit_type_id: null,
        is_set: false
      };
      this.total_item = 0;
      this.item_unit_type = {};
      this.has_list_prices = false;
    },
    // initializeFields() {
    //     this.form.affectation_igv_type_id = this.affectation_igv_types[0].id
    // },
    create() {
    },
    clickAddDiscount() {
      this.form.discounts.push({
        discount_type_id: null,
        discount_type: null,
        description: null,
        percentage: 0,
        factor: 0,
        amount: 0,
        base: 0
      });
    },
    clickRemoveDiscount(index) {
      this.form.discounts.splice(index, 1);
    },
    changeDiscountType(index) {
      let discount_type_id = this.form.discounts[index].discount_type_id;
      this.form.discounts[index].discount_type = _.find(this.discount_types, { id: discount_type_id });
    },
    clickAddCharge() {
      this.form.charges.push({
        charge_type_id: null,
        charge_type: null,
        description: null,
        percentage: 0,
        factor: 0,
        amount: 0,
        base: 0
      });
    },
    clickRemoveCharge(index) {
      this.form.charges.splice(index, 1);
    },
    changeChargeType(index) {
      let charge_type_id = this.form.charges[index].charge_type_id;
      this.form.charges[index].charge_type = _.find(this.charge_types, { id: charge_type_id });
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
    clickRemoveAttribute(index) {
      this.form.attributes.splice(index, 1);
    },
    changeAttributeType(index) {
      let attribute_type_id = this.form.attributes[index].attribute_type_id;
      let attribute_type = _.find(this.attribute_types, { id: attribute_type_id });
      this.form.attributes[index].description = attribute_type.description;
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
      this.$emit("update:recordItem", null);
    },
    selectedPrice(row) {
      this.form.item_unit_type_id = row.id;
      this.item_unit_type = row;
      this.form.item.unit_type_id = row.unit_type_id;
    },
    changeItem() {
      this.item_unit_type = {};
      this.form.item_unit_type_id = null;
      if (this.expandParentItem(_.find(this.items, { "id": this.form.item_id }))) {
        return;
      }
      this.form.item = _.find(this.items, { "id": this.form.item_id });
      if (!this.recordItem && this.currencyTypeIdActive) {
        this.form.item = {
          ...this.form.item,
          currency_type_id: this.currencyTypeIdActive,
          currency_type_symbol: this.currencyTypeIdActive === "PEN" ? "S/" : "$"
        };
      }
      this.form.unit_price = this.form.item.purchase_unit_price;
      this.form.affectation_igv_type_id = this.form.item.purchase_affectation_igv_type_id;
      this.ensureActiveAffectationIgvType();
      this.form.item_unit_types = _.find(this.items, { "id": this.form.item_id }).item_unit_types;
      this.form.purchase_has_igv = this.form.item.purchase_has_igv;
      this.lots = [];
    },
    async clickAddItem() {
      if (!await this.ensureActiveAffectationIgvType())
        return false;
      let affectation_igv_types_exonerated_unaffected = ["20", "21", "30", "31", "32", "33", "34", "35", "36", "37"];
      let unit_price = this.form.unit_price;
      if (!affectation_igv_types_exonerated_unaffected.includes(this.form.affectation_igv_type_id)) {
        unit_price = this.form.purchase_has_igv ? this.form.unit_price : this.form.unit_price * (1 + this.percentageIgv);
      }
      this.form.item.unit_price = unit_price;
      const own_unit_types = this.form.item.item_unit_types;
      const is_own_presentation = _.isEmpty(this.item_unit_type) || !Array.isArray(own_unit_types) || own_unit_types.some((row) => String(row.id) === String(this.item_unit_type.id));
      this.form.item = { ...this.form.item, presentation: is_own_presentation ? this.item_unit_type : {} };
      this.form.affectation_igv_type = _.find(this.affectation_igv_types, { "id": this.form.affectation_igv_type_id });
      this.row = calculateRowItem(this.form, this.currencyTypeIdActive, this.exchangeRateSale, this.percentageIgv);
      this.row = this.changeWarehouse(this.row);
      if (this.recordItem) {
        this.row.indexi = this.recordItem.indexi;
      }
      this.initForm();
      this.$emit("add", this.row);
      this.setFocusSelectItem();
    },
    focusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    setFocusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    changeWarehouse(row) {
      let warehouse = _.find(this.warehouses, { "id": this.form.warehouse_id });
      row.warehouse_id = warehouse.id;
      row.warehouse_description = warehouse.description;
      return row;
    },
    calculateQuantity() {
      if (this.form.item.calculate_quantity) {
        this.form.quantity = _.round(this.total_item / this.form.unit_price, 4);
      }
    },
    reloadDataItems(item_id) {
      if (!item_id) {
        this.$http.get(`/${this.resource}/table/items`).then((response) => {
          this.items = response.data;
          this.form.item_id = item_id;
          this.changeItem();
        });
      } else {
        this.$http.get(`/${this.resource}/search/item/${item_id}`).then((response) => {
          let found = response.data.items;
          let item = found && found.length > 0 ? found[0] : null;
          this.form.item_id = item_id;
          if (item && !_.find(this.items, { "id": item.id })) {
            this.items.push(item);
          }
          if (!this.recordItem && item) {
            this.form.item = _.find(this.items, { "id": this.form.item_id });
            this.form.affectation_igv_type = item.affectation_igv_type;
            this.form.affectation_igv_type_id = item.purchase_affectation_igv_type_id;
            this.form.unit_price = item.purchase_unit_price;
          }
          if (this.recordItem) {
            this.form.unit_price = this.recordItem.unit_value;
            this.form.item = _.find(this.items, { "id": this.form.item_id }) || item || this.recordItem.item || {};
            this.form.quantity = this.recordItem.quantity;
            this.form.affectation_igv_type = this.recordItem.affectation_igv_type;
            this.form.affectation_igv_type_id = this.recordItem.affectation_igv_type_id;
            this.form.wharehouse_description = this.recordItem.wharehouse_description;
            this.form.wharehouse_id = this.recordItem.wharehouse_id;
          }
        });
      }
    },
    clickLotcode() {
      this.showDialogLots = true;
    },
    addRowLot(val) {
      this.form.item.lots = val;
    },
    create() {
      this.titleDialog = this.recordItem ? " Editar Producto o Servicio" : " Agregar Producto o Servicio";
      if (this.recordItem) {
        this.reloadDataItems(this.recordItem.item_id);
      }
    },
    openNewItemDialog() {
      this.showDialogNewItem = true;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "top": "7vh" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "product-search-model", class: { "col-md-7 col-lg-7 col-xl-7": _vm.affectation_igv_types.length > 1, "col-12": _vm.affectation_igv_types.length <= 1 } }, [_c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail();
  } } }, [_c("i", { staticClass: "fa fa-search" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id }, attrs: { "id": "custom-select" } }, [_c("label", { staticClass: "control-label d-flex align-items-center" }, [_vm._v(" Producto/Servicio "), _c("span", { staticClass: "btn-add-new-product", on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })])])]), [_c("el-input", { staticClass: "input-search-product", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectSearchNormal", attrs: { "slot": "prepend", "id": "select-width", "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items", "remote": "" }, on: { "change": _vm.changeItem, "focus": _vm.focusSelectItem }, slot: "prepend", model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, [_vm._l(_vm.items, function(option) {
    return [_c("el-tooltip", { key: option.id, attrs: { "disabled": option.variations_count > 0, "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, domProps: { "innerHTML": _vm._s(_vm.ItemSlotTooltipView(option)) }, slot: "content" }), _c("el-option", { attrs: { "label": _vm.ItemOptionDescriptionView(option), "value": option.id } }, [option.variations_count > 0 ? _c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.toggleExpandVariations(option);
    } } }, [_c("span", [_vm._v(" " + _vm._s(_vm.ItemOptionDescriptionView(option)) + " "), _c("el-tag", { attrs: { "type": "info" } }, [_vm._v(_vm._s(option.variations_count) + " variaciones")])], 1), _c("span", { staticClass: "d-flex align-items-center" }, [_c("small", { staticClass: "me-2" }, [_vm._v("Stock en variaciones: " + _vm._s(_vm.formatVariationStock(_vm.variationsTotalStock(option))))]), _c("i", { class: _vm.expanded_parent_ids.includes(option.id) ? "el-icon-arrow-up" : "el-icon-arrow-down" })])]) : _vm._e()])], 1), option.variations_count > 0 && _vm.expanded_parent_ids.includes(option.id) ? [_vm._l(_vm.variationGroups(option), function(group) {
      return [group.name ? _c("div", { key: "variation-group-" + option.id + "-" + group.key, staticClass: "variation-group-header" }, [group.color ? _c("span", { staticClass: "variation-group-header__dot", style: { background: group.color } }) : _vm._e(), _c("span", { staticClass: "variation-group-header__name" }, [_vm._v(_vm._s(group.name))]), _c("small", [_vm._v(_vm._s(_vm.formatVariationStock(group.stock)) + " en stock")])]) : _vm._e(), _vm._l(group.variations, function(variation) {
        return _c("el-option", { key: "variation-" + variation.id, staticClass: "variation-child-option", attrs: { "label": variation.description, "value": variation.id } }, [_c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
          $event.stopPropagation();
          return _vm.selectVariation(variation);
        } } }, [_c("span", { staticClass: "d-flex align-items-center" }, [variation.rest_attributes.length ? _c("variation-chips", { attrs: { "attributes": variation.rest_attributes } }) : [_vm._v(_vm._s(variation.variation_label || variation.description))], _c("small", { staticClass: "text-soft ms-2" }, [_vm._v(_vm._s(variation.internal_id)), variation.barcode ? [_vm._v(" · " + _vm._s(variation.barcode))] : _vm._e()], 2)], 2), _c("span", { staticClass: "text-end variation-child-option__price" }, [_vm._v(" " + _vm._s(option.currency_type_symbol) + " " + _vm._s(variation.purchase_unit_price) + " "), _c("small", { staticClass: "d-block" }, [_vm._v("Stock: " + _vm._s(_vm.formatVariationStock(variation.stock)))])])])]);
      })];
    })] : _vm._e()];
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewItemDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.itemSearchTerm ? `Crear producto "${_vm.itemSearchTerm}"` : "Crear producto"))])]) : _vm._e()])], 2)], 1)], _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 2)], 1), _vm.affectation_igv_types.length > 1 ? _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Afectación Igv")]), _c("el-select", { attrs: { "disabled": !_vm.change_affectation_igv_type_id, "filterable": "" }, model: { value: _vm.form.affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "affectation_igv_type_id", $$v);
  }, expression: "form.affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _c("el-checkbox", { model: { value: _vm.change_affectation_igv_type_id, callback: function($$v) {
    _vm.change_affectation_igv_type_id = $$v;
  }, expression: "change_affectation_igv_type_id" } }, [_vm._v("Editar")]), _vm.errors.affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.affectation_igv_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-3 col-sm-4 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "disabled": _vm.form.item.calculate_quantity, "min": 0.01 }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3 col-sm-4 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Precio Unitario "), _vm.form.item_id ? _c("small", [_vm._v("(" + _vm._s(_vm.form.purchase_has_igv ? "con IGV" : "sin IGV") + ")")]) : _vm._e()]), _c("el-input", { attrs: { "decimal": "" }, on: { "input": _vm.calculateQuantity }, model: { value: _vm.form.unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "unit_price", $$v);
  }, expression: "form.unit_price" } }, [_vm.form.item.currency_type_symbol ? _c("template", { slot: "prepend" }, [_vm._v(_vm._s(_vm.form.item.currency_type_symbol) + " ")]) : _vm._e()], 2), _vm.form.item_id ? _c("el-checkbox", { model: { value: _vm.form.purchase_has_igv, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_has_igv", $$v);
  }, expression: "form.purchase_has_igv" } }, [_vm._v("Incluye IGV")]) : _vm._e(), _vm.errors.unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_price[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 col-sm-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén de destino")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]), _vm.form.item_unit_types.length > 0 ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive", staticStyle: { "margin": "3px" } }, [_c("h3", [_vm._v("Lista de Precios")]), _c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Factor")]), _c("th")])]), _c("tbody", _vm._l(_vm.item_unit_types, function(row, index) {
    return _c("tr", { key: index }, [_c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.unit_type_id))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.quantity_unit))]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-success btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.selectedPrice(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })])])])]);
  }), 0)])])]) : _vm._e(), _vm.config.show_item_discounts_charges_attributes !== false ? _c("div", { staticClass: "col-md-12 mt-3" }, [_c("el-collapse", { on: { "change": _vm.handleChange }, model: { value: _vm.activeNames, callback: function($$v) {
    _vm.activeNames = $$v;
  }, expression: "activeNames" } }, [_c("el-collapse-item", { attrs: { "title": "Información adicional atributos UBL 2.1", "name": "1" } }, [_c("div", [_vm.discount_types.length > 0 ? _c("div", { staticClass: "col-md-12 px-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Descuentos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddDiscount.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "75px" } }, [_vm._v("Porcentaje")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.discounts, function(row, index) {
    return _c("tr", [_c("td", [_c("el-select", { on: { "change": function($event) {
      return _vm.changeDiscountType(index);
    } }, model: { value: row.discount_type_id, callback: function($$v) {
      _vm.$set(row, "discount_type_id", $$v);
    }, expression: "row.discount_type_id" } }, _vm._l(_vm.discount_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: row.description, callback: function($$v) {
      _vm.$set(row, "description", $$v);
    }, expression: "row.description" } })], 1), _c("td", [_c("el-input", { model: { value: row.percentage, callback: function($$v) {
      _vm.$set(row, "percentage", $$v);
    }, expression: "row.percentage" } })], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveDiscount(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _vm.charge_types.length > 0 ? _c("div", { staticClass: "col-md-12 px-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cargos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddCharge.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "75px" } }, [_vm._v("Porcentaje")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.charges, function(row, index) {
    return _c("tr", [_c("td", [_c("el-select", { on: { "change": function($event) {
      return _vm.changeChargeType(index);
    } }, model: { value: row.charge_type_id, callback: function($$v) {
      _vm.$set(row, "charge_type_id", $$v);
    }, expression: "row.charge_type_id" } }, _vm._l(_vm.charge_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: row.description, callback: function($$v) {
      _vm.$set(row, "description", $$v);
    }, expression: "row.description" } })], 1), _c("td", [_c("el-input", { model: { value: row.percentage, callback: function($$v) {
      _vm.$set(row, "percentage", $$v);
    }, expression: "row.percentage" } })], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveCharge(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _vm.attribute_types.length > 0 ? _c("div", { staticClass: "col-md-12 px-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Atributos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddAttribute.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.attributes, function(row, index) {
    return _c("tr", [_c("td", [_c("el-select", { attrs: { "filterable": "" }, on: { "change": function($event) {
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
  }), 0)])])]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.item.calculate_quantity, expression: "form.item.calculate_quantity" }], staticClass: "col-md-3 col-sm-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_item } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Total venta producto")]), _c("el-input", { ref: "total_item", attrs: { "min": 0.01 }, on: { "input": _vm.calculateQuantity }, model: { value: _vm.total_item, callback: function($$v) {
    _vm.total_item = $$v;
  }, expression: "total_item" } }, [_vm.form.item.currency_type_symbol ? _c("template", { slot: "prepend" }, [_vm._v(_vm._s(_vm.form.item.currency_type_symbol) + " ")]) : _vm._e()], 2), _vm.errors.total_item ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_item[0]) } }) : _vm._e()], 1)])])])], 1)], 1) : _vm._e()])])]), _c("item-form", { attrs: { "external": true, "showDialog": _vm.showDialogNewItem, "input_item": _vm.itemSearchTerm }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _c("lots-form", { attrs: { "lots": _vm.lots, "showDialog": _vm.showDialogLots, "stock": _vm.form.quantity }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLot": _vm.addRowLot } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _vm.form.item_id ? _c("el-button", { attrs: { "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Agregar ")]) : _vm._e()], 1)], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  null,
  null,
  null
);
const PurchaseFormItem = __component__.exports;
export {
  PurchaseFormItem as P
};
