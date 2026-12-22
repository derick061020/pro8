import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
const _sfc_main$1 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "unit_types",
      errors: {},
      form: {},
      options: []
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        description: null,
        symbol: null,
        active: true
      };
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Unidad" : "Nueva Unidad";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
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
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código")]), _c("el-input", { attrs: { "readonly": _vm.recordId !== null }, model: { value: _vm.form.id, callback: function($$v) {
    _vm.$set(_vm.form, "id", $$v);
  }, expression: "form.id" } }), _vm.errors.id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.symbol } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Símbolo")]), _c("el-input", { model: { value: _vm.form.symbol, callback: function($$v) {
    _vm.$set(_vm.form, "symbol", $$v);
  }, expression: "form.symbol" } }), _vm.errors.symbol ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.symbol[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.active } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Activo")]), _c("div", { staticClass: "transfer-data-table pl-3 pt-3 pb-2" }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } }), _vm.errors.active ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.active[0]) } }) : _vm._e()], 1)])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const UnitTypesForm = __component__$1.exports;
const _sfc_main = {
  mixins: [deletable],
  props: ["typeUser"],
  components: { UnitTypesForm },
  data() {
    return {
      showDialog: false,
      resource: "unit_types",
      recordId: null,
      records: [],
      filter: { active: "1" },
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.getData();
  },
  mounted() {
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  methods: {
    isUnitInactive(row) {
      if (row && typeof row.active_value === "boolean")
        return !row.active_value;
      const value = row == null ? void 0 : row.active;
      return value === 0 || value === "0" || value === false;
    },
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      this.showLeftShadow = scrollLeft > 1;
      this.showRightShadow = scrollRight > 1;
    },
    getData() {
      this.$http.get(`/${this.resource}/records`, {
        params: this.filter
      }).then((response) => {
        this.records = response.data.data;
      });
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickActive(row) {
      this.$http.post(`/${this.resource}/active`, row).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
          row.active = !row.active;
        }
      }).catch((error) => {
        this.$message.error("Error al actualizar");
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row mb-3" }, [_c("div", { staticClass: "col-md-3" }, [_c("el-select", { attrs: { "placeholder": "Estado" }, on: { "change": _vm.getData }, model: { value: _vm.filter.active, callback: function($$v) {
    _vm.$set(_vm.filter, "active", $$v);
  }, expression: "filter.active" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "all" } }), _c("el-option", { attrs: { "label": "Activos", "value": "1" } }), _c("el-option", { attrs: { "label": "Inactivos", "value": "0" } })], 1)], 1), _vm._m(2)]), _c("div", { staticClass: "col-lg-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(3), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2, class: { disable_color: _vm.isUnitInactive(row) } }, [_c("td", [_vm._v(_vm._s(index2 + 1))]), _c("td", [_vm._v(_vm._s(row.id))]), _c("td", { staticClass: "text-center" }, [_c("el-switch", { on: { "change": function($event) {
      return _vm.clickActive(row);
    } }, model: { value: row.active, callback: function($$v) {
      _vm.$set(row, "active", $$v);
    }, expression: "row.active" } })], 1), _c("td", [_vm._v(_vm._s(row.description))]), _c("td", [_vm._v(_vm._s(row.symbol))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-2", attrs: { "title": "Editar", "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _vm.typeUser === "admin" ? [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "title": "Eliminar", "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])] : _vm._e()], 2)]);
  }), 0)])])])])]), _c("unit-types-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Listado de unidades ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-9 mt-2 mt-md-0" }, [_c("div", { staticClass: "d-flex align-items-center mb-0 h-100" }, [_c("i", { staticClass: "fa fa-info-circle me-1" }), _c("span", { staticStyle: { "line-height": "14px" } }, [_c("strong", [_vm._v("Antes de crear una unidad, verifica que no exista.")]), _vm._v(" Usa el filtro de la izquierda y selecciona "), _c("strong", [_vm._v("«Todos»")]), _vm._v(" para revisar también las unidades inactivas. ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Código")]), _c("th", { staticClass: "text-center" }, [_vm._v("Activo")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Símbolo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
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
const index = __component__.exports;
export {
  index as default
};
