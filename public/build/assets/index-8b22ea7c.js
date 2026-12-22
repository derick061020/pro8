import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const index_vue_vue_type_style_index_0_scoped_7904d5f2_lang = "";
const _sfc_main = {
  data() {
    return {
      headers: headers_token,
      loading_submit: false,
      resource: "ecommerce",
      errors: {},
      form: {}
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        let data = response.data.data;
        this.form.id = data.id;
        this.form.logo_store = data.logo;
      }
    });
  },
  methods: {
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.form[response.type] = response.name;
      } else {
        this.$message({ message: "Error al subir el archivo", type: "error" });
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        logo_store: null
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/configuration_culqui`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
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
    submit_paypal() {
    },
    errorUpload(error) {
      this.$message({ message: "Error al subir el archivo", type: "error" });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-6 col-md-12" }, [_c("div", { staticClass: "card card-config" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.token_public_culqui } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Logo")]), _c("el-input", { attrs: { "readonly": true }, model: { value: _vm.form.logo_store, callback: function($$v) {
    _vm.$set(_vm.form, "logo_store", $$v);
  }, expression: "form.logo_store" } }, [_c("el-upload", { attrs: { "slot": "append", "headers": _vm.headers, "data": { "type": "logo_store" }, "action": "/ecommerce/uploads", "show-file-list": false, "on-success": _vm.successUpload, "on-error": _vm.errorUpload }, slot: "append" }, [_c("el-button", { attrs: { "type": "primary", "icon": "el-icon-upload" } }, [_vm._v("Subir Logo")])], 1)], 1), _vm._m(1)], 1)])])]), _c("div", { staticClass: "form-actions text-end float-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Logo")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se recomienda resoluciones 700x300")])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "7904d5f2",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
