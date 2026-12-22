import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["id"],
  components: {},
  data() {
    return {
      resource: "machine-type-production",
      title: "Nuevo tipo de maquina",
      showDialog: false,
      showDialogNewPerson: false,
      showDialogOptions: false,
      loading_submit: false,
      errors: {},
      form: {},
      aux_supplier_id: null,
      mill_types: [],
      unit_types: [],
      currency_types: [],
      suppliers: [],
      establishment: {},
      currency_type: {},
      mill_method_types: [],
      payment_destinations: [],
      mill_reasons: [],
      millNewId: null
    };
  },
  mounted() {
    this.initForm();
  },
  methods: {
    showAddItemModal() {
      this.showDialog = true;
    },
    isUpdate() {
      this.title = "Nuevo tipo de maquina";
      if (this.id) {
        this.$http.get(`/${this.resource}/record/${this.id}`).then((response) => {
          this.title = "Editar tipo de maquina";
          this.form = response.data;
        });
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: this.id,
        name: null,
        description: null,
        active: false
      };
      this.isUpdate();
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/create`, this.form).then((response) => {
        if (response.data.success) {
          this.initForm();
          this.$message.success(response.data.message);
          this.onClose();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    onClose() {
      this.$emit("update:visible", false);
      window.location.href = "/machine-type-production";
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/machine-type-production" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-factory-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-12l5 4v-4l5 4h4" } }), _c("path", { attrs: { "d": "M19 21v-8l-1.436 -9.574a.5 .5 0 0 0 -.495 -.426h-1.145a.5 .5 0 0 0 -.494 .418l-1.43 8.582" } }), _c("path", { attrs: { "d": "M9 17h1" } }), _c("path", { attrs: { "d": "M14 17h1" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" " + _vm._s(_vm.title) + " ")])])])]), _c("div", { staticClass: "card tab-content tab-content-default row-new mb-0 pt-2 pt-md-0" }, [_c("div", { staticClass: "invoice p-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-sm-6 col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre ")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-6 col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Descripcion ")]), _c("el-input", { model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-6 col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.active } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Activo ")]), _c("br"), _c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } }), _vm.errors.active ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.active[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "form-actions d-flex justify-content-between mt-4" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.onClose();
  } } }, [_vm._v(" Cancelar ")]), _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v(" " + _vm._s(_vm.id ? "Actualizar" : "Guardar") + " ")])], 1)])])])]);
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
const form_type = __component__.exports;
export {
  form_type as default
};
