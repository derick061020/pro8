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
      sets: [],
      resource: "items",
      loading: false
    };
  },
  async created() {
    await this.getSets();
  },
  mounted() {
  },
  methods: {
    async getSets() {
      this.loading = true;
      await this.$http.get(`/${this.resource}/sets-description/${this.itemId}`).then((response) => {
        this.sets = response.data;
      }).finally(() => {
        this.loading = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "mt-2" }, [_vm._l(_vm.sets, function(row, index) {
    return [_c("span", { staticClass: "d-block" }, [_vm._v(" " + _vm._s(row.quantity) + " - " + _vm._s(row.description) + " ")])];
  })], 2);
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
const PackItemDescription = __component__.exports;
export {
  PackItemDescription as P
};
