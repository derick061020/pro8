import { s as serviceNumber } from "./functions-36dc29db.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  name: "DispatchDriverForm",
  mixins: [serviceNumber],
  props: ["showDialog", "recordId", "external"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "drivers",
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
  computed: {
    // Un conductor es persona natural: no se ofrece RUC ('6'), salvo que el
    // registro en edición ya lo tenga, para que se muestre su descripción.
    driver_document_types() {
      return this.identity_document_types.filter((type) => type.id !== "6" || this.form.identity_document_type_id === "6");
    }
  },
  methods: {
    keyUpLicense(e) {
      if (!this.form.license)
        return;
      if (this.form.license.length == 1 && e.keyCode !== 8 && this.form.number) {
        this.form.license = this.form.license.concat(this.form.number);
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        identity_document_type_id: "1",
        number: "",
        name: null,
        license: null,
        telephone: null,
        is_default: false,
        is_active: true
      };
    },
    async opened() {
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Conductor" : "Nuevo Conductor";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        });
      }
    },
    submit() {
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
        if (error.response.status === 422) {
          this.errors = error.response.data;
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
      if (data.license)
        this.form.license = data.license;
      const license_data = data.license_data;
      if (license_data) {
        const detail = [license_data.category, license_data.state].filter((v) => v).join(" - ");
        if (detail)
          this.$message.success(`Licencia: ${detail}`);
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.create, "opened": _vm.opened } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "dusk": "identity_document_type_id", "filterable": "", "popper-class": "el-select-identity_document_type" }, on: { "change": _vm.changeIdentityDocType }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.driver_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.identity_document_type_id, "search_license": true }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.license } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Licencia")]), _c("el-input", { attrs: { "maxlength": 9 }, nativeOn: { "keyup": function($event) {
    return _vm.keyUpLicense.apply(null, arguments);
  } }, model: { value: _vm.form.license, callback: function($$v) {
    _vm.$set(_vm.form, "license", $$v);
  }, expression: "form.license" } }), _vm.errors.license ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.license[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.telephone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { attrs: { "dusk": "telephone" }, model: { value: _vm.form.telephone, callback: function($$v) {
    _vm.$set(_vm.form, "telephone", $$v);
  }, expression: "form.telephone" } }), _vm.errors.telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.telephone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", staticStyle: { "margin-top": "32px" } }, [_c("el-switch", { attrs: { "active-text": "Predeterminado", "inactive-text": "" }, model: { value: _vm.form.is_default, callback: function($$v) {
    _vm.$set(_vm.form, "is_default", $$v);
  }, expression: "form.is_default" } })], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]);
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
const DriverForm = __component__.exports;
export {
  DriverForm as D
};
