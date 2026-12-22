import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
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
        this.form.link_youtube = data.link_youtube;
        this.form.link_facebook = data.link_facebook;
        this.form.link_twitter = data.link_twitter;
        this.form.link_tiktok = data.link_tiktok;
        this.form.link_instagram = data.link_instagram;
      }
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        link_twitter: "",
        link_youtube: "",
        link_facebook: "",
        link_tiktok: "",
        link_instagram: ""
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/configuration_social`, this.form).then((response) => {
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
  return _c("div", { staticClass: "col-lg-6 col-md-12" }, [_c("div", { staticClass: "card card-config" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.link_facebook } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link Facebook")]), _c("el-input", { model: { value: _vm.form.link_facebook, callback: function($$v) {
    _vm.$set(_vm.form, "link_facebook", $$v);
  }, expression: "form.link_facebook" } }), _vm.errors.link_facebook ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.link_facebook[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.link_youtube } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link YouTube")]), _c("el-input", { model: { value: _vm.form.link_youtube, callback: function($$v) {
    _vm.$set(_vm.form, "link_youtube", $$v);
  }, expression: "form.link_youtube" } }), _vm.errors.link_youtube ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.link_youtube[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.link_tiktok } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link TikTok")]), _c("el-input", { model: { value: _vm.form.link_tiktok, callback: function($$v) {
    _vm.$set(_vm.form, "link_tiktok", $$v);
  }, expression: "form.link_tiktok" } }), _vm.errors.link_tiktok ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.link_tiktok[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.link_instagram } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link Instagram")]), _c("el-input", { model: { value: _vm.form.link_instagram, callback: function($$v) {
    _vm.$set(_vm.form, "link_instagram", $$v);
  }, expression: "form.link_instagram" } }), _vm.errors.link_instagram ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.link_instagram[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "form-actions text-end float-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Redes Sociales")])]);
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
