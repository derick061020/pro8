import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { D as DataTable } from "./Datatable-51cfc2a9.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./base-f17dfd72.js";
const _sfc_main$2 = {
  // mixins: [serviceNumber],
  props: ["showDialog", "recordId", "external"],
  data() {
    return {
      items: [],
      headers: headers_token,
      loading_submit: false,
      titleDialog: null,
      resource: "restaurant/promotions",
      errors: {},
      form: {},
      countries: [],
      all_departments: [],
      all_provinces: [],
      all_districts: [],
      provinces: [],
      districts: [],
      identity_document_types: []
    };
  },
  created() {
    this.initForm();
    this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.items = response.data.items;
    });
  },
  computed: {},
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        name: null,
        description: "",
        image: null,
        image_url: null,
        temp_path: null
      };
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Banner" : "Nuevo Banner";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          if (this.form.description === null) {
            this.form.description = "";
          }
        });
      }
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    onSuccess(response, file, fileList) {
      if (response.success) {
        this.form.image = response.data.filename;
        this.form.image_url = response.data.temp_image;
        this.form.temp_path = response.data.temp_path;
      } else {
        this.$message.error(response.message);
      }
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-sm-6" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group banner-img", class: { "has-danger": _vm.errors.image } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Imagen "), _c("span", { staticClass: "text-danger" }), _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se requiere resoluciones 1024x720")])])]), _c("el-upload", { staticClass: "avatar-uploader", attrs: { "data": { "type": "promotions" }, "headers": _vm.headers, "action": `/${_vm.resource}/upload`, "show-file-list": false, "on-success": _vm.onSuccess } }, [_vm.form.image_url ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.image_url } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })]), _vm.errors.image ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.image[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12 col-sm-6" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link a Producto")]), _c("el-select", { attrs: { "dusk": "item_id" }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 1)])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  null,
  null,
  null
);
const PromotionsForm = __component__$2.exports;
const _sfc_main$1 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      items: [],
      headers: headers_token,
      loading_submit: false,
      titleDialog: null,
      resource: "spot-list",
      errors: {},
      form: {}
    };
  },
  created() {
    this.initForm();
    this.loadItems();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        name: null,
        description: null,
        image: null,
        image_url: null,
        temp_path: null,
        spot_url: null,
        type: "spots"
      };
    },
    loadItems() {
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Promoción" : "Nueva Promoción";
      if (this.recordId) {
        this.$http.get(`/restaurant/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        });
      }
    },
    submit() {
      this.loading_submit = true;
      this.errors = {};
      const url = this.recordId ? `/restaurant/${this.resource}/${this.recordId}` : `/restaurant/${this.resource}`;
      const method = this.recordId ? "put" : "post";
      const formData = {
        ...this.form,
        type: "spots"
      };
      this.$http[method](url, formData).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
          this.$message.error(error.response.data.message);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    onSuccess(response, file) {
      if (response.success) {
        this.form.image = response.data.filename;
        this.form.image_url = response.data.temp_image;
        this.form.temp_path = response.data.temp_path;
      } else {
        this.$message.error(response.message);
      }
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-sm-6" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group banner-img", class: { "has-danger": _vm.errors.image } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Imagen "), _c("span", { staticClass: "text-danger" }), _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se requiere resoluciones 645x165")])])]), _c("el-upload", { staticClass: "avatar-uploader", attrs: { "data": { "type": "spots" }, "headers": _vm.headers, "action": `/restaurant/promotions/upload`, "show-file-list": false, "on-success": _vm.onSuccess } }, [_vm.form.image_url ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.image_url } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })]), _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se permiten imágenes en formato "), _c("strong", [_vm._v("JPG, PNG y GIF")]), _vm._v(". Estas se mostrarán en la parte inferior de la tienda.")])]), _vm.errors.image ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.image[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12 col-sm-6" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { attrs: { "placeholder": "Ingrese el nombre del anuncio" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.spot_url } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Enlace del anuncio "), _c("el-tooltip", { attrs: { "content": "Puedes colocar un enlace o link que será el destino del anuncio publicitario al hacer clic.", "placement": "top", "effect": "dark" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "placeholder": "Ingrese la URL del anuncio" }, model: { value: _vm.form.spot_url, callback: function($$v) {
    _vm.$set(_vm.form, "spot_url", $$v);
  }, expression: "form.spot_url" } }), _vm.errors.spot_url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.spot_url[0]) } }) : _vm._e()], 1)])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  null,
  null,
  null
);
const SpotListForm = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_1099872b_lang = "";
const _sfc_main = {
  props: [],
  //'typeUser'
  mixins: [deletable],
  components: { PromotionsForm, SpotListForm, DataTable },
  //ItemsImport
  data() {
    return {
      showDialog: false,
      showDialogSpotList: false,
      showImportDialog: false,
      showImageDetail: false,
      resource: "restaurant/promotions",
      recordId: null,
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
    clickCreateSpotList(recordId = null) {
      this.recordIdSpot = recordId;
      this.showDialogSpotList = true;
    },
    clickDeleteSpotList(id) {
      this.destroy(`/restaurant/spot-list/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/restaurant/promotions" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-tools-kitchen-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M19 3v12h-5c-.023 -3.681 .184 -7.406 5 -12zm0 12v6h-1v-3m-10 -14v17m-3 -17v3a3 3 0 1 0 6 0v-3" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content-default row-new mb-0 bg-transparent promotions-section" }, [_c("div", { staticClass: "col-12 d-flex justify-content-between align-items-center bg-transparent promotions-header" }, [_c("h3", {}, [_vm._v("Banners principales")]), _c("div", { staticClass: "right-wrapper pull-right" }, [[_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])]], 2)]), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "apply-filter": false, "promotionType": "promotions", "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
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
  "1099872b",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
