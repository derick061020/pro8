import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const index_vue_vue_type_style_index_0_scoped_92703611_lang = "";
const _sfc_main = {
  data() {
    return {
      loading_submit: false,
      resource: "ecommerce",
      // Recurso del que se va a hacer la solicitud
      errors: {},
      // Para almacenar errores de validación
      form: {
        title_one_customised_link: "",
        // Título 1
        customised_link_one: "",
        // Link 1
        title_two_customised_link: "",
        // Título 2
        customised_link_two: "",
        // Link 2
        title_three_customised_link: "",
        // Título 3
        customised_link_three: "",
        // Link 3
        link_facebook: "",
        link_youtube: "",
        link_tiktok: "",
        link_instagram: ""
      }
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        let data = response.data.data;
        this.form.id = data.id;
        this.form.title_one_customised_link = data.title_one_customised_link;
        this.form.title_two_customised_link = data.title_two_customised_link;
        this.form.title_three_customised_link = data.title_three_customised_link;
        this.form.customised_link_one = data.customised_link_one;
        this.form.customised_link_two = data.customised_link_two;
        this.form.customised_link_three = data.customised_link_three;
        this.form.link_facebook = data.link_facebook;
        this.form.link_youtube = data.link_youtube;
        this.form.link_tiktok = data.link_tiktok;
        this.form.link_instagram = data.link_instagram;
        this.form.publicidad_activa = data.publicidad_activa;
        this.form.publicidad_texto = data.publicidad_texto;
        this.form.publicidad_color_fondo = data.publicidad_color_fondo;
        this.form.publicidad_link = data.publicidad_link;
      }
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        title_one_customised_link: "",
        title_two_customised_link: "",
        title_three_customised_link: "",
        customised_link_one: "",
        title_two_customised_link: "",
        customised_link_two: "",
        title_three_customised_link: "",
        customised_link_three: "",
        link_facebook: "",
        link_youtube: "",
        link_tiktok: "",
        link_instagram: "",
        publicidad_activa: false,
        publicidad_texto: "",
        publicidad_color_fondo: "#000000",
        publicidad_link: ""
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/configuration_links`, this.form).then((response) => {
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
  return _c("div", [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm._m(0), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.publicidad_activa } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Activar Publicidad")]), _c("br"), _c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.publicidad_activa, callback: function($$v) {
    _vm.$set(_vm.form, "publicidad_activa", $$v);
  }, expression: "form.publicidad_activa" } }), _vm.errors.publicidad_activa ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.publicidad_activa[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.publicidad_activa, expression: "form.publicidad_activa" }], staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.publicidad_texto } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Texto de Publicidad")]), _c("el-input", { model: { value: _vm.form.publicidad_texto, callback: function($$v) {
    _vm.$set(_vm.form, "publicidad_texto", $$v);
  }, expression: "form.publicidad_texto" } }), _vm.errors.publicidad_texto ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.publicidad_texto[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.publicidad_activa, expression: "form.publicidad_activa" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.publicidad_color_fondo } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Color de Fondo")]), _c("br"), _c("div", { staticClass: "d-flex align-items-center" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.form.publicidad_color_fondo, expression: "form.publicidad_color_fondo" }], staticClass: "form-control form-control-color", staticStyle: { "width": "80px", "height": "40px", "padding": "2px", "cursor": "pointer", "border": "1px solid #dcdfe6" }, attrs: { "type": "color" }, domProps: { "value": _vm.form.publicidad_color_fondo }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.form, "publicidad_color_fondo", $event.target.value);
  } } }), _c("span", { staticClass: "ms-2 text-muted", staticStyle: { "font-family": "monospace" } }, [_vm._v(_vm._s(_vm.form.publicidad_color_fondo))])]), _vm.errors.publicidad_color_fondo ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.publicidad_color_fondo[0]) } }) : _vm._e()])]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.publicidad_activa, expression: "form.publicidad_activa" }], staticClass: "col-md-12 mb-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.publicidad_link } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link de Publicidad (URL)")]), _c("el-input", { attrs: { "placeholder": "https://ejemplo.com" }, model: { value: _vm.form.publicidad_link, callback: function($$v) {
    _vm.$set(_vm.form, "publicidad_link", $$v);
  }, expression: "form.publicidad_link" } }), _vm.errors.publicidad_link ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.publicidad_link[0]) } }) : _vm._e()], 1)]), _vm._m(1), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.title_one_customised_link } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Titulo 1")]), _c("el-input", { model: { value: _vm.form.title_one_customised_link, callback: function($$v) {
    _vm.$set(_vm.form, "title_one_customised_link", $$v);
  }, expression: "form.title_one_customised_link" } }), _vm.errors.title_one_customised_link ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.title_one_customised_link[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.customised_link_one } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link 1")]), _c("el-input", { model: { value: _vm.form.customised_link_one, callback: function($$v) {
    _vm.$set(_vm.form, "customised_link_one", $$v);
  }, expression: "form.customised_link_one" } }), _vm.errors.customised_link_one ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customised_link_one[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.title_two_customised_link } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Titulo 2")]), _c("el-input", { model: { value: _vm.form.title_two_customised_link, callback: function($$v) {
    _vm.$set(_vm.form, "title_two_customised_link", $$v);
  }, expression: "form.title_two_customised_link" } }), _vm.errors.title_two_customised_link ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.title_two_customised_link[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.customised_link_two } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link 2")]), _c("el-input", { model: { value: _vm.form.customised_link_two, callback: function($$v) {
    _vm.$set(_vm.form, "customised_link_two", $$v);
  }, expression: "form.customised_link_two" } }), _vm.errors.customised_link_two ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customised_link_two[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.title_three_customised_link } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Titulo 3")]), _c("el-input", { model: { value: _vm.form.title_three_customised_link, callback: function($$v) {
    _vm.$set(_vm.form, "title_three_customised_link", $$v);
  }, expression: "form.title_three_customised_link" } }), _vm.errors.title_three_customised_link ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.title_three_customised_link[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.customised_link_three } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link 3")]), _c("el-input", { model: { value: _vm.form.customised_link_three, callback: function($$v) {
    _vm.$set(_vm.form, "customised_link_three", $$v);
  }, expression: "form.customised_link_three" } }), _vm.errors.customised_link_three ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customised_link_three[0]) } }) : _vm._e()], 1)]), _vm._m(2), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.link_facebook } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link Facebook")]), _c("el-input", { model: { value: _vm.form.link_facebook, callback: function($$v) {
    _vm.$set(_vm.form, "link_facebook", $$v);
  }, expression: "form.link_facebook" } }), _vm.errors.link_facebook ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.link_facebook[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.link_youtube } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link YouTube")]), _c("el-input", { model: { value: _vm.form.link_youtube, callback: function($$v) {
    _vm.$set(_vm.form, "link_youtube", $$v);
  }, expression: "form.link_youtube" } }), _vm.errors.link_youtube ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.link_youtube[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.link_tiktok } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link TikTok")]), _c("el-input", { model: { value: _vm.form.link_tiktok, callback: function($$v) {
    _vm.$set(_vm.form, "link_tiktok", $$v);
  }, expression: "form.link_tiktok" } }), _vm.errors.link_tiktok ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.link_tiktok[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.link_instagram } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Link Instagram")]), _c("el-input", { model: { value: _vm.form.link_instagram, callback: function($$v) {
    _vm.$set(_vm.form, "link_instagram", $$v);
  }, expression: "form.link_instagram" } }), _vm.errors.link_instagram ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.link_instagram[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "form-actions text-end float-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12" }, [_c("h4", { staticClass: "control-label" }, [_c("strong", [_vm._v("Configuración de Barra de Publicidad")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12 mt-2" }, [_c("hr"), _c("h4", [_c("strong", [_vm._v("Links personalizados para el menú")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12 mt-3" }, [_c("h4", [_c("strong", [_vm._v("Redes Sociales")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "92703611",
  null,
  null
);
const ConfigurationLinks = __component__.exports;
export {
  ConfigurationLinks as default
};
