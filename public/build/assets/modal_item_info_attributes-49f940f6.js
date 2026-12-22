import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main = {
  props: [
    "item",
    "showDialog"
  ],
  computed: {
    ...mapState([
      "config"
    ]),
    canShowExtraData: function() {
      if (this.config && this.config.show_extra_info_to_item !== void 0) {
        return this.config.show_extra_info_to_item;
      }
      return false;
    },
    hasTotal: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.total !== void 0 && this.item.stock_by_extra.total !== null;
    },
    hasColors: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.colors !== void 0 && this.item.stock_by_extra.colors !== null && this.item.stock_by_extra.colors.total !== null;
    },
    hasCatItemUnitsPerPackage: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.CatItemUnitsPerPackage !== void 0 && this.item.stock_by_extra.CatItemUnitsPerPackage !== null && this.item.stock_by_extra.CatItemUnitsPerPackage.total !== null;
    },
    hasCatItemMoldProperty: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.CatItemMoldProperty !== void 0 && this.item.stock_by_extra.CatItemMoldProperty !== null && this.item.stock_by_extra.CatItemMoldProperty.total !== null;
    },
    hasCatItemUnitBusiness: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.CatItemUnitBusiness !== void 0 && this.item.stock_by_extra.CatItemUnitBusiness !== null && this.item.stock_by_extra.CatItemUnitBusiness.total !== null;
    },
    hasCatItemStatus: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.CatItemStatus !== void 0 && this.item.stock_by_extra.CatItemStatus !== null && this.item.stock_by_extra.CatItemStatus.total !== null;
    },
    hasCatItemPackageMeasurement: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.CatItemPackageMeasurement !== void 0 && this.item.stock_by_extra.CatItemPackageMeasurement !== null && this.item.stock_by_extra.CatItemPackageMeasurement.total !== null;
    },
    hasCatItemMoldCavity: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.CatItemMoldCavity !== void 0 && this.item.stock_by_extra.CatItemMoldCavity !== null && this.item.stock_by_extra.CatItemMoldCavity.total !== null;
    },
    hasCatItemProductFamily: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.CatItemProductFamily !== void 0 && this.item.stock_by_extra.CatItemProductFamily !== null && this.item.stock_by_extra.CatItemProductFamily.total !== null;
    },
    hasCatItemSize: function() {
      return this.item.stock_by_extra !== void 0 && this.item.stock_by_extra.CatItemSize !== void 0 && this.item.stock_by_extra.CatItemSize !== null && this.item.stock_by_extra.CatItemSize.total !== null;
    }
  },
  data() {
    return {
      titleDialog: "Stock para item"
    };
  },
  created() {
    this.loadConfiguration();
  },
  mounted() {
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    close() {
      this.$emit("update:showDialog", false);
    },
    create() {
      this.titleDialog = "";
      if (this.item !== void 0) {
        this.titleDialog = `Stock para item: ${this.item.description}`;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "append-to-body": true, "title": _vm.titleDialog, "visible": _vm.showDialog, "center": "", "width": "30%" }, on: { "close": _vm.close, "open": _vm.create } }, [_vm.config.show_extra_info_to_item && (_vm.hasTotal || _vm.hasColors || _vm.hasCatItemSize || _vm.hasCatItemStatus || _vm.hasCatItemUnitBusiness || _vm.hasCatItemMoldCavity || _vm.hasCatItemPackageMeasurement || _vm.hasCatItemUnitsPerPackage || _vm.hasCatItemMoldProperty || _vm.hasCatItemProductFamily) ? _c("div", { staticClass: "form-body col-12 row" }, [_vm.hasTotal !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.total))]), _vm._v(" Total")])] : _vm._e(), _vm.hasColors !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.colors.total))]), _vm._v(" Colores")]), _c("div", { staticClass: "col-3" }, [_vm._v(" ")]), _c("div", { staticClass: "col-9" }, [_vm._l(_vm.item.stock_by_extra.colors.detailed, function(detail) {
    return [[_vm._v(_vm._s(detail.name) + " : " + _vm._s(detail.total))], _c("br")];
  })], 2)] : _vm._e(), _vm.hasCatItemSize !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.CatItemSize.total))]), _vm._v(" Talla /Tamaño ")]), _c("div", { staticClass: "col-3" }, [_vm._v(" ")]), _c("div", { staticClass: "col-9" }, [_vm._l(_vm.item.stock_by_extra.CatItemSize.detailed, function(detail) {
    return [[_vm._v(_vm._s(detail.name) + " : " + _vm._s(detail.total))], _c("br")];
  })], 2)] : _vm._e(), _vm.hasCatItemStatus !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.CatItemStatus.total))]), _vm._v(" Status ")]), _c("div", { staticClass: "col-3" }, [_vm._v(" ")]), _c("div", { staticClass: "col-9" }, [_vm._l(_vm.item.stock_by_extra.CatItemStatus.detailed, function(detail) {
    return [[_vm._v(_vm._s(detail.name) + " : " + _vm._s(detail.total))], _c("br")];
  })], 2)] : _vm._e(), _vm.hasCatItemUnitBusiness !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.CatItemUnitBusiness.total))]), _vm._v(" Unidad de negocio ")]), _c("div", { staticClass: "col-3" }, [_vm._v(" ")]), _c("div", { staticClass: "col-9" }, [_vm._l(_vm.item.stock_by_extra.CatItemUnitBusiness.detailed, function(detail) {
    return [[_vm._v(_vm._s(detail.name) + " : " + _vm._s(detail.total))], _c("br")];
  })], 2)] : _vm._e(), _vm.hasCatItemMoldCavity !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.CatItemMoldCavity.total))]), _vm._v(" Cavidades de molde ")]), _c("div", { staticClass: "col-3" }, [_vm._v(" ")]), _c("div", { staticClass: "col-9" }, [_vm._l(_vm.item.stock_by_extra.CatItemMoldCavity.detailed, function(detail) {
    return [[_vm._v(_vm._s(detail.name) + " : " + _vm._s(detail.total))], _c("br")];
  })], 2)] : _vm._e(), _vm.hasCatItemPackageMeasurement !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.CatItemPackageMeasurement.total))]), _vm._v(" Unidades de medida del paquete ")]), _c("div", { staticClass: "col-3" }, [_vm._v(" ")]), _c("div", { staticClass: "col-9" }, [_vm._l(_vm.item.stock_by_extra.CatItemPackageMeasurement.detailed, function(detail) {
    return [[_vm._v(_vm._s(detail.name) + " : " + _vm._s(detail.total))], _c("br")];
  })], 2)] : _vm._e(), _vm.hasCatItemUnitsPerPackage !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.CatItemUnitsPerPackage.total))]), _vm._v(" Unidades por paquete ")]), _c("div", { staticClass: "col-3" }, [_vm._v(" ")]), _c("div", { staticClass: "col-9" }, [_vm._l(_vm.item.stock_by_extra.CatItemUnitsPerPackage.detailed, function(detail) {
    return [[_vm._v(_vm._s(detail.name) + " : " + _vm._s(detail.total))], _c("br")];
  })], 2)] : _vm._e(), _vm.hasCatItemMoldProperty !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.CatItemMoldProperty.total))]), _vm._v(" Propiedades de molde ")]), _c("div", { staticClass: "col-3" }, [_vm._v(" ")]), _c("div", { staticClass: "col-9" }, [_vm._l(_vm.item.stock_by_extra.CatItemMoldProperty.detailed, function(detail) {
    return [[_vm._v(_vm._s(detail.name) + " : " + _vm._s(detail.total))], _c("br")];
  })], 2)] : _vm._e(), _vm.hasCatItemProductFamily !== false ? [_c("div", { staticClass: "col-12 text-left" }, [_c("strong", [_vm._v(_vm._s(_vm.item.stock_by_extra.CatItemProductFamily.total))]), _vm._v(" Familia de producto ")]), _c("div", { staticClass: "col-3" }, [_vm._v(" ")]), _c("div", { staticClass: "col-9" }, [_vm._l(_vm.item.stock_by_extra.CatItemProductFamily.detailed, function(detail) {
    return [[_vm._v(_vm._s(detail.name) + " : " + _vm._s(detail.total))], _c("br")];
  })], 2)] : _vm._e(), _c("div", { staticClass: "col-12" }, [_c("br"), _c("small", [_c("strong", [_vm._v("NOTA:")]), _vm._v(" El total de los atributos se ve reflejado, solo si se hacen movimientos con el atributo seleccionado ")])])], 2) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const modal_item_info_attributes = __component__.exports;
export {
  modal_item_info_attributes as default
};
