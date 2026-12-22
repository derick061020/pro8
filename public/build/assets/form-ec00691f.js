import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const form_vue_vue_type_style_index_0_scoped_d1b6e4ef_lang = "";
const _sfc_main = {
  props: ["recordId", "disabled"],
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      resource: "items",
      errors: {},
      form: {},
      selectedFileName: null,
      showPassword: false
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
        certificate: null,
        password: null
      };
      this.selectedFileName = null;
      this.showPassword = false;
    },
    onFileChange(file) {
      this.selectedFileName = file.name;
    },
    //            submit() {
    //                this.loading_submit = true
    //                this.$http.post(`/${this.resource}`, this.form)
    //                    .then(response => {
    //                        if (response.data.success) {
    //                            this.$message.success(response.data.message)
    //                            this.$eventHub.$emit('reloadData')
    //                            this.close()
    //                        } else {
    //                            this.$message.error(response.data.message)
    //                        }
    //                    })
    //                    .catch(error => {
    //                        if (error.response.status === 422) {
    //                            this.errors = error.response.data.errors
    //                        } else {
    //                            console.log(error)
    //                        }
    //                    })
    //                    .then(() => {
    //                        this.loading_submit = false
    //                    })
    //            },
    clickUpload() {
      this.$refs.upload.submit();
    },
    close() {
      if (this.$refs.upload)
        this.$refs.upload.clearFiles();
      this.initForm();
    },
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.$eventHub.$emit("reloadData");
        this.$eventHub.$emit("reloadDataCompany");
        this.close();
      } else {
        this.$message({ message: response.message, type: "error" });
      }
    },
    errorUpload(response) {
      console.log(response);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "certificate-upload-form" }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "certificate-fields" }, [_c("div", { staticClass: "certificate-field certificate-file" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.certificate } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Certificado digital (.pfx)")]), _c("el-upload", { ref: "upload", attrs: { "headers": _vm.headers, "data": { "password": _vm.form.password }, "action": "/certificates/uploads", "show-file-list": false, "auto-upload": false, "multiple": false, "disabled": _vm.disabled, "accept": ".pfx", "on-error": _vm.errorUpload, "on-change": _vm.onFileChange, "on-success": _vm.successUpload } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary", "disabled": _vm.disabled }, slot: "trigger" }, [_vm._v("Seleccionar un archivo (.pfx)")])], 1), _vm.selectedFileName ? _c("small", { staticClass: "selected-certificate", attrs: { "role": "status" } }, [_c("i", { staticClass: "el-icon-circle-check" }), _vm._v(_vm._s(_vm.selectedFileName) + " ")]) : _vm._e(), _vm.errors.certificate ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.certificate[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "certificate-field certificate-password" }, [_c("div", { staticClass: "form-group certificate-password", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña")]), _c("el-input", { attrs: { "type": _vm.showPassword ? "text" : "password" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }, [_c("i", { staticClass: "el-input__icon el-icon-view password-toggle", attrs: { "slot": "suffix", "aria-label": _vm.showPassword ? "Ocultar contraseña" : "Mostrar contraseña", "role": "button", "tabindex": "0" }, on: { "click": function($event) {
    _vm.showPassword = !_vm.showPassword;
  }, "keydown": [function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    $event.preventDefault();
    _vm.showPassword = !_vm.showPassword;
  }, function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "space", 32, $event.key, [" ", "Spacebar"]))
      return null;
    $event.preventDefault();
    _vm.showPassword = !_vm.showPassword;
  }] }, slot: "suffix" })]), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "certificate-upload-actions" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit, "disabled": _vm.disabled }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickUpload.apply(null, arguments);
  } } }, [_vm._v("Aceptar")])], 1)]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "d1b6e4ef",
  null,
  null
);
const CertificatesForm = __component__.exports;
export {
  CertificatesForm as default
};
