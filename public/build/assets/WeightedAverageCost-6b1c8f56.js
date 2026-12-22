import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: {
    itemId: {
      type: Number,
      required: true
    }
  },
  data() {
    return {
      weighted_cost: 0,
      resource: "items",
      loading: false
    };
  },
  watch: {
    itemId(newValue) {
      this.getWeightedCost();
    }
  },
  created() {
    this.getWeightedCost();
  },
  methods: {
    async getWeightedCost() {
      if (!this.itemId)
        return;
      this.loading = true;
      await this.$http.get(`/${this.resource}/weighted-cost/${this.itemId}`).then((response) => {
        this.weighted_cost = response.data;
      }).finally(() => {
        this.loading = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Costo Ponderado")]), _c("el-input", { staticClass: "input-locked", attrs: { "value": `S/ ${_vm.weighted_cost}`, "suffix-icon": "el-icon-lock", "disabled": "" } })], 1);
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
const WeightedAverageCost = __component__.exports;
export {
  WeightedAverageCost as W
};
