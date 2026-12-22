import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: {
    /*'document_types': {
         required: true
     },
     'establishments': {
         required: true
     },*/
    "data_d": {
      required: false,
      default: ""
    },
    "data_a": {
      required: false,
      default: ""
    },
    "td": {
      required: false,
      default: ""
    }
    /*'establishment': {
        required: false,
        default: ''
    },*/
  },
  data() {
    return {
      document_type: null,
      d: "",
      a: "",
      establishment2: null
    };
  },
  created() {
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "box" }, [_c("div", { staticClass: "box-body no-padding" }, [_c("div", { staticClass: "el-form-item col-xs-12" }, [_c("div", { staticClass: "el-form-item__content" }, [_c("el-date-picker", { attrs: { "inline": true, "type": "date", "name": "d", "placeholder": "Inicio" }, model: { value: _vm.d, callback: function($$v) {
    _vm.d = $$v;
  }, expression: "d" } })], 1)]), _c("div", { staticClass: "el-form-item col-xs-12" }, [_c("div", { staticClass: "el-form-item__content" }, [_c("el-date-picker", { attrs: { "inline": true, "type": "date", "name": "a", "placeholder": "Término" }, model: { value: _vm.a, callback: function($$v) {
    _vm.a = $$v;
  }, expression: "a" } })], 1)]), _vm._m(0)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "el-form-item col-xs-12" }, [_c("div", { staticClass: "el-form-item__content" }, [_c("button", { staticClass: "btn btn-custom", attrs: { "type": "submit" } }, [_c("i", { staticClass: "fa fa-search" }), _vm._v(" Buscar")])])]);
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
const calendarquotations = __component__.exports;
export {
  calendarquotations as default
};
