import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main$1 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "agents",
      form: {},
      loading: false
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.loading_submit = false;
      this.errors = {};
      this.form = {
        id: null,
        name: null,
        internal_id: null,
        email: null,
        telephone: null
      };
    },
    create() {
      this.setTitle();
      this.getRecord();
    },
    getRecord() {
      if (this.recordId) {
        this.loading = true;
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        }).then(() => {
          this.loading = false;
        });
      }
    },
    setTitle() {
      this.titleDialog = this.recordId ? "Actualizar agente" : "Registrar agente";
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
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.internal_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código")]), _c("el-input", { model: { value: _vm.form.internal_id, callback: function($$v) {
    _vm.$set(_vm.form, "internal_id", $$v);
  }, expression: "form.internal_id" } }), _vm.errors.internal_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.internal_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico")]), _c("el-input", { model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.telephone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { model: { value: _vm.form.telephone, callback: function($$v) {
    _vm.$set(_vm.form, "telephone", $$v);
  }, expression: "form.telephone" } }), _vm.errors.telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.telephone[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const AgentsForm = __component__$1.exports;
const _sfc_main = {
  mixins: [deletable],
  props: ["typeUser"],
  components: { AgentsForm, DataTable },
  data() {
    return {
      showDialog: false,
      showImportDialog: false,
      showWarehousesDetail: false,
      resource: "agents",
      recordId: null
    };
  },
  created() {
  },
  methods: {
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index2))]), _c("td", [_vm._v(_vm._s(row.internal_id))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.email))]), _c("td", [_vm._v(_vm._s(row.telephone))]), _c("td", { staticClass: "text-end" }, [_vm.typeUser === "admin" ? [_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad ms-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])] : _vm._e()], 2)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading", "width": "100%" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Código")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Correo")]), _c("th", [_vm._v("Teléfono")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])]), _c("tr")])], 1), _c("agents-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Agentes")])])]);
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
