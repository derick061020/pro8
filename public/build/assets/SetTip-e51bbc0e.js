import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: {
    class_worker_full_name: {
      type: String,
      required: false,
      default: "col-lg-12 col-md-12"
    },
    class_total_tips: {
      type: String,
      required: false,
      default: "col-lg-12 col-md-12"
    }
  },
  data() {
    return {
      tip: {}
    };
  },
  created() {
    this.initTip();
    this.onEvents();
  },
  methods: {
    onEvents() {
      this.$eventHub.$on("eventInitTip", () => this.initTip());
    },
    changeWorkerFullNameTips() {
      this.changeDataTip();
    },
    changeTotalTips() {
      this.changeDataTip();
    },
    initTip() {
      this.tip = {
        worker_full_name_tips: null,
        total_tips: 0
      };
    },
    changeDataTip() {
      this.$emit("changeDataTip", this.tip);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "col-lg-12 col-md-12 mt-1" }, [_c("label", [_c("strong", [_vm._v(" Registrar propina "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Para registrar la propina debe ingresar los datos del empleado y el monto debe ser mayor a 0", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)])]), _c("div", { class: _vm.class_worker_full_name }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Empleado")]), _c("el-input", { on: { "change": _vm.changeWorkerFullNameTips }, model: { value: _vm.tip.worker_full_name_tips, callback: function($$v) {
    _vm.$set(_vm.tip, "worker_full_name_tips", $$v);
  }, expression: "tip.worker_full_name_tips" } })], 1)]), _c("div", { class: _vm.class_total_tips }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Monto")]), _c("el-input-number", { attrs: { "min": 0, "controls-position": "right" }, on: { "change": _vm.changeTotalTips }, model: { value: _vm.tip.total_tips, callback: function($$v) {
    _vm.$set(_vm.tip, "total_tips", $$v);
  }, expression: "tip.total_tips" } })], 1)])]);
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
const SetTip = __component__.exports;
export {
  SetTip as S
};
