import { c as companyEnvironment, u as usesOse, s as setCompanyEnvironment } from "./environment_state-29a0d275.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  name: "SystemEnvironment",
  data() {
    return {
      resource: "companies",
      loading_submit: false,
      loading_record: false,
      errors: {},
      form: {},
      // Credenciales SUNAT ocultas por defecto; el ojo las muestra
      hiddenCredentials: {
        sunat_sol_username: true,
        sunat_sol_password: true,
        sunat_client_id: true,
        sunat_client_secret: true
      },
      soap_sends: [],
      soap_types: [],
      verifyDemo: null,
      showDialogDemo: false,
      loading_delete: false,
      pending_soap_type_id: null,
      environment: companyEnvironment,
      savedPlaceholder: "Guardada · déjela vacía para conservarla"
    };
  },
  computed: {
    demoTypes() {
      return this.verifyDemo && this.verifyDemo.types || [];
    },
    /** PSE según lo guardado en la ficha Servicio PSE */
    savedUsesPse() {
      return this.environment.send_document_to_pse;
    },
    showSendSelect() {
      return this.form.soap_type_id != "03" && !this.savedUsesPse;
    },
    isOse() {
      return usesOse(this.form.soap_send_id);
    },
    showOseCredentials() {
      return !this.savedUsesPse && this.form.soap_type_id != "03" && this.isOse;
    },
    /** El envío directo a SUNAT en producción necesita usuario y clave SOL */
    solRequired() {
      return !this.savedUsesPse && this.form.soap_type_id == "02" && this.form.soap_send_id == "01";
    },
    sunatUsageText() {
      if (this.savedUsesPse) {
        return "Con Servicio PSE estas credenciales solo se usan para SIRE.";
      }
      if (this.form.soap_type_id == "01") {
        return "En demo los envíos usan credenciales de prueba de SUNAT. Estas se usan para SIRE y al pasar a producción.";
      }
      if (this.isOse) {
        return "Se usan para guías electrónicas y SIRE. Los comprobantes van con las credenciales del OSE.";
      }
      return "Se usan para enviar comprobantes a SUNAT, guías electrónicas y SIRE.";
    }
  },
  async created() {
    this.initForm();
    await this.getTables();
    await this.getRecord();
  },
  methods: {
    inputType(field) {
      return this.hiddenCredentials[field] ? "password" : "text";
    },
    eyeIcon(field) {
      return ["el-input__icon", "el-icon-view", "credential-eye", { "is-hidden": this.hiddenCredentials[field] }];
    },
    toggleHidden(field) {
      this.hiddenCredentials[field] = !this.hiddenCredentials[field];
    },
    async getTables() {
      return this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.soap_sends = response.data.soap_sends;
        this.soap_types = response.data.soap_types;
        this.verifyDemo = response.data.verifyDocumentsInDemo;
      });
    },
    async getRecord() {
      this.loading_record = true;
      return this.$http.get(`/${this.resource}/record`).then((response) => {
        if (response.data === "")
          return;
        const record = response.data.data;
        this.form = {
          ...this.form,
          id: record.id,
          number: record.number,
          soap_type_id: record.soap_type_id,
          soap_send_id: record.soap_send_id,
          soap_url: record.soap_url,
          config_system_env: record.config_system_env,
          ose_username: record.ose_username,
          ose_password: null,
          has_ose_password: record.has_ose_password,
          sunat_sol_username: record.sunat_sol_username,
          sunat_sol_password: record.sunat_sol_password,
          has_sunat_sol_password: record.has_sunat_sol_password,
          sunat_client_id: record.sunat_client_id,
          sunat_client_secret: record.sunat_client_secret,
          has_sunat_client_secret: record.has_sunat_client_secret
        };
        setCompanyEnvironment(record);
      }).finally(() => {
        this.loading_record = false;
      });
    },
    verifyDocumentsInDemo(value) {
      if (value !== "01" && this.verifyDemo && this.verifyDemo.success) {
        this.pending_soap_type_id = value;
        this.form.soap_type_id = "01";
        this.showDialogDemo = true;
      }
    },
    async deleteDemoDocuments() {
      this.loading_delete = true;
      try {
        const response = await this.$http.post("/options/delete_documents");
        if (!response.data.success) {
          this.$message.error(response.data.message);
          return;
        }
        this.$message.success(response.data.message);
        await this.getTables();
        if (this.verifyDemo && this.verifyDemo.success) {
          this.$message.warning(this.verifyDemo.message);
          return;
        }
        this.form.soap_type_id = this.pending_soap_type_id;
        this.showDialogDemo = false;
      } catch (error) {
        this.$message.error("No se pudieron eliminar los documentos de prueba");
        console.log(error);
      } finally {
        this.loading_delete = false;
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        number: null,
        soap_send_id: "01",
        soap_type_id: "01",
        soap_url: null,
        config_system_env: false,
        ose_username: null,
        ose_password: null,
        has_ose_password: false,
        sunat_sol_username: null,
        sunat_sol_password: null,
        has_sunat_sol_password: false,
        sunat_client_id: null,
        sunat_client_secret: null,
        has_sunat_client_secret: false
      };
    },
    submit() {
      this.loading_submit = true;
      this.errors = {};
      const payload = {
        soap_type_id: this.form.soap_type_id,
        soap_send_id: this.form.soap_send_id,
        soap_url: this.form.soap_url,
        ose_username: this.form.ose_username,
        ose_password: this.form.ose_password,
        sunat_sol_username: this.form.sunat_sol_username,
        sunat_sol_password: this.form.sunat_sol_password,
        sunat_client_id: this.form.sunat_client_id,
        sunat_client_secret: this.form.sunat_client_secret
      };
      this.$http.post(`/${this.resource}/environment`, payload).then((response) => {
        if (!response.data.success) {
          this.$message.error(response.data.message);
          return;
        }
        this.$message.success(response.data.message);
        setCompanyEnvironment(response.data.data);
        this.$eventHub.$emit("reloadDataCompany");
        return this.getRecord();
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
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
  return _c("div", { staticClass: "card card-config" }, [_vm._m(0), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_record, expression: "loading_record" }], staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("SOAP Tipo")]), _c("el-select", { attrs: { "disabled": !_vm.form.config_system_env }, on: { "change": _vm.verifyDocumentsInDemo }, model: { value: _vm.form.soap_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "soap_type_id", $$v);
  }, expression: "form.soap_type_id" } }, _vm._l(_vm.soap_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.soap_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_type_id[0]) } }) : _vm._e()], 1)]), _vm.showSendSelect ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_send_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("SOAP Envio")]), _c("el-select", { attrs: { "disabled": !_vm.form.config_system_env }, model: { value: _vm.form.soap_send_id, callback: function($$v) {
    _vm.$set(_vm.form, "soap_send_id", $$v);
  }, expression: "form.soap_send_id" } }, _vm._l(_vm.soap_sends, function(option, index2) {
    return _c("el-option", { key: index2, attrs: { "label": option, "value": index2 } });
  }), 1), _vm.errors.soap_send_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_send_id[0]) } }) : _vm._e()], 1)]) : _vm._e()]), _vm.savedUsesPse ? _c("div", { staticClass: "env-note" }, [_c("i", { staticClass: "fa fa-info-circle" }), _vm._m(1)]) : _vm._e(), _vm.showOseCredentials ? [_c("div", { staticClass: "row mt-4" }, [_c("h4", { staticClass: "col-12 m-0 fw-medium" }, [_vm._v("Credenciales del OSE")]), _c("p", { staticClass: "col-12 env-hint" }, [_vm._v("Usuario y clave entregados por el proveedor OSE.")]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.ose_username } }, [_vm._m(2), _c("el-input", { attrs: { "disabled": !_vm.form.config_system_env }, model: { value: _vm.form.ose_username, callback: function($$v) {
    _vm.$set(_vm.form, "ose_username", $$v);
  }, expression: "form.ose_username" } }), _vm.errors.ose_username ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.ose_username[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.ose_password } }, [_vm._m(3), _c("el-input", { attrs: { "disabled": !_vm.form.config_system_env, "placeholder": _vm.form.has_ose_password ? _vm.savedPlaceholder : "", "show-password": "" }, model: { value: _vm.form.ose_password, callback: function($$v) {
    _vm.$set(_vm.form, "ose_password", $$v);
  }, expression: "form.ose_password" } }), _vm.errors.ose_password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.ose_password[0]) } }) : _vm._e()], 1)])]), _vm.form.soap_send_id == "02" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_url } }, [_c("label", { staticClass: "control-label" }, [_vm._v("SOAP Url")]), _c("el-input", { model: { value: _vm.form.soap_url, callback: function($$v) {
    _vm.$set(_vm.form, "soap_url", $$v);
  }, expression: "form.soap_url" } }), _vm.errors.soap_url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_url[0]) } }) : _vm._e()], 1)])]) : _vm._e()] : _vm._e(), _c("div", { staticClass: "row mt-4" }, [_c("h4", { staticClass: "col-12 m-0 fw-medium" }, [_vm._v("Credenciales SUNAT (usuario secundario)")]), _c("p", { staticClass: "col-12 env-hint" }, [_vm._v(_vm._s(_vm.sunatUsageText))]), _c("p", { staticClass: "col-12 env-hint" }, [_vm._v("Usa el ícono del ojo para mostrar u ocultar cada dato.")]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sunat_sol_username } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Usuario secundario SOL "), _vm.solRequired ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-input", { attrs: { "type": _vm.inputType("sunat_sol_username"), "autocomplete": "off", "disabled": !_vm.form.config_system_env }, model: { value: _vm.form.sunat_sol_username, callback: function($$v) {
    _vm.$set(_vm.form, "sunat_sol_username", $$v);
  }, expression: "form.sunat_sol_username" } }, [_c("i", { class: _vm.eyeIcon("sunat_sol_username"), attrs: { "slot": "suffix" }, on: { "click": function($event) {
    return _vm.toggleHidden("sunat_sol_username");
  } }, slot: "suffix" })]), _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("RUC + Usuario. Ejemplo: " + _vm._s(_vm.form.number || "01234567890") + "ELUSUARIO")])]), _vm.errors.sunat_sol_username ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sunat_sol_username[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sunat_sol_password } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Clave del usuario secundario SOL "), _vm.solRequired ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-input", { attrs: { "type": _vm.inputType("sunat_sol_password"), "autocomplete": "new-password", "disabled": !_vm.form.config_system_env }, model: { value: _vm.form.sunat_sol_password, callback: function($$v) {
    _vm.$set(_vm.form, "sunat_sol_password", $$v);
  }, expression: "form.sunat_sol_password" } }, [_c("i", { class: _vm.eyeIcon("sunat_sol_password"), attrs: { "slot": "suffix" }, on: { "click": function($event) {
    return _vm.toggleHidden("sunat_sol_password");
  } }, slot: "suffix" })]), _vm.errors.sunat_sol_password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sunat_sol_password[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sunat_client_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Client ID")]), _c("el-input", { attrs: { "type": _vm.inputType("sunat_client_id"), "autocomplete": "off" }, model: { value: _vm.form.sunat_client_id, callback: function($$v) {
    _vm.$set(_vm.form, "sunat_client_id", $$v);
  }, expression: "form.sunat_client_id" } }, [_c("i", { class: _vm.eyeIcon("sunat_client_id"), attrs: { "slot": "suffix" }, on: { "click": function($event) {
    return _vm.toggleHidden("sunat_client_id");
  } }, slot: "suffix" })]), _vm.errors.sunat_client_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sunat_client_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sunat_client_secret } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Client Secret (Clave)")]), _c("el-input", { attrs: { "type": _vm.inputType("sunat_client_secret"), "autocomplete": "new-password" }, model: { value: _vm.form.sunat_client_secret, callback: function($$v) {
    _vm.$set(_vm.form, "sunat_client_secret", $$v);
  }, expression: "form.sunat_client_secret" } }, [_c("i", { class: _vm.eyeIcon("sunat_client_secret"), attrs: { "slot": "suffix" }, on: { "click": function($event) {
    return _vm.toggleHidden("sunat_client_secret");
  } }, slot: "suffix" })]), _vm.errors.sunat_client_secret ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sunat_client_secret[0]) } }) : _vm._e()], 1)])])], 2), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])]), _c("el-dialog", { attrs: { "visible": _vm.showDialogDemo, "close-on-click-modal": !_vm.loading_delete, "close-on-press-escape": !_vm.loading_delete, "show-close": !_vm.loading_delete, "append-to-body": "", "custom-class": "demo-documents-dialog", "width": "460px" }, on: { "update:visible": function($event) {
    _vm.showDialogDemo = $event;
  } } }, [_c("div", { staticClass: "demo-documents" }, [_c("div", { staticClass: "demo-documents__icon" }, [_c("i", { staticClass: "el-icon-warning-outline" })]), _c("h4", { staticClass: "demo-documents__title" }, [_vm._v("Hay documentos creados en demo")]), _c("p", { staticClass: "demo-documents__text" }, [_vm._v(" Antes de pasar a producción, elimina los documentos de prueba para evitar conflictos. ")]), _vm.demoTypes.length ? _c("ul", { staticClass: "demo-documents__list" }, _vm._l(_vm.demoTypes, function(type, index2) {
    return _c("li", { key: index2 }, [_c("i", { staticClass: "el-icon-document" }), _c("span", [_vm._v(_vm._s(type.description))]), type.count ? _c("span", { staticClass: "demo-documents__count" }, [_vm._v(_vm._s(type.count))]) : _vm._e()]);
  }), 0) : _vm.verifyDemo ? _c("p", { staticClass: "demo-documents__text", domProps: { "textContent": _vm._s(_vm.verifyDemo.message) } }) : _vm._e(), _c("div", { staticClass: "demo-documents__alert" }, [_c("i", { staticClass: "el-icon-info" }), _c("span", [_vm._v("Se eliminarán todos los registros de prueba (ventas, compras, cotizaciones, gastos, etc.). Esta acción no se puede deshacer.")])])]), _c("div", { staticClass: "demo-documents__footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "disabled": _vm.loading_delete }, on: { "click": function($event) {
    _vm.showDialogDemo = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "danger", "icon": "el-icon-delete", "loading": _vm.loading_delete }, on: { "click": _vm.deleteDemoDocuments } }, [_vm._v(" Eliminar documentos de prueba ")])], 1)])], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Entorno del sistema")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", [_vm._v(" Los comprobantes se envían mediante el "), _c("strong", [_vm._v("Servicio PSE")]), _vm._v(": no se usan certificado ni credenciales de envío. ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Usuario OSE "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Clave OSE "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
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
