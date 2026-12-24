import { a as pointsDiscountFunctions, d as pointsDiscountEnabled, t as totalRedeemedPoints, g as isPointsEligibleRow, r as rowPointsDiscount, h as earnedPoints } from "./functions-0f200c6c.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const PointsDiscountPanel_vue_vue_type_style_index_0_scoped_6d113f23_lang = "";
const _sfc_main = {
  name: "PointsDiscountPanel",
  mixins: [pointsDiscountFunctions],
  props: {
    form: { type: Object, required: true },
    configuration: { type: Object, default: () => ({}) },
    balance: { type: Number, default: 0 },
    allowRedeem: { type: Boolean, default: true },
    currencySymbol: { type: String, default: "S/" },
    showBalance: { type: Boolean, default: true },
    showEarned: { type: Boolean, default: true }
  },
  data() {
    return {
      global_points: 0
    };
  },
  computed: {
    enabled() {
      return !!(this.configuration && this.configuration.enabled_point_system);
    },
    canRedeem() {
      return this.allowRedeem && pointsDiscountEnabled(this.configuration);
    },
    redeemed() {
      return totalRedeemedPoints(this.form.items);
    },
    balanceLabel() {
      return _.round(Number(this.balance || 0), 2);
    },
    hasEligibleRows() {
      return (this.form.items || []).some(isPointsEligibleRow);
    },
    maxPoints() {
      return this.maxRedeemablePoints(this.balance, this.configuration);
    },
    discount() {
      return _.round(_.sumBy(this.form.items || [], rowPointsDiscount), 2);
    },
    earned() {
      const rate = this.form.currency_type_id === "PEN" ? 1 : Number(this.form.exchange_rate_sale) || 1;
      return earnedPoints(Number(this.form.total || 0) * rate, this.configuration);
    },
    warning() {
      if (this.redeemed <= 0)
        return null;
      const result = this.validatePointsDiscount(this.balance, this.configuration);
      return result.success ? null : result.message;
    }
  },
  watch: {
    // si la venta cambia por fuera (fila eliminada, cliente nuevo) el panel refleja las filas
    redeemed: {
      immediate: true,
      handler() {
        this.syncFromRows();
      }
    }
  },
  methods: {
    syncFromRows() {
      this.global_points = this.redeemed;
    },
    changeGlobal(value) {
      const points = Math.max(0, Math.min(Math.floor(Number(value || 0)), this.maxPoints));
      this.$emit("change", this.distributeGlobalPoints(points, this.configuration));
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.enabled ? _c("div", { staticClass: "points-discount" }, [_vm.showBalance ? _c("p", { staticClass: "points-discount__row" }, [_vm._v(" Puntos disponibles: "), _c("b", [_vm._v(_vm._s(_vm.balanceLabel))])]) : _vm._e(), _vm.canRedeem ? [_c("div", { staticClass: "points-discount__row" }, [_c("span", [_vm._v(" Canjear puntos "), _c("small", { staticClass: "text-muted" }, [_vm._v("(máx. " + _vm._s(_vm.maxPoints) + ")")])]), _c("el-input-number", { staticStyle: { "width": "150px" }, attrs: { "disabled": _vm.maxPoints <= 0, "max": _vm.maxPoints, "min": 0, "precision": 0, "step": 1, "controls-position": "right" }, on: { "change": _vm.changeGlobal }, model: { value: _vm.global_points, callback: function($$v) {
    _vm.global_points = $$v;
  }, expression: "global_points" } })], 1), !_vm.hasEligibleRows ? _c("small", { staticClass: "text-muted d-block" }, [_vm._v(" Ningún producto de la venta permite descuento por puntos ")]) : _vm._e(), _vm.discount > 0 ? _c("p", { staticClass: "points-discount__row text-success" }, [_vm._v(" Descuento por puntos: "), _c("b", [_vm._v(_vm._s(_vm.currencySymbol) + " " + _vm._s(_vm.discount.toFixed(2)))])]) : _vm._e(), _vm.warning ? _c("small", { staticClass: "text-danger d-block" }, [_vm._v(_vm._s(_vm.warning))]) : _vm._e()] : !_vm.allowRedeem ? _c("small", { staticClass: "text-muted d-block" }, [_vm._v(" Seleccione un cliente identificado para canjear puntos ")]) : _c("small", { staticClass: "text-muted d-block" }, [_vm._v(" Canje de puntos deshabilitado: configure cuántos soles equivalen los puntos en Configuración → Sistema por puntos → Descuento por puntos ")]), _vm.showEarned ? _c("p", { staticClass: "points-discount__row" }, [_vm._v(" Puntos que ganará: "), _c("b", [_vm._v(_vm._s(_vm.earned))])]) : _vm._e()], 2) : _vm._e();
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "6d113f23",
  null,
  null
);
const PointsDiscountPanel = __component__.exports;
export {
  PointsDiscountPanel as P
};
