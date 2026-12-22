import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: {
    visible: {
      type: Boolean,
      required: true,
      default: false
    },
    document: {
      type: Object,
      required: false,
      default: {}
    }
  },
  data() {
    return {
      form: {},
      title: "",
      errors: {},
      loading: false,
      basePath: "/documentary-procedure/documents"
    };
  },
  methods: {
    onUpdate() {
      this.loading = true;
      this.$http.put(`${this.basePath}/${this.document.id}/update`, this.form).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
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
      this.$http.post(`${this.basePath}/store`, this.form).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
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
      if (this.document) {
        this.onUpdate();
      } else {
        this.onStore();
      }
    },
    onClose() {
      this.$emit("update:visible", false);
    },
    onCreate() {
      if (this.document) {
        this.form = this.document;
        this.title = "Editar tipo de documento";
      } else {
        this.title = "Crear tipo de documento";
        this.form = {
          active: true
        };
      }
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible, "width": "400px" }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "form-group" }, [_c("label", { attrs: { "for": "name" } }, [_vm._v("Nombre")]), _c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.form.name, expression: "form.name" }], staticClass: "form-control", class: { "is-invalid": _vm.errors.name }, attrs: { "type": "text", "id": "name" }, domProps: { "value": _vm.form.name }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.form, "name", $event.target.value);
  } } }), _vm.errors.name ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.name[0]) + " ")]) : _vm._e()]), _c("div", { staticClass: "form-group" }, [_c("label", { attrs: { "for": "description" } }, [_vm._v("Descripción")]), _c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.form.description, expression: "form.description" }], staticClass: "form-control", class: { "is-invalid": _vm.errors.description }, attrs: { "type": "text", "id": "description" }, domProps: { "value": _vm.form.description }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.form, "description", $event.target.value);
  } } }), _vm.errors.description ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.description[0]) + " ")]) : _vm._e()]), _c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Mostrar tipo de documento")]), _c("el-switch", { model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } })], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "native-type": "submit", "form": "dialog-form-" + _vm._uid, "disabled": _vm.loading, "type": "primary", "loading": _vm.loading } }, [_vm._v("Guardar")])], 1)]);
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
    documents: {
      type: Array,
      required: true
    }
  },
  components: {
    ModalAddEdit
  },
  data() {
    return {
      items: [],
      document: null,
      openModalAddEdit: false,
      loading: false,
      filter: {
        name: ""
      },
      basePath: "/documentary-procedure/documents"
    };
  },
  mounted() {
    this.items = this.documents;
  },
  methods: {
    onFilter() {
      this.loading = true;
      const params = this.filter;
      this.$http.get(this.basePath, { params }).then((response) => {
        this.items = response.data.data;
      }).finally(() => {
        this.loading = false;
      });
    },
    onDelete(item) {
      this.$confirm(
        `¿estás seguro de eliminar al elemento ${item.name}?`,
        "Atención",
        {
          confirmButtonText: "Si, continuar",
          cancelButtonText: "No, cerrar",
          type: "warning"
        }
      ).then(() => {
        this.$http.delete(`${this.basePath}/${item.id}/delete`).then((response) => {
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
      this.document = { ...item };
      this.openModalAddEdit = true;
    },
    onUpdateItem(data) {
      this.items = this.items.map((i) => {
        if (i.id === data.id) {
          return data;
        }
        return i;
      });
    },
    onAddItem(data) {
      this.items.unshift(data);
    },
    onCreate() {
      this.document = null;
      this.openModalAddEdit = true;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.onCreate } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])])]), _c("div", { staticClass: "card mb-0" }, [_vm._m(2), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-2 mb-3" }, [_c("form", { staticClass: "form-group", on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onFilter.apply(null, arguments);
  } } }, [_c("div", { staticClass: "input-group mb-3" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.name, expression: "filter.name" }], staticClass: "form-control", attrs: { "type": "text", "placeholder": "Filtrar por nombre" }, domProps: { "value": _vm.filter.name }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.filter, "name", $event.target.value);
  } } }), _vm._m(3)])])])]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(4), _c("tbody", _vm._l(_vm.items, function(item) {
    return _c("tr", { key: item.id, class: { "table-danger": !item.active } }, [_c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(item.id))]), _c("td", [_vm._v(_vm._s(item.name))]), _c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-center" }, [item.active ? _c("span", [_vm._v("Si")]) : _c("span", [_vm._v("No")])]), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button", "disabled": _vm.loading }, on: { "click": function($event) {
      return _vm.onEdit(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button", "disabled": _vm.loading }, on: { "click": function($event) {
      return _vm.onDelete(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])])]), _c("ModalAddEdit", { attrs: { "visible": _vm.openModalAddEdit, "document": _vm.document }, on: { "update:visible": function($event) {
    _vm.openModalAddEdit = $event;
  }, "onAddItem": _vm.onAddItem, "onUpdateItem": _vm.onUpdateItem } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("REGISTRO DE TIPOS DE DOCUMENTO")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Listado de tipos de documento")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "input-group-append" }, [_c("button", { staticClass: "btn btn-outline-secondary", staticStyle: { "border-color": "#ced4da" }, attrs: { "type": "submit" } }, [_c("i", { staticClass: "fa fa-search" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th"), _c("th", [_vm._v("Trámite")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Visible")]), _c("th")])]);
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
const Documents = __component__.exports;
export {
  Documents as default
};
