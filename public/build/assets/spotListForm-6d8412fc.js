import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { q as queryString } from "./base-f17dfd72.js";
const form_vue_vue_type_style_index_0_scoped_399b6e0a_lang = "";
const _sfc_main$3 = {
  // mixins: [serviceNumber],
  props: ["showDialog", "recordId", "external"],
  data() {
    return {
      items: [],
      categories: [],
      headers: headers_token,
      loading_submit: false,
      titleDialog: null,
      resource: "promotions",
      errors: {},
      redirectType: "none",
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
      this.categories = response.data.categories || [];
    });
  },
  computed: {},
  watch: {
    redirectType(value) {
      this.form.item_id = value === "item" ? this.form.item_id : null;
      this.form.category_id = value === "category" ? this.form.category_id : null;
      this.form.has_custom_link = value === "custom";
      if (value !== "custom") {
        this.form.custom_link = null;
      }
    }
  },
  methods: {
    initForm() {
      this.errors = {};
      this.redirectType = "none";
      this.form = {
        name: null,
        description: "",
        image: null,
        image_url: null,
        temp_path: null,
        type: "banners",
        item_id: null,
        category_id: null,
        has_custom_link: false,
        custom_link: null
      };
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Banner" : "Nuevo Banner";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.syncRedirectType();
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
    toggleRedirect(type) {
      this.redirectType = this.redirectType === type ? "none" : type;
    },
    syncRedirectType() {
      if (this.form.item_id) {
        this.redirectType = "item";
      } else if (this.form.category_id) {
        this.redirectType = "category";
      } else if (this.form.custom_link) {
        this.redirectType = "custom";
      } else {
        this.redirectType = "none";
      }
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
var _sfc_render$3 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-sm-6" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group banner-img", class: { "has-danger": _vm.errors.image } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Imagen "), _c("span", { staticClass: "text-danger" }), _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se requiere resoluciones 1024x720")])])]), _c("el-upload", { staticClass: "avatar-uploader", attrs: { "data": { "type": "promotions" }, "headers": _vm.headers, "action": `/${_vm.resource}/upload`, "show-file-list": false, "on-success": _vm.onSuccess } }, [_vm.form.image_url ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.image_url } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })]), _vm.errors.image ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.image[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12 col-sm-6" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group redirect-group" }, [_c("label", { staticClass: "control-label redirect-title" }, [_vm._v("Destino del banner")]), _c("p", { staticClass: "redirect-help" }, [_vm._v(" Elige a dónde lleva el banner. Solo puedes asignar un destino. ")]), _c("div", { staticClass: "redirect-segment" }, [_c("button", { staticClass: "redirect-segment__btn", class: { active: _vm.redirectType === "item" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.toggleRedirect("item");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })]), _c("span", [_vm._v("Producto")])]), _c("button", { staticClass: "redirect-segment__btn", class: { active: _vm.redirectType === "category" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.toggleRedirect("category");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-category", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 4h6v6h-6l0 -6" } }), _c("path", { attrs: { "d": "M14 4h6v6h-6l0 -6" } }), _c("path", { attrs: { "d": "M4 14h6v6h-6l0 -6" } }), _c("path", { attrs: { "d": "M14 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" } })]), _c("span", [_vm._v("Categoría")])]), _c("button", { staticClass: "redirect-segment__btn", class: { active: _vm.redirectType === "custom" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.toggleRedirect("custom");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-link", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 15l6 -6" } }), _c("path", { attrs: { "d": "M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" } }), _c("path", { attrs: { "d": "M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" } })]), _c("span", [_vm._v("Enlace")])])])])]), _vm.redirectType === "item" ? _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Producto")]), _c("el-select", { staticClass: "w-100", attrs: { "dusk": "item_id", "placeholder": "Seleccione producto", "clearable": "", "filterable": "" }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.redirectType === "category" ? _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.category_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Categoría")]), _c("el-select", { staticClass: "w-100", attrs: { "placeholder": "Seleccione categoría", "clearable": "", "filterable": "" }, model: { value: _vm.form.category_id, callback: function($$v) {
    _vm.$set(_vm.form, "category_id", $$v);
  }, expression: "form.category_id" } }, _vm._l(_vm.categories, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1), _vm.errors.category_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.category_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.redirectType === "custom" ? _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.custom_link } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Pega la URL de destino")]), _c("el-input", { attrs: { "placeholder": "https://..." }, model: { value: _vm.form.custom_link, callback: function($$v) {
    _vm.$set(_vm.form, "custom_link", $$v);
  }, expression: "form.custom_link" } }), _vm.errors.custom_link ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.custom_link[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-12" }, [_vm.redirectType === "none" ? _c("div", { staticClass: "redirect-hint" }, [_c("i", { staticClass: "el-icon-warning-outline" }), _c("span", [_vm._v("No has seleccionado un destino. Si continúas, el registro se guardará sin un enlace asociado.")])]) : _vm._e()])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  "399b6e0a",
  null,
  null
);
const PromotionsForm = __component__$3.exports;
const _sfc_main$2 = {
  // mixins: [serviceNumber],
  props: ["showDialog", "recordId", "external"],
  data() {
    return {
      items: [],
      categories: [],
      headers: headers_token,
      loading_submit: false,
      titleDialog: null,
      resource: "promotions-list",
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
    this.$http.get(`/promotions/tables`).then((response) => {
      this.items = response.data.items;
      this.categories = response.data.categories || [];
    });
  },
  computed: {},
  watch: {
    "form.item_id"(value) {
      if (value) {
        this.form.category_id = null;
        this.form.custom_link = null;
      }
    },
    "form.category_id"(value) {
      if (value) {
        this.form.item_id = null;
        this.form.custom_link = null;
      }
    },
    "form.custom_link"(value) {
      if (value) {
        this.form.item_id = null;
        this.form.category_id = null;
      }
    }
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
        type: "promotions",
        item_id: null,
        category_id: null,
        custom_link: null
      };
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Promoción" : "Nueva Promoción";
      if (this.recordId) {
        this.$http.get(`/promotions/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.normalizeRedirects();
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
    normalizeRedirects() {
      if (this.form.item_id) {
        this.form.category_id = null;
        this.form.custom_link = null;
      } else if (this.form.category_id) {
        this.form.item_id = null;
        this.form.custom_link = null;
      } else if (this.form.custom_link) {
        this.form.item_id = null;
        this.form.category_id = null;
      }
    },
    clearItem() {
      this.form.item_id = null;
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
var _sfc_render$2 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripcion")]), _c("el-input", { model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)])]), _c("br"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.image } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Imagen "), _c("span", { staticClass: "text-danger" }), _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se requiere resoluciones 1024x720")])])]), _c("el-upload", { staticClass: "avatar-uploader", attrs: { "data": { "type": "promotions" }, "headers": _vm.headers, "action": `/promotions/upload`, "show-file-list": false, "on-success": _vm.onSuccess } }, [_vm.form.image_url ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.image_url } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })]), _vm.errors.image ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.image[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link a Producto")]), _c("div", { staticClass: "d-flex align-items-center" }, [_c("el-select", { staticClass: "flex-grow-1", attrs: { "dusk": "item_id", "clearable": "" }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _c("el-button", { staticClass: "ms-2", attrs: { "type": "danger", "icon": "el-icon-close", "size": "mini" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clearItem.apply(null, arguments);
  } } })], 1), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()])])]), _c("br"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.category_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link a Categoría")]), _c("el-select", { attrs: { "placeholder": "Seleccione categoría", "clearable": "" }, model: { value: _vm.form.category_id, callback: function($$v) {
    _vm.$set(_vm.form, "category_id", $$v);
  }, expression: "form.category_id" } }, _vm._l(_vm.categories, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1), _vm.errors.category_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.category_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.custom_link } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link Personalizado")]), _c("el-input", { attrs: { "placeholder": "https://..." }, model: { value: _vm.form.custom_link, callback: function($$v) {
    _vm.$set(_vm.form, "custom_link", $$v);
  }, expression: "form.custom_link" } }), _vm.errors.custom_link ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.custom_link[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const PromotionsListForm = __component__$2.exports;
const _sfc_main$1 = {
  props: {
    productType: {
      type: String,
      required: false,
      default: ""
    },
    resource: String,
    applyFilter: {
      type: Boolean,
      default: true,
      required: false
    },
    pharmacy: Boolean,
    restaurant: Boolean,
    ecommerce: Boolean,
    promotionType: String
  },
  data() {
    return {
      search: {
        column: null,
        value: null,
        list_value: "all"
      },
      columns: [],
      records: [],
      pagination: {},
      isVisible: false,
      loading_submit: false,
      fromPharmacy: false,
      fromRestaurant: false,
      fromEcommerce: false,
      list_columns: {
        all: "Todos",
        visible: "Visibles",
        hidden: "Ocultos"
      }
    };
  },
  created() {
    if (this.pharmacy !== void 0 && this.pharmacy === true) {
      this.fromPharmacy = true;
    }
    if (this.ecommerce !== void 0 && this.ecommerce === true) {
      this.fromEcommerce = true;
    }
    if (this.restaurant !== void 0 && this.restaurant === true) {
      this.fromRestaurant = true;
    }
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
    this.$root.$refs.DataTable = this;
  },
  async mounted() {
    let column_resource = _.split(this.resource, "/");
    await this.$http.get(`/${_.head(column_resource)}/columns`).then((response) => {
      this.columns = response.data;
      this.search.column = _.head(Object.keys(this.columns));
    });
    await this.getRecords();
  },
  methods: {
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    getRecords() {
      this.loading_submit = true;
      let resource = this.resource;
      if (this.promotionType == "banners") {
        resource = this.resource;
      } else if (this.promotionType == "promotions") {
        resource = "promotions-list";
      } else if (this.promotionType == "spots") {
        resource = "spot-list";
      }
      return this.$http.get(`/${resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(
          response.data.meta.per_page
        );
      }).catch((error) => {
      }).then(() => {
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      if (this.productType == "ZZ") {
        this.search.type = "ZZ";
      }
      if (this.productType == "PRODUCTS") {
        this.search.type = this.productType;
      }
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        isPharmacy: this.fromPharmacy,
        isRestaurant: this.fromRestaurant,
        isEcommerce: this.fromEcommerce,
        ...this.search
      });
    },
    changeClearInput() {
      this.search.value = "";
      this.getRecords();
    },
    getSearch() {
      return this.search;
    },
    async methodVisibleAllProduct() {
      let response = await this.$http.post(`/${this.resource}/visibleMassive`, {
        resource: this.fromRestaurant ? "restaurant" : "ecommerce"
      });
      console.log(response);
      if (response.status === 200) {
        this.$message.success(response.data.message);
        this.getRecords();
      } else {
        this.$message.error(response.data.message);
      }
    }
  }
};
var _sfc_render$1 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index) });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])])]);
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
const DataTable = __component__$1.exports;
const _sfc_main = {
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
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        });
      }
    },
    submit() {
      this.loading_submit = true;
      this.errors = {};
      const url = this.recordId ? `/${this.resource}/${this.recordId}` : `/${this.resource}`;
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
var _sfc_render = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-sm-6" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group banner-img", class: { "has-danger": _vm.errors.image } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Imagen "), _c("span", { staticClass: "text-danger" }), _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se requiere resoluciones 645x165")])])]), _c("el-upload", { staticClass: "avatar-uploader", attrs: { "data": { "type": "spots" }, "headers": _vm.headers, "action": `/promotions/upload`, "show-file-list": false, "on-success": _vm.onSuccess } }, [_vm.form.image_url ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.image_url } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })]), _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se permiten imágenes en formato "), _c("strong", [_vm._v("JPG, PNG y GIF")]), _vm._v(". Estas se mostrarán en la parte inferior de la tienda.")])]), _vm.errors.image ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.image[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12 col-sm-6" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { attrs: { "placeholder": "Ingrese el nombre del anuncio" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.spot_url } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Enlace del anuncio "), _c("el-tooltip", { attrs: { "content": "Puedes colocar un enlace o link que será el destino del anuncio publicitario al hacer clic.", "placement": "top", "effect": "dark" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "placeholder": "Ingrese la URL del anuncio" }, model: { value: _vm.form.spot_url, callback: function($$v) {
    _vm.$set(_vm.form, "spot_url", $$v);
  }, expression: "form.spot_url" } }), _vm.errors.spot_url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.spot_url[0]) } }) : _vm._e()], 1)])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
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
const SpotListForm = __component__.exports;
export {
  DataTable as D,
  PromotionsForm as P,
  SpotListForm as S,
  PromotionsListForm as a
};
