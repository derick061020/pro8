import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      loading_submit: false,
      resource: "offline-configurations",
      errors: {},
      form: {}
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "")
        this.form = response.data.data;
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        is_client: false,
        token_server: null,
        url_server: null
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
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
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Activar modo offline")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.is_client } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.is_client, callback: function($$v) {
    _vm.$set(_vm.form, "is_client", $$v);
  }, expression: "form.is_client" } }), _vm.errors.is_client ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.is_client[0]) } }) : _vm._e()], 1)])]), _vm.form.is_client ? _c("div", { staticClass: "row mt-4" }, [_c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("URL Servidor")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.url_server } }, [_c("el-input", { model: { value: _vm.form.url_server, callback: function($$v) {
    _vm.$set(_vm.form, "url_server", $$v);
  }, expression: "form.url_server" } }), _vm.errors.url_server ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.url_server[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token Servidor")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.token_server } }, [_c("el-input", { model: { value: _vm.form.token_server, callback: function($$v) {
    _vm.$set(_vm.form, "token_server", $$v);
  }, expression: "form.token_server" } }), _vm.errors.token_server ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.token_server[0]) } }) : _vm._e()], 1)])]) : _vm._e(), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Modo offline ")])])])]);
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
