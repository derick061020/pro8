import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: {
    showDialog: { default: false },
    warehouses: { default: () => [] },
    item_unit_types: { default: () => [] },
    config: { default: null },
    price_labels: { default: () => [] },
    variations: { type: Array, default: () => [] }
  },
  data() {
    return {
      showImportDialog: false,
      resource: "items",
      recordId: null,
      titleDialog: "Stock de producto"
    };
  },
  created() {
  },
  methods: {
    close() {
      console.log(this.price_labels);
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh" }, on: { "close": _vm.close } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.warehouses ? _c("div", { staticClass: "col-md-12" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Ubicación")]), _c("th", { staticClass: "text-right" }, [_vm._v("Stock")])])]), _c("tbody", _vm._l(_vm.warehouses, function(row, index) {
    return _c("tr", { key: index }, [_c("th", [_vm._v(_vm._s(row.warehouse_description))]), _c("th", { staticClass: "text-right", class: {
      "text-danger": Number(row.stock) <= 0
    } }, [_vm._v(" " + _vm._s(row.stock == null ? "-" : Number(row.stock).toFixed(2)) + " ")])]);
  }), 0)]), _vm.variations && _vm.variations.length > 0 ? [_c("h5", [_vm._v("Stock por variación")]), _c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Variación")]), _c("th", [_vm._v("Código interno")]), _c("th", { staticClass: "text-right" }, [_vm._v("Stock")])])]), _c("tbody", _vm._l(_vm.variations, function(variation) {
    return _c("tr", { key: "variation-stock-" + variation.id }, [_c("th", [_vm._v(_vm._s(variation.variation_label || variation.description))]), _c("th", [_vm._v(_vm._s(variation.internal_id))]), _c("th", { staticClass: "text-right", class: {
      "text-danger": Number(variation.stock) <= 0
    } }, [_vm._v(" " + _vm._s(variation.stock == null ? "-" : Number(variation.stock).toFixed(2)) + " ")])]);
  }), 0)])] : _vm._e(), _vm.item_unit_types.length > 0 ? [_c("h5", [_vm._v("Lista de Precios Creados")]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Unidad")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Factor")]), _vm._l(_vm.price_labels, function(pl) {
    return [pl.is_active !== false ? _c("th", [_vm._v(_vm._s(pl.label))]) : _vm._e()];
  })], 2)]), _c("tbody", _vm._l(_vm.item_unit_types, function(row, index) {
    return _c("tr", { key: index }, [_c("th", [_vm._v(_vm._s(row.unit_type_label || row.unit_type_id))]), _c("th", [_vm._v(_vm._s(row.description))]), _c("th", [_vm._v(_vm._s(row.quantity_unit))]), _vm._l(row.prices, function(price, priceIndex) {
      return [_vm.price_labels[priceIndex] && _vm.price_labels[priceIndex].is_active !== false ? _c("th", [_vm._v(" " + _vm._s(price.price) + " ")]) : _vm._e()];
    })], 2);
  }), 0)])])] : _vm._e()], 2) : _vm._e()])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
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
const WarehousesDetail = __component__.exports;
export {
  WarehousesDetail as W
};
