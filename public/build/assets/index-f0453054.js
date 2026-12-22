import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  data() {
    return {
      resource: "companies",
      recordId: null,
      form: {},
      errors: {},
      loading_submit: false
    };
  },
  created() {
    this.initForm();
    this.getData();
  },
  methods: {
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/store-whatsapp-api`, this.form).then((response) => {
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
    initForm() {
      this.form = {
        ws_api_token: null,
        ws_api_phone_number_id: null
      };
      this.errors = {};
    },
    getData() {
      this.$http.get(`/${this.resource}/record-whatsapp-api`).then((response) => {
        this.form = response.data;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Envío de mensajes WhatsApp Cloud Api "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" }), _c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("b", [_vm._v("Documentación:")]), _c("br"), _c("br"), _c("a", { staticClass: "text-color-white", attrs: { "href": "https://docs.google.com/document/d/1BW6EQBPH-JQNwoUEQQaFndRteTpNLLVM7w9YIqhKzdM/edit?usp=sharing", "target": "_blank" } }, [_vm._v(" https://docs.google.com/document/d/1BW6EQBPH-JQNwoUEQQaFndRteTpNLLVM7w9YIqhKzdM/edit?usp=sharing ")])])])], 1)]), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "row pt-1" }, [_c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.ws_api_phone_number_id } }, [_vm._m(0), _c("el-input", { model: { value: _vm.form.ws_api_phone_number_id, callback: function($$v) {
    _vm.$set(_vm.form, "ws_api_phone_number_id", $$v);
  }, expression: "form.ws_api_phone_number_id" } }), _vm.errors.ws_api_phone_number_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.ws_api_phone_number_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.ws_api_token } }, [_vm._m(1), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.ws_api_token, callback: function($$v) {
    _vm.$set(_vm.form, "ws_api_token", $$v);
  }, expression: "form.ws_api_token" } }), _vm.errors.ws_api_token ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.ws_api_token[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Identificador de número de teléfono "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Token de acceso "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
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
