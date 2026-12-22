import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main = {
  props: [
    "form",
    "errors"
  ],
  computed: {
    ...mapState([
      "colors",
      "CatItemUnitsPerPackage",
      "CatItemMoldProperty",
      "CatItemUnitBusiness",
      "CatItemStatus",
      "CatItemPackageMeasurement",
      "CatItemMoldCavity",
      "CatItemProductFamily",
      "extra_colors",
      "extra_CatItemUnitsPerPackage",
      "extra_CatItemMoldProperty",
      "extra_CatItemUnitBusiness",
      "extra_CatItemStatus",
      "extra_CatItemPackageMeasurement",
      "extra_CatItemMoldCavity",
      "extra_CatItemSize",
      "extra_CatItemProductFamily",
      "config"
    ]),
    canShowExtraData: function() {
      if (this.config && this.config.show_extra_info_to_item !== void 0) {
        return this.config.show_extra_info_to_item;
      }
      return false;
    },
    hasColors: function() {
      return this.extra_colors.length > 0 && this.form.item.extra !== void 0 && this.form.item.extra.colors !== void 0;
    },
    hasCatItemUnitsPerPackage: function() {
      return this.extra_CatItemUnitsPerPackage.length > 0 && this.form.item.extra !== void 0 && this.form.item.extra.CatItemUnitsPerPackage !== void 0;
    },
    hasCatItemMoldProperty: function() {
      return this.extra_CatItemMoldProperty.length > 0 && this.form.item.extra !== void 0 && this.form.item.extra.CatItemMoldProperty !== void 0;
    },
    hasCatItemUnitBusiness: function() {
      return this.extra_CatItemUnitBusiness.length > 0 && this.form.item.extra !== void 0 && this.form.item.extra.CatItemUnitBusiness !== void 0;
    },
    hasCatItemStatus: function() {
      return this.extra_CatItemStatus.length > 0 && this.form.item.extra !== void 0 && this.form.item.extra.CatItemStatus !== void 0;
    },
    hasCatItemPackageMeasurement: function() {
      return this.extra_CatItemPackageMeasurement.length > 0 && this.form.item.extra !== void 0 && this.form.item.extra.CatItemPackageMeasurement !== void 0;
    },
    hasCatItemMoldCavity: function() {
      return this.extra_CatItemMoldCavity.length > 0 && this.form.item.extra !== void 0 && this.form.item.extra.CatItemMoldCavity !== void 0;
    },
    hasCatItemProductFamily: function() {
      return this.extra_CatItemProductFamily.length > 0 && this.form.item.extra !== void 0 && this.form.item.extra.CatItemProductFamily !== void 0;
    },
    hasCatItemSize: function() {
      return this.extra_CatItemSize.length > 0 && this.form.item.extra !== void 0 && this.form.item.extra.CatItemSize !== void 0;
    }
  },
  data() {
    return {
      item: {},
      multiple: false,
      clearable: true,
      textplaceholder: "Ninguno seleccionado",
      activePanel: 0,
      infoPop: "No será enviado a SUNAT"
    };
  },
  created() {
    this.item = {};
    this.loadConfiguration();
  },
  mounted() {
    this.item = {};
    if (this.form !== void 0 && this.form.item !== void 0) {
      this.item = this.form.item;
    }
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ])
    /*
            setExtraElements() {
                let opo = this.form.item;
                let temp = undefined;
                temp = this.colors.find(obj => {
                    for (var i = 0, iLen = opo.colors.length; i < iLen; i++) {
                        if (opo.colors[i] === obj.id) {
                            return obj;
                        }
                    }
                })
                this.$store.commit('setExtraColors',temp)
                temp = this.CatItemUnitsPerPackage.find(obj => {
                    for (var i = 0, iLen = opo.CatItemUnitsPerPackage.length; i < iLen; i++) {
                        if (opo.CatItemUnitsPerPackage[i] === obj.id) {
                            return obj
                        }
                    }
                })
                this.$store.commit('setExtraCatItemUnitsPerPackage',temp)
                temp =  this.CatItemMoldProperty.find(obj => {
                    for (var i = 0, iLen = opo.CatItemMoldProperty.length; i < iLen; i++) {
                        if (opo.CatItemMoldProperty[i] === obj.id) {
                            return obj
                        }
                    }
                })
                this.$store.commit('setExtraCatItemMoldProperty',temp)
                temp =  this.CatItemUnitBusiness.find(obj => {
                    for (var i = 0, iLen = opo.CatItemUnitBusiness.length; i < iLen; i++) {
                        if (opo.CatItemUnitBusiness[i] === obj.id) {
                            return obj
                        }
                    }
                })
                this.$store.commit('setExtraCatItemUnitBusiness',temp)
                temp =   this.CatItemStatus.find(obj => {
                    for (var i = 0, iLen = opo.CatItemStatus.length; i < iLen; i++) {
                        if (opo.CatItemStatus[i] === obj.id) {
                            return obj
                        }
                    }
                })
                this.$store.commit('setExtraCatItemStatus',temp)
                temp =  this.CatItemPackageMeasurement.find(obj => {
                    for (var i = 0, iLen = opo.CatItemPackageMeasurement.length; i < iLen; i++) {
                        if (opo.CatItemPackageMeasurement[i] === obj.id) {
                            return obj
                        }
                    }
                })
                this.$store.commit('setExtraCatItemPackageMeasurement',temp)
                temp =  this.CatItemMoldCavity.find(obj => {
                    for (var i = 0, iLen = opo.CatItemMoldCavity.length; i < iLen; i++) {
                        if (opo.CatItemMoldCavity[i] === obj.id) {
                            return obj
                        }
                    }
                })
    
                this.$store.commit('setExtraCatItemMoldCavity',temp)
    
                temp =  this.CatItemProductFamily.find(obj => {
                    for (var i = 0, iLen = opo.CatItemProductFamily.length; i < iLen; i++) {
                        if (opo.CatItemProductFamily[i] === obj.id) {
                            return obj
                        }
                    }
                })
    
    
                this.$store.commit('setExtraCatItemProductFamily',temp)
    
    
    
    
                temp =  this.CatItemMoldProperty.find(obj => {
                    for (var i = 0, iLen = opo.CatItemMoldProperty.length; i < iLen; i++) {
                        if (opo.CatItemMoldProperty[i] === obj.id) {
                            return obj
                        }
                    }
                })
                this.$store.commit('setExtraCatItemMoldProperty',temp)
    
            }
            */
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.canShowExtraData && (_vm.hasCatItemSize || _vm.hasColors || _vm.hasCatItemUnitsPerPackage || _vm.hasCatItemMoldProperty || _vm.hasCatItemUnitBusiness || _vm.hasCatItemStatus || _vm.hasCatItemPackageMeasurement || _vm.hasCatItemMoldCavity || _vm.hasCatItemProductFamily) ? _c("div", { staticClass: "col-md-12 mt-2" }, [_c("el-collapse", { model: { value: _vm.activePanel, callback: function($$v) {
    _vm.activePanel = $$v;
  }, expression: "activePanel" } }, [_c("el-collapse-item", { attrs: { "name": "1" } }, [_c("template", { slot: "title" }, [_vm._v(" + Datos informativos extra "), _c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.infoPop, "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "col-12 row" }, [_vm.hasCatItemSize ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.CatItemSize } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Tamaño ")]), _c("el-select", { attrs: { "clearable": _vm.clearable, "multiple": _vm.multiple, "placeholder": _vm.textplaceholder }, model: { value: _vm.form.item.extra.CatItemSize, callback: function($$v) {
    _vm.$set(_vm.form.item.extra, "CatItemSize", $$v);
  }, expression: "form.item.extra.CatItemSize" } }, _vm._l(_vm.extra_CatItemSize, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.CatItemSize ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.CatItemSize[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.hasColors ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.colors } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Colores ")]), _c("el-select", { attrs: { "clearable": _vm.clearable, "multiple": _vm.multiple, "placeholder": _vm.textplaceholder }, model: { value: _vm.form.item.extra.colors, callback: function($$v) {
    _vm.$set(_vm.form.item.extra, "colors", $$v);
  }, expression: "form.item.extra.colors" } }, _vm._l(_vm.extra_colors, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.colors ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.colors[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.hasCatItemUnitsPerPackage ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.CatItemUnitsPerPackage } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad de unidades por empaque ")]), _c("el-select", { attrs: { "clearable": _vm.clearable, "multiple": _vm.multiple, "placeholder": _vm.textplaceholder }, model: { value: _vm.form.item.extra.CatItemUnitsPerPackage, callback: function($$v) {
    _vm.$set(_vm.form.item.extra, "CatItemUnitsPerPackage", $$v);
  }, expression: "form.item.extra.CatItemUnitsPerPackage" } }, _vm._l(_vm.extra_CatItemUnitsPerPackage, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.CatItemUnitsPerPackage ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.CatItemUnitsPerPackage[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.hasCatItemMoldProperty ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.CatItemMoldProperty } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Propiedades del molde ")]), _c("el-select", { attrs: { "clearable": _vm.clearable, "multiple": _vm.multiple, "placeholder": _vm.textplaceholder }, model: { value: _vm.form.item.extra.CatItemMoldProperty, callback: function($$v) {
    _vm.$set(_vm.form.item.extra, "CatItemMoldProperty", $$v);
  }, expression: "form.item.extra.CatItemMoldProperty" } }, _vm._l(_vm.extra_CatItemMoldProperty, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.CatItemMoldProperty ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.CatItemMoldProperty[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.hasCatItemUnitBusiness ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.CatItemUnitBusiness } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Unidades de negocio ")]), _c("el-select", { attrs: { "clearable": _vm.clearable, "multiple": _vm.multiple, "placeholder": _vm.textplaceholder }, model: { value: _vm.form.item.extra.CatItemUnitBusiness, callback: function($$v) {
    _vm.$set(_vm.form.item.extra, "CatItemUnitBusiness", $$v);
  }, expression: "form.item.extra.CatItemUnitBusiness" } }, _vm._l(_vm.extra_CatItemUnitBusiness, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.CatItemUnitBusiness ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.CatItemUnitBusiness[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.hasCatItemStatus ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.CatItemStatus } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Status del item ")]), _c("el-select", { attrs: { "clearable": _vm.clearable, "multiple": _vm.multiple, "placeholder": _vm.textplaceholder }, model: { value: _vm.form.item.extra.CatItemStatus, callback: function($$v) {
    _vm.$set(_vm.form.item.extra, "CatItemStatus", $$v);
  }, expression: "form.item.extra.CatItemStatus" } }, _vm._l(_vm.extra_CatItemStatus, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.CatItemStatus ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.hasCatItemPackageMeasurement ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.CatItemPackageMeasurement } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Unidades de medida ")]), _c("el-select", { attrs: { "clearable": _vm.clearable, "multiple": _vm.multiple, "placeholder": _vm.textplaceholder }, model: { value: _vm.form.item.extra.CatItemPackageMeasurement, callback: function($$v) {
    _vm.$set(_vm.form.item.extra, "CatItemPackageMeasurement", $$v);
  }, expression: "form.item.extra.CatItemPackageMeasurement" } }, _vm._l(_vm.extra_CatItemPackageMeasurement, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.CatItemPackageMeasurement ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.CatItemPackageMeasurement[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.hasCatItemMoldCavity ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.CatItemMoldCavity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cavidades del molde ")]), _c("el-select", { attrs: { "clearable": _vm.clearable, "multiple": _vm.multiple, "placeholder": _vm.textplaceholder }, model: { value: _vm.form.item.extra.CatItemMoldCavity, callback: function($$v) {
    _vm.$set(_vm.form.item.extra, "CatItemMoldCavity", $$v);
  }, expression: "form.item.extra.CatItemMoldCavity" } }, _vm._l(_vm.extra_CatItemMoldCavity, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.CatItemMoldCavity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.CatItemMoldCavity[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.hasCatItemProductFamily ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.CatItemProductFamily } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Familia de productos ")]), _c("el-select", { attrs: { "clearable": _vm.clearable, "multiple": _vm.multiple, "placeholder": _vm.textplaceholder }, model: { value: _vm.form.item.extra.CatItemProductFamily, callback: function($$v) {
    _vm.$set(_vm.form.item.extra, "CatItemProductFamily", $$v);
  }, expression: "form.item.extra.CatItemProductFamily" } }, _vm._l(_vm.extra_CatItemProductFamily, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.CatItemProductFamily ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.CatItemProductFamily[0]) } }) : _vm._e()], 1)]) : _vm._e()])], 2)], 1)], 1) : _vm._e();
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
const item_extra_info = __component__.exports;
export {
  item_extra_info as default
};
