import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "warehouses"],
  data() {
    return {
      showImportDialog: false,
      resource: "items",
      recordId: null,
      titleDialog: "Productos"
    };
  },
  created() {
  },
  methods: {
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh" }, on: { "close": _vm.close } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.warehouses ? _c("div", { staticClass: "col-md-12" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Ubicación")]), _c("th", { staticClass: "text-right" }, [_vm._v("Stock")])])]), _c("tbody", _vm._l(_vm.warehouses, function(row) {
    return _c("tr", [_c("th", [_vm._v(_vm._s(row.warehouse_description))]), _c("th", { staticClass: "text-right" }, [_vm._v(_vm._s(row.stock))])]);
  }), 0)])]) : _vm._e()])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
