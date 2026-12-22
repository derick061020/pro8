import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { c as companyEnvironment, l as loadCompanyEnvironment } from "./environment_state-29a0d275.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main$1 = {
  computed: {
    ...mapState([
      "config"
    ])
  },
  data() {
    return {
      loading_submit: false,
      resource: "configurations",
      errors: {},
      form: {
        url_apiruc: null,
        token_apiruc: null,
        token_false: false
      }
    };
  },
  created() {
    this.loadConfiguration();
  },
  mounted() {
    this.initForm();
    this.$http.get(`/${this.resource}/apiruc`).then((response) => {
      this.form = response.data;
      if (this.form.token_apiruc == "false") {
        this.form.token_false = true;
      }
    });
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    initForm() {
      this.errors = {};
      this.form = {
        url_apiruc: null,
        token_apiruc: null,
        token_false: false
      };
    },
    submit() {
      this.loading_submit = true;
      if (this.form.token_false == true) {
        this.form.token_apiruc = "false";
      }
      this.$http.post(`/${this.resource}/apiruc`, this.form).then((response) => {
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
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return !_vm.form.token_false ? _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [!_vm.form.token_false ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.url_apiruc } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" URL ")]), _c("el-input", { model: { value: _vm.form.url_apiruc, callback: function($$v) {
    _vm.$set(_vm.form, "url_apiruc", $$v);
  }, expression: "form.url_apiruc" } }), _vm.errors.url_apiruc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.url_apiruc[0]) } }) : _vm._e()], 1)]) : _vm._e(), !_vm.form.token_false ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.token_apiruc } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token")]), _c("el-input", { model: { value: _vm.form.token_apiruc, callback: function($$v) {
    _vm.$set(_vm.form, "token_apiruc", $$v);
  }, expression: "form.token_apiruc" } }), _vm.errors.token_apiruc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.token_apiruc[0]) } }) : _vm._e()], 1)]) : _vm._e()])]), _c("div", { staticClass: "form-actions text-right pt-2" }, [_c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v("Guardar ")])], 1)])])]) : _vm._e();
};
var _sfc_staticRenderFns$1 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Consulta RUC/DNIe")])]);
}];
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
const TokenRucDni = __component__$1.exports;
const form_vue_vue_type_style_index_0_scoped_80286138_lang = "";
const PLACEHOLDER_IMAGE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6c757d" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-polaroid img-default"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" /><path /><path d="M4 12l3 -3c.928 -.893 2.072 -.893 3 0l4 4" /><path d="M13 12l2 -2c.928 -.893 2.072 -.893 3 0l2 2" /><path d="M14 7l.01 0" /></svg>`;
const PLACEHOLDER_IMAGE_DATA_URI = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(PLACEHOLDER_IMAGE_SVG)}`;
const _sfc_main = {
  components: {
    TokenRucDni
  },
  computed: {
    ...mapState([
      "config"
    ])
  },
  data() {
    return {
      loading_company_record: true,
      loading_submit: false,
      loading_submit: {
        company: false,
        smtp: false,
        guia: false,
        cpe: false
      },
      loading_delete_logo: false,
      loading_delete_logo_dark: false,
      loading_delete_favicon: false,
      loading_logo: false,
      loading_logo_dark: false,
      loading_favicon: false,
      loading_test: false,
      headers: headers_token,
      resource: "companies",
      errors: {},
      form: {},
      logoLightPreviewUrl: "/logo/tulogo.png",
      logoDarkPreviewUrl: "/logo/tulogo.png",
      faviconPreviewUrl: PLACEHOLDER_IMAGE_DATA_URI,
      // El backend guarda siempre con el mismo nombre (logo_<ruc>.ext), por lo que
      // sin este parámetro el navegador seguiría mostrando la imagen anterior en caché.
      previewCacheBust: null,
      isDraggingLogo: false,
      isDraggingLogoDark: false,
      isDraggingFavicon: false,
      environment: companyEnvironment
    };
  },
  async created() {
    this.loading_company_record = true;
    loadCompanyEnvironment(this.$http);
    await this.initForm();
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        this.form = response.data.data;
      }
    }).catch(() => {
    }).finally(() => {
      this.syncLogoPreviews();
      this.loading_company_record = false;
    });
    this.events();
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    events() {
      this.$eventHub.$on("reloadDataCompany", () => {
        this.getRecord();
      });
    },
    async getRecord() {
      this.loading_company_record = true;
      await this.$http.get(`/${this.resource}/record`).then((response) => {
        if (response.data !== "") {
          this.form = response.data.data;
        }
      }).finally(() => {
        this.syncLogoPreviews();
        this.loading_company_record = false;
      });
    },
    syncLogoPreviews() {
      this.logoLightPreviewUrl = this.getCompanyImageUrl("logo", this.form.logo);
      this.logoDarkPreviewUrl = this.getCompanyImageUrl("logo_dark", this.form.logo_dark);
      this.faviconPreviewUrl = this.getCompanyImageUrl("favicon", this.form.favicon);
    },
    getCompanyImageUrl(type, value) {
      const defaultUrl = type === "favicon" ? PLACEHOLDER_IMAGE_DATA_URI : "/logo/tulogo.png";
      if (!value)
        return defaultUrl;
      if (typeof value !== "string")
        return defaultUrl;
      if (value.startsWith("http://") || value.startsWith("https://"))
        return this.withCacheBust(value);
      if (value.startsWith("/"))
        return this.withCacheBust(value);
      if (value.startsWith("storage/"))
        return this.withCacheBust(`/${value}`);
      if (type === "logo" || type === "logo_dark") {
        return this.withCacheBust(`/storage/uploads/logos/${value}`);
      }
      return this.withCacheBust(value);
    },
    withCacheBust(url) {
      if (!this.previewCacheBust)
        return url;
      return url + (url.includes("?") ? "&" : "?") + `v=${this.previewCacheBust}`;
    },
    onImageError(type) {
      if (type === "favicon") {
        this.faviconPreviewUrl = PLACEHOLDER_IMAGE_DATA_URI;
      }
    },
    onShowFilePicker(type) {
      if (type === "logo") {
        this.$refs.inputLogoLight && this.$refs.inputLogoLight.click();
      }
      if (type === "logo_dark") {
        this.$refs.inputLogoDark && this.$refs.inputLogoDark.click();
      }
      if (type === "favicon") {
        this.$refs.inputFavicon && this.$refs.inputFavicon.click();
      }
    },
    onGeneratePreview(event, type) {
      var _a;
      const files = (_a = event == null ? void 0 : event.target) == null ? void 0 : _a.files;
      const file = files && files.length ? files[0] : null;
      if (!file)
        return;
      const fileReader = new FileReader();
      fileReader.addEventListener("load", () => {
        if (type === "logo") {
          this.logoLightPreviewUrl = fileReader.result;
        }
        if (type === "logo_dark") {
          this.logoDarkPreviewUrl = fileReader.result;
        }
        if (type === "favicon") {
          this.faviconPreviewUrl = fileReader.result;
        }
      });
      fileReader.readAsDataURL(file);
      this.uploadCompanyFile(file, type);
      if (event && event.target)
        event.target.value = "";
    },
    uploadCompanyFile(file, type) {
      const payload = new FormData();
      payload.append("file", file);
      payload.append("type", type);
      if (type === "logo")
        this.loading_logo = true;
      if (type === "logo_dark")
        this.loading_logo_dark = true;
      if (type === "favicon")
        this.loading_favicon = true;
      this.$http.post("/companies/uploads", payload, { headers: this.headers }).then((response) => {
        const data = response == null ? void 0 : response.data;
        if (data && data.success) {
          this.successUpload(data);
          this.previewCacheBust = Date.now();
          if (type === "logo") {
            this.logoLightPreviewUrl = this.getCompanyImageUrl("logo", data.name);
          }
          if (type === "logo_dark") {
            this.logoDarkPreviewUrl = this.getCompanyImageUrl("logo_dark", data.name);
          }
          if (type === "favicon") {
            this.faviconPreviewUrl = this.getCompanyImageUrl("favicon", data.name);
          }
        } else {
          this.$message.error(data && data.message ? data.message : "Error al subir el archivo");
          this.syncLogoPreviews();
        }
      }).catch((error) => {
        var _a, _b;
        const message = (_b = (_a = error == null ? void 0 : error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message;
        this.$message.error(message || "Error al subir el archivo");
        this.syncLogoPreviews();
      }).finally(() => {
        if (type === "logo")
          this.loading_logo = false;
        if (type === "logo_dark")
          this.loading_logo_dark = false;
        if (type === "favicon")
          this.loading_favicon = false;
      });
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        identity_document_type_id: "06000006",
        number: null,
        name: null,
        trade_name: null,
        soap_send_id: "01",
        soap_type_id: "01",
        soap_username: null,
        soap_password: null,
        soap_url: null,
        certificate: null,
        certificate_due: null,
        logo: null,
        logo_dark: null,
        logo_store: null,
        detraction_account: null,
        operation_amazonia: false,
        toggle: false,
        config_system_env: false,
        img_firm: null,
        is_pharmacy: false,
        cod_digemid: null,
        integrated_query_client_id: null,
        integrated_query_client_secret: null,
        title_web: null,
        /** Mail */
        smtp_host: null,
        smtp_port: null,
        smtp_user: null,
        smtp_password: null,
        smtp_encryption: null
      };
    },
    submit(section = "company") {
      if (!Object.prototype.hasOwnProperty.call(this.loading_submit, section)) {
        section = "company";
      }
      this.loading_submit[section] = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit[section] = false;
      });
    },
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.form[response.type] = response.name;
      } else {
        this.$message({ message: "Error al subir el archivo", type: "error" });
      }
    },
    errorUpload(error) {
      this.$message({ message: "Error al subir el archivo", type: "error" });
    },
    deleteLogo(type) {
      const logoNames = {
        "logo": "Logo (modo claro)",
        "logo_dark": "Logo (modo oscuro)",
        "favicon": "Favicon (ícono web)"
      };
      this.$confirm(`¿Está seguro de eliminar el ${logoNames[type]}?`, "Confirmar eliminación", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        const loadingVar = type === "logo" ? "loading_delete_logo" : type === "logo_dark" ? "loading_delete_logo_dark" : "loading_delete_favicon";
        this[loadingVar] = true;
        this.$http.delete("/companies/delete-logo", {
          data: { type }
        }).then((response) => {
          if (response.data.success) {
            this.$message.success(response.data.message);
            this.form[type] = null;
            if (type === "logo") {
              this.logoLightPreviewUrl = this.getCompanyImageUrl("logo", null);
            }
            if (type === "logo_dark") {
              this.logoDarkPreviewUrl = this.getCompanyImageUrl("logo_dark", null);
            }
            if (type === "favicon") {
              this.faviconPreviewUrl = this.getCompanyImageUrl("favicon", null);
            }
          } else {
            this.$message.error(response.data.message);
          }
        }).catch((error) => {
          if (error.response && error.response.data && error.response.data.message) {
            this.$message.error(error.response.data.message);
          } else {
            this.$message.error("Error al eliminar el logo");
          }
          console.error(error);
        }).finally(() => {
          this[loadingVar] = false;
        });
      }).catch(() => {
      });
    },
    onDragOver(event, type) {
      event.preventDefault();
      event.stopPropagation();
      if (type === "logo")
        this.isDraggingLogo = true;
      if (type === "logo_dark")
        this.isDraggingLogoDark = true;
      if (type === "favicon")
        this.isDraggingFavicon = true;
    },
    onDragLeave(event, type) {
      event.preventDefault();
      event.stopPropagation();
      if (type === "logo")
        this.isDraggingLogo = false;
      if (type === "logo_dark")
        this.isDraggingLogoDark = false;
      if (type === "favicon")
        this.isDraggingFavicon = false;
    },
    onDrop(event, type) {
      var _a;
      event.preventDefault();
      event.stopPropagation();
      if (type === "logo")
        this.isDraggingLogo = false;
      if (type === "logo_dark")
        this.isDraggingLogoDark = false;
      if (type === "favicon")
        this.isDraggingFavicon = false;
      const files = (_a = event.dataTransfer) == null ? void 0 : _a.files;
      if (!files || !files.length)
        return;
      const file = files[0];
      if (type === "favicon" && !file.type.startsWith("image/png")) {
        this.$message.error("Solo se permiten archivos PNG para el favicon");
        return;
      }
      if (type !== "favicon" && !file.type.startsWith("image/")) {
        this.$message.error("Solo se permiten archivos de imagen");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        this.$message.error("El archivo no debe superar los 2 MB");
        return;
      }
      const fileReader = new FileReader();
      fileReader.addEventListener("load", () => {
        if (type === "logo") {
          this.logoLightPreviewUrl = fileReader.result;
        }
        if (type === "logo_dark") {
          this.logoDarkPreviewUrl = fileReader.result;
        }
        if (type === "favicon") {
          this.faviconPreviewUrl = fileReader.result;
        }
      });
      fileReader.readAsDataURL(file);
      this.uploadCompanyFile(file, type);
    },
    testEmail() {
      if (!this.form.smtp_host || !this.form.smtp_port || !this.form.smtp_user || !this.form.smtp_password) {
        return this.$message.error("Debe completar todos los campos SMTP antes de hacer la prueba");
      }
      this.loading_test = true;
      this.$http.post("/configurations/test-email", {
        smtp_host: this.form.smtp_host,
        smtp_port: this.form.smtp_port,
        smtp_user: this.form.smtp_user,
        smtp_password: this.form.smtp_password,
        smtp_encryption: this.form.smtp_encryption
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        var _a, _b;
        this.$message.error(((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error al enviar correo de prueba");
      }).then(() => {
        this.loading_test = false;
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card card-config" }, [_c("div", { staticClass: "card-header bg-info d-flex justify-content-between align-items-center" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Datos de la Empresa")]), _c("h4", { staticClass: "d-flex m-0 align-items-center" }, [_vm._v("RUC: " + _vm._s(_vm.form.number))])]), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit("company");
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_vm._m(1), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.trade_name } }, [_vm._m(2), _c("el-input", { model: { value: _vm.form.trade_name, callback: function($$v) {
    _vm.$set(_vm.form, "trade_name", $$v);
  }, expression: "form.trade_name" } }), _vm.errors.trade_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.trade_name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Título (nombre web)")]), _c("el-input", { model: { value: _vm.form.title_web, callback: function($$v) {
    _vm.$set(_vm.form, "title_web", $$v);
  }, expression: "form.title_web" } }), _vm._m(3)], 1)])]), _c("div", { staticClass: "row mt-4" }, [_c("h4", { staticClass: "col-12 m-0 fw-medium" }, [_vm._v("Logo y Marca")]), _c("div", { staticClass: "col-md-6 mt-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", {}, [_vm._v("Logo (modo claro)")]), _vm.loading_company_record ? _c("div", { staticClass: "img-thumbnail w-100 d-flex align-items-center justify-content-center bg-light image-skeleton" }, [_c("i", { staticClass: "el-icon-loading me-2" }), _c("span", [_vm._v("Cargando…")])]) : _c("div", { staticClass: "image-container image-container-fluid" }, [_vm.form.logo ? _c("div", [_c("img", { staticClass: "img-fluid img-small img-fluid-light img-thumbnail w-100", attrs: { "src": _vm.logoLightPreviewUrl, "alt": "Vista previa" } }), _c("div", { staticClass: "overlay" }, [_c("el-button", { staticClass: "me-2 btn btn-sm", attrs: { "loading": _vm.loading_logo, "disabled": _vm.loading_logo }, on: { "click": function($event) {
    return _vm.onShowFilePicker("logo");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Cambiar ")]), _vm.form.logo ? _c("el-button", { staticClass: "delete-logo-btn btn btn-sm", attrs: { "loading": _vm.loading_delete_logo, "size": "mini", "type": "danger", "plain": "" }, on: { "click": function($event) {
    return _vm.deleteLogo("logo");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()], 1)]) : _c("div", { staticClass: "d-flex flex-column justify-content-center align-items-center gap-2 p-2 drop-zone", class: { "drop-zone-active": _vm.isDraggingLogo }, on: { "dragover": function($event) {
    return _vm.onDragOver($event, "logo");
  }, "dragleave": function($event) {
    return _vm.onDragLeave($event, "logo");
  }, "drop": function($event) {
    return _vm.onDrop($event, "logo");
  } } }, [_c("div", { staticClass: "p-2 bg-light rounded" }, [_c("svg", { staticClass: "tabler-icon tabler-icon-photo h-8 w-8 text-muted", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M15 8h.01" } }), _c("path", { attrs: { "d": "M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z" } }), _c("path", { attrs: { "d": "M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" } }), _c("path", { attrs: { "d": "M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" } })])]), _vm._m(4), _c("el-button", { staticClass: "btn btn-sm", attrs: { "loading": _vm.loading_logo, "disabled": _vm.loading_logo }, on: { "click": function($event) {
    return _vm.onShowFilePicker("logo");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Seleccionar imagen ")])], 1)]), _c("input", { ref: "inputLogoLight", staticClass: "hidden", attrs: { "type": "file", "accept": "image/*" }, on: { "change": function($event) {
    return _vm.onGeneratePreview($event, "logo");
  } } }), _vm._m(5)])]), _c("div", { staticClass: "col-md-6 mt-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", {}, [_vm._v("Logo (modo oscuro)")]), _vm.loading_company_record ? _c("div", { staticClass: "img-thumbnail w-100 d-flex align-items-center justify-content-center bg-light image-skeleton" }, [_c("i", { staticClass: "el-icon-loading me-2" }), _c("span", [_vm._v("Cargando…")])]) : _c("div", { staticClass: "image-container image-container-fluid" }, [_vm.form.logo_dark ? _c("div", [_c("img", { staticClass: "img-fluid img-small img-fluid-dark img-thumbnail w-100", attrs: { "src": _vm.logoDarkPreviewUrl, "alt": "Vista previa" } }), _c("div", { staticClass: "overlay" }, [_c("el-button", { staticClass: "me-2 btn btn-sm", attrs: { "loading": _vm.loading_logo_dark, "disabled": _vm.loading_logo_dark }, on: { "click": function($event) {
    return _vm.onShowFilePicker("logo_dark");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Cambiar ")]), _vm.form.logo_dark ? _c("el-button", { staticClass: "delete-logo-btn btn btn-sm", attrs: { "loading": _vm.loading_delete_logo_dark, "size": "mini", "type": "danger", "plain": "" }, on: { "click": function($event) {
    return _vm.deleteLogo("logo_dark");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()], 1)]) : _c("div", { staticClass: "d-flex flex-column justify-content-center align-items-center gap-2 p-2 drop-zone", class: { "drop-zone-active": _vm.isDraggingLogoDark }, on: { "dragover": function($event) {
    return _vm.onDragOver($event, "logo_dark");
  }, "dragleave": function($event) {
    return _vm.onDragLeave($event, "logo_dark");
  }, "drop": function($event) {
    return _vm.onDrop($event, "logo_dark");
  } } }, [_c("div", { staticClass: "p-2 bg-light rounded" }, [_c("svg", { staticClass: "tabler-icon tabler-icon-photo h-8 w-8 text-muted", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M15 8h.01" } }), _c("path", { attrs: { "d": "M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z" } }), _c("path", { attrs: { "d": "M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" } }), _c("path", { attrs: { "d": "M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" } })])]), _vm._m(6), _c("el-button", { staticClass: "btn btn-sm", attrs: { "loading": _vm.loading_logo_dark, "disabled": _vm.loading_logo_dark }, on: { "click": function($event) {
    return _vm.onShowFilePicker("logo_dark");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Seleccionar imagen ")])], 1)]), _c("input", { ref: "inputLogoDark", staticClass: "hidden", attrs: { "type": "file", "accept": "image/*" }, on: { "change": function($event) {
    return _vm.onGeneratePreview($event, "logo_dark");
  } } }), _vm._m(7)])]), _c("div", { staticClass: "col-md-6 mt-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", {}, [_vm._v("Favicon (ícono web)")]), _vm.loading_company_record ? _c("div", { staticClass: "img-thumbnail w-100 d-flex align-items-center justify-content-center bg-light image-skeleton image-skeleton-small" }, [_c("i", { staticClass: "el-icon-loading me-2" }), _c("span", [_vm._v("Cargando…")])]) : _c("div", { staticClass: "image-container image-container-fluid" }, [_vm.form.favicon ? _c("div", [_c("img", { staticClass: "img-fluid img-fluid-dashed img-small img-thumbnail w-100", attrs: { "src": _vm.faviconPreviewUrl, "alt": "Vista previa" }, on: { "error": function($event) {
    return _vm.onImageError("favicon");
  } } }), _c("div", { staticClass: "overlay" }, [_c("el-button", { staticClass: "me-2 btn btn-sm", attrs: { "loading": _vm.loading_favicon, "disabled": _vm.loading_favicon }, on: { "click": function($event) {
    return _vm.onShowFilePicker("favicon");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Cambiar ")]), _vm.form.favicon ? _c("el-button", { staticClass: "delete-logo-btn btn btn-sm", attrs: { "loading": _vm.loading_delete_favicon, "size": "mini", "type": "danger", "plain": "" }, on: { "click": function($event) {
    return _vm.deleteLogo("favicon");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()], 1)]) : _c("div", { staticClass: "d-flex flex-column justify-content-center align-items-center gap-2 p-2 drop-zone", class: { "drop-zone-active": _vm.isDraggingFavicon }, on: { "dragover": function($event) {
    return _vm.onDragOver($event, "favicon");
  }, "dragleave": function($event) {
    return _vm.onDragLeave($event, "favicon");
  }, "drop": function($event) {
    return _vm.onDrop($event, "favicon");
  } } }, [_c("div", { staticClass: "p-2 bg-light rounded" }, [_c("svg", { staticClass: "tabler-icon tabler-icon-photo h-8 w-8 text-muted", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M15 8h.01" } }), _c("path", { attrs: { "d": "M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z" } }), _c("path", { attrs: { "d": "M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" } }), _c("path", { attrs: { "d": "M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" } })])]), _vm._m(8), _c("el-button", { staticClass: "btn btn-sm", attrs: { "loading": _vm.loading_favicon, "disabled": _vm.loading_favicon }, on: { "click": function($event) {
    return _vm.onShowFilePicker("favicon");
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Seleccionar imagen ")])], 1)]), _c("input", { ref: "inputFavicon", staticClass: "hidden", attrs: { "type": "file", "accept": "image/png, image/webp" }, on: { "change": function($event) {
    return _vm.onGeneratePreview($event, "favicon");
  } } }), _vm._m(9)])]), _vm.form.soap_type_id == "02" && !_vm.environment.send_document_to_pse ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.certificate_due } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Vencimiento de Certificado")]), _c("el-date-picker", { attrs: { "clearable": true, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.certificate_due, callback: function($$v) {
    _vm.$set(_vm.form, "certificate_due", $$v);
  }, expression: "form.certificate_due" } }), _vm.errors.certificate_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.certificate_due[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: false, expression: "false" }], staticClass: "col-md-6 mt-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.operation_amazonia } }, [_c("el-checkbox", { model: { value: _vm.form.operation_amazonia, callback: function($$v) {
    _vm.$set(_vm.form, "operation_amazonia", $$v);
  }, expression: "form.operation_amazonia" } }, [_vm._v("¿Emite en la Amazonía?")])], 1)])]), _c("div", { staticClass: "row mt-4" }, [_c("h4", { staticClass: "col-12 m-0 fw-medium" }, [_vm._v("Campos adicionales")]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.detraction_account } }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° Cuenta de detracción")]), _c("el-input", { model: { value: _vm.form.detraction_account, callback: function($$v) {
    _vm.$set(_vm.form, "detraction_account", $$v);
  }, expression: "form.detraction_account" } }), _vm.errors.detraction_account ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.detraction_account[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.mtc_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("MTC")]), _c("el-input", { model: { value: _vm.form.mtc_code, callback: function($$v) {
    _vm.$set(_vm.form, "mtc_code", $$v);
  }, expression: "form.mtc_code" } }), _vm.errors.mtc_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.mtc_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Rúbrica (Firma digital)")]), _c("el-input", { attrs: { "readonly": true }, model: { value: _vm.form.img_firm, callback: function($$v) {
    _vm.$set(_vm.form, "img_firm", $$v);
  }, expression: "form.img_firm" } }, [_c("el-upload", { attrs: { "slot": "append", "data": { "type": "img_firm" }, "headers": _vm.headers, "on-success": _vm.successUpload, "on-error": _vm.errorUpload, "show-file-list": false, "action": "/companies/uploads" }, slot: "append" }, [_c("el-button", { attrs: { "icon": "el-icon-upload", "type": "primary" } })], 1)], 1), _vm._m(10)], 1)])])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "loading": _vm.loading_submit.company, "native-type": "submit", "type": "primary" } }, [_vm._v("Guardar ")])], 1)])])]), _c("div", { staticClass: "card card-config" }, [_c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Consulta integrada de CPE - Validador de documentos "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Obtener los datos desde el portal de Sunat", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)]), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit("cpe");
  } } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.integrated_query_client_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Client ID")]), _c("el-input", { model: { value: _vm.form.integrated_query_client_id, callback: function($$v) {
    _vm.$set(_vm.form, "integrated_query_client_id", $$v);
  }, expression: "form.integrated_query_client_id" } }), _vm.errors.integrated_query_client_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.integrated_query_client_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.integrated_query_client_secret } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Client Secret (Clave)")]), _c("el-input", { model: { value: _vm.form.integrated_query_client_secret, callback: function($$v) {
    _vm.$set(_vm.form, "integrated_query_client_secret", $$v);
  }, expression: "form.integrated_query_client_secret" } }), _vm.errors.integrated_query_client_secret ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.integrated_query_client_secret[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "loading": _vm.loading_submit.cpe, "native-type": "submit", "type": "primary" } }, [_vm._v("Guardar ")])], 1)])])]), _c("TokenRucDni")], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Empresa")])])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Nombre comercial "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Requiere recargar la página")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", {}, [_c("p", { staticClass: "text-center" }, [_vm._v("Arrastra una imagen aquí o haz clic para seleccionar")]), _c("p", { staticClass: "text-muted text-center" }, [_vm._v("PNG, JPG, GIF o SVG · Máx. 2 MB")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "d-flex justify-content-between align-items-center mt-2" }, [_c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se recomienda resoluciones 700x300")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", {}, [_c("p", { staticClass: "text-center" }, [_vm._v("Arrastra una imagen aquí o haz clic para seleccionar")]), _c("p", { staticClass: "text-muted text-center" }, [_vm._v("PNG, JPG, GIF o SVG · Máx. 2 MB")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "d-flex justify-content-between align-items-center mt-2" }, [_c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se recomienda resoluciones 700x300")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", {}, [_c("p", { staticClass: "text-center" }, [_vm._v("Arrastra una imagen aquí o haz clic para seleccionar")]), _c("p", { staticClass: "text-muted text-center" }, [_vm._v("PNG, JPG, GIF o SVG · Máx. 2 MB")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "sub-title text-muted mt-2" }, [_c("small", [_vm._v("Se recomienda una imagen con fondo transparente y cuadrada en PNG")])]);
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
  "80286138",
  null,
  null
);
const form = __component__.exports;
export {
  form as default
};
