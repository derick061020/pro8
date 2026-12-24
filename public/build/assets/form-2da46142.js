import { s as serviceNumber } from "./functions-0f200c6c.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  name: "DispatchDispatcherForm",
  mixins: [serviceNumber],
  props: ["showDialog", "recordId", "external"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "dispatchers",
      errors: {},
      form: {},
      api_service_token: false,
      identity_document_types: []
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.api_service_token = response.data.api_service_token;
      this.identity_document_types = response.data.identity_document_types;
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        identity_document_type_id: "6",
        number: "",
        name: null,
        address: null,
        number_mtc: null,
        is_default: false,
        is_active: true
      };
    },
    async opened() {
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Transportista" : "Nuevo Transportista";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.form.identity_document_type_id = "6";
        });
      }
    },
    validateForm() {
      const errors = {};
      const number = (this.form.number || "").trim();
      const name = (this.form.name || "").trim();
      const address = (this.form.address || "").trim();
      const mtc = (this.form.number_mtc || "").trim();
      const hasLetter = /[A-Za-zÁÉÍÓÚáéíóúÑñ]/;
      if (!this.form.identity_document_type_id || this.form.identity_document_type_id !== "6") {
        errors.identity_document_type_id = ["El transportista solo puede registrarse con RUC."];
      }
      if (!number) {
        errors.number = ["El número es obligatorio."];
      } else if (!/^(10|15|16|17|20)\d{9}$/.test(number)) {
        errors.number = ["El RUC debe tener 11 dígitos y un prefijo válido (10, 15, 16, 17 o 20)."];
      }
      if (!name) {
        errors.name = ["El nombre es obligatorio."];
      } else if (name.length < 2 || !hasLetter.test(name)) {
        errors.name = ["Ingrese un nombre válido (mínimo 2 caracteres y al menos una letra)."];
      }
      if (!address) {
        errors.address = ["La dirección fiscal es obligatoria."];
      } else if (address.length < 3 || !hasLetter.test(address)) {
        errors.address = ["Ingrese una dirección válida (mínimo 3 caracteres y al menos una letra)."];
      }
      if (mtc && (!/^[a-zA-Z0-9]+$/.test(mtc) || mtc.length > 12)) {
        errors.number_mtc = ["El MTC solo admite letras y números (máx. 12 caracteres)."];
      }
      this.errors = errors;
      return Object.keys(errors).length === 0;
    },
    submit() {
      if (!this.validateForm()) {
        return this.$message.error(Object.values(this.errors)[0][0]);
      }
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$emit("success", response.data.id);
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || error.response.data;
          const first = Object.values(this.errors)[0];
          this.$message.error(Array.isArray(first) ? first[0] : error.response.data.message || "Revise los datos ingresados.");
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    changeIdentityDocType() {
    },
    setDataDefaultCustomer() {
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    searchNumber(data) {
      this.form.name = this.form.identity_document_type_id === "1" ? data.nombre_completo : data.nombre_o_razon_social;
      this.form.address = data.direccion_completa;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.create, "opened": _vm.opened } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "filterable": "", "disabled": "", "popper-class": "el-select-identity_document_type", "dusk": "identity_document_type_id" }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group btn-sun-ren-container", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección fiscal "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "address" }, model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number_mtc } }, [_c("label", { staticClass: "control-label" }, [_vm._v("MTC")]), _c("el-input", { attrs: { "maxlength": "12" }, model: { value: _vm.form.number_mtc, callback: function($$v) {
    _vm.$set(_vm.form, "number_mtc", $$v);
  }, expression: "form.number_mtc" } }), _vm.errors.number_mtc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number_mtc[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", staticStyle: { "margin-top": "32px" } }, [_c("el-switch", { attrs: { "active-text": "Predeterminado", "inactive-text": "" }, model: { value: _vm.form.is_default, callback: function($$v) {
    _vm.$set(_vm.form, "is_default", $$v);
  }, expression: "form.is_default" } })], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns = [];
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
const DispatcherForm = __component__.exports;
export {
  DispatcherForm as D
};
