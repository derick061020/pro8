import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "external"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "card_brands",
      errors: {},
      form: {}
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
        is_update: false
      };
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Tarjeta" : "Nueva Tarjeta";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data;
          this.form.is_update = true;
        });
      }
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          if (this.external) {
            this.$eventHub.$emit("reloadDataCardBrands", response.data.id);
          } else {
            this.$eventHub.$emit("reloadData");
          }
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
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código")]), _c("el-input", { attrs: { "readonly": _vm.recordId != null, "maxlength": 2 }, model: { value: _vm.form.id, callback: function($$v) {
    _vm.$set(_vm.form, "id", $$v);
  }, expression: "form.id" } }), _vm.errors.id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const CardBrandsForm = __component__.exports;
export {
  CardBrandsForm as C
};
