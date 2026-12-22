import { b as fnRestrictSaleItemsCpe, o as operationsForDiscounts, f as functions } from "./functions-36dc29db.js";
import { b as sumAmountDiscountsNoBaseByItem } from "./functions-fb58c2e1.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  mixins: [
    fnRestrictSaleItemsCpe,
    operationsForDiscounts,
    functions
  ],
  props: {
    form: {
      required: true
    },
    configuration: {
      required: true
    },
    globalDiscountTypes: {
      required: false,
      default: []
    }
  },
  computed: {},
  data() {
    return {
      config: {}
    };
  },
  async created() {
    this.config = this.configuration;
    this.global_discount_types = this.globalDiscountTypes;
    await this.getPercentageIgv();
    await this.setConfigGlobalDiscountType();
    await this.setDataDiscounts();
  },
  methods: {
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
      this.calculateTotal();
    },
    async calculateTotal() {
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
      this.total_discount_no_base = 0;
      let total_igv_free = 0;
      this.form.items.forEach((row) => {
        total_discount += parseFloat(row.total_discount);
        total_charge += parseFloat(row.total_charge);
        if (row.affectation_igv_type_id === "10") {
          total_taxed += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "20" || row.affectation_igv_type_id === "21") {
          total_exonerated += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "30" || row.affectation_igv_type_id === "31" || row.affectation_igv_type_id === "32" || row.affectation_igv_type_id === "33" || row.affectation_igv_type_id === "34" || row.affectation_igv_type_id === "35" || row.affectation_igv_type_id === "36" || row.affectation_igv_type_id === "37") {
          total_unaffected += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "40") {
          total_exportation += parseFloat(row.total_value);
        }
        if ([
          "10",
          "20",
          "21",
          "30",
          "31",
          "32",
          "33",
          "34",
          "35",
          "36",
          "40"
        ].indexOf(row.affectation_igv_type_id) < 0) {
          total_free += parseFloat(row.total_value);
        }
        if ([
          "10",
          "20",
          "21",
          "30",
          "31",
          "32",
          "33",
          "34",
          "35",
          "36",
          "40"
        ].indexOf(row.affectation_igv_type_id) > -1) {
          total_igv += parseFloat(row.total_igv);
          total += parseFloat(row.total);
        }
        if (["11", "12", "13", "14", "15", "16"].includes(row.affectation_igv_type_id)) {
          let unit_value = row.total_value / row.quantity;
          let total_value_partial = unit_value * row.quantity;
          row.total_taxes = row.total_value - total_value_partial;
          row.total_igv = total_value_partial * (row.percentage_igv / 100);
          row.total_base_igv = total_value_partial;
          total_value -= row.total_value;
          total_igv_free += row.total_igv;
        }
        total_value += parseFloat(row.total_value);
        this.total_discount_no_base += sumAmountDiscountsNoBaseByItem(row);
      });
      this.form.total_igv_free = _.round(total_igv_free, 2);
      this.form.total_discount = _.round(total_discount, 2);
      this.form.total_exportation = _.round(total_exportation, 2);
      this.form.total_taxed = _.round(total_taxed, 2);
      this.form.total_exonerated = _.round(total_exonerated, 2);
      this.form.total_unaffected = _.round(total_unaffected, 2);
      this.form.total_free = _.round(total_free, 2);
      this.form.total_igv = _.round(total_igv, 2);
      this.form.total_value = _.round(total_value, 2);
      this.form.total_taxes = _.round(total_igv, 2);
      this.form.subtotal = _.round(total, 2);
      this.form.total = _.round(total - this.total_discount_no_base, 2);
      this.discountGlobal();
    },
    prepareDataGlobalDiscount(data) {
      const discounts = data.discounts ? Object.values(data.discounts) : [];
      if (discounts.length === 1) {
        if (discounts[0].is_amount !== void 0 && discounts[0].is_amount !== null) {
          this.is_amount = discounts[0].is_amount;
        }
        this.total_global_discount = this.is_amount ? discounts[0].amount : discounts[0].factor * 100;
      }
      return discounts;
    },
    setDataDiscounts() {
      this.form.discounts = this.prepareDataGlobalDiscount(this.form);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-bordered" }, [_vm._m(0), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", [_c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(index + 1) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.item.description) + " "), _vm.fnIsRestrictedForSale(row.item, _vm.form.document_type_id) ? [_c("span", { staticClass: "text-danger mt-1 mb-2 d-block" }, [_vm._v("Restringido para venta en CPE")])] : _vm._e()], 2), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.quantity))]), _c("td", { staticClass: "text-center" }, [_vm.fnIsRestrictedForSale(row.item, _vm.form.document_type_id) ? [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad mt-2", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])] : _vm._e()], 2)]);
  }), 0)])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("#")]), _c("th", [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cantidad")]), _c("th", { staticClass: "text-center" })])]);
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
const ListRestrictItems = __component__.exports;
export {
  ListRestrictItems as L
};
