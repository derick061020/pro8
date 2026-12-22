import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: {
    config: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      imageUrl: "",
      loading: false
    };
  },
  mounted() {
    this.imageUrl = this.config.image;
  },
  methods: {
    onShowFilePicker() {
      this.$refs.inputFile.click();
    },
    onGeneratePreview(event) {
      const files = event.target.files;
      if (files.length > 0) {
        const image = files[0];
        const payload = new FormData();
        payload.append("image", image);
        this.loading = true;
        this.$http.post("/login-page/upload-bg-image", payload).then((response) => {
          const fileReader = new FileReader();
          fileReader.addEventListener("load", () => {
            this.imageUrl = fileReader.result;
          });
          fileReader.readAsDataURL(image);
          this.$message({
            message: response.data.message,
            type: "success"
          });
        }).catch((error) => {
          const data = error.response && error.response.data;
          const errors = data && (data.errors || typeof data.message === "object" && data.message || data);
          const message = errors && errors.image && errors.image[0];
          const serverMessage = data && typeof data.message === "string" && data.message;
          this.$message.error(message || serverMessage || "No se pudo cargar la imagen. Inténtelo nuevamente.");
        }).finally(() => {
          this.loading = false;
          this.$refs.inputFile.value = "";
        });
      }
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("img", { staticClass: "img-fluid img-thumbnail w-100 mb-3", attrs: { "src": _vm.imageUrl, "alt": "Vista previa" } }), _c("input", { ref: "inputFile", staticClass: "hidden", attrs: { "type": "file", "accept": ".jpg,.jpeg,.png,.gif,.svg,.webp" }, on: { "change": _vm.onGeneratePreview } }), _c("small", { staticClass: "form-control-feedback text-muted" }, [_vm._v("Se recomienda una imagen de 747 x 547px con fondo transparente en formato PNG o SVG (máximo 2 MB)")]), _c("el-button", { staticClass: "w-100", attrs: { "type": "primary", "loading": _vm.loading, "disabled": _vm.loading }, on: { "click": _vm.onShowFilePicker } }, [_vm._v("Cambiar imagen de fondo")])], 1);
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
const ImageBgUpload = __component__$1.exports;
const _sfc_main = {
  components: {
    ImageBgUpload
  },
  props: {
    user: {
      type: Object,
      required: true
    },
    configuration: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      form: {},
      loading: false,
      errors: {}
    };
  },
  mounted() {
    this.form = Object.assign({}, this.configuration.login);
    this.form.padding_in_form = Boolean(this.form.padding_in_form);
  },
  methods: {
    onSubmit() {
      delete this.form.type;
      delete this.form.image;
      console.log("Datos enviados:", this.form);
      this.loading = true;
      this.$http.post("login-page/update", this.form).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
      }).catch((error) => {
        console.log("Error:", error.response.data);
        this.axiosError(error);
      }).finally(() => this.loading = false);
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _vm.user.type === "admin" ? [_c("div", { staticClass: "card mb-0 tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-4 form-group" }, [_c("ImageBgUpload", { attrs: { "config": _vm.configuration.login } })], 1), _c("div", { staticClass: "col-12 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Posición del formulario")]), _c("el-select", { model: { value: _vm.form.position_form, callback: function($$v) {
    _vm.$set(_vm.form, "position_form", $$v);
  }, expression: "form.position_form" } }, [_c("el-option", { key: "left", attrs: { "value": "left", "label": "Izquierda" } }), _c("el-option", { key: "right", attrs: { "value": "right", "label": "Derecha" } })], 1), _vm.errors.position_form ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.position_form[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Mostrar logo en el formulario")]), _c("el-switch", { model: { value: _vm.form.show_logo_in_form, callback: function($$v) {
    _vm.$set(_vm.form, "show_logo_in_form", $$v);
  }, expression: "form.show_logo_in_form" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Posición del logo de la empresa")]), _c("el-select", { model: { value: _vm.form.position_logo, callback: function($$v) {
    _vm.$set(_vm.form, "position_logo", $$v);
  }, expression: "form.position_logo" } }, [_c("el-option", { key: "top-left", attrs: { "value": "top-left", "label": "Superior izquierda" } }), _c("el-option", { key: "bottom-left", attrs: { "value": "bottom-left", "label": "Inferior izquierda" } }), _c("el-option", { key: "top-right", attrs: { "value": "top-right", "label": "Superior derecha" } }), _c("el-option", { key: "bottom-right", attrs: { "value": "bottom-right", "label": "Inferior derecha" } })], 1), _vm.errors.position_logo ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.position_logo[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Mostrar botones de redes sociales")]), _c("el-switch", { model: { value: _vm.form.show_socials, callback: function($$v) {
    _vm.$set(_vm.form, "show_socials", $$v);
  }, expression: "form.show_socials" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Facebook")]), _c("el-input", { model: { value: _vm.form.facebook, callback: function($$v) {
    _vm.$set(_vm.form, "facebook", $$v);
  }, expression: "form.facebook" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Twitter")]), _c("el-input", { model: { value: _vm.form.twitter, callback: function($$v) {
    _vm.$set(_vm.form, "twitter", $$v);
  }, expression: "form.twitter" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Instagram")]), _c("el-input", { model: { value: _vm.form.instagram, callback: function($$v) {
    _vm.$set(_vm.form, "instagram", $$v);
  }, expression: "form.instagram" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Linkedin")]), _c("el-input", { model: { value: _vm.form.linkedin, callback: function($$v) {
    _vm.$set(_vm.form, "linkedin", $$v);
  }, expression: "form.linkedin" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("TikTok")]), _c("el-input", { model: { value: _vm.form.tiktok, callback: function($$v) {
    _vm.$set(_vm.form, "tiktok", $$v);
  }, expression: "form.tiktok" } })], 1), _c("el-button", { staticClass: "w-100 mt-3", attrs: { "loading": _vm.loading, "disabled": _vm.loading, "type": "primary" }, on: { "click": _vm.onSubmit } }, [_vm._v("GUARDAR")])], 1)])])])] : _vm._e()], 2);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración del login")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Configuración de la página de inicio de sesión")])])])]);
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
