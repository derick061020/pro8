import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: {
    visible: {
      type: Boolean,
      required: true,
      default: false
    },
    rate: {
      type: Object,
      required: false,
      default: {}
    },
    establishments: {
      type: Array,
      required: true
    },
    userType: {
      type: String,
      required: true
    },
    establishmentId: {
      type: Number,
      required: true
    }
  },
  data() {
    return {
      form: {},
      title: "",
      errors: {},
      loading: false
    };
  },
  methods: {
    onUpdate() {
      this.loading = true;
      this.$http.put(`/hotels/categories/${this.rate.id}/update`, this.form).then((response) => {
        this.$emit("onUpdateItem", response.data.data);
        this.onClose();
      }).finally(() => {
        this.loading = false;
        this.errors = {};
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    onStore() {
      this.loading = true;
      this.$http.post("/hotels/categories/store", this.form).then((response) => {
        this.$emit("onAddItem", response.data.data);
        this.onClose();
      }).finally(() => {
        this.loading = false;
        this.errors = {};
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    onSubmit() {
      if (this.rate) {
        this.onUpdate();
      } else {
        this.onStore();
      }
    },
    onClose() {
      this.$emit("update:visible", false);
    },
    onCreate() {
      if (this.rate) {
        this.form = this.rate;
        this.title = "Editar categoría";
      } else {
        this.title = "Crear categoría";
        this.form = {
          active: true,
          establishment_id: this.establishmentId
        };
      }
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible, "width": "400px" }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "description" } }, [_vm._v("Descripción")]), _c("el-input", { class: { "is-invalid": _vm.errors.description }, attrs: { "type": "text", "id": "description" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.description[0]) + " ")]) : _vm._e()], 1), _vm.userType === "admin" ? _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "establishment" } }, [_vm._v("Sucursal")]), _c("el-select", { class: { "is-invalid": _vm.errors.establishment_id }, attrs: { "type": "text", "id": "establishment" }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(item) {
    return _c("el-option", { key: item.id, attrs: { "value": item.id, "label": item.description } }, [_vm._v(" " + _vm._s(item.description) + " ")]);
  }), 1), _vm.errors.establishment_id ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.establishment_id[0]) + " ")]) : _vm._e()], 1) : _vm._e(), _c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Mostrar categoría")]), _c("el-switch", { model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } })], 1), _c("div", { staticClass: "row text-center" }, [_c("div", { staticClass: "col-6" }, [_c("el-button", { staticClass: "btn-block second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar")])], 1), _c("div", { staticClass: "col-6" }, [_c("el-button", { staticClass: "btn-block", attrs: { "native-type": "submit", "disabled": _vm.loading, "type": "primary", "loading": _vm.loading } }, [_vm._v("Guardar")])], 1)])])])]);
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
const ModalAddEdit = __component__$1.exports;
const _sfc_main = {
  props: {
    categories: {
      type: Object,
      required: true
    },
    establishments: {
      type: Array,
      required: true
    },
    userType: {
      type: String,
      required: true
    },
    establishmentId: {
      type: Number,
      required: true
    }
  },
  components: {
    ModalAddEdit
  },
  data() {
    return {
      items: [],
      rate: null,
      openModalAddEdit: false,
      loading: false,
      filter: {
        establishment_id: "",
        page: 1
      },
      paginator: {
        size: 1,
        total: 1,
        per_page: 1
      }
    };
  },
  mounted() {
    this.items = this.categories.data;
    this.paginator.size = this.categories.last_page;
    this.paginator.total = this.categories.total;
    this.paginator.per_page = this.categories.per_page;
    this.filter.establishment_id = this.establishmentId;
  },
  methods: {
    onDelete(item) {
      this.$confirm(`¿estás seguro de eliminar al elemento ${item.description}?`, "Atención", {
        confirmButtonText: "Si, continuar",
        cancelButtonText: "No, cerrar",
        type: "warning"
      }).then(() => {
        this.$http.delete(`/hotels/categories/${item.id}/delete`).then((response) => {
          this.$message({
            type: "success",
            message: response.data.message
          });
          this.items = this.items.filter((i) => i.id !== item.id);
        }).catch((error) => {
          this.axiosError(error);
        });
      }).catch();
    },
    onEdit(item) {
      this.rate = { ...item };
      this.openModalAddEdit = true;
    },
    onUpdateItem(data) {
      this.onFilter();
    },
    onAddItem(data) {
      this.onFilter();
    },
    onCreateRate() {
      this.rate = null;
      this.openModalAddEdit = true;
    },
    onFilter() {
      this.loading = true;
      const params = this.filter;
      this.$http.get("/hotels/categories", { params }).then((response) => {
        this.items = response.data.categories.data;
        this.paginator.size = response.data.categories.last_page;
        this.paginator.total = response.data.categories.total;
        this.paginator.per_page = response.data.categories.per_page;
      }).finally(() => {
        this.loading = false;
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/categories" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-skyscraper", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.onCreateRate } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_vm.userType === "admin" ? _c("div", { staticClass: "col-12 col-md-3 mb-3" }, [_c("div", { staticClass: "form-group" }, [_c("select", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.establishment_id, expression: "filter.establishment_id" }], staticClass: "form-control form-control-default", on: { "change": [function($event) {
    var $$selectedVal = Array.prototype.filter.call($event.target.options, function(o) {
      return o.selected;
    }).map(function(o) {
      var val = "_value" in o ? o._value : o.value;
      return val;
    });
    _vm.$set(_vm.filter, "establishment_id", $event.target.multiple ? $$selectedVal : $$selectedVal[0]);
  }, _vm.onFilter] } }, [_c("option", { attrs: { "value": "" } }, [_vm._v("Todos")]), _vm._l(_vm.establishments, function(item) {
    return _c("option", { key: item.id, domProps: { "value": item.id } }, [_vm._v(" " + _vm._s(item.description) + " ")]);
  })], 2)])]) : _vm._e()]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.items, function(item, index) {
    return _c("tr", { key: item.id }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-end" }, [item.active ? _c("span", [_vm._v("Si")]) : _c("span", [_vm._v("No")])]), _c("td", [_vm._v(_vm._s(item.establishment_name))]), _c("td", { staticClass: "text-end" }, [_c("el-button", { staticClass: "me-2 btn-info btn btn-sm", attrs: { "type": "info" }, on: { "click": function($event) {
      return _vm.onEdit(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("el-button", { staticClass: "btn btn-sm", attrs: { "type": "danger" }, on: { "click": function($event) {
      return _vm.onDelete(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])], 1)]);
  }), 0)])]), _c("div", { staticClass: "text-center" }, [_c("el-pagination", { attrs: { "page-size": _vm.paginator.per_page, "page-count": _vm.paginator.size, "layout": "prev, pager, next", "total": _vm.paginator.total, "current-page": _vm.filter.page }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.filter, "page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.filter, "page", $event);
  }, "current-change": _vm.onFilter } })], 1)])]), _c("ModalAddEdit", { attrs: { "visible": _vm.openModalAddEdit, "rate": _vm.rate, "establishments": _vm.establishments, "user-type": _vm.userType, "establishment-id": _vm.establishmentId }, on: { "update:visible": function($event) {
    _vm.openModalAddEdit = $event;
  }, "onAddItem": _vm.onAddItem, "onUpdateItem": _vm.onUpdateItem } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Registro de categorías")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Nombre")]), _c("th", { staticClass: "text-end" }, [_vm._v("Visible")]), _c("th", [_vm._v("Sucursal")]), _c("th")])]);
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
const List = __component__.exports;
export {
  List as default
};
