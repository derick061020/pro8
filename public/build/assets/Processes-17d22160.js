import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: {
    visible: {
      type: Boolean,
      required: true,
      default: false
    },
    process: {
      type: Object,
      required: false,
      default: {}
    },
    stages: {
      type: Array,
      required: false,
      default: []
    },
    requirements: {
      type: Array,
      required: false,
      default: []
    }
  },
  data() {
    return {
      activeName: "first",
      titles: ["Etapas", "Seleccionadas"],
      titles_requirements: ["Requisitos", "Seleccionadas"],
      form: {},
      title: "",
      errors: {},
      loading: false,
      basePath: "/documentary-procedure/processes"
    };
  },
  methods: {
    onUpdate() {
      this.loading = true;
      this.$http.put(`${this.basePath}/${this.process.id}/update`, this.form).then((response) => {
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
      if (this.process) {
        this.onUpdate();
      } else {
        this.onStore();
      }
    },
    onClose() {
      this.tabActive = "first";
      this.$emit("update:visible", false);
    },
    onCreate() {
      this.tabActive = "first";
      if (this.process) {
        this.form = this.process;
        this.title = "Editar trámite";
      } else {
        this.title = "Crear trámite";
        this.form = {
          active: true
        };
      }
    }
  },
  computed: {
    stagesData: function() {
      let data = [];
      this.stages.forEach(
        (val, index) => {
          data.push({
            value: val.id,
            desc: val.selector_name,
            label: val.selector_name,
            disabled: !val.active
          });
        }
      );
      return data;
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Datos del tramite")]), _c("div", { staticClass: "form-body row" }, [_c("div", { staticClass: "col-md-12 form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "name" } }, [_vm._v("Nombre del trámite")]), _c("el-input", { class: { "is-invalid": _vm.errors.name }, attrs: { "id": "name", "type": "text" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.name[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "col-md-6 form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "description" } }, [_vm._v("Descripción del trámite")]), _c("el-input", { class: { "is-invalid": _vm.errors.description }, attrs: { "id": "description", "type": "text" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.description[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_interest } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Precio ")]), _c("el-input-number", { class: { "is-invalid": _vm.errors.price }, attrs: { "controls": false, "min": 0, "precision": 2 }, model: { value: _vm.form.price, callback: function($$v) {
    _vm.$set(_vm.form, "price", $$v);
  }, expression: "form.price" } }), _vm.errors.description ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.description[0]) + " ")]) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 form-group" }, [_c("label", [_vm._v("Activo")]), _c("el-switch", { model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } })], 1)])]), _c("el-tab-pane", { attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v(" Requisitos ")]), _c("div", { staticClass: "form-body row" }, [_c("div", { staticClass: "form-group col-sm-12 col-md-12", class: { "has-danger": _vm.errors.created_at } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Requisitos ")]), _c("el-select", { attrs: { "clearable": "", "filterable": "", "multiple": true, "placeholder": "Requisitos" }, model: { value: _vm.form.requirements_id, callback: function($$v) {
    _vm.$set(_vm.form, "requirements_id", $$v);
  }, expression: "form.requirements_id" } }, _vm._l(_vm.requirements, function(of) {
    return _c("el-option", { key: of.id, attrs: { "label": of.name, "value": of.id } });
  }), 1)], 1)])])], 1)], 1), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar ")]), _c("el-button", { attrs: { "disabled": _vm.loading, "loading": _vm.loading, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]);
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
    processes: {
      type: Array,
      required: true
    },
    stages: {
      type: Array,
      required: true
    },
    requirements: {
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
      process: null,
      openModalAddEdit: false,
      loading: false,
      filter: {
        name: ""
      },
      basePath: "/documentary-procedure/processes",
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  mounted() {
    this.items = this.processes;
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  methods: {
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      this.showLeftShadow = scrollLeft > 1;
      this.showRightShadow = scrollRight > 1;
    },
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
          if (response.data.success === false) {
            this.$message.error(response.data.message);
            return;
          }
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
      this.process = { ...item };
      this.openModalAddEdit = true;
    },
    onUpdateItem(data) {
      this.items = this.items.map((i) => {
        if (i.id === data.id) {
          return data;
        }
        return i;
      });
      this.onFilter();
    },
    onAddItem(data) {
      this.items.unshift(data);
    },
    onCreate() {
      this.process = null;
      this.openModalAddEdit = true;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/documentary-procedure/processes" } }, [_c("svg", { staticClass: "feather feather-folder", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.onCreate } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-2 mb-3" }, [_c("form", { staticClass: "form-group", on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onFilter.apply(null, arguments);
  } } }, [_c("div", { staticClass: "input-group mb-3" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.name, expression: "filter.name" }], staticClass: "form-control form-control-default", attrs: { "placeholder": "Filtrar por nombre", "type": "text" }, domProps: { "value": _vm.filter.name }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.filter, "name", $event.target.value);
  } } }), _vm._m(1)])])])]), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", _vm._l(_vm.items, function(item, index) {
    return _c("tr", { key: item.id, class: { "table-danger": !item.active } }, [_c("td", [item.requirements && item.requirements.length > 0 ? _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Requisitos: "), _vm._l(item.requirements, function(requirement) {
      return _c("ul", [_c("li", [_vm._v(" " + _vm._s(requirement.requirement_name) + " ")])]);
    })], 2), _c("i", { staticClass: "fa fa-info-circle" })]) : _vm._e(), _vm._v(" " + _vm._s(item.name) + " ")], 1), _c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-start" }, [item.active ? _c("span", [_vm._v("Si")]) : _c("span", [_vm._v("No")])]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(item.price))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info me-1 btn-shad", attrs: { "disabled": _vm.loading }, on: { "click": function($event) {
      return _vm.onEdit(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "disabled": _vm.loading }, on: { "click": function($event) {
      return _vm.onDelete(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])])])]), _c("ModalAddEdit", { attrs: { "process": _vm.process, "requirements": _vm.requirements, "stages": _vm.stages, "visible": _vm.openModalAddEdit }, on: { "update:visible": function($event) {
    _vm.openModalAddEdit = $event;
  }, "onAddItem": _vm.onAddItem, "onUpdateItem": _vm.onUpdateItem } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("TIPOS DE TRÁMITES")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "input-group-append" }, [_c("button", { staticClass: "btn btn-search-default btn-outline-secondary", staticStyle: { "border-color": "#CED4DA" }, attrs: { "type": "submit" } }, [_c("i", { staticClass: "fa fa-search" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Trámite")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Activo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Precio")]), _c("th")])]);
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
const Processes = __component__.exports;
export {
  Processes as default
};
