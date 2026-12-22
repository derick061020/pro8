import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: {
    "warehouses": {
      required: true
    },
    "warehouse": {
      required: false,
      default: ""
    }
  },
  data() {
    return {
      warehouse2: null
    };
  },
  created() {
    this.warehouse2 = this.warehouse != "" ? this.warehouse : null;
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "box" }, [_c("div", { staticClass: "box-body no-padding" }, [_c("div", { staticClass: "el-form-item col-xs-12" }, [_c("div", { staticClass: "el-form-item col-xs-12" }, [_c("div", { staticClass: "el-form-item__content" }, [_c("el-select", { attrs: { "name": "warehouse", "clearable": "", "placeholder": "Almacén", "filterable": "" }, model: { value: _vm.warehouse2, callback: function($$v) {
    _vm.warehouse2 = $$v;
  }, expression: "warehouse2" } }, _vm._l(_vm.warehouses, function(warehouse) {
    return _c("el-option", { key: warehouse.id, attrs: { "label": warehouse.description.toUpperCase(), "value": warehouse.id } });
  }), 1)], 1)]), _vm._m(0)])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "el-form-item col-xs-12" }, [_c("div", { staticClass: "el-form-item__content" }, [_c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "type": "submit" } }, [_c("i", { staticClass: "fa fa-search" }), _vm._v(" Buscar")])])]);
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
const warehouses = __component__.exports;
export {
  warehouses as default
};
