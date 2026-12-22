import { P as PromotionsForm, D as DataTable, a as PromotionsListForm, S as SpotListForm } from "./spotListForm-6d8412fc.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./base-f17dfd72.js";
const index_vue_vue_type_style_index_0_lang = "";
const index_vue_vue_type_style_index_1_scoped_495379e2_lang = "";
const _sfc_main = {
  props: [],
  //'typeUser'
  mixins: [deletable],
  components: { PromotionsForm, DataTable, PromotionsListForm, SpotListForm },
  //ItemsImport
  data() {
    return {
      showDialog: false,
      showDialogPromotionList: false,
      showDialogSpotList: false,
      showImportDialog: false,
      showImageDetail: false,
      resource: "promotions",
      recordId: null,
      recordIdPromotion: null,
      recordIdSpot: null
    };
  },
  created() {
  },
  methods: {
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickImport() {
      this.showImportDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickCreatePromotionList(recordId = null) {
      this.recordIdPromotion = recordId;
      this.showDialogPromotionList = true;
    },
    clickDeletePromotionList(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickCreateSpotList(recordId = null) {
      this.recordIdSpot = recordId;
      this.showDialogSpotList = true;
    },
    clickDeleteSpotList(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "promotions" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/promotions" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-cart", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17h-11v-14h-2" } }), _c("path", { attrs: { "d": "M6 5l14 1l-1 7h-13" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content-default row-new mb-0 bg-transparent promotions-section" }, [_c("div", { staticClass: "col-12 d-flex justify-content-between align-items-center bg-transparent promotions-header" }, [_c("h3", {}, [_vm._v("Banners principales")]), _c("div", { staticClass: "right-wrapper pull-right" }, [[_c("button", { staticClass: "btn btn-custom btn-sm me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])]], 2)]), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "apply-filter": false, "promotionType": "banners", "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(row.name))]), _c("td", { staticClass: "text-center" }, [_c("img", { attrs: { "src": row.image_url, "alt": "", "width": "170", "height": "130" } })]), _c("td", { staticClass: "text-end" }, [[_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button", "title": "Editar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad ms-1", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])]], 2)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading", "width": "100%" }, slot: "heading" }, [_c("th", [_vm._v("Nombre")]), _c("th", { staticClass: "text-center" }, [_vm._v("Imagen")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])]), _c("tr")])], 1), _c("promotions-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1), _c("div", { staticClass: "card tab-content-default row-new mb-0 bg-transparent promotions-section" }, [_c("div", { staticClass: "col-12 d-flex justify-content-between align-items-center bg-transparent promotions-header" }, [_vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [[_c("button", { staticClass: "btn btn-custom btn-sm me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreateSpotList();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])]], 2)]), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "apply-filter": false, "promotionType": "spots", "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(row.name))]), _c("td", { staticClass: "text-center" }, [_c("img", { attrs: { "src": row.image_url, "alt": "", "width": "170", "height": "130" } })]), _c("td", { staticClass: "text-end" }, [[_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button", "title": "Editar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreateSpotList(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad ms-1", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDeleteSpotList(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])]], 2)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading", "width": "100%" }, slot: "heading" }, [_c("th", [_vm._v("Nombre")]), _c("th", { staticClass: "text-center" }, [_vm._v("Imagen")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])]), _c("tr")])], 1), _c("spot-list-form", { attrs: { "showDialog": _vm.showDialogSpotList, "recordId": _vm.recordIdSpot }, on: { "update:showDialog": function($event) {
    _vm.showDialogSpotList = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSpotList = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Promociones")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h3", {}, [_vm._v("Listado de Promociones "), _c("small", { staticClass: "text-muted" }, [_vm._v("(Hasta 4 imágenes)")])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "495379e2",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
