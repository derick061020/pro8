import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main$1 = {
  props: {
    visible: {
      type: Boolean,
      required: true,
      default: false
    }
    /*
    parent_offices: {
        type: Array,
        required: false,
        default: [],
    }*/
    /*
    office: {
        type: Object,
        required: false,
        default: {},
    },
    */
  },
  computed: {
    ...mapState([
      "offices",
      "office",
      "workers"
    ]),
    OfficeNotNull: function() {
      return this.office !== null;
    },
    hasParent: function() {
      return this.office !== void 0 && this.office.parent !== void 0 && this.office.parent.id > 0;
    }
  },
  created() {
    this.loadWorkers();
  },
  mounted() {
  },
  data() {
    return {
      form: {
        color: "#fff"
      },
      title: "",
      errors: {},
      loading: false,
      basePath: "/documentary-procedure/offices",
      predefineColors: [
        "#ff4500",
        "#ff8c00",
        "#ffd700",
        "#90ee90",
        "#00ced1",
        "#1e90ff",
        "#c71585"
      ]
    };
  },
  methods: {
    ...mapActions([
      "loadWorkers"
    ]),
    onUpdate() {
      this.loading = true;
      this.$http.put(`${this.basePath}/${this.office.id}/update`, this.form).then((response) => {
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
      if (this.office && this.office.id) {
        this.onUpdate();
      } else {
        this.onStore();
      }
    },
    onClose() {
      this.$emit("update:visible", false);
      this.$store.commit("setOffice", {});
    },
    onCreate() {
      this.color = null;
      if (this.office && this.office.id) {
        this.form = this.office;
        if (!Array.isArray(this.form.users)) {
          this.$set(this.form, "users", []);
        }
        this.title = "Editar Etapa";
      } else {
        this.title = "Crear Etapa";
        this.form = {
          active: true,
          users: []
        };
      }
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.OfficeNotNull ? _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible, "close-on-click-modal": false, "close-on-press-escape": false }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body row" }, [_c("div", { staticClass: "form-group col-md-12" }, [_c("label", { staticClass: "control-label", attrs: { "for": "name" } }, [_vm._v(" Nombre de la etapa ")]), _c("el-input", { class: { "is-invalid": _vm.errors.name }, attrs: { "id": "name", "type": "text" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.name[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "form-group col-md-12" }, [_c("label", { staticClass: "control-label", attrs: { "for": "description" } }, [_vm._v("Descripción")]), _c("el-input", { class: { "is-invalid": _vm.errors.description }, attrs: { "id": "description", "type": "text" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.description[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "form-group col-md-3" }, [_c("label", { attrs: { "for": "color" } }, [_vm._v(" Color de fondo"), _c("br")]), _c("el-color-picker", { attrs: { "id": "color", "color-format": "hex", "predefine": _vm.predefineColors, "size": "medium" }, model: { value: _vm.form.color, callback: function($$v) {
    _vm.$set(_vm.form, "color", $$v);
  }, expression: "form.color" } }), _vm.errors.color ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.color[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "form-group col-md-3" }, [_c("label", { staticClass: "badge", style: "background-color:" + _vm.form.color + ";font-size: 12px;" }, [_vm._v(" Texto de prueba")])]), _c("div", { staticClass: "form-group col-md-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Usuarios asignados ")]), _c("el-select", { attrs: { "multiple": "", "filterable": "", "clearable": "", "placeholder": "Usuarios que pueden ver los expedientes de esta etapa" }, model: { value: _vm.form.users, callback: function($$v) {
    _vm.$set(_vm.form, "users", $$v);
  }, expression: "form.users" } }, _vm._l(_vm.workers, function(worker) {
    return _c("el-option", { key: worker.id, attrs: { "label": worker.name, "value": worker.id } });
  }), 1), _vm.errors.users ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.users[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "form-group col-md-6" }, [_c("label", [_vm._v("Activo")]), _c("el-switch", { model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } })], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "disabled": _vm.loading, "loading": _vm.loading, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]) : _vm._e();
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
    etapas: {
      type: Array,
      required: true
    },
    configuration: {},
    users: {
      type: Array,
      required: false
    }
  },
  components: {
    ModalAddEdit
  },
  computed: {
    ...mapState([
      "workers",
      "offices",
      "config"
    ])
  },
  data() {
    return {
      items: [],
      office: null,
      openModalAddEdit: false,
      loading: false,
      filter: {
        name: ""
      },
      basePath: "/documentary-procedure/offices",
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  created() {
    this.$store.commit("setOffices", this.etapas);
    this.$store.commit("setConfiguration", this.configuration);
    this.$store.commit("setWorkers", this.users);
    this.loadConfiguration();
    this.loadWorkers();
    this.loadOffices();
    this.items = this.offices;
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
    ...mapActions([
      "loadWorkers",
      "loadConfiguration",
      "loadOffices"
    ]),
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      this.showLeftShadow = scrollLeft > 1;
      this.showRightShadow = scrollRight > 1;
    },
    WorkAssociated(item) {
      if (item === void 0 || item === null)
        return "";
      if (item.user === void 0 || item.user === null)
        return "";
      return item.user.name;
    },
    onFilter() {
      this.loading = true;
      const params = this.filter;
      this.$http.get(this.basePath, { params }).then((response) => {
        let item = response.data.data;
        console.error(item);
        this.$store.commit("setOffices", item);
        this.items = this.offices;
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
          this.onFilter();
        }).catch((error) => {
          this.axiosError(error);
        });
      }).catch();
    },
    onCreate() {
      this.$store.commit("setOffice", {});
      this.openModalAddEdit = true;
    },
    onEdit(item) {
      this.$store.commit("setOffice", item);
      this.openModalAddEdit = true;
    },
    onUpdateItem(data) {
      this.onFilter();
    },
    onAddItem(data) {
      this.onFilter();
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/documentary-procedure/offices" } }, [_c("svg", { staticClass: "feather feather-folder", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.onCreate } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-4 mb-3" }, [_c("form", { staticClass: "form-group", on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onFilter.apply(null, arguments);
  } } }, [_c("div", { staticClass: "input-group mb-3" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.filter.name, expression: "filter.name" }], staticClass: "form-control form-control-default", attrs: { "placeholder": "Filtrar por nombre", "type": "text" }, domProps: { "value": _vm.filter.name }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.filter, "name", $event.target.value);
  } } }), _vm._m(1)])])])]), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", _vm._l(_vm.items, function(item, index) {
    return _c("tr", { key: item.id, style: item.color ? { "--bs-table-bg": item.color, "background-color": item.color } : {} }, [_c("td", [_vm._v(_vm._s(item.name))]), _c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-start" }, [item.active ? _c("span", [_vm._v("Si")]) : _c("span", [_vm._v("No")])]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info me-1 btn-shad", attrs: { "disabled": _vm.loading }, on: { "click": function($event) {
      return _vm.onEdit(item);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])])]);
  }), 0)])])])])]), _c("ModalAddEdit", { attrs: { "visible": _vm.openModalAddEdit }, on: { "update:visible": function($event) {
    _vm.openModalAddEdit = $event;
  }, "onAddItem": _vm.onFilter, "onUpdateItem": _vm.onUpdateItem } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("REGISTRO DE ETAPAS")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "input-group-append" }, [_c("button", { staticClass: "btn btn-search-default btn-outline-secondary", staticStyle: { "border-color": "#CED4DA" }, attrs: { "type": "submit" } }, [_c("i", { staticClass: "fa fa-search" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Etapa")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Activo")]), _c("th")])]);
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
const Offices = __component__.exports;
export {
  Offices as default
};
