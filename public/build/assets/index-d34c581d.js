import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  data() {
    return {
      loading_submit: false,
      // headers: headers_token,
      resource: "ecommerce",
      errors: {},
      form: {},
      soap_sends: [],
      soap_types: []
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        let data = response.data.data;
        this.form.id = data.id;
        this.form.script_paypal = data.script_paypal;
      }
    });
  },
  methods: {
    openPaypal() {
      window.open(
        "https://developer.paypal.com/docs/classic/paypal-payments-standard/integration-guide/buy-now-step-1/#open-the-paypal-button-creation-page"
      );
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        script_paypal: ""
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/configuration_paypal`, this.form).then((response) => {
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
  return _c("div", { staticClass: "col-lg-6 col-md-12 0" }, [_c("div", { staticClass: "card card-config" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group form-modern", class: { "has-danger": _vm.errors.script_paypal } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Script Paypal "), _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Codigo Html Formulario Paypal. "), _c("a", { attrs: { "href": "#" }, on: { "click": _vm.openPaypal } }, [_vm._v("Paypal")])]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("br"), _c("el-input", { attrs: { "type": "textarea", "rows": 4 }, model: { value: _vm.form.script_paypal, callback: function($$v) {
    _vm.$set(_vm.form, "script_paypal", $$v);
  }, expression: "form.script_paypal" } }), _vm.errors.script_paypal ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.script_paypal[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "form-actions text-end float-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Paypal")])]);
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
