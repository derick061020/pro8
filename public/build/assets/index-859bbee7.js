import { s as setCompanyEnvironment } from "./environment_state-29a0d275.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
const _sfc_main = {
  data() {
    return {
      resource: "companies",
      recordId: null,
      form: {},
      errors: {},
      loading_submit: false,
      pse_providers: []
      // Lista de proveedores PSE
    };
  },
  watch: {
    "form.pse_provider_id"() {
      this.$delete(this.errors, "pse_provider_id");
    },
    "form.user_pse"() {
      this.$delete(this.errors, "user_pse");
    },
    "form.password_pse"() {
      this.$delete(this.errors, "password_pse");
    }
  },
  created() {
    this.initForm();
    this.getData();
    this.getPseProviders();
  },
  methods: {
    submit() {
      this.errors = {};
      if (!this.validateForm()) {
        this.$message.error("Complete todos los campos obligatorios");
        return;
      }
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/store-send-pse`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          setCompanyEnvironment({ send_document_to_pse: this.form.send_document_to_pse });
          this.$eventHub.$emit("reloadDataCompany");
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
    validateForm() {
      this.errors = {};
      if (this.form.send_document_to_pse) {
        if (!this.form.pse_provider_id) {
          this.$set(this.errors, "pse_provider_id", ["Debe seleccionar un proveedor PSE"]);
        }
        if (!this.form.user_pse) {
          this.$set(this.errors, "user_pse", ["Debe ingresar el usuario de autenticación"]);
        }
        if (!this.form.password_pse) {
          this.$set(this.errors, "password_pse", ["Debe ingresar la contraseña de autenticación"]);
        }
      }
      return Object.keys(this.errors).length === 0;
    },
    initForm() {
      this.form = {
        send_document_to_pse: false,
        pse_provider_id: null,
        // Campo para el proveedor PSE
        url_signature_pse: null,
        url_send_cdr_pse: null,
        client_id_pse: null,
        url_login_pse: null,
        password_pse: null,
        user_pse: null
      };
      this.errors = {};
    },
    getData() {
      this.$http.get(`/${this.resource}/record-send-pse`).then((response) => {
        this.form = { ...this.form, ...response.data };
      });
    },
    getPseProviders() {
      this.$http.get("/companies/pse-providers").then((response) => {
        this.pse_providers = response.data;
      }).catch((error) => {
        console.error("Error al obtener los proveedores PSE:", error);
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card card-config" }, [_c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Servicio PSE "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Solicitar datos al PSE - Disponible en facturas, boletas, resúmenes, anulaciones, guías", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)]), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "row pt-1" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.send_document_to_pse } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Habilitar ")]), _c("div", { staticClass: "transfer-data-table pt-3 ps-3 pb-2" }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.send_document_to_pse, callback: function($$v) {
    _vm.$set(_vm.form, "send_document_to_pse", $$v);
  }, expression: "form.send_document_to_pse" } }), _vm.errors.send_document_to_pse ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.send_document_to_pse[0]) } }) : _vm._e()], 1)])]), _vm.form.send_document_to_pse ? [_c("div", { staticClass: "col-md-6 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.pse_provider_id } }, [_vm._m(0), _c("el-select", { attrs: { "placeholder": "Seleccione un proveedor" }, model: { value: _vm.form.pse_provider_id, callback: function($$v) {
    _vm.$set(_vm.form, "pse_provider_id", $$v);
  }, expression: "form.pse_provider_id" } }, _vm._l(_vm.pse_providers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.pse_provider_id ? _c("small", { staticClass: "form-control-feedback text-danger", domProps: { "textContent": _vm._s(_vm.errors.pse_provider_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.user_pse } }, [_vm._m(1), _c("el-input", { model: { value: _vm.form.user_pse, callback: function($$v) {
    _vm.$set(_vm.form, "user_pse", $$v);
  }, expression: "form.user_pse" } }), _vm.errors.user_pse ? _c("small", { staticClass: "form-control-feedback text-danger", domProps: { "textContent": _vm._s(_vm.errors.user_pse[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password_pse } }, [_vm._m(2), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.password_pse, callback: function($$v) {
    _vm.$set(_vm.form, "password_pse", $$v);
  }, expression: "form.password_pse" } }), _vm.errors.password_pse ? _c("small", { staticClass: "form-control-feedback text-danger", domProps: { "textContent": _vm._s(_vm.errors.password_pse[0]) } }) : _vm._e()], 1)])] : _vm._e()], 2), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Proveedor PSE "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Usuario autenticación "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Contraseña autenticación "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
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
