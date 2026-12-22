import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  data() {
    return {
      headers: headers_token,
      resource: "payment-configurations",
      recordId: null,
      form: {},
      errors: {},
      loading_submit: false,
      accessTokenMpVisible: false,
      accessTokenMpEditing: false,
      accessTokenMpDraft: null,
      accessTokenMpRevealLoading: false,
      accessTokenMpUnchangedSinceReveal: false,
      payments: [
        { id: "01", description: "Yape", enabled: "enabled_yape" },
        { id: "02", description: "Mercado Pago", enabled: "enabled_mp" },
        { id: "03", description: "Culqi", enabled: "enabled_culqi" },
        { id: "04", description: "Izipay", enabled: "enabled_izipay" }
      ]
    };
  },
  computed: {
    isShowingSavedAccessToken() {
      return this.form.has_access_token_mp && !this.accessTokenMpDraft && !this.accessTokenMpEditing;
    },
    accessTokenInputType() {
      if (this.isShowingSavedAccessToken) {
        return "text";
      }
      return this.accessTokenMpVisible ? "text" : "password";
    },
    accessTokenInputValue() {
      if (this.isShowingSavedAccessToken) {
        const suffix = this.form.access_token_mp_suffix || "";
        if (!suffix) {
          return "";
        }
        const totalLength = this.form.access_token_mp_length || suffix.length;
        const hiddenLength = Math.max(totalLength - suffix.length, 0);
        return "*".repeat(hiddenLength) + suffix;
      }
      return this.accessTokenMpDraft || "";
    }
  },
  async created() {
    await this.initForm();
    await this.getData();
  },
  methods: {
    onAccessTokenInput(value) {
      this.accessTokenMpDraft = value;
      this.accessTokenMpUnchangedSinceReveal = false;
    },
    onAccessTokenFocus() {
      if (this.isShowingSavedAccessToken) {
        this.accessTokenMpEditing = true;
        this.accessTokenMpDraft = "";
        this.accessTokenMpVisible = false;
        this.accessTokenMpUnchangedSinceReveal = false;
      }
    },
    onAccessTokenBlur() {
      if (this.accessTokenMpVisible) {
        this.maskAccessTokenMp();
      }
      if (this.accessTokenMpEditing && !this.accessTokenMpDraft) {
        this.accessTokenMpEditing = false;
      }
    },
    maskAccessTokenMp() {
      this.accessTokenMpVisible = false;
      if (this.accessTokenMpUnchangedSinceReveal) {
        this.accessTokenMpDraft = null;
      }
    },
    async revealAccessTokenMp() {
      var _a, _b;
      this.accessTokenMpRevealLoading = true;
      try {
        const { data } = await this.$http.get(`/${this.resource}/access-token-mp`);
        if (!data.success || !data.access_token_mp) {
          throw new Error(data.message || "No se pudo obtener el token de acceso");
        }
        this.accessTokenMpDraft = data.access_token_mp;
        this.accessTokenMpVisible = true;
        this.accessTokenMpUnchangedSinceReveal = true;
        this.accessTokenMpEditing = false;
      } catch (error) {
        const message = ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || error.message || "No se pudo obtener el token de acceso";
        this.$message.error(message);
      } finally {
        this.accessTokenMpRevealLoading = false;
      }
    },
    async toggleAccessTokenVisibility() {
      if (this.accessTokenMpRevealLoading) {
        return;
      }
      if (this.accessTokenMpVisible) {
        this.maskAccessTokenMp();
        return;
      }
      if (this.isShowingSavedAccessToken) {
        await this.revealAccessTokenMp();
        return;
      }
      this.accessTokenMpVisible = true;
    },
    resetAccessTokenMpState() {
      this.accessTokenMpVisible = false;
      this.accessTokenMpEditing = false;
      this.accessTokenMpDraft = null;
      this.accessTokenMpRevealLoading = false;
      this.accessTokenMpUnchangedSinceReveal = false;
    },
    handleClick() {
    },
    submit() {
      this.loading_submit = true;
      const payload = { ...this.form };
      if (payload.type === "02") {
        if (this.accessTokenMpDraft) {
          payload.access_token_mp = this.accessTokenMpDraft;
        } else if (this.form.has_access_token_mp) {
          delete payload.access_token_mp;
        }
      }
      this.$http.post(`/${this.resource}`, payload).then((response) => {
        if (response.data && response.data.success) {
          this.$message.success(response.data.message || "Configuración actualizada");
          if (this.form.type === "02" && this.accessTokenMpDraft) {
            this.form.has_access_token_mp = true;
            this.form.access_token_mp_suffix = this.accessTokenMpDraft.slice(-8);
            this.form.access_token_mp_length = this.accessTokenMpDraft.length;
            this.resetAccessTokenMpState();
          }
        } else {
          this.$message.error(response.data && response.data.message || "No se pudo guardar la configuración");
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          const data = error.response.data || {};
          this.errors = data.errors || data;
          const firstError = data.errors ? Object.values(data.errors).flat()[0] : null;
          this.$message.error(firstError || data.message || "Error de validación");
        } else {
          console.log(error);
          const message = error.response && error.response.data ? error.response.data.message : null;
          this.$message.error(message || "Error al guardar la configuración");
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    onSuccess(response) {
      if (response.success) {
        this.form.qrcode_yape = response.data.filename;
        this.form.image_url_yape = response.data.temp_image;
        this.form.temp_path_yape = response.data.temp_path;
      } else {
        this.$message.error(response.message);
      }
    },
    initForm() {
      this.form = {
        enabled_yape: false,
        name_yape: null,
        telephone_yape: null,
        type: "01",
        qrcode_yape: null,
        image_url_yape: null,
        temp_path_yape: null,
        enabled_mp: false,
        access_token_mp: null,
        public_key_mp: null,
        has_access_token_mp: false,
        access_token_mp_suffix: null,
        access_token_mp_length: null,
        default_payment_for_payment_links: null
      };
      this.errors = {};
    },
    async getData() {
      await this.$http.get(`/${this.resource}/record`).then((response) => {
        const data = response.data.data;
        this.form = {
          ...data,
          type: "01",
          access_token_mp: null,
          has_access_token_mp: !!data.has_access_token_mp,
          access_token_mp_suffix: data.access_token_mp_suffix || null,
          access_token_mp_length: data.access_token_mp_length || null
        };
        this.resetAccessTokenMpState();
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card card-config" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("el-tabs", { on: { "tab-click": _vm.handleClick }, model: { value: _vm.form.type, callback: function($$v) {
    _vm.$set(_vm.form, "type", $$v);
  }, expression: "form.type" } }, [_c("el-tab-pane", { attrs: { "label": "Yape", "name": "01" } }, [_c("div", { staticClass: "row pt-1" }, [_c("div", { staticClass: "col-md-6" }, [_c("h4", { staticClass: "control-label" }, [_vm._v("Habilitar")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_yape } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.enabled_yape, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_yape", $$v);
  }, expression: "form.enabled_yape" } }), _vm.errors.enabled_yape ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_yape[0]) } }) : _vm._e()], 1)]), _vm.form.enabled_yape ? [_c("div", { staticClass: "col-md-6 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.telephone_yape } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de teléfono "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "977523641" }, model: { value: _vm.form.telephone_yape, callback: function($$v) {
    _vm.$set(_vm.form, "telephone_yape", $$v);
  }, expression: "form.telephone_yape" } }), _vm.errors.telephone_yape ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.telephone_yape[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name_yape } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombres y Apellidos "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { model: { value: _vm.form.name_yape, callback: function($$v) {
    _vm.$set(_vm.form, "name_yape", $$v);
  }, expression: "form.name_yape" } }), _vm.errors.name_yape ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name_yape[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.qrcode_yape } }, [_c("label", { staticClass: "control-label", staticStyle: { "width": "210px" } }, [_vm._v("Adjuntar código QR (Imagen) "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-upload", { staticClass: "uploader", attrs: { "headers": _vm.headers, "action": `/${_vm.resource}/upload-qrcode-yape`, "show-file-list": false, "on-success": _vm.onSuccess } }, [_vm.form.image_url_yape ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.image_url_yape } }) : _c("i", { staticClass: "el-icon-plus uploader-icon" })]), _vm.errors.qrcode_yape ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.qrcode_yape[0]) } }) : _vm._e()], 1)])] : _vm._e()], 2)]), _c("el-tab-pane", { attrs: { "label": "Mercado Pago", "name": "02" } }, [_c("div", { staticClass: "row pt-1" }, [_c("div", { staticClass: "col-md-6" }, [_c("h4", { staticClass: "control-label" }, [_vm._v("Habilitar")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_mp } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.enabled_mp, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_mp", $$v);
  }, expression: "form.enabled_mp" } }), _vm.errors.enabled_mp ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_mp[0]) } }) : _vm._e()], 1)]), _vm.form.enabled_mp ? [_c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.public_key_mp } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token público "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { model: { value: _vm.form.public_key_mp, callback: function($$v) {
    _vm.$set(_vm.form, "public_key_mp", $$v);
  }, expression: "form.public_key_mp" } }), _vm.errors.public_key_mp ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.public_key_mp[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.access_token_mp } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token de acceso (privado) "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")]), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Se muestran los últimos 8 caracteres del token guardado. Ingrese un valor nuevo para reemplazarlo.", "placement": "top-end" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "value": _vm.accessTokenInputValue, "type": _vm.accessTokenInputType, "readonly": _vm.isShowingSavedAccessToken, "autocomplete": "new-password", "placeholder": "" }, on: { "input": _vm.onAccessTokenInput, "focus": _vm.onAccessTokenFocus, "blur": _vm.onAccessTokenBlur } }, [_c("span", { staticClass: "access-token-mp-toggle", attrs: { "slot": "suffix" }, on: { "mousedown": function($event) {
    $event.preventDefault();
  }, "click": _vm.toggleAccessTokenVisibility }, slot: "suffix" }, [_vm.accessTokenMpRevealLoading ? _c("i", { staticClass: "fa fa-spinner fa-spin" }) : _c("i", { class: _vm.accessTokenMpVisible ? "fa fa-eye-slash" : "fa fa-eye" })])]), _vm.errors.access_token_mp ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.access_token_mp[0]) } }) : _vm._e()], 1)])] : _vm._e()], 2)]), _c("el-tab-pane", { attrs: { "label": "Culqi", "name": "03" } }, [_c("div", { staticClass: "row pt-1" }, [_c("div", { staticClass: "col-md-12" }, [_c("h4", { staticClass: "control-label" }, [_vm._v("Habilitar")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_culqi } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.enabled_culqi, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_culqi", $$v);
  }, expression: "form.enabled_culqi" } }), _vm.errors.enabled_culqi ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_culqi[0]) } }) : _vm._e()], 1), _vm.form.enabled_culqi ? [_c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.telephone_yape } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Public Key "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "977523641" }, model: { value: _vm.form.publickey_culqi, callback: function($$v) {
    _vm.$set(_vm.form, "publickey_culqi", $$v);
  }, expression: "form.publickey_culqi" } }), _vm.errors.telephone_yape ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.telephone_yape[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name_yape } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Private Key "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { model: { value: _vm.form.privatekey_culqi, callback: function($$v) {
    _vm.$set(_vm.form, "privatekey_culqi", $$v);
  }, expression: "form.privatekey_culqi" } }), _vm.errors.name_yape ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name_yape[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name_yape } }, [_c("label", { staticClass: "control-label" }, [_vm._v("ID RSA "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { model: { value: _vm.form.idrsa_culqi, callback: function($$v) {
    _vm.$set(_vm.form, "idrsa_culqi", $$v);
  }, expression: "form.idrsa_culqi" } }), _vm.errors.name_yape ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name_yape[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name_yape } }, [_c("label", { staticClass: "control-label" }, [_vm._v("RSA Key "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { model: { value: _vm.form.rsa_culqi, callback: function($$v) {
    _vm.$set(_vm.form, "rsa_culqi", $$v);
  }, expression: "form.rsa_culqi" } }), _vm.errors.name_yape ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name_yape[0]) } }) : _vm._e()], 1)])] : _vm._e()], 2)])]), _c("el-tab-pane", { attrs: { "label": "Izipay", "name": "04" } }, [_c("div", { staticClass: "row pt-1" }, [_c("div", { staticClass: "col-md-12" }, [_c("h4", { staticClass: "control-label" }, [_vm._v("Habilitar")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_izipay } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.enabled_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_izipay", $$v);
  }, expression: "form.enabled_izipay" } }), _vm.errors.enabled_izipay ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_izipay[0]) } }) : _vm._e()], 1), _vm.form.enabled_izipay ? [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.username_izipay } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Usuario "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "977523641" }, model: { value: _vm.form.username_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "username_izipay", $$v);
  }, expression: "form.username_izipay" } }), _vm.errors.username_izipay ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.username_izipay[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password_izipay } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { model: { value: _vm.form.password_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "password_izipay", $$v);
  }, expression: "form.password_izipay" } }), _vm.errors.password_izipay ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password_izipay[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.publickey_izipay } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Public Key "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { model: { value: _vm.form.publickey_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "publickey_izipay", $$v);
  }, expression: "form.publickey_izipay" } }), _vm.errors.publickey_izipay ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.publickey_izipay[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sha256key_izipay } }, [_c("label", { staticClass: "control-label" }, [_vm._v("SHA256 Key "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { model: { value: _vm.form.sha256key_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "sha256key_izipay", $$v);
  }, expression: "form.sha256key_izipay" } }), _vm.errors.sha256key_izipay ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sha256key_izipay[0]) } }) : _vm._e()], 1)])])] : _vm._e()], 2)])]), _c("div", { staticClass: "form-actions text-end mt-3" }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)], 1)], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Configuración de pagos ")]), _c("div", { staticClass: "card-actions white-text" }, [_c("a", { staticClass: "card-action card-action-toggle text-white", attrs: { "href": "#", "data-card-toggle": "" } })])]);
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
