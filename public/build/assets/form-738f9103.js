import { F as FaItemForm } from "./form-25d927ae.js";
import { c as calculateRowItem } from "./functions-fb58c2e1.js";
import { a as mapState } from "./vuex-5d38ee4a.js";
import { e as ensureActiveAffectationIgvType } from "./ensure-active-affectation-igv-type-02210025.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import PersonForm from "./form-c3726be5.js";
import { f as functions, e as exchangeRate } from "./functions-36dc29db.js";
import "./index-2203e924.js";
const item_vue_vue_type_style_index_0_lang = "";
const _sfc_main$2 = {
  mixins: [ensureActiveAffectationIgvType],
  props: ["showDialog", "currencyTypeIdActive", "exchangeRateSale", "percentageIgv"],
  components: { FaItemForm },
  computed: {
    ...mapState(["config"])
  },
  data() {
    return {
      titleDialog: "Agregar Producto o Servicio",
      showDialogLots: false,
      resource: "fixed-asset/purchases",
      showDialogNewItem: false,
      errors: {},
      form: {},
      items: [],
      all_items: [],
      affectation_igv_types: [],
      system_isc_types: [],
      discount_types: [],
      change_affectation_igv_type_id: false,
      charge_types: [],
      attribute_types: [],
      showAdditionalInfo: false,
      loading_search: false,
      itemSearchTerm: "",
      decimal_quantity: 2
    };
  },
  watch: {
    showDialog(newVal) {
      if (!newVal) {
        this.itemSearchTerm = "";
      }
    },
    showDialogNewItem(newVal) {
      if (!newVal) {
        this.itemSearchTerm = "";
      }
    }
  },
  created() {
    this.loadDecimalQuantity();
    this.initForm();
    this.$http.get(`/${this.resource}/item/tables`).then((response) => {
      this.items = response.data.fixed_asset_items;
      this.all_items = response.data.fixed_asset_items;
      this.affectation_igv_types = response.data.affectation_igv_types;
      this.system_isc_types = response.data.system_isc_types;
      this.discount_types = response.data.discount_types;
      this.charge_types = response.data.charge_types;
      this.attribute_types = response.data.attribute_types;
    });
    this.$eventHub.$on("reloadDataFixedAssetItems", (fixed_asset_item_id) => {
      this.reloadDataFixedAssetItems(fixed_asset_item_id);
      this.itemSearchTerm = "";
    });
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
      const number = parseFloat(value || 0);
      if (isNaN(number)) {
        return Number(0).toFixed(this.decimal_quantity);
      }
      return number.toFixed(this.decimal_quantity);
    },
    handleCloseDialog() {
      if (this.hasUnsavedChanges()) {
        this.$confirm("¿Estás seguro de cerrar el formulario? Se perderán los datos no guardados.", "Confirmar", {
          confirmButtonText: "Cerrar sin guardar",
          cancelButtonText: "Cancelar",
          type: "warning"
        }).then(() => {
          this.forceCloseDialog();
        }).catch(() => {
        });
      } else {
        this.forceCloseDialog();
      }
    },
    forceCloseDialog() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    hasUnsavedChanges() {
      return this.form.fixed_asset_item_id !== null || this.form.quantity && this.form.quantity !== 1 || this.form.unit_price && parseFloat(this.form.unit_price) > 0 || Array.isArray(this.form.discounts) && this.form.discounts.length > 0 || Array.isArray(this.form.charges) && this.form.charges.length > 0 || Array.isArray(this.form.attributes) && this.form.attributes.length > 0;
    },
    initForm() {
      this.errors = {};
      this.form = {
        fixed_asset_item_id: null,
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
        attributes: []
      };
      this.showAdditionalInfo = false;
    },
    create() {
    },
    clickAddDiscount() {
      this.ensureAdditionalInfoOpen();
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
      this.ensureAdditionalInfoOpen();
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
      this.ensureAdditionalInfoOpen();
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
    toggleAdditionalInfo() {
      this.showAdditionalInfo = !this.showAdditionalInfo;
    },
    ensureAdditionalInfoOpen() {
      if (!this.showAdditionalInfo) {
        this.showAdditionalInfo = true;
      }
    },
    changeItem() {
      this.form.item = _.find(this.items, { "id": this.form.fixed_asset_item_id });
      this.form.unit_price = this.form.item.purchase_unit_price > 0 ? this.formatDecimal(this.form.item.purchase_unit_price) : 0;
      this.form.affectation_igv_type_id = this.form.item.purchase_affectation_igv_type_id;
      this.ensureActiveAffectationIgvType();
    },
    async clickAddItem() {
      if (!await this.ensureActiveAffectationIgvType())
        return false;
      this.form.item.unit_price = this.form.unit_price;
      this.form.item.presentation = this.item_unit_type;
      this.form.affectation_igv_type = _.find(this.affectation_igv_types, { "id": this.form.affectation_igv_type_id });
      this.row = await calculateRowItem(this.form, this.currencyTypeIdActive, this.exchangeRateSale, this.percentageIgv);
      this.row.fixed_asset_item_id = this.form.fixed_asset_item_id;
      this.initForm();
      this.$emit("add", this.row);
    },
    reloadDataFixedAssetItems(fixed_asset_item_id) {
      this.$http.get(`/${this.resource}/table/fixed_asset_items`).then((response) => {
        this.items = response.data;
        this.all_items = response.data;
        this.form.fixed_asset_item_id = fixed_asset_item_id;
        this.changeItem();
      });
    },
    async searchRemoteItems(input) {
      this.itemSearchTerm = input;
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          input
        };
        await this.$http.get(`/${this.resource}/search-items/`, { params }).then((response) => {
          this.items = response.data.fixed_asset_items || response.data.items;
          this.loading_search = false;
        }).catch(() => {
          this.loading_search = false;
        });
      } else {
        this.filterItems();
      }
    },
    filterItems() {
      this.items = this.all_items;
    },
    openNewItemDialog() {
      this.showDialogNewItem = true;
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false }, on: { "open": _vm.create, "close": _vm.handleCloseDialog } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { class: { "col-md-6": _vm.affectation_igv_types.length > 1, "col-12": _vm.affectation_igv_types.length <= 1 } }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.fixed_asset_item_id } }, [_c("label", { staticClass: "control-label d-flex align-items-center" }, [_vm._v(" Producto/Servicio "), _c("span", { staticClass: "btn-add-new-product", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })])])]), _c("el-select", { attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteItems, "loading": _vm.loading_search, "placeholder": "Buscar producto" }, on: { "change": _vm.changeItem }, model: { value: _vm.form.fixed_asset_item_id, callback: function($$v) {
    _vm.$set(_vm.form, "fixed_asset_item_id", $$v);
  }, expression: "form.fixed_asset_item_id" } }, [_vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.full_description } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewItemDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.itemSearchTerm ? `Crear producto "${_vm.itemSearchTerm}"` : "Crear producto"))])]) : _vm._e()])], 2), _vm.errors.fixed_asset_item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.fixed_asset_item_id[0]) } }) : _vm._e()], 1)]), _vm.affectation_igv_types.length > 1 ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Afectación Igv")]), _c("el-select", { attrs: { "disabled": !_vm.change_affectation_igv_type_id, "filterable": "" }, model: { value: _vm.form.affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "affectation_igv_type_id", $$v);
  }, expression: "form.affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _c("el-checkbox", { model: { value: _vm.change_affectation_igv_type_id, callback: function($$v) {
    _vm.change_affectation_igv_type_id = $$v;
  }, expression: "change_affectation_igv_type_id" } }, [_vm._v("Editar")]), _vm.errors.affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.affectation_igv_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-3 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "min": 0.01 }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario")]), _c("el-input", { attrs: { "decimal": "" }, model: { value: _vm.form.unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "unit_price", $$v);
  }, expression: "form.unit_price" } }, [_vm.form.item.currency_type_symbol ? _c("template", { slot: "prepend" }, [_vm._v(_vm._s(_vm.form.item.currency_type_symbol))]) : _vm._e()], 2), _vm.errors.unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_price[0]) } }) : _vm._e()], 1)]), _vm.config.show_item_discounts_charges_attributes !== false ? _c("div", { staticClass: "col-md-12 mt-3" }, [_c("section", { class: ["card mb-2 card-transparent", { "card-collapsed": !_vm.showAdditionalInfo }], attrs: { "id": "card-section" } }, [_c("header", { staticClass: "hoverable bg-light border-top rounded-0 py-1 d-flex align-items-center justify-content-between", staticStyle: { "cursor": "pointer", "padding": "4px 0 !important" }, attrs: { "id": "card-click" }, on: { "click": _vm.toggleAdditionalInfo } }, [_c("p", { staticClass: "ps-1 m-0" }, [_vm._v("Información adicional atributos UBL 2.1")]), _c("div", [_c("a", { staticClass: "card-action card-action-toggle text-info", class: { "is-open": _vm.showAdditionalInfo }, attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    $event.stopPropagation();
    return _vm.toggleAdditionalInfo.apply(null, arguments);
  } } })])]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showAdditionalInfo, expression: "showAdditionalInfo" }], staticClass: "card-body px-0 pt-2" }, [_vm.discount_types.length > 0 ? _c("div", { staticClass: "col-md-12 px-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Descuentos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddDiscount.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "75px" } }, [_vm._v("Porcentaje")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.discounts, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_c("el-select", { on: { "change": function($event) {
      return _vm.changeDiscountType(index);
    } }, model: { value: row.discount_type_id, callback: function($$v) {
      _vm.$set(row, "discount_type_id", $$v);
    }, expression: "row.discount_type_id" } }, _vm._l(_vm.discount_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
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
    return _c("tr", { key: index }, [_c("td", [_c("el-select", { on: { "change": function($event) {
      return _vm.changeChargeType(index);
    } }, model: { value: row.charge_type_id, callback: function($$v) {
      _vm.$set(row, "charge_type_id", $$v);
    }, expression: "row.charge_type_id" } }, _vm._l(_vm.charge_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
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
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "75px" } })])]), _c("tbody", _vm._l(_vm.form.attributes, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_c("el-select", { attrs: { "filterable": "" }, on: { "change": function($event) {
      return _vm.changeAttributeType(index);
    } }, model: { value: row.attribute_type_id, callback: function($$v) {
      _vm.$set(row, "attribute_type_id", $$v);
    }, expression: "row.attribute_type_id" } }, _vm._l(_vm.attribute_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: row.value, callback: function($$v) {
      _vm.$set(row, "value", $$v);
    }, expression: "row.value" } })], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveAttribute(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e()])])]) : _vm._e()])])]), _c("fa-item-form", { attrs: { "showDialog": _vm.showDialogNewItem, "external": true, "input_item": _vm.itemSearchTerm }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.handleCloseDialog();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid } }, [_vm._v("Agregar")])], 1)], 1);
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
const FaPurchaseFormItem = __component__$2.exports;
const _sfc_main$1 = {
  props: ["showDialog", "recordId", "showClose", "type"],
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "fixed-asset/purchases",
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
        id: null,
        external_id: null,
        number_full: null,
        customer_email: null,
        download_pdf: null
      };
    },
    create() {
      this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        let typei = this.type == "edit" ? "editada" : "registrada";
        this.titleDialog = `Compra ${typei}: ` + this.form.number_full;
      });
    },
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewDocument() {
      this.clickClose();
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "width": "30%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewDocument } }, [_vm._v("Nueva compra")])]], 2)]);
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
const FaPurchaseOptions = __component__$1.exports;
const _sfc_main = {
  props: ["id"],
  components: { FaPurchaseFormItem, PersonForm, FaPurchaseOptions },
  computed: {
    personFormInput() {
      const term = (this.supplierSearchTerm || "").trim();
      if (!term)
        return "";
      if (/^\d+$/.test(term)) {
        let identity_document_type_id = null;
        if (term.length === 8)
          identity_document_type_id = "1";
        if (term.length === 11)
          identity_document_type_id = "6";
        return {
          number: term,
          ...identity_document_type_id ? { identity_document_type_id } : {}
        };
      }
      return term;
    }
  },
  mixins: [functions, exchangeRate],
  data() {
    return {
      input_person: {},
      resource: "fixed-asset/purchases",
      title_form: null,
      showDialogAddItem: false,
      showDialogNewPerson: false,
      personRecordId: null,
      showDialogOptions: false,
      loading_submit: false,
      hide_button: false,
      is_perception_agent: false,
      errors: {},
      form: {},
      aux_supplier_id: null,
      total_amount: 0,
      document_types: [],
      currency_types: [],
      discount_types: [],
      charges_types: [],
      all_suppliers: [],
      suppliers: [],
      company: null,
      operation_types: [],
      establishment: {},
      all_series: [],
      series: [],
      currency_type: {},
      loading_search: false,
      purchaseNewId: null,
      supplierSearchTerm: "",
      decimal_quantity: 2
    };
  },
  watch: {
    showDialogNewPerson(newVal) {
      if (!newVal) {
        this.supplierSearchTerm = "";
      }
    }
  },
  async created() {
    await this.loadDecimalQuantity();
    this.title_form = this.id ? "Editar Compra" : "Nueva Compra";
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.document_types = response.data.document_types_invoice;
      this.currency_types = response.data.currency_types;
      this.establishment = response.data.establishment;
      this.all_suppliers = response.data.suppliers;
      this.discount_types = response.data.discount_types;
      this.charges_types = response.data.charges_types;
      this.form.currency_type_id = this.currency_types.length > 0 ? this.currency_types[0].id : null;
      this.form.establishment_id = this.establishment.id ? this.establishment.id : null;
      this.form.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      this.changeDateOfIssue();
      this.changeDocumentType();
      this.changeCurrencyType();
    });
    await this.getPercentageIgv();
    this.$eventHub.$on("reloadDataPersons", (supplier_id) => {
      this.reloadDataSuppliers(supplier_id);
      this.supplierSearchTerm = "";
    });
    this.$eventHub.$on("initInputPerson", () => {
      this.initInputPerson();
    });
    await this.isUpdate();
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
      const number = parseFloat(value || 0);
      if (isNaN(number)) {
        return Number(0).toFixed(this.decimal_quantity);
      }
      return number.toFixed(this.decimal_quantity);
    },
    async isUpdate() {
      if (this.id) {
        await this.$http.get(`/${this.resource}/record/${this.id}`).then((response) => {
          this.form = response.data.data.fa_purchase;
          this.form.exchange_rate_sale = parseFloat(this.form.exchange_rate_sale);
          this.form.items.forEach((row) => row.quantity = parseInt(row.quantity));
        });
      }
    },
    getFormatUnitPriceRow(unit_price) {
      return this.formatDecimal(unit_price);
    },
    initInputPerson() {
      this.input_person = {
        number: "",
        identity_document_type_id: ""
      };
    },
    keyupEnterSupplier() {
      if (this.input_person.number) {
        if (!isNaN(parseInt(this.input_person.number))) {
          switch (this.input_person.number.length) {
            case 8:
              this.input_person.identity_document_type_id = "1";
              this.showDialogNewPerson = true;
              break;
            case 11:
              this.input_person.identity_document_type_id = "6";
              this.showDialogNewPerson = true;
              break;
            default:
              this.input_person.identity_document_type_id = "6";
              this.showDialogNewPerson = true;
              break;
          }
        }
      }
    },
    keyupSupplier(e) {
      if (e.key !== "Enter") {
        this.input_person.number = this.$refs.select_person.$el.getElementsByTagName("input")[0].value;
        let exist_persons = this.suppliers.filter((supplier) => {
          let pos = supplier.description.search(this.input_person.number);
          return pos > -1;
        });
        this.input_person.number = exist_persons.length == 0 ? this.input_person.number : null;
      }
    },
    inputSeries() {
      const pattern = new RegExp("^[A-Z0-9]+$", "i");
      if (!pattern.test(this.form.series)) {
        this.form.series = this.form.series.substring(0, this.form.series.length - 1);
      } else {
        this.form.series = this.form.series.toUpperCase();
      }
    },
    inputTotalPerception() {
      this.total_amount = parseFloat(this.form.total) + parseFloat(this.form.total_perception);
      if (isNaN(this.total_amount)) {
        this.hide_button = true;
      } else {
        this.hide_button = false;
      }
    },
    changeSupplier() {
      this.calculatePerception();
    },
    filterSuppliers() {
      if (this.form.document_type_id === "01") {
        this.suppliers = _.filter(this.all_suppliers, { "identity_document_type_id": "6" });
        this.selectSupplier();
      } else {
        this.suppliers = this.all_suppliers;
        this.selectSupplier();
      }
    },
    selectSupplier() {
      let supplier = _.find(this.suppliers, { "id": this.aux_supplier_id });
      this.form.supplier_id = supplier ? supplier.id : null;
      this.aux_supplier_id = null;
    },
    initForm() {
      this.errors = {};
      this.form = {
        establishment_id: null,
        document_type_id: null,
        series: null,
        number: null,
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        supplier_id: null,
        payment_method_type_id: "01",
        currency_type_id: null,
        purchase_order: null,
        exchange_rate_sale: 0,
        total_prepayment: 0,
        total_charge: 0,
        total_discount: 0,
        total_exportation: 0,
        total_free: 0,
        total_taxed: 0,
        total_unaffected: 0,
        total_exonerated: 0,
        total_igv: 0,
        total_base_isc: 0,
        total_isc: 0,
        total_base_other_taxes: 0,
        total_other_taxes: 0,
        total_taxes: 0,
        total_value: 0,
        total: 0,
        perception_date: null,
        perception_number: null,
        total_perception: 0,
        date_of_due: moment().format("YYYY-MM-DD"),
        items: [],
        charges: [],
        discounts: [],
        attributes: [],
        guides: [],
        payments: [],
        customer_id: null
      };
      this.initInputPerson();
    },
    searchRemoteSuppliers(input) {
      this.supplierSearchTerm = input;
      if (input.length > 1) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        this.$http.get(`/reports/data-table/persons/suppliers?${parameters}`).then((response) => {
          this.suppliers = response.data.persons;
          this.loading_search = false;
        });
      } else {
        this.filterSuppliers();
      }
    },
    resetForm() {
      this.initForm();
      this.form.currency_type_id = this.currency_types.length > 0 ? this.currency_types[0].id : null;
      this.form.establishment_id = this.establishment.id;
      this.form.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      this.changeDateOfIssue();
      this.changeDocumentType();
      this.changeCurrencyType();
    },
    async changeDateOfIssue() {
      this.form.date_of_due = this.form.date_of_issue;
      await this.searchExchangeRateByDate(this.form.date_of_issue).then((response) => {
        this.form.exchange_rate_sale = response;
      });
      await this.getPercentageIgv();
      this.changeCurrencyType();
    },
    changeDocumentType() {
      this.filterSuppliers();
    },
    addRow(row) {
      this.form.items.push(row);
      this.calculateTotal();
    },
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
      this.calculateTotal();
    },
    changeCurrencyType() {
      this.currency_type = _.find(this.currency_types, { "id": this.form.currency_type_id });
      let items = [];
      this.form.items.forEach((row) => {
        items.push(calculateRowItem(row, this.form.currency_type_id, this.form.exchange_rate_sale, this.percentage_igv));
      });
      this.form.items = items;
      this.calculateTotal();
    },
    calculateTotal() {
      let total_discount = 0;
      let total_charge = 0;
      let total_exportation = 0;
      let total_taxed = 0;
      let total_exonerated = 0;
      let total_unaffected = 0;
      let total_free = 0;
      let total_igv = 0;
      let total_value = 0;
      let total = 0;
      this.form.items.forEach((row) => {
        total_discount += parseFloat(row.total_discount);
        total_charge += parseFloat(row.total_charge);
        if (row.affectation_igv_type_id === "10") {
          total_taxed += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "20") {
          total_exonerated += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "30") {
          total_unaffected += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "40") {
          total_exportation += parseFloat(row.total_value);
        }
        if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) < 0) {
          total_free += parseFloat(row.total_value);
        }
        total_value += parseFloat(row.total_value);
        total_igv += parseFloat(row.total_igv);
        total += parseFloat(row.total);
      });
      this.form.total_exportation = parseFloat(this.formatDecimal(total_exportation));
      this.form.total_taxed = parseFloat(this.formatDecimal(total_taxed));
      this.form.total_exonerated = parseFloat(this.formatDecimal(total_exonerated));
      this.form.total_unaffected = parseFloat(this.formatDecimal(total_unaffected));
      this.form.total_free = parseFloat(this.formatDecimal(total_free));
      this.form.total_igv = parseFloat(this.formatDecimal(total_igv));
      this.form.total_value = parseFloat(this.formatDecimal(total_value));
      this.form.total_taxes = parseFloat(this.formatDecimal(total_igv));
      this.form.total = parseFloat(this.formatDecimal(total));
    },
    setTotalDefaultPayment() {
      if (this.form.payments.length > 0) {
        this.form.payments[0].payment = this.form.total;
      }
    },
    calculatePerception() {
      let supplier = _.find(this.all_suppliers, { "id": this.form.supplier_id });
      if (supplier) {
        if (supplier.perception_agent) {
          let total_perception = 0;
          let quantity_item_perception = 0;
          let total_amount = 0;
          this.form.total_perception = 0;
          this.form.perception_date = moment().format("YYYY-MM-DD");
          this.form.items.forEach((row) => {
            quantity_item_perception += row.item.has_perception ? 1 : 0;
            total_perception += row.item.has_perception ? parseFloat(row.unit_price) * parseFloat(row.quantity) * (parseFloat(row.item.percentage_perception) / 100) : 0;
          });
          this.is_perception_agent = quantity_item_perception > 0 ? true : false;
          this.form.total_perception = parseFloat(this.formatDecimal(total_perception));
          total_amount = this.form.total + parseFloat(this.form.total_perception);
          this.total_amount = parseFloat(this.formatDecimal(total_amount));
        } else {
          this.is_perception_agent = false;
          this.form.perception_date = null;
          this.form.perception_number = null;
          this.form.total_perception = null;
        }
      }
    },
    async submit() {
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.resetForm();
          this.purchaseNewId = response.data.data.id;
          this.showDialogOptions = true;
          this.isUpdate();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      location.href = `/${this.resource}`;
    },
    reloadDataSuppliers(supplier_id) {
      this.$http.get(`/${this.resource}/table/suppliers`).then((response) => {
        this.aux_supplier_id = supplier_id;
        this.all_suppliers = response.data;
        this.filterSuppliers();
      });
    },
    openNewPersonDialog() {
      this.personRecordId = null;
      this.showDialogNewPerson = true;
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/fixed-asset/purchases" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" " + _vm._s(_vm.title_form) + " ")])])])]), _c("div", { staticClass: "tab-content card tab-content-default row-new mb-0 py-2 pt-md-0" }, [_c("div", { staticClass: "invoice p-1 p-md-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-4 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo comprobante")]), _c("el-select", { on: { "change": _vm.changeDocumentType }, model: { value: _vm.form.document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "document_type_id", $$v);
  }, expression: "form.document_type_id" } }, _vm._l(_vm.document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2 col-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series } }, [_vm._m(0), _c("el-input", { attrs: { "maxlength": 4 }, on: { "input": _vm.inputSeries }, model: { value: _vm.form.series, callback: function($$v) {
    _vm.$set(_vm.form, "series", $$v);
  }, expression: "form.series" } }), _vm.errors.series ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2 col-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_vm._m(1), _c("el-input", { model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec Emisión")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_due } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Vencimiento")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-sm-6 col-12" }, [_c("div", { staticClass: "form-group position-relative", class: { "has-danger": _vm.errors.supplier_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Proveedor ")]), _c("el-select", { ref: "select_person", attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteSuppliers, "loading": _vm.loading_search }, on: { "change": _vm.changeSupplier }, nativeOn: { "keyup": [function($event) {
    return _vm.keyupSupplier.apply(null, arguments);
  }, function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.keyupEnterSupplier.apply(null, arguments);
  }] }, model: { value: _vm.form.supplier_id, callback: function($$v) {
    _vm.$set(_vm.form, "supplier_id", $$v);
  }, expression: "form.supplier_id" } }, [_vm._l(_vm.suppliers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewPersonDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.supplierSearchTerm ? `Crear proveedor "${_vm.supplierSearchTerm}"` : "Crear proveedor"))])]) : _vm._e()])], 2), _vm.form.supplier_id ? [_c("span", { staticClass: "btn-add-new btn-edit-person", attrs: { "title": "Editar proveedor" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.personRecordId = _vm.form.supplier_id;
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h3.5" } }), _c("path", { attrs: { "d": "M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39" } })])])] : _vm._e(), _c("span", { staticClass: "btn-add-new", attrs: { "title": "Agregar nuevo proveedor" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.personRecordId = null;
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } })])]), _vm.errors.supplier_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.supplier_id[0]) } }) : _vm._e()], 2)]), _vm.currency_types.length > 1 ? _c("div", { staticClass: "col-lg-2 col-sm-3 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { on: { "change": _vm.changeCurrencyType }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.currency_types.length > 1 ? _c("div", { staticClass: "col-lg-2 col-sm-3 col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.exchange_rate_sale } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de cambio "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Tipo de cambio del día, extraído de SUNAT", "placement": "top-end" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.exchange_rate_sale, callback: function($$v) {
    _vm.$set(_vm.form, "exchange_rate_sale", $$v);
  }, expression: "form.exchange_rate_sale" } }), _vm.errors.exchange_rate_sale ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.exchange_rate_sale[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-12 d-flex align-items-end mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAddItem = true;
  } } }, [_vm._v("+ Agregar Producto ")])])])]), _vm.form.items.length > 0 ? _c("div", { staticClass: "row mt-3 mx-0" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(row.item.description)), _c("br"), _c("small", [_vm._v(_vm._s(row.affectation_igv_type.description))])]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.item.unit_type_id))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.quantity))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.unit_price)) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total_discount)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total_charge)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total)))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)]), _vm.form.items.length > 0 ? _c("div", { staticClass: "total-rows" }, [_c("span", [_vm._v("Total de ítems: " + _vm._s(_vm.form.items.length))])]) : _vm._e()])]), _c("div", { staticClass: "col-md-12" }, [_vm.form.total_exportation > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.EXPORTACIÓN: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_exportation)))]) : _vm._e(), _vm.form.total_free > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.GRATUITAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_free)))]) : _vm._e(), _vm.form.total_unaffected > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.INAFECTAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_unaffected)))]) : _vm._e(), _vm.form.total_exonerated > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.EXONERADAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_exonerated)))]) : _vm._e(), _vm.form.total_taxed > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.GRAVADA: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_taxed)))]) : _vm._e(), _vm.form.total_igv > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("IGV: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_igv)))]) : _vm._e(), _vm.form.total > 0 ? _c("h3", { staticClass: "text-end" }, [_c("b", [_vm._v("TOTAL COMPRAS: ")]), _vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total)))]) : _vm._e()])]) : _vm._e()]), _c("div", { staticClass: "form-actions d-flex justify-content-between mt-4 px-1 px-md-2 py-2 py-md-1" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 && !_vm.hide_button ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Generar ")]) : _vm._e()], 1)])]), _c("fa-purchase-form-item", { attrs: { "showDialog": _vm.showDialogAddItem, "currency-type-id-active": _vm.form.currency_type_id, "exchange-rate-sale": _vm.form.exchange_rate_sale, "percentage-igv": _vm.percentage_igv }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "add": _vm.addRow } }), _c("person-form", { attrs: { "showDialog": _vm.showDialogNewPerson, "type": "suppliers", "recordId": _vm.personRecordId, "input_person": _vm.personFormInput, "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("fa-purchase-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.purchaseNewId, "type": _vm.id ? "edit" : "create", "showClose": false }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Serie "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cantidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("Precio Unitario")]), _c("th", { staticClass: "text-end" }, [_vm._v("Descuento")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cargo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Total")]), _c("th")])]);
}];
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
const form = __component__.exports;
export {
  form as default
};
